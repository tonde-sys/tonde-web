'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Loader2, MailCheck } from 'lucide-react';

import { AuthAlert, AuthShell } from '@/components/auth/auth-shell';
import { tondeApi } from '@/lib/tonde-api';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]+$/;

/**
 * Demande d'un lien de réinitialisation (`POST /auth/forgot-password`).
 *
 * Le serveur répond la même chose que le compte existe ou non : l'écran de
 * confirmation reste au conditionnel et n'affirme jamais qu'un e-mail est
 * parti — sinon il dirait qui est inscrit.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError('Saisissez une adresse e-mail complète, par exemple vous@institution.bi.');
      return;
    }
    setLoading(true);
    const result = await tondeApi('/auth/forgot-password', { method: 'POST', body: { email: value } });
    setLoading(false);
    if (result.ok) {
      setSentTo(value);
      return;
    }
    setError(
      result.code === 'RATE_LIMITED'
        ? 'Trop de demandes. Patientez une minute avant de réessayer.'
        : result.code === 'NETWORK_UNAVAILABLE'
          ? 'Le serveur TONDE est injoignable. Vérifiez votre connexion et réessayez.'
          : result.message || 'La demande a échoué. Réessayez dans un instant.',
    );
  };

  if (sentTo) {
    return (
      <AuthShell kicker="Mot de passe oublié" title="Vérifiez vos e-mails">
        <div className="mt-7 flex flex-col items-start gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-forest/10 text-brand-forest">
            <MailCheck size={24} aria-hidden="true" />
          </span>
          <p role="status" className="text-[14px] leading-7 text-brand-soil/70">
            Si un compte existe pour <strong className="text-brand-deep">{sentTo}</strong>, un lien vient d’y être
            envoyé. Il est valable <strong>30 minutes</strong> et ne sert qu’une fois. Pensez à vérifier vos
            indésirables.
          </p>
          <button type="button" onClick={() => setSentTo(null)} className="btn btn-outline">
            Renvoyer ou changer d’adresse
          </button>
          <Link href="/login" className="text-[12.5px] font-semibold text-brand-leaf hover:text-brand-forest">
            ← Retour à la connexion
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker="Mot de passe oublié"
      title="Mot de passe oublié"
      subtitle="Indiquez l’adresse e-mail de votre compte. Nous vous enverrons un lien pour choisir un nouveau mot de passe."
    >
      {error && <AuthAlert tone="error">{error}</AuthAlert>}
      <form onSubmit={submit} noValidate className="mt-7">
        <label htmlFor="email" className="mb-2 block text-[12px] font-semibold text-brand-soil/70">
          Adresse e-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="vous@institution.bi"
          disabled={loading}
          className="field"
        />
        <button type="submit" disabled={loading} aria-busy={loading} className="btn btn-primary mt-6 w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Envoi…
            </>
          ) : (
            <>
              Envoyer le lien
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
      <p className="mt-6 text-center text-[12.5px] text-brand-soil/55">
        <Link href="/login" className="font-semibold text-brand-leaf hover:text-brand-forest">
          ← Retour à la connexion
        </Link>
      </p>
    </AuthShell>
  );
}
