# Landing v2 (route `/v2`)

Nouvelle landing, séparée de l'actuelle (`/`). Rien dans `components/landing` n'est modifié.

## Direction
- Palette aux couleurs de TONDE (tokens dans `landing-v2.css`, scopés sous `.t2`).
  - Fonds `#0A0E1A`, `#0D1222`, panneau `#131A2E`
  - Violet clair `#8E9BFF`, cyan `#00D4FF`, marque `#7C3AED` / `#3B4FDE` / `#06B6D4`
  - Boutons : `--btn-grad` (violet vers indigo), texte blanc
  - Maillage : `#6C47FF`, `#00D4FF`, `#3B4FDE`
- Police : Sora (Google Fonts).
- Écrans d'app recréés en code (thème sombre par défaut).

## Sections
1. Hero (B2B) : titre « Vos files d'attente, enfin pilotables. », ligne des secteurs en mono. À droite, deux vues qui se relaient dans la même case (`HeroStage`) : côté clients, le téléphone (ticket A-042, environ 13 s, cartes écran de salle, guichet 3, SMS, goutte à l'appel) ; côté direction, le tableau de bord (`admin-screen.tsx`, 9 s : indicateurs, affluence par heure avec prévision, attente par agence, guichets ; G3 appelle A-042), avec une alerte Kamenge et un rapport hebdo. L'interrupteur « Côté clients / Côté direction » avance seul, se clique, et sa barre cyan montre le temps restant. Données de démo inspirées de `app/(dashboard)`. Dessous, bandeau `HeroFlow` (file, puce, tickets vers les 3 écrans).
   - Anti-« AI slop » : pastille remplacée par une ligne de fait en Plex Mono avec tiret en pointillés ; titre plein sans dégradé, un mot surligné (`mark`, option `mark` de `HeroTitle`) ; boutons plats (indigo plein / contour), cartes plates sans verre ni halo ; perforation en pointillés au-dessus du bandeau.
2. Constat : phrase qui s'allume mot à mot au scroll
3. Comment ça marche : 5 étapes figées au scroll (ticket par mobile, QR, borne ou SMS ; suivi mobile et écrans TV ; appel au guichet ; service ; Analytics). Téléphone synchronisé, qui cède sa place au tableau de bord (`AdminScreen`) à la 5e étape
4. Fonctionnalités (`features.tsx`) : les 7 modules du doc § 4, lignes alternées texte / visuel reliées par des traces. Captures dans un cadre navigateur, téléphone ou borne (écran gris en attendant), mise au point animée sur deux zones de la capture
5. Écosystème : puce centrale reliée à 6 cartes
6. Imaginez, Tarifs, CTA final (la FAQ est sur `/ressources`)

## Pages de détail (T12)
- `/solutions/[slug]` (`solution-page.tsx`) : les 6 secteurs du doc § 3.
- `/fonctionnalites/[slug]` (`module-page.tsx`) : les 7 modules du doc § 4. En-tête (module n / 7, nom, sous-titre, introduction), tutoriel en deux étapes sur la capture (doigt ou curseur, mise au point, bulle, barre d'étapes cliquable ; sous 640 px, le texte passe sous le cadre), capacités en lignes ticket, secteurs déduits des liens apport → module, autres modules, « Planifier une démo ». Analytics montre le tableau de bord codé. Introduction et capacités rédigées à partir du doc : à valider par Vital. Capture de Queue Management à venir.
- `/ressources` (`resources-page.tsx`) : À propos, Notre histoire (fil qui se remplit au défilement), FAQ, appel final. Textes et informations facultatives dans `resources-data.ts`, à valider par Vital.
- Section Fonctionnalités de la landing : 6 modules (Queue Engine retiré, l'Écosystème l'explique). Captures dans `public/landing-v2/modules/`.

## Modale « ticket » (`demo-modal.tsx` + `demo-modal.css`)
- Deux modes : démo (par défaut) et contact (`open({ mode: "contact" })`, bouton « Nous contacter »).
- Une colonne, aux couleurs de la page : talon perforé (N° B-042 · DÉMO ou N° C-017 · CONTACT), encoches de déchirure (masque CSS), champs en lignes avec étiquettes en Plex Mono, un seul écran. À l'envoi, un tampon « RÉSERVÉ » ou « TRANSMIS » claque sur le ticket.
- Démo : mêmes champs, validation `lib/demo-request` et route `/api/demo-request` que la landing actuelle. Contact : `contactRequestSchema`, même route avec `kind: "contact"`.
- Le fournisseur `DemoRequestProvider` est placé dans `.t2` (`app/v2/page.tsx`).
- Mobile : feuille en bas d'écran, étiquettes au-dessus des champs sous 640 px.

## Maillage (`mesh-background.tsx`)
- WebGL 1 sans dépendance, sphère fil de fer déformée, impulsions le long des lignes
- Curseur : creuse et entraîne les lignes ; clic, tap ou `requestDrop` : goutte + ondes
- Position/échelle par section via `data-orb="x,y,scale,alpha,amp"` ; `data-orb-mobile` en portrait
- `prefers-reduced-motion` : image fixe ; les animations framer-motion passent par `MotionRoot` (`reducedMotion="user"`)

## Exception à la palette
- Les écrans d'app dans les téléphones gardent les couleurs de l'app TONDE (bleu), puisqu'ils montrent le vrai produit.

## Reste à faire / à confirmer
- Source du chiffre « 22 % des usagers abandonnent la file » (repris de la landing actuelle, sans source)
- Webhook `DEMO_REQUEST_WEBHOOK_URL` non configuré : l'API répond 202 sans livraison
- Police Sora à la place de Nohemi, page en noindex
