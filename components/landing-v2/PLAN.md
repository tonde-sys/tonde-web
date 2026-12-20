# Plan de refonte B2B · landing v2 (`/v2`)

Source du contenu : `components/landing-v2/CONTENU.md` (copie de `architecture_contenu_du_site_web_tonde.md`).
**Le document fait foi** : partout où il couvre un sujet, on reprend son texte et on abandonne le contenu actuel de la page.
Ce fichier découpe la refonte en tâches à faire **une par une**, chacune dans sa propre session si besoin.
Cocher la tâche ici quand elle est faite, puis committer.

---

## À lire au début de chaque session

- **Branche :** `landing_page_v2` (remote `origin`). Un commit par tâche, message `feat(landing-v2): <tâche>`.
- **Ne jamais toucher** à la landing actuelle : `app/page.tsx`, `components/landing/*`.
- **Fichiers v2 :** `app/v2/` et `components/landing-v2/`. État du design : `NOTES.md`.
- **Langage visuel à garder :**
  - Palette TONDE (tokens dans `landing-v2.css`, sous `.t2`).
  - Police Sora pour le texte, IBM Plex Mono (`--font-mono`) pour les numéros, séries de tickets, horaires et lignes de fait.
  - Langage « ticket » : séries (A-042), perforations en pointillés, chiffres en mono.
  - Boutons plats (indigo plein ou contour), cartes plates, un seul accent de couleur par écran, pas de titre en dégradé.
  - Maillage WebGL (`mesh-background.tsx`), puce TONDE et circuits (`primitives.tsx` : `Trace`, `elbowH`, `AppChip`).
- **Animations :** une seule animation « signature » par section, qui explique quelque chose. Pas d'effet décoratif en plus.
  - Toujours respecter `prefers-reduced-motion` : `usePrefersReducedMotion`, `MotionRoot`.
  - Suspendre les boucles hors écran avec `useVisible`.
- **Typographie française :** espace insécable avant `? : ! ;` et à l'intérieur des « ».
- **Fichiers :** UTF-8 sans BOM, fins de ligne LF.
- **Vérifier avant de committer :**
  1. `npx tsc --noEmit -p tsconfig.json` doit sortir en code 0. Si `.next/dev/types` est introuvable, attendre que le serveur ait compilé et relancer.
  2. Captures à 1536×765, 1280×720 et 412×924 (mobile) : rien ne déborde (`scrollWidth == innerWidth`) et la console est propre.
- **Serveur de dev :** le lancer détaché pour qu'il survive aux coupures de connexion :
  `Start-Process cmd.exe -ArgumentList '/c npm run dev > "%TEMP%\tonde-dev.log" 2>&1' -WorkingDirectory <repo> -WindowStyle Hidden`
- **Outil de capture :** `%LOCALAPPDATA%\Temp\tonde-shots\shot.mjs` (Chrome headless via CDP, plans JSON).
  - Le dossier Temp peut avoir été vidé : dans ce cas, réécrire un petit script équivalent.
  - En headless, l'hydratation prend 10 à 20 s : attendre que `.t2-hero-fact` soit à `opacity: 1` avant de capturer.

---

## Décisions validées par Vital

- **Contenu :** le document fait foi pour tout ce qu'il couvre (titre du hero, promesses techniques, noms des modules, FAQ).
- **CTA démo :** « Planifier une démo » partout (nav, hero, sections, pied de page).
- **Noms des modules :** comme dans le document. Nom anglais en titre (Queue Management…), description française en sous-titre.
- **Adresses des pages de détail :** `/solutions/[slug]` et `/fonctionnalites/[slug]`.
- **Navbar :**
  - Liens simples, **sans menu déroulant ni méga-menu**, dans cet ordre : Solutions, Fonctionnalités, Tarifs, Ressources.
  - À droite : « Nous contacter » (bouton contour), puis « Planifier une démo » (bouton principal à fort contraste, conversion B2B/B2G).
- **Sections gardées :** Constat, Comment ça marche (placée sous les secteurs), Imaginez, Tarifs.
- **Section remplacée :** Détails / Signature (« Ce qui rend TONDE différent ») devient la section Fonctionnalités. Même design, contenu du doc § 4. Les images de chaque module seront fournies par Vital.

