# Tâches web (Next.js) — état au 21 décembre 2026

**Ce fichier est l'unique source de vérité pour l'état des tâches de ce dépôt.**
Il rassemble les actions issues de l'analyse de l'écosystème TONDE (21/12/2026).
Chaque tâche est autonome : un développeur peut la prendre sans relire l'analyse.

## Mode d'emploi

1. Choisir une tâche au statut `⬜ À faire` (les `P0` d'abord).
2. Créer une branche depuis `main` et ouvrir une PR.
3. Dès l'ouverture de la PR : mettre à jour la ligne du tableau (`🔵 En cours`, n° de PR,
   responsable, date). Après fusion : `✅ Terminé`.
4. Vérifier les critères d'acceptation avant de demander la revue.
5. Avant de pousser : `npm run lint` (une fois configuré), `npx tsc --noEmit`, `npm run build`.
6. Les tâches marquées « Dépend de B-xx » sont côté backend (`D:/TONDE/tonde-backend/tonde-backend/TACHES.md`).

## Légende

- ⬜ À faire — pas encore prise en charge
- 🔵 En cours — branche ouverte, PR en revue
- ✅ Terminé — PR fusionnée sur `main`
- 🛑 Bloqué — dépendance externe (note obligatoire)

## Vue d'ensemble

| ID | Tâche | Priorité | Statut | PR | Responsable | Date | Notes |
|----|-------|----------|--------|----|-------------|------|-------|
| W-01 | Connexion réelle et protection des routes | P0 | ⬜ À faire | — | — | — | Login actuellement démo |
| W-02 | Aligner l'URL d'API par défaut sur le backend déployé | P0 | ⬜ À faire | — | — | — | `api.tonde.app` par défaut |
| W-03 | Brancher le cockpit historique sur l'API réelle | P1 | ⬜ À faire | — | — | — | Dashboard, files, agents, analytics |
| W-04 | Traiter les pages encore en placeholder | P2 | ⬜ À faire | — | — | — | — |
| W-05 | Configurer ESLint, ajouter des tests et une CI | P1 | ⬜ À faire | — | — | — | Aucun test actuellement |
| W-06 | Types et test de contrat depuis OpenAPI | P1 | ⬜ À faire | — | — | — | Dépend de B-08 |
| W-07 | Mettre le README à jour | P2 | ⬜ À faire | — | — | — | « Backend connecté : non » est faux |
| W-08 | Ajouter une configuration de déploiement | P2 | ⬜ À faire | — | — | — | Vercel ou Docker |
| W-09 | Nettoyage (composants `ui/*` inutilisés, styles orphelins) | P2 | ⬜ À faire | — | — | — | — |

### Déjà fait (hors liste, ne pas recréer)

- Pages du lot B branchées sur le backend réel : `slots`, `bookings`, `rbac`, `settings`,
  `forgot-password`, `reset-password`, `app`, `tv` via `lib/tonde-api.ts`, `slot-api.ts`,
  `booking-api.ts`, `rbac-api.ts`, `broadcast.ts`.
- Landing éditoriale complète, accessibilité et `reducedMotion`.
- Build webpack fonctionnel sous Windows (`npm run build`).

---

## Détail des tâches

### W-01 — Connexion réelle et protection des routes · P0

**Problème.** `app/(auth)/login/page.tsx` attend 1,2 s puis redirige vers `/dashboard`, sans
appeler `POST /auth/login`. Il n'y a ni `middleware.ts` ni écriture de session :
`sessionToken()` (`lib/tonde-api.ts`) lit `localStorage["tonde:access_token"]`, qui n'est jamais
rempli par le login. Les pages du lot B appellent donc l'API sans jeton valide, et le cockpit
d'administration ne peut pas être réellement authentifié.

**À faire.**
- Appeler `POST /api/v1/auth/login` depuis le formulaire, afficher les erreurs réelles
  (identifiants invalides, compte désactivé, réseau indisponible, rate limit 429).
- Stocker la session de façon sûre : soit jeton en `localStorage` sous la clé attendue par
  `sessionToken()` + rafraîchissement, soit cookie `httpOnly` posé par une route handler
  (recommandé si le backend le permet) ; décider et documenter dans la PR.
- Ajouter `middleware.ts` pour rediriger un visiteur non connecté hors des routes protégées
  (`/dashboard`, `/queue`, `/agents`, etc.) et un utilisateur connecté hors de `/login`.
- Gérer la déconnexion (purge de session), l'expiration/rafraîchissement du jeton, et le retour
  vers `/login` sur 401.
- Adapter le bandeau « Version pilote — données de démonstration » : ne le garder que si
  l'application tourne sans backend (`NEXT_PUBLIC_API_URL` absente en dev).
- Vérifier la cohérence des rôles (RBAC) : un compte sans accès admin ne doit pas voir le cockpit.

