'use client';

import { Suspense, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Eye, EyeOff, Loader2, Smartphone } from 'lucide-react';

import { AuthAlert, AuthShell } from '@/components/auth/auth-shell';
import { tondeApi } from '@/lib/tonde-api';

/** Jeton du lien, ou jeton tiré d'un lien collé ; null s'il n'est pas plausible. */
function extractToken(input: string | null): string | null {
  const text = (input ?? '').trim();
  if (!text) return null;
  const match = /[?&#]token=([^&#\s]+)/.exec(text);
  let candidate = text;
  if (match) {
    try {
      candidate = decodeURIComponent(match[1]);
    } catch {
      return null;
    }
  }
  // `secrets.token_urlsafe(32)` : 43 caractères ; le serveur refuse < 20.
  return /^[A-Za-z0-9_-]{20,256}$/.test(candidate) ? candidate : null;
}

const utf8Length = (value: string) => new TextEncoder().encode(value).length;

/**
 * Page ouverte depuis l'e-mail de réinitialisation
 * (`PASSWORD_RESET_URL?token=…`, défaut `https://app.tonde.app/reset-password`).
 */
function ResetPasswordForm() {
  const params = useSearchParams();
  const linkToken = useMemo(() => extractToken(params.get('token')), [params]);
  const [pasted, setPasted] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ text: string; relink?: boolean } | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const token = linkToken ?? extractToken(pasted);
    if (!token) {
      setError({ text: 'Ce n’est pas un lien de réinitialisation TONDE. Copiez le lien entier depuis l’e-mail.' });
      return;
    }
    if (password.length < 8) {
      setError({ text: 'Le mot de passe doit contenir au moins 8 caractères.' });
      return;
    }
    if (utf8Length(password) > 72) {
      setError({ text: 'Mot de passe trop long : 72 octets au maximum.' });
      return;
    }
    if (password !== confirm) {
      setError({ text: 'Les deux mots de passe ne correspondent pas.' });
      return;
    }
    setLoading(true);
    const result = await tondeApi('/auth/reset-password', {
      method: 'POST',
      body: { token, new_password: password },
    });
    setLoading(false);
    if (result.ok) {
      setDone(true);
      return;
    }
    switch (result.code) {
      case 'INVALID_RESET_TOKEN':
        setError({
          text: 'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau : il reste valable 30 minutes.',
          relink: true,
        });
        break;
      case 'PASSWORD_NOT_SET':
        setError({
          text: 'Ce compte se connecte sans mot de passe (code reçu par SMS). Utilisez votre numéro de téléphone dans l’application TONDE.',
        });
        break;
      case 'RATE_LIMITED':
        setError({ text: 'Trop de tentatives. Patientez une minute avant de réessayer.' });
        break;
      case 'NETWORK_UNAVAILABLE':
        setError({ text: 'Le serveur TONDE est injoignable. Vérifiez votre connexion et réessayez.' });
        break;
      default:
        setError({ text: result.message || 'La modification a échoué. Réessayez dans un instant.' });
    }
  };

  if (done) {
    return (
      <AuthShell kicker="Nouveau mot de passe" title="Mot de passe modifié">
        <div className="mt-7 flex flex-col items-start gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#10b981]/12 text-[#10b981]">
            <CheckCircle2 size={24} aria-hidden="true" />
          </span>
          <p role="status" className="text-[14px] leading-7 text-brand-soil/70">
            Votre nouveau mot de passe est enregistré. Par sécurité, toutes vos sessions ouvertes ont été fermées :
            reconnectez-vous sur chacun de vos appareils.
          </p>
          <p className="flex items-center gap-2 text-[13px] text-brand-soil/60">
            <Smartphone size={15} aria-hidden="true" /> Sur téléphone, ouvrez l’application TONDE et connectez-vous.
          </p>
          <Link href="/login" className="btn btn-primary">
            Se connecter
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker="Nouveau mot de passe"
      title="Choisissez un nouveau mot de passe"
      subtitle={
        linkToken
          ? 'Lien reconnu. Il ne reste qu’à choisir votre nouveau mot de passe.'
          : 'Collez le lien reçu par e-mail, puis choisissez votre nouveau mot de passe.'
      }
    >
      {error && (
        <AuthAlert tone="error">
          {error.text}{' '}
          {error.relink && (
            <Link href="/forgot-password" className="font-semibold underline">
              Demander un nouveau lien
            </Link>
          )}
        </AuthAlert>
      )}
      <form onSubmit={submit} noValidate className="mt-7 space-y-4">
        {!linkToken && (
          <div>
            <label htmlFor="link" className="mb-2 block text-[12px] font-semibold text-brand-soil/70">
              Lien reçu par e-mail
            </label>
            <input
              id="link"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              placeholder="https://app.tonde.app/reset-password?token=…"
              disabled={loading}
              className="field"
            />
          </div>
        )}
        <div>
          <label htmlFor="password" className="mb-2 block text-[12px] font-semibold text-brand-soil/70">
            Nouveau mot de passe
          </label>
          <div className="relative">
            <input
              id="password"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="field pr-11"
              aria-describedby="password-help"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-soil/35 transition-colors hover:text-brand-forest"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p id="password-help" className="mt-1.5 text-[11.5px] text-brand-soil/50">
            8 caractères au minimum.
          </p>
        </div>
        <div>
          <label htmlFor="confirm" className="mb-2 block text-[12px] font-semibold text-brand-soil/70">
            Confirmer le mot de passe
          </label>
          <input
            id="confirm"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={loading}
            className="field"
          />
        </div>
        <button type="submit" disabled={loading} aria-busy={loading} className="btn btn-primary w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Enregistrement…
            </>
          ) : (
            'Enregistrer le mot de passe'
          )}
        </button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  // `useSearchParams` exige une frontière Suspense pour le rendu statique.
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