## Ordre des sections de la landing

1. Hero (doc § 2)
2. Constat (gardé)
3. Solutions, avec les 6 secteurs (doc § 3), `#solutions`
4. Comment ça marche (gardé, placé ici), `#parcours`
5. Fonctionnalités, avec les 7 modules (doc § 4), dans le design de l'actuelle Signature, `#fonctionnalites`
6. Écosystème (`hub.tsx`, puce et 6 cartes), remis juste après les Fonctionnalités à la demande de Vital, `#ecosysteme`
7. Imaginez (gardé)
8. Tarifs (gardé), `#tarifs`
9. CTA final et pied de page

La FAQ (doc § 5.3) a quitté la landing pour la page `/ressources` (demande de Vital, T12e).

## Questions encore ouvertes

| # | Question | Bloque |
|---|----------|--------|
| Q1 | **Écosystème (`hub.tsx`, puce et 6 cartes) et Sous le capot (`Tech`)** ne figurent ni dans le document ni dans la liste des sections gardées. Proposition : les retirer, puisque le doc § 4 couvre l'écosystème et que le Queue Engine y est un module. Le CTA « Voir l'écosystème » du hero pointerait alors vers `#fonctionnalites`. **Décision de Vital : l'Écosystème revient, juste après les Fonctionnalités ; Tech reste retirée.** | T3, T6 |
| Q2 | **Lien « Ressources » sans menu déroulant :** vers quoi ? Proposition : une page `/ressources` (À propos, Notre histoire, FAQ) en phase 2, et d'ici là un lien vers `#faq`. | T1 |
| Q3 | **Images des modules :** format attendu, par module, une capture d'écran de l'interface, de préférence en WebP ou PNG. Pour le web (admin, analytics, guichet), environ 1600×1000 px. Pour le mobile ou la borne, la capture plein écran de l'appareil. Elles sont à déposer dans `public/landing-v2/modules/<slug>.webp`. | T6 |
| Q4 | **Accroches des secteurs** (`hook` dans `solutions-data.ts`, titre du panneau Solutions) : absentes du document, tirées de l'apport principal. À valider par Vital. Précisions des talons raccourcies pour tenir sur une ligne. | T4 |

---

## Tâches

Ordre conseillé : T1, T2, T3, T4, T5, T7, puis T6 dès que les images sont là, puis le reste.

### T1 · Barre de navigation (doc § 1) · [x] (captures visuelles restant à faire)
- **Fichier :** `site-chrome.tsx` (`Navigation`, menu mobile), avec le CSS dans `landing-v2.css`.
- **Liens simples, sans menu déroulant :**
  - Solutions → `#solutions`
  - Fonctionnalités → `#fonctionnalites`
  - Tarifs → `#tarifs`
  - Ressources → selon Q2
- **Retirer** les liens actuels : Comment ça marche, Écosystème, FAQ.
- **Droite :**
  - « Nous contacter » en bouton contour (voir T10).
  - « Planifier une démo » en bouton principal plat, à fort contraste (indigo plein, texte blanc). Le bouton actuel en dégradé violet disparaît.
- **Le lien actif** suit la section visible : le comportement existe déjà, l'adapter aux nouvelles ancres.
- **Mobile :** les 4 liens et les 2 boutons dans le menu plein écran existant.
- **Terminé quand :** la nav tient sur une ligne à 1280 px avec les 2 boutons, et le menu mobile fonctionne.

### T2 · Hero (doc § 2) · [x] (captures à faire)
- **Fichier :** `hero.tsx`. Garder la scène : alternance téléphone puis tableau de bord, et `HeroFlow` dessous.
- **Ligne au-dessus du titre (`.t2-hero-fact`, en mono) :** « Architecture offline-first · Temps réel ».
- **Titre (doc) :** « Zéro cohue. Zéro incertitude. Une gestion de flux en temps réel. »
  - En 2 lignes : « Zéro cohue. Zéro incertitude. » puis « Une gestion de flux en temps réel. ».
  - Un seul surlignage, sur « temps réel. ». Étendre `mark` de `HeroTitle` (`primitives.tsx`) à une suite de mots.