**Critères d'acceptation.**
- Un mauvais mot de passe affiche une erreur, sans redirection.
- Un compte valide ouvre le cockpit et recharge la session après F5.
- Une route protégée sans session redirige vers `/login`.
- Un 401 renvoie vers `/login` et efface la session.
- Aucun jeton n'est journalisé.

**Fichiers.** `app/(auth)/login/page.tsx`, `lib/tonde-api.ts`, nouveau `middleware.ts`, `lib/` session, layout protégé.

---

### W-02 — Aligner l'URL d'API par défaut sur le backend déployé · P0

**Problème.** `lib/tonde-client.ts` définit par défaut `https://api.tonde.app` /
`https://api-staging.tonde.app` (REST) et `wss://api.tonde.app/ws`. Le backend réellement déployé
et utilisé par desktop et mobile est `https://tonde-api-bdi.onrender.com`. Sans
`NEXT_PUBLIC_API_URL`, un build de production enverra tous les appels vers un hôte probablement
inexistant, avec des pannes silencieuses.

**À faire.**
- Aligner les URLs par défaut (production/staging/développement) sur les environnements réels,
  en cohérence avec `D:/TONDE/tonde-desktop/src/config/api.ts` et
  `D:/TONDE/tonde-mobile/lib/core/config/app_config.dart`.
- Rendre l'absence de `NEXT_PUBLIC_API_URL` visible : erreur au build en production, ou bandeau
  explicite en développement (pas de repli silencieux vers un hôte mort).
- Créer/mettre à jour `.env.example` avec `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL` et les
  éventuelles variables TV, et documenter la valeur par environnement.
- Vérifier `lib/tonde-client.ts`, `lib/tonde-api.ts`, `lib/tonde-client.ts` (config APK) et
  tous les usages d'URL en dur.

**Critères d'acceptation.**
- Sans variable, un build local vise le backend de dev attendu (ou échoue clairement en prod).
- Un build avec `NEXT_PUBLIC_API_URL=https://tonde-api-bdi.onrender.com` atteint l'API réelle.
- Plus aucune occurrence de `api.tonde.app` non justifiée dans le code.

**Fichiers.** `lib/tonde-client.ts`, `lib/tonde-api.ts`, `.env.example`, README.

---

### W-03 — Brancher le cockpit historique sur l'API réelle · P1

**Problème.** Le cockpit historique (dashboard, files, agents, analytics) utilise des données de
démonstration (`lib/landing-demo.ts` / données locales), alors que plusieurs pages du lot B
appellent déjà le vrai backend. Le README le dit encore (« Backend connecté : non »).

**À faire.**
- Dépend de **W-01** (session réelle) et **W-02** (URL correcte).
- Brancher chaque écran sur les routes réelles existantes (stats dashboard, files/tickets par
  branche, liste et gestion des agents, analytics) ; réutiliser `lib/tonde-api.ts`.
- Ajouter les états chargement / erreur / vide, et un indicateur « démo » uniquement si le
  backend est injoignable en développement.
- Ne pas inventer de route : si une donnée manque côté backend, créer la tâche correspondante
  dans `TACHES.md` du backend et laisser un état vide honnête.
- Mettre à jour les tests (voir W-05) et le README.

**Critères d'acceptation.**
- Avec une session réelle, le dashboard, les files et les agents affichent les données de l'API.
- Aucune donnée de démonstration n'est présentée comme réelle.
- Les erreurs 401/403/404/5xx sont visibles et ne cassent pas la page.

**Fichiers.** `app/(dashboard)/dashboard/page.tsx`, `queue/page.tsx`, `agents/page.tsx`, `lib/` API, hooks.

---

### W-04 — Traiter les pages encore en placeholder · P2

**Problème.** Des pages secondaires (par ex. `locations`, `analytics`, et toute page encore sur
`PagePlaceholder`) n'affichent qu'un périmètre annoncé. Certaines pages `settings` du lot B sont
désormais réelles ; l'inventaire doit être fait.

**À faire.**
- Lister les pages encore sur `components/app/page-placeholder.tsx`.
- Pour chacune : soit l'implémenter avec l'API réelle, soit la retirer du menu et de l'URL
  jusqu'à implémentation (pas de page morte dans la navigation).
- Vérifier la cohérence avec le RBAC modules du backend.

**Critères d'acceptation.**
- Plus aucun lien de navigation ne mène à un placeholder.
- La liste des pages placeholder restantes est vide ou documentée dans la PR.

**Fichiers.** `app/(dashboard)/**`, `components/app/page-placeholder.tsx`, navigation.

---

### W-05 — Configurer ESLint, ajouter des tests et une CI · P1

**Problème.** Le dépôt n'a aucun test, aucune configuration ESLint (alors que `npm run lint`
existe dans `package.json` sans dépendance ESLint), et aucune CI GitHub Actions. Les pannes de
build ou de types ne sont vues qu'au déploiement.