- **Sous-titre (doc) :** « Pilotez vos guichets, informez vos usagers sur mobile et analysez vos temps de service. Une architecture haute disponibilité pensée pour les réalités du terrain africain. »
- **CTA :**
  - Principal : « Planifier une démo », qui ouvre la modale.
  - Secondaire : « Voir l'écosystème », vers `#fonctionnalites` (Q1).
- **Ligne de réassurance sous les CTA (doc), en mono et en petit :** « Fonctionne 100 % hors-ligne · Déploiement en moins de 24 h · Compatible écrans TV, mobile, guichets, Analytics et bornes physiques Android ».
  - Sur deux lignes si besoin, jamais tronquée.
- **Métadonnées :** mettre à jour `app/v2/layout.tsx` (title, description) avec le titre et le sous-titre.
- **Terminé quand :**
  - Le bandeau `HeroFlow` reste visible en bas du premier écran à 1536×765.
  - Le titre tient en 3 lignes au plus à 1280 px.

### T3 · Ordre des sections et nettoyage · [~] (ordre et ancres faits, Sectors retirée ; retirer Signature après T6)
- **Fichier :** `app/v2/page.tsx`. Appliquer l'ordre ci-dessus.
- Selon Q1 : retirer `Hub` et `Tech` de la page, sans supprimer les fichiers tant que ce n'est pas confirmé.
- Retirer `Signature` quand T6 est prête (en attendant, la laisser en place).
- Retirer l'ancienne section `Sectors` (bandeau qui défile) quand T4 est prête.
- **Ancres :** `#solutions`, `#parcours`, `#fonctionnalites`, `#tarifs`, `#faq`.

### T4 · Section Solutions : « Trouvez votre organisation » (doc § 3) · [x] (captures à faire)
Remplace la section `Sectors` actuelle (`sections.tsx`). Nouveau composant `solutions.tsx`, avec l'ancre `id="solutions"`.

**En-tête (doc) :**
- Titre : « Une gestion de flux calibrée pour chaque métier. »
- Sous-titre : « Des parcours usagers adaptés aux contraintes réelles de vos agences, campus, établissements de santé et guichets publics. »