**À faire.**
- Ajouter ESLint (config Next.js/TypeScript) et corriger les erreurs bloquantes.
- Ajouter Vitest + Testing Library ; écrire des tests pour `lib/tonde-api.ts`,
  `slot-api.ts`, `booking-api.ts`, `rbac-api.ts`, `broadcast.ts` (succès, erreur HTTP, 401,
  réseau indisponible) et pour la logique de session (W-01).
- Ajouter un workflow GitHub Actions : `npm ci`, `npm run lint`, `npx tsc --noEmit`,
  `npm test`, `npm run build`.
- Choisir la gestion des dépendances : `npm ci` avec `package-lock.json` déjà présent.

**Critères d'acceptation.**
- La CI passe sur une PR vierge et échoue sur une erreur de lint, de type ou de test.
- Au moins les modules API et la session sont couverts.

**Fichiers.** `package.json`, config ESLint, config Vitest, `tests/` ou `*.test.ts`, `.github/workflows/ci.yml`.

---

### W-06 — Types et test de contrat depuis OpenAPI · P1

**Problème.** `types/tonde.ts` et les DTO des modules API sont recopiés à la main. Une évolution
du backend ne se voit qu'en production.

**À faire.**
- Dépend de **B-08** (contrat OpenAPI versionné généré par le backend).
- Générer ou dériver les types utilisés par le web depuis `openapi.json`, ou ajouter un test de
  contrat vérifiant les champs consommés par chaque module API.
- Vérifier au passage les valeurs de priorité et de statut (aligné avec B-12).

**Critères d'acceptation.**
- Un test échoue si un champ utilisé par le web disparaît ou change de type.
- La commande de vérification est dans la CI.

**Fichiers.** `types/tonde.ts`, `lib/*-api.ts`, script de contrat, CI.

---

### W-07 — Mettre le README à jour · P2

**Problème.** Le README indique « Backend connecté : non » et « Applications métier réelles :
en développement », alors que les pages du lot B appellent déjà le backend. Il ne mentionne ni
`lib/tonde-api.ts`, ni `slot-api.ts`, `booking-api.ts`, `rbac-api.ts`, ni les variables
d'environnement, et présente encore le login comme une démo sans dire que les autres pages sont
branchées.

**À faire.**
- Mettre à jour « Statut du projet » : pages réellement branchées, pages en démo, login (état
  réel après W-01).
- Documenter `NEXT_PUBLIC_API_URL` et les autres variables, ainsi que la commande de lancement
  (webpack sous Windows).
- Corriger la section « Prochaines étapes » (les points déjà livrés depuis le lot B).
- Vérifier les références aux composants et dossiers qui n'existent plus.

**Critères d'acceptation.**
- Le README décrit l'état réel de `main`, sans contradiction avec le code.
- Un nouveau développeur peut lancer, builder et configurer le web avec le seul README.

**Fichiers.** `README.md`, `.env.example`.

---

### W-08 — Ajouter une configuration de déploiement · P2

**Problème.** Il n'y a ni configuration Vercel, ni Dockerfile, ni documentation de déploiement.
Les variables d'environnement de production ne sont écrites nulle part.

**À faire.**
- Choisir la cible (Vercel ou conteneur) et ajouter la configuration minimale (`vercel.json`
  ou `Dockerfile` + `.dockerignore`).
- Documenter les variables à définir (API, WS, TV) et la commande de build (`next build --webpack`).
- Vérifier que le build de production fonctionne avec les variables réelles.

**Critères d'acceptation.**
- Un déploiement de préproduction est reproductible à partir du dépôt et de la doc.
- Aucune variable secrète n'est committée.

**Fichiers.** `vercel.json` ou `Dockerfile`, `.dockerignore`, README, `.env.example`.

---

### W-09 — Nettoyage (composants `ui/*` inutilisés, styles orphelins) · P2

**Problème.** Le dépôt contient des composants `components/ui/*` peu ou pas utilisés et
`styles/globals.css` est orphelin (relevé dans le README, « Prochaines étapes », point 3).

**À faire.**
- Identifier les composants et fichiers de style réellement importés (outil de recherche ou
  ESLint `no-unused-vars` ne suffit pas pour les fichiers).
- Supprimer les fichiers morts, ou documenter ceux qui sont conservés volontairement.
- Vérifier que le build reste vert après suppression.

**Critères d'acceptation.**
- Aucun fichier supprimé n'est référencé ; `npm run build` passe.
- La liste des suppressions est dans la PR.

**Fichiers.** `components/ui/`, `styles/`, imports concernés.

---

## Dépendances backend

| Tâche backend | Impact web | Tâche web liée |
|---------------|------------|----------------|
| B-08 — contrat OpenAPI | Types et test de contrat | W-06 |
| B-12 — sémantique priorités/`TRANSFERRED` | Affichage files/agents | W-03, W-06 |
| B-06 — disponibilité mensuelle + `published` | Écrans créneaux (si utilisés par le web) | à préciser avec le backend |

Référence : `D:/TONDE/tonde-backend/tonde-backend/TACHES.md`.