**Mise en page :**
- **Gauche :** 6 talons de ticket cliquables. Chaque secteur a sa série de tickets, d'après son initiale :

  | Série | Secteur (doc) | Précision (petit, mono, d'après le doc) |
  |-------|---------------|-----------------------------------------|
  | A | Automobile & Stations-service | stations, concessions, ateliers, contrôle technique |
  | B | Banques & Microfinance | agences, IMF, caisses et transferts |
  | E | Éducation | universités, scolarité, examens |
  | H | Hôpitaux & Cliniques | consultations, labo, imagerie, pharmacie |
  | P | Secteur public | mairies, impôts, état civil |
  | T | Télécom | SIM/KYC, mobile money, SAV |

  - Talon actif : bord cyan et perforation visible.
  - Mobile : rangée horizontale qui défile (scroll-snap).
  - Accessibilité : `role="tablist"`, flèches gauche/droite, `aria-selected`.
- **Droite, la scène :** une version réduite du circuit du hero. La file entre dans la puce TONDE, puis se répartit vers les services du secteur (3 ou 4 « ports » nommés). Le ticket courant s'affiche dans la série du secteur (B-042, H-017…).
- **Sous la scène, texte du doc :**
  - « Défi opérationnel » : en une ou deux phrases, sans changer le sens.
  - « Apport TONDE » : ses points, raccourcis si besoin pour tenir en 3 ou 5 lignes.
- **Boutons :**
  - « Découvrir la solution <secteur> → » vers `/solutions/<slug>`.
  - « Planifier une démo » ouvre la modale avec `source: "v2-solutions-<slug>"`. Si le formulaire a un champ type d'institution, le préremplir.

**Slugs :** `automobile`, `banques-microfinance`, `education`, `hopitaux-cliniques`, `secteur-public`, `telecom`.

**Animation :** au changement de secteur, la série et les noms des services défilent (comme `Roll`). Puis une seule animation « signature », tirée de l'apport principal du secteur dans le doc :

| Secteur | Services (ports) | Animation signature |
|---------|------------------|---------------------|
| Automobile | Essence · Gasoil · Flottes | Un ticket porte une plaque (étiquette mono « AB 123 C ») ; une ambulance (Flottes) passe devant avec une trace orange |
| Banques & Microfinance | Caisse · Crédit · Service client | Le réseau tombe (pastille « Hors ligne »), la file continue d'avancer, puis « Synchronisé » au retour |
| Éducation | Scolarité · Comptabilité · Secrétariat | Un créneau réservé « RDV 10:30 » rejoint la file à son heure ; une alerte mobile « Votre tour dans 5 min » |
| Hôpitaux & Cliniques | Accueil → Consultation → Labo → Pharmacie | Parcours multi-étapes : un même ticket H-017 passe d'étape en étape ; une urgence (trace orange) passe devant |
| Secteur public | État civil · Passeports · Impôts | Chaque ticket reçoit un horodatage mono « 09:12:04 » qui s'imprime : attribution équitable et traçable |
| Télécom | SIM/KYC · Assistance · Mobile money · Espace B2B | Estimation dynamique : « Revenez vers 10:40 » se met à jour quand la file accélère |

- Les secteurs avancent seuls (environ 7 s chacun) tant que personne n'a cliqué ou touché. Au premier choix du visiteur, ils s'arrêtent.
- En mouvement réduit : pas de rotation automatique, scène fixe, seuls les textes changent au clic.

**Bloc transversal (doc § 3.7), en bas de la section :**
- Un 7e talon en pointillés avec « ? ».
- Titre : « Vous ne voyez pas votre secteur ? Quel que soit votre secteur, nous avons une solution. »
- La description du document.
- CTA contour « Échanger avec un expert métier », qui ouvre la modale (`source: "v2-solutions-autre"`) ou le contact (T10).

**Données :**
- Créer `components/landing-v2/solutions-data.ts`. Ne pas modifier `lib/landing-content.ts`, qui est utilisé par la landing actuelle.
- Contenu par secteur : slug, série, nom, précision, défi, apports, services, type d'animation.

**Terminé quand :**
- Les 6 secteurs s'affichent sans débordement à 1280 px et 412 px.
- La rotation s'arrête au premier clic.
- Le clavier fonctionne sur les talons.
- Les animations sont coupées en mouvement réduit.

### T5 · Comment ça marche, sous les secteurs · [x]
- **Fait :** 5 étapes au lieu de 4, titre « Du ticket au tableau de bord, en cinq étapes ». La 5e (« Tout se mesure dans Analytics ») remplace le téléphone par `AdminScreen` ; sur mobile, le tableau de bord n'y garde que les indicateurs et l'affluence.
- **Fichier :** `steps.tsx`. Garder le design (étapes figées au défilement, téléphone synchronisé).
- Déplacer la section sous Solutions (fait dans T3).
- **Vocabulaire à aligner sur le doc :** ticket par mobile, QR, borne ou SMS, guichets, écrans TV, Analytics.
- **Étape finale :** le téléphone peut céder sa place au tableau de bord (`AdminScreen` d'`admin-screen.tsx`).

### T6 · Fonctionnalités : 7 modules dans le design « Ce qui rend TONDE différent » (doc § 4) · [~] (design fait, images à venir)
- **Fait :**
  - `features.tsx` (+ `features.css`, données dans `features-data.ts`) remplace `Signature` dans la page. `signature.tsx` est conservé, plus utilisé (à supprimer en T13).
  - Cadres : navigateur pour Queue Management, Visitor Management, Workforce, Analytics et Queue Engine ; téléphone pour Appointments & Slots ; borne (avec fente et ticket papier) pour Bornes physiques.
  - En attendant les captures : écran gris, nom du module et « Capture à venir », avec l'emplacement des deux zones en pointillés.
  - Animation : une fois le visuel à l'écran, un cadre cyan fait le point sur la zone du point 1, puis du point 2 (3,8 s chacun) ; la capture zoome de 6 % vers la zone, le reste s'assombrit et le point correspondant s'allume. Suspendue hors écran, coupée en mouvement réduit.
- **Pour poser une image :** la déposer dans `public/landing-v2/modules/<slug>.webp`, renseigner `image` dans `features-data.ts`, puis recaler les deux `zones` (en % de l'écran) sur les parties de la capture qui illustrent chaque point.
Remplace `signature.tsx` (« Les détails qui comptent » / « Ce qui rend TONDE différent »). Nouveau composant `features.tsx`, avec l'ancre `id="fonctionnalites"`.
- **Même design que la Signature actuelle :** kicker, grand titre, puis une ligne par module qui alterne texte et visuel, avec les mêmes animations d'entrée au défilement.
- **En-tête (doc) :**
  - Titre : « Tout l'écosystème pour orchestrer vos flux de bout en bout. »
  - Sous-titre : « Du premier clic sur mobile ou sur borne jusqu'à l'analyse décisionnelle, chaque module fonctionne en parfaite synchronisation. »
- **Les 7 lignes, dans l'ordre du doc :**

  | # | Module | Slug |
  |---|--------|------|
  | 4.1 | Queue Management | `queue-management` |
  | 4.2 | Visitor Management | `visitor-management` |
  | 4.3 | Workforce | `workforce` |
  | 4.4 | Appointments & Slots | `appointments-slots` |
  | 4.5 | Analytics | `analytics` |
  | 4.6 | Bornes physiques | `bornes-physiques` |
  | 4.7 | Queue Engine temps réel | `queue-engine` |

  Pour chaque module :
  - le nom (doc) en titre ;
  - le sous-titre français entre parenthèses du doc, en petit et en mono ;
  - les 2 points du doc ;
  - un lien « En savoir plus → » vers `/fonctionnalites/<slug>`.
- **Visuels :** les images fournies par Vital (Q3), présentées dans un cadre adapté (fenêtre de navigateur pour le web, téléphone ou borne pour le mobile), avec la même entrée animée que les visuels actuels de la Signature.
  - Une seule animation par module, au défilement. Par exemple : un léger zoom ou un balayage sur la zone de l'image qui illustre le point.
  - En attendant les images : un cadre vide avec le nom du module, pour monter la mise en page.
- **Terminé quand :** les 7 lignes alternent correctement sur desktop, s'empilent sur mobile, et les animations sont coupées en mouvement réduit.

### T7 · FAQ (doc § 5.3) · [x]
- **Fait :** les 5 questions du doc, réponses tirées uniquement des indications du doc (§ 4 pour le multi-sites et Analytics).
- **Fichier :** `sections.tsx` (`Faq`).
- Remplacer toutes les questions par les 5 questions du document, avec leurs réponses développées à partir des indications entre parenthèses.
- L'ancienne question « Où en est le produit ? » disparaît.

### T8 · Constat (gardé) · [x] (rien à changer, texte actuel conservé)
- **Fichier :** `statement.tsx`. Design gardé (phrase qui s'allume mot à mot).
- Le document ne couvre pas cette section. Garder le texte actuel, sauf si Vital demande de l'aligner sur l'angle « Notre histoire » (doc § 5.2).

### T9 · Imaginez et Tarifs (gardés) · [x]
- **Fait :** CTA d'Imaginez et des 3 plans remplacés par « Planifier une démo ». Les libellés des plans (`plan.cta`) viennent de `components/landing/pricing-section.tsx`, non modifié : le texte est fixé côté v2.
- **Fichier :** `sections.tsx` (`Imagine`, `Pricing`). Design et contenu gardés.
- Remplacer les libellés de CTA par « Planifier une démo ».

### T10 · « Nous contacter » et modale démo « ticket » · [x]
- **Fait :**
  - `demo-modal.tsx` a deux modes : `open({ mode: "contact" })` ouvre « Nous contacter » (sujet Commercial ou Support, nom, e-mail, organisation facultative, message). La nav et le menu mobile l'utilisent.
  - Modale en une colonne : talon « N° B-042 · DÉMO » (« N° C-017 · CONTACT » en mode contact), ligne de déchirure avec encoches, champs en lignes à étiquettes mono, un seul écran. À l'envoi, tampon « RÉSERVÉ » (« TRANSMIS » en contact).
  - Contact : schéma `contactRequestSchema` dans `lib/demo-request.ts`, même route `/api/demo-request` avec `kind: "contact"`. Le payload du webhook porte `kind` (« demo » ou « contact »).
- **« Nous contacter » (doc § 1) :** accès direct au formulaire de contact commercial ou support. Réutiliser `demo-modal.tsx` avec un mode `contact` (moins de champs, sujet Commercial ou Support) plutôt que dupliquer.
- **Refonte de la modale démo, déjà validée :**
  - une colonne, un talon perforé « N° B-042 · DÉMO » en haut ;
  - les champs en lignes, avec des étiquettes en mono ;
  - un seul écran au lieu des 3 étapes ;
  - à l'envoi, un tampon « RÉSERVÉ » qui claque.
  - Garder la validation `lib/demo-request` et la route `/api/demo-request`.
  - Titre de la modale aligné sur « Planifier une démo ».
- **Rappel :** `DEMO_REQUEST_WEBHOOK_URL` n'est pas configuré, l'API répond 202 sans livrer la demande.

### T11 · CTA final et pied de page · [x]
- **Fait :**
  - CTA final : « Planifier une démo » et « Nous contacter » (modale en mode contact), à la place de « Demander une démo » et du lien mailto.
  - Pied de page en 4 colonnes après la marque : Solutions, Fonctionnalités, Ressources, Contact. Les modules viennent de `features-data.ts` (nouveau, à compléter par T6).
  - Ressources (Q2) : « À propos » et « Notre histoire » pointent vers `/ressources#a-propos` et `/ressources#notre-histoire` (page à créer en T12), FAQ vers `#faq`. Les liens `/solutions/…` et `/fonctionnalites/…` mènent à des 404 jusqu'à T12.
  - Tablette et mobile : la marque sur toute la largeur, les colonnes de liens par deux.
- **Fichier :** `sections.tsx` (`Closing`, `Footer`).
- **Colonnes du pied de page :**
  - Solutions (les 6 secteurs → `/solutions/<slug>`) ;
  - Fonctionnalités (les 7 modules → `/fonctionnalites/<slug>`) ;
  - Ressources (À propos, Notre histoire, FAQ) ;
  - Contact.
- **CTA final :** « Planifier une démo » et « Nous contacter ».

### T12 · Pages de détail (phase suivante, hors landing) · [x]
- `/solutions/[slug]` pour les 6 secteurs, avec le contenu du doc § 3.
- `/fonctionnalites/[slug]` pour les 7 modules, avec le doc § 4 et les images.
- Ressources (selon Q2) : À propos (§ 5.1), Notre histoire (§ 5.2), FAQ (§ 5.3).
- Réutiliser le shell v2 (`app/(landing)/layout.tsx`, nav, pied de page, maillage) et la même grammaire visuelle.
- **Design validé par Vital :**
  - Secteur : en-tête (ligne de fait mono, titre avec un mot surligné, lieux en mono, « Planifier une démo », téléphone avec un ticket du secteur) ; défi qui s'allume mot à mot ; apports en lignes numérotées façon ticket, reliées aux modules ; cartes des modules utilisés ; bloc § 3.7 ; liens vers les autres secteurs.
  - Module : en-tête (nom, sous-titre) ; capture dans son cadre avec la mise au point animée (écran gris sans image) ; capacités ; secteurs qui l'utilisent ; autres modules ; « Planifier une démo ».
  - Ressources : page de lecture, `#a-propos`, `#notre-histoire` et `#faq` (la FAQ quitte la landing, demande de Vital).
- **Sous-tâches** (un commit par sous-tâche) :
  - **T12a · Shell partagé · [x]** Déplacer `MotionRoot`, `.t2`, `DemoRequestProvider`, maillage, barre de progression, nav, pied de page et `ToTop` de `page.tsx` vers `layout.tsx`. Hors de `/`, les ancres de la nav et du pied de page deviennent `/#…` et la marque pointe vers `/`. Le suivi de la section active ne tourne que sur `/`.
  - **T12b · Gabarit secteur + prototype Banques & Microfinance · [x] (à relire par Vital)** Route `solutions/[slug]` (`generateStaticParams`, `dynamicParams = false` pour une vraie 404, `generateMetadata` par secteur). Données à ajouter dans `solutions-data.ts` : liste complète des lieux (§ 3), module lié à chaque apport (à valider). Texte du bloc § 3.7. La modale démo s'ouvre avec le secteur présélectionné (`demoSector`). **Point de validation : Vital relit la page sur localhost.**
  - **T12c · Les 5 autres secteurs · [x] (liens apport → module à valider)** Données seulement, même gabarit. Relire chaque ticket et sa série. Workforce n'est relié à aucun apport pour l'instant.
  - **T12d · Gabarit module + 7 modules · [x] (texte à valider, captures à venir)** Route `fonctionnalites/[slug]`. Le doc § 4 donne deux lignes par module : texte enrichi rédigé à partir de ces lignes, marqué « à valider ». Secteurs liés déduits du lien apport → module de T12b. Captures quand Vital les fournit.
    - Fait : `module-page.tsx` + `module-page.css`, texte dans `features-data.ts` (`detail` : `intro`, `capabilities`), secteurs par `solutionsUsing` (`solutions-data.ts`). Cadre et mise au point repris de `features.tsx` (`Frame`, `Screen`, `useFocus`), écran gris tant que `image` manque.
    - Workforce n'est relié à aucun apport : le bloc « Secteurs » est masqué sur sa page.
    - Captures reçues (zip de Vital) pour Visitor Management, Workforce, Bornes physiques et Appointments & Slots, dans `public/landing-v2/modules/`. Zones calées sur chaque image (en % de l'image).
    - Page module : la capture est jouée comme un tutoriel en deux étapes (doigt ou curseur qui touche l'élément, mise au point, bulle « Étape n / 2 » avec le point du doc, barre d'étapes cliquable). Geste propre : cloche (visiteurs), pastille seuil dépassé puis agent réaffecté (Workforce), ticket papier qui sort de la borne (Bornes).
    - Analytics : le tableau de bord direction codé (`admin-screen.tsx`) à la place d'une capture, sur la landing et sur sa page.
    - Bornes : cadre passé en tablette durcie en paysage, sur pied avec imprimante.
    - Queue Engine retiré de la section Fonctionnalités de la landing (l'Écosystème l'explique) ; sa page reste, liée depuis les secteurs et le pied de page.
    - Reste : capture de Queue Management (écran gris en attendant).
  - **T12e · Ressources · [x] (texte et informations facultatives à valider)** Route `ressources`. Texte rédigé à partir des angles et messages clés des § 5.1 et 5.2, marqué « à valider ».
    - Fait : `resources-page.tsx` + `resources-page.css`, texte dans `resources-data.ts`. En-tête avec sommaire, À propos (texte, fiche, deux piliers), Notre histoire (fil qui se remplit au défilement, 4 étapes), FAQ déplacée de la landing, appel final.
    - Informations facultatives, provisoires, à corriger par Vital dans `resources-data.ts` : `companyFacts` (Fondée 2025, Siège Bujumbura, Marchés Burundi · RDC, Plateformes) et les repères `when` de l'histoire (remplaçables par des années). Supprimer une ligne de `companyFacts` la retire de la page.
    - Nav : « Ressources » pointe vers `/ressources` et reste allumé sur la page. Pied de page : À propos, Notre histoire et FAQ vers les ancres de `/ressources`.
  - **T12f · Vérification · [x]** `tsc`, `next build` (14 pages générées), tous les liens du pied de page et de la nav répondent, mobile, `prefers-reduced-motion`. Mettre à jour `NOTES.md`.
    - Fait : `tsc` et `next build` passent. 15 pages vitrine générées (accueil, 6 secteurs, 7 modules, `/ressources`). Sur `next start` : les 14 liens de la nav et du pied de page répondent 200, les ancres existent, un slug inconnu répond 404. Pas de débordement à 412 px. Mouvement réduit : le tutoriel n'avance plus seul, le fil de l'histoire est plein. Console propre.
    - Titre « Appointments & Slots » : correct dans le navigateur. Le « &amp; » vu plus tôt venait de l'affichage des sorties de commande, pas du site.

### T13 · Passe finale · [ ]
- Relire toute la page pour la cohérence : « Planifier une démo » partout, séries de tickets, noms des modules, ancres de la nav.
- Supprimer `noindex` quand la v2 remplacera `/` (sur décision de Vital).
- Mettre à jour `NOTES.md`.
