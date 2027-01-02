# TONDE Web Admin — Charte Design de Référence « Mote Clean × TONDE »

> **Version 1.2 — 31 décembre 2026, mise à jour 2 janvier 2027 (carte `/dashboard` rétablie + pages 3 `/agents`, 4 `/locations` et 5 `/analytics`) — Branche `admin_design`** *(révision fidélité exemplaire Mote : angles droits 4–5px, surfaces blanches continues sans cartes englobantes, en-têtes de drawers/modèles exacts, badges sans fond, scrollbar custom · `/queue` v1.2 validée, passe `/dashboard` « Aperçu » spécifiée au §8.2 et §13.6)*
> **Statut : DOCUMENT DE RÉFÉRENCE OBLIGATOIRE — SOURCE DE VÉRITÉ UX/UI DU DASHBOARD ADMIN**
> Décideur produit : Vital (Tech Lead) · Direction visuelle validée par le propriétaire du projet à partir de 4 captures « Mote ».

---

## 0. PROTOCOLE DE LECTURE OBLIGATOIRE (POUR TOUT AGENT IA / DEV)

**Avant d'écrire, modifier ou auditer le moindre écran du Dashboard Admin (`app/(dashboard)/**` ou ses composants) :**

1. **Lire intégralement ce fichier** (`docs/design/ADMIN_DASHBOARD_DESIGN.md`).
2. **Ouvrir visuellement au moins les images pertinentes** parmi les 4 captures sources, versionnées dans `docs/design/references/` :
   - `docs/design/references/mote-04-orders-rail-bulkbar.png` → **référence maîtresse** (vue d'ensemble équilibrée : sidebar, titre, pills, tableau, rail droit, mini-carte flottante, barre bulk).
   - `docs/design/references/mote-01-orders-quick-preview.png` → variante collage, mini-carte flottante compacte à header sombre.
   - `docs/design/references/mote-02-order-drawer-slideover.png` → drawer latéral droit pleine hauteur, bouton noir avec raccourci, key-value en 2 colonnes, bloc carte (`Delivery`).
   - `docs/design/references/mote-03-inventory-kpis-drawer.png` → bandeau de 3 gros KPI sans boîtes, tabs vues (`All` bloc noir rectangulaire `rounded-[4px]`), drawer avec header empilé (`↗ ×` nus au-dessus du titre 22px bold sur 3 lignes, `Edit ⌘E` noir + `Print`/`Duplicate` gris clair `soft` + `⋯` inline, `Product info` key-value + vignette 56px à droite + courbe minimaliste + switch `Compare to period`).
3. **Respecter la règle absolue de migration : PAGE PAR PAGE.**
   - ❌ **Jamais** de refonte massive de toutes les pages en un seul commit.
   - ❌ **Jamais** toucher au design du site public / landing (`app/(landing)`, `components/landing*`, tokens landing).
   - ✅ On livre **une page pilote à la fois**, validée visuellement (capture navigateur) avant d'enchainer sur la suivante.
4. Ne pas confondre les règles de ce document avec celles de la landing v2 (`Sora` + boutons indigo `rounded-full` géants sur fond sombre) ni avec l'ancien skill « Dark Fintech 100 % sombre » : **le Dashboard Admin adopte ici le workspace clair à sidebar sombre des images, avec NOS couleurs TONDE** (décision explicite du propriétaire : *« TU GARDES NOS PROPRES COULEURS À NOUS MAIS LA TYPO ET LE UX/UI RESSEMBLERONT À CE QUE TU VOIS SUR LES IMAGES »*).

### 0.1 RÈGLE D'OR v1.2 — CE QUI FAIT LE VRAI VISUEL DES 4 IMAGES (NON NÉGOCIABLE)

Retour explicite du propriétaire sur le pilote v1.1 : *« Les contours du site sont trop arrondis, pourtant ceux des images que je t'ai donnés ne le sont pas. Même les modèles ne respectent pas le header que je vois sur ces images là. »* En relisant au pixel près les 4 captures, voici les **6 lois visuelles** qui priment sur toute habitude « card UI » ou ancienne règle 12px :

1. **Angles courts et nets : `rounded-[4px]` partout (4px) à `rounded-[5px]` (5px) max.** ❌ `rounded-xl` (12px), `rounded-lg` (8px), `rounded-md` (6px sur des boutons/cartes) sont **interdits** dans l'admin. Les **seules** choses rondes (`rounded-full`) du dashboard sont : **les Filter Pills** (`Service ⌄`, `Priorité ⌄`, `Tous les filtres ⌄`), **les avatars de personnes**, et les pastilles/barres de progression fines. Même le tab de vue actif (`Tous` / `All`) est un **rectangle noir `rounded-[4px]`**, pas une capsule pilule. La bulk bar est un **rectangle noir `rounded-[4px]`**, pas une capsule.
2. **Le workspace est UNE surface blanche continue (`<main>` en `bg-white`).** Pas de fond gris `#F7F8FA` autour des cartes. **Le tableau de données n'a NI bordure englobante NI rayon NI fond de carte séparé** : ses en-têtes (`th` gris 12px) reposent directement sur le blanc avec un filet bas `#E5E8EF`, et les lignes sont séparées par des filets `#EEF1F6`. De même, **le rail droit et le bandeau KPI (`KpiStrip`) ne sont PAS enfermés dans des boîtes bordées** (rail séparé du tableau par un simple filet vertical `border-l border-[#EEF1F6] pl-5` et des filets horizontaux internes). Les cartes bordées `rounded-[4px]` ne s'emploient que pour des objets réellement autonomes en grille (carte d'un guichet en vue « Guichets », option radio de formulaire, miniature Leaflet).
3. **Statuts = pastille 6px (ou petite coche/croix 11px) + texte coloré SANS FOND PILULE.** Comme `✓ Paid` (vert) et `✕ Cancelled` (rose sourd) sur les images : aucun fond teinté à 10 % autour des statuts (`En attente`, `Appelé`, `En service`…). La couleur est portée par la pastille et le texte (`#92400E`, `#0E7490`, `#047857`, `#475569`, `#BE123C`, `#C2410C`), `font-medium text-[12px]`. (Exception tolérée hors badges : le tag compteur `1` à l'intérieur d'une Filter Pill active reste un carré noir `rounded-[3px]`.)
4. **En-tête du Drawer latéral = exactement images 2 & 3 (`Order #4567` et `Stihl TS 800…`), angles `0px` (docké plein écran) :**
   - Tout en haut à droite, **AVANT** le titre : `↗` (`ArrowUpRight` ou `Minimize2` si agrandi) et `×` **nus, sans boîte de bouton autour** (`p-1 text-[#475569] hover:text-brand-soil`, gap `gap-2`).
   - En dessous : **très grand titre noir gras** `text-[22px] font-bold leading-[1.18] tracking-[-0.03em]` qui prend toute la largeur et peut passer sur 2–3 lignes.
   - En dessous : badges pastille+texte (espacés `gap-3`) + sous-titre gris discret `text-[12px] text-[#64708A]`.
   - En dessous : **rangée d'actions compacte** : bouton noir `primary` avec chip raccourci `kbd` (`Appeler [A]`), puis boutons secondaires **`soft` gris clair plein sans bordure** (`bg-[#F3F4F6] text-brand-soil hover:bg-[#E8EAEF]` — comme `Print` et `Duplicate` sur l'image 2/3, pas de gros rectangles outline blancs), et le `⋯` **juste à côté d'eux (`ml-1`), jamais poussé à l'extrême droite par `ml-auto`**.
   - **Séparateur filet `border-b border-[#EEF1F6]`**, puis **onglets soulignés dans le corps** avec compteur gris façon `Order items 2` (`Parcours 2` · `Chronologie 1`), actif `border-b-2 border-[#0B0F17] font-semibold`, inactif `border-transparent text-[#64708A]`. **Pas de barre de pied `footer` avec raccourcis** sur le drawer ticket.
5. **En-tête et pied de la Quick-Preview = exactement images 1 & 4 :**
   - `w-[320px]`, coins **`rounded-[5px]`** (presque carrés), ombre fine et nette (pas un halo énorme), header Midnight **fin** (`px-3 py-2`, icône document/carré `size={12}` + `Ticket B-042` en `text-[12px] font-semibold`, à droite icônes **`↗`/`⊡` et `×` nues**).
   - Corps compact `p-3` (`px-3.5 py-3`) : 3 lignes d'infos à icônes grises foncées (`size={12} text-[#475569]`), onglets soulignés `text-[11.5px]`, items avec **miniatures carrées `h-7 w-7 rounded-[3px]`**, ligne `Total :` / durée en gras.
   - **Pied : 4 actions nues texte + icône réparties sur toute la largeur (`justify-between`)** exactement comme `↑ Export  ⧉ Duplicate  🖨 Print  ⋯` : `Appeler` (ou `Terminer`), `Transférer`, `Imprimer` (`Printer`), et `⋯` à l'extrême droite — en `text-[11px] font-semibold text-brand-soil`, **sans aucun bouton encadré**.
6. **Modales centrées & Bulk bar & Scrollbars :**
   - **Modales centrées** (`AdminModal`, `⌘K`) : `rounded-[6px]` max, titre `text-[19px] font-bold tracking-[-0.02em]`, bouton `×` **nu** en haut à droite, inputs `h-9 rounded-[4px] border-[#E5E8EF]`, pied `bg-[#FAFAFA]` à filet haut.
   - **Bulk bar** : rectangle noir **`rounded-[4px]` de hauteur ~32px (`h-8`)** : `[× dans un carré gris foncé rounded-[3px]]` + `Sélection` / compteur dans un chip sombre `bg-white/12 rounded-[3px]` + boutons nus texte+icône blancs `h-6 rounded-[3px] text-[11px]` + `⋯` final.
   - **Scrollbars custom OBLIGATOIRES (jamais la barre Windows native grise) :** piste **transparente** (`track` et `corner` à `bg-transparent`), thumb fin arrondi **blanc translucide sur la sidebar sombre** (`rgba(255,255,255,0.30)`, survol `0.50`, largeur `5px`) et **gris-ardoise doux sur les zones blanches** (`rgba(100,112,138,0.25)`, survol `0.4`, largeur `6px`). Implémenté via les constantes partagées `SCROLLBAR_DARK` et `SCROLLBAR_LIGHT` de **`lib/admin-scrollbar.ts`** (variantes arbitraires Tailwind `[&::-webkit-scrollbar…]` uniquement dans Blink), appliquées à `<nav>` de la sidebar, au `<main>` du workspace, au corps des drawers et modales, et aux listes de popovers. **Interdit de poser `scrollbar-width: thin` OU `scrollbar-color` non `auto` sur ces éléments dans Chrome/Edge** : l'un comme l'autre fait ignorer `::-webkit-scrollbar` par Blink (sous Windows ça affiche la barre native grise de 15px). Pour Firefox, `scrollbar-color` est scopé via `@supports (-moz-appearance: none)` uniquement.

---

## 1. LE CONCEPT EN UNE PHRASE

**« La précision chirurgicale et la retenue monochrome de Mote (Linear / Stripe), avec l'identité chromatique TONDE et les vraies données métier de gestion de files d'attente. »**

Ce que l'on prend à Mote (les images) :
- Sidebar très sombre, compacte, avec recherche intégrée en haut, item actif souligné par une tuile d'icône claire, badge rouge de notifications, profil utilisateur en bas.
- Grande surface de travail **claire et silencieuse**, qui commence **directement par le titre de page** (pas de grosse barre d'en-tête blanche encombrée).
- Boutons d'action principaux **noir encre** (`#0B0F17`), secondaires blancs à bordure fine grise, pills de filtres arrondies avec compteur de filtres actifs.
- Tableaux denses et respirants à la fois : texte 13px, en-têtes gris 12px en casse normale, avatars/initiales 24px, codes en chasse fixe discrète, lignes sélectionnées teintées très légèrement, **pas de bordures verticales ni de zébrure**.
- Information hiérarchisée par la **typographie et les filets gris**, jamais par des boîtes imbriquées, des bordures colorées ou des ombres lourdes.
- Inspection d'un élément **sans quitter la liste** : quick-preview flottante à header Midnight, drawer latéral droit riche (onglets, key-value 2 colonnes, mini-courbe), barre d'actions groupées noire flottante en bas.
- Rail d'insights latéral droit : jauge radiale, barre de répartition segmentée, grille de micro-KPI en 2 colonnes, classement top N.

Ce que l'on garde de TONDE (nos couleurs et notre métier) :
- Violet TONDE `#6C47FF`, Cyan TONDE `#00D4FF`, Midnight `#0A0E1A`, Soit/Ink `#0B0F17`, Canvas `#F7F8FA`, Blanc `#FFFFFF`, Emerald `#10B981`, Rose `#F43F5E`.
- Hiérarchie métier `Organization → Branch (Agence) → Service → Counter (Guichet) → Ticket`.
- Indicateurs critiques métier : **AWT** (temps d'attente moyen), **AHT/TMT** (temps moyen de traitement/service), **No-show** (taux d'absence), tickets en attente, guichets actifs, SLA, affluence horaire.
- Statuts officiels (`WAITING`, `CALLED`, `SERVING`, `DONE`, `ABSENT`, `INCOMPLETE`), événements WebSocket immuables, temps réel et résilience offline (« le backend a toujours raison »), RBAC multi-tenant (`org_id` depuis le JWT uniquement), 4 langues (`FR`, `RN`, `SW`, `EN`).

---

## 2. PALETTE & TOKENS DE COULEURS

### 2.1 Piège des noms de tokens existants (IMPORTANT)

Dans `app/globals.css`, les variables `--color-brand-*` ont des **noms historiques trompeurs mais des valeurs TONDE correctes** :

| Classe Tailwind disponible | Valeur réelle | Rôle dans le design « Mote × TONDE » |
|---|---|---|
| `bg-brand-canvas` / `bg-background` | `#F7F8FA` | Réservé aux rares puits secondaires (fond interne Kanban léger, chips neutres) — **PAS** au fond `<main>` en v1.2 |
| `bg-brand-cream` / `bg-card` / `bg-white` | `#FFFFFF` | **Surface continue du workspace `<main>`**, tableau (sans boîte), rail, KPI, drawer, modales, popovers |
| `bg-brand-deep` | `#0A0E1A` | Sidebar, header de la quick-preview, surfaces sombres |
| `text-brand-soil` / `bg-[#0B0F17]` | `#0B0F17` | Texte principal (Ink) **et boutons primaires noirs** |
| `text-brand-forest` / `bg-brand-forest` | `#6C47FF` | **Attention : c'est notre VIOLET**, pas du vert forêt. Accent de marque. |
| `text-brand-leaf` | `#6C47FF` | Alias du violet (identique à `brand-forest`) |
| `text-brand-light` | `#9D8BFF` | Violet clair (accents secondaires sur fond sombre) |
| `bg-brand-sprout` / `text-brand-sprout` | `#00D4FF` | **C'est notre CYAN.** Temps réel, indicateurs live, accent sur fond sombre |
| `bg-brand-green` / `text-[#10B981]` | `#10B981` | Emerald — succès, en service, guichet en ligne |
| `text-brand-terracotta` / `bg-[#F43F5E]` | `#F43F5E` | Rose — erreur, absent, urgence, badge non-lus |
| `border-border` / `border-[#E5E8EF]` | `#E5E8EF` | Bordures standard neutres (gris froid) |
| `bg-muted` / `bg-[#F1F3F7]` | `#F1F3F7` | Fond discret (pills inactives, miniatures, kbd) |
| `text-muted-foreground` / `text-[#64708A]` | `#64708A` | Texte secondaire et métadonnées |

### 2.2 Les 7 règles chromatiques non négociables

1. **Bordures neutres, jamais violettes par défaut.** L'ancien dashboard met `border-brand-forest/10` sur toutes les cartes : cela donne un voile mauve permanent. Chez Mote, toutes les bordures de structure sont des gris neutres (`#E5E8EF` pour les contours, `#EEF1F6` pour les séparateurs de lignes). Le violet n'apparaît sur une bordure que pour un focus, une sélection explicite ou un état actif spécifique.
2. **Bouton primaire = noir encre `#0B0F17`.** Comme les boutons `Import` et `Export` noirs et le bouton `Edit` des images. On ne met pas un gros bouton violet vif partout. Le violet `#6C47FF` sert d'accent : liens, focus ring, switches/cases actives si non noires, jauge, série principale de graphe, badge de filtre.
3. **Cyan `#00D4FF` = accent, jamais texte courant sur fond blanc.** `#00D4FF` sur `#FFFFFF` a un contraste trop faible (~1.9:1). Sur fond clair :
   - utiliser le cyan en **pastille 6px**, point pulsant live, petit carré indicateur ou fond teinté `rgba(0,212,255,0.12)` ;
   - pour du **texte** associé au cyan sur fond clair, utiliser `#0E7490` (cyan foncé lisible) ou `text-brand-soil` ;
   - sur fond sombre (`#0A0E1A`), le texte cyan `#00D4FF` est parfaitement lisible.
4. **Pas de dégradés décoratifs, pas de verre dépoli (`backdrop-blur`) sur les cartes.** Surfaces planes, nettes, opaques. Seule exception : voile de drawer `bg-[#0B0F17]/[0.06]` très léger.
5. **Pas de boîtes englobantes superflues, ombres réservées aux éléments flottants.** Tableau, bandeau KPI et rail droit reposent **directement sur le `<main>` blanc** sans contour externe (juste des filets `#E5E8EF` / `#EEF1F6`). Une éventuelle carte autonome (guichet en grille, bloc analytique) a `rounded-[4px] border border-[#E5E8EF] bg-white` **sans ombre**. Les ombres portées servent uniquement aux popovers, menus, quick-preview, drawer et barre bulk.
6. **Isolation CSS vis-à-vis de la landing.** `app/globals.css` est partagé avec le site public. Pour le dashboard, on utilise **les classes Tailwind existantes + tokens scopés** (ex: variables CSS définies sous une classe wrapper `admin-shell` dans `app/(dashboard)/layout.tsx` ou un fichier CSS importé uniquement par `(dashboard)`). **On ne modifie jamais les valeurs de `:root` de `app/globals.css`**, sinon la landing change de couleurs.
7. **Niveau de couleur dominant : 80 % neutres** (blanc, `#F7F8FA`, `#F1F3F7`, `#E5E8EF`, `#0B0F17`, gris), **15 % couleurs sémantiques** (pastilles de statut, alertes), **5 % accents marque** (violet `#6C47FF`, cyan `#00D4FF`). C'est ce ratio qui rend les captures « propres et pro ».

---

## 3. TYPOGRAPHIE

### 3.1 Familles

- **Texte & UI : `Inter`** — déjà chargée dans `app/layout.tsx` via `next/font/google` avec la variable `--font-inter` et exposée en `font-sans`.
  - Graisses à utiliser : **400 (regular)**, **500 (medium)**, **600 (semibold)**. Le 700/800 est rare et réservé à une valeur exceptionnelle. Chez Mote, les titres et gros chiffres sont en **semibold (600)** avec un chasse-serrée, pas en extra-bold.
  - Chasse et rendu : `antialiased`, `letter-spacing` négatif léger sur les grands titres et chiffres.
  - Ne pas utiliser `font-serif` ni les classes éditoriales de la landing (`display-xl`, `display-lg`, `display-md`, `hero-title`, `kicker`) dans `(dashboard)`.
- **Codes techniques (`B-042`, `BUJ-001`, matricules `AGT-01`, raccourcis `⌘K`) : police monospace**
  - Préféré (conforme au skill TONDE) : `JetBrains Mono` chargée via `next/font/google` dans `app/(dashboard)/layout.tsx` avec la variable `--font-jb-mono`, tailles réduites de 0.5px par rapport au texte voisin (`11.5px`–`12.5px`).
  - Alternative déjà installée dans `package.json` (aucun fetch Google Fonts requis) : `Geist Mono` du paquet `geist`.
  - Les **grands nombres KPI et les durées/montants** (`1 582`, `12m 34s`, `11m 24s`) restent en **Inter avec `tabular-nums`** (exactement comme les `$3,127.00` et `1,582` des captures qui sont en sans-serif chiffres tabulaires).

### 3.2 Échelle typographique officielle (Dashboard uniquement)

| Élément | Classes Tailwind exactes | Notes |
|---|---|---|
| **Titre de page `h1`** (« Files d'attente », « Agences ») | `text-[26px] sm:text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-brand-soil` | Comme `Orders` / `Inventory` (~28–30px, semibold). Jamais 48px. |
| Sous-titre de page (optionnel, 1 ligne max) | `text-[13px] font-normal text-[#64708A]` | Ex: `Agence Siège · Bujumbura · Données en temps réel` |
| **Valeur de KPI héro (strip)** | `text-[28px] sm:text-[30px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil` | Le chiffre est AU-DESSUS du label (style `1,582` image 3) |
| Label de KPI héro | `mt-2 text-[12px] font-normal leading-snug text-[#64708A]` | Ex: `Temps d'attente moyen (AWT)` |
| Titre de drawer (`Dialog.Title`) | `text-[22px] font-bold leading-[1.18] tracking-[-0.03em] text-[#0B0F17]` | **Gras 700** comme `Order #4567` (image 2) et `Stihl TS 800 cut-off…` sur 3 lignes (image 3). Pleine largeur sous la rangée `↗ ×`. |
| Titre de modale centrée | `text-[19px] font-bold leading-snug tracking-[-0.02em] text-brand-soil` | Gras et compact, `×` nue à droite |
| Titre de section dans drawer / panneau (`h2`/`h3`) | `text-[13px] font-bold leading-snug tracking-[-0.01em] text-brand-soil` | Comme `Order items`, `Contacts`, `Product info`, `Sales statistics` (petits titres très nets en gras) |
| **En-tête de colonne de tableau (`th`)** | `text-[12px] font-medium leading-normal text-[#64708A]` (casse normale : `Ticket`, `Visiteur`, `Statut`…) | ❌ **Jamais** `uppercase tracking-[0.16em] text-[10px]` (ancien `.app-table`) |
| **Cellule primaire** (nom, service) | `text-[13px] font-medium text-brand-soil` | Net et lisible |
| Cellule secondaire | `text-[13px] font-normal text-[#334155]` | Texte courant de tableau |
| Cellule meta / ID / date | `text-[12px] font-normal tabular-nums text-[#64708A]` (ID en `font-mono text-[12px]`) | Ex: code agence, heure d'arrivée |
| Chiffre tabulaire de tableau (durée, quantité, %) | `text-[13px] font-medium tabular-nums text-brand-soil` | Durées SLA dépassées : `text-[#BE123C]` |
| Label de bloc du rail droit (`ORDERS STATUS`…) | `text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]` | Seul endroit avec les en-têtes de tableau où le uppercase est autorisé (avec le label sidebar groupe) |
| Texte courant long / description / aide formulaire | `text-[14px] leading-relaxed text-[#475569]` (aide : `text-[12px] text-[#64708A]`) | Textes descriptifs |
| Bouton standard | `text-[12px] font-medium` (ou `text-[13px] font-medium` dans un formulaire) | Raccourci dans bouton noir : chip `kbd` en `text-[10px]` |
| Badge de statut | `text-[12px] font-medium leading-none` (dans tableaux denses : `text-[12px]`) | Pastille 6px ou icône `Check`/`X` 11px + texte coloré, **sans fond** |

> **Arbitrage assumé sur le skill `tonde_web_admin` (qui impose 16px minimum au corps de texte) :** la direction validée par les captures Mote privilégie la densité d'un outil pro (Linear/Stripe) : **données de tableau en 13px**, métadonnées en **12px**, textes longs et descriptions en **14–16px**. Les labels et textes critiques restent contrastés (`#0B0F17` / `#475569` / `#64708A` sur blanc ≥ 4.6:1).

---

## 4. GÉOMÉTRIE, ESPACEMENTS, RAYONS & OMBRES

### 4.1 Dimensions de référence

- **Grille d'espacement :** base 8px (`p-2`=8, `p-4`=16, `p-6`=24, `p-8`=32) ; multiples de 4px autorisés à l'intérieur d'un composant (`gap-1.5`=6, `gap-2.5`=10).
- **Padding de page principal :** `px-4 py-5 sm:px-6 sm:py-6 lg:px-8` (24–32px desktop).
- **Largeur max :** le dashboard utilise toute la largeur disponible (`w-full`), pas de conteneur étroit centré type landing. C'est un outil de travail plein écran.
- **Rayons — Échelle v1.2 stricte (angles courts et droits comme Mote) :**
  - **Défaut universel (boutons, inputs, selects, items de sidebar, onglets de vue actifs, cartes autonomes type guichet/Kanban, vignettes 32px, encadrés carte Leaflet) : `rounded-[4px]` (4px).** ❌ Jamais `rounded-lg`, `rounded-xl`, `rounded-2xl` dans l'admin.
  - **Petits éléments internes (chip `kbd` dans bouton noir, compteur `[3]` dans Filter Pill, vignettes 28px de liste, chip compteur bulk, items à l'intérieur d'un menu) : `rounded-[3px]` (3px).**
  - **Conteneurs flottants (menus déroulants `⋯`, popovers de filtres, notifications, Quick-Preview) : `rounded-[5px]` (5px).**
  - **Modales centrées (`AdminModal`, palette `⌘K`) : `rounded-[6px]` (6px).**
  - **Drawer latéral docké à droite : `0px` (`rounded-none` — pas de classe rounded).** Il touche le haut, le bord droit et le bas de l'écran exactement comme `Order #4567` sur les images 2 et 3. (S'il s'ouvre en modal centré ou flottant non docké : `rounded-[5px]`.)
  - **Seuls `rounded-full` autorisés :** **Filter Pills** (`Service ⌄`, `Type 3`), **avatars de personnes**, pastilles de 6px et fines barres de progression/jauge (`h-1.5`). Le View Tab actif `Tous` est `rounded-[4px]` (bloc noir rectangulaire comme `All` sur image 3), la Bulk bar est `rounded-[4px]`, les badges de statut n'ont pas de fond.
- **Hauteurs :**
  - Ligne de tableau : **44px** (`h-11`, cellules `py-2.5` — en-tête `th` `h-9`), contenu vertical aligné `items-center`.
  - Boutons d'action : `h-7` (`sm` / barre d'outils) à `h-8` (`md` / header de page et actions de drawer — 32px comme `Edit ⌘E` / `Export ⌘E`). Bouton icône seul : `h-7 w-7`.
  - Filter pills : **`h-7` (28px)** `px-2.5` (fines, comme `Type 3`, `Status ⌄` sur l'image 4).
  - Inputs / selects : **`h-8`** (32px) en barre d'outils de liste, **`h-9`** (36px) dans les formulaires de modales/drawers (`MODAL_INPUT_CLASS`).
  - Bulk bar flottante : barre interne de **32px de haut** (`py-1` + boutons internes `h-6`).
  - Sidebar : largeur **248px** déployée (`w-[248px]`), **68px** repliée (`w-[68px]`, rail d'icônes avec tooltips) ; items de navigation **`h-8` (32px)**.
  - Drawer latéral droit : largeur **`450px`** standard (`sm:w-[450px]`), **`620–680px`** en mode agrandi (`expanded`) ; pleine hauteur viewport (`fixed inset-y-0 right-0 z-40`), bord gauche `border-l border-[#E5E8EF]`.
- **Ombres exactes (à réutiliser telles quelles) :**
  - Surfaces posées sur le workspace (tableau, rail, KPI) : **aucune bordure externe, aucune ombre** (filets internes `#EEF1F6` uniquement).
  - Carte autonome en grille (guichet) au repos : aucune ombre, `rounded-[4px] border border-[#E5E8EF] bg-white`.
  - Dropdown / menu contextuel / popover simple : `shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)]` + `border border-[#E5E8EF]` + `rounded-[5px]`.
  - Quick-preview flottante : `shadow-[0_12px_32px_-8px_rgba(10,14,26,0.22)]` + `rounded-[5px]`. Drawer docké : `shadow-[-16px_0_40px_-24px_rgba(10,14,26,0.20)]`.
  - Bulk bar noire : `shadow-[0_12px_32px_-8px_rgba(10,14,26,0.42)]`.

#### 4.1.1 Scrollbars personnalisées (piste transparente, thumb discret — jamais la barre native Windows)

Sous Windows Chrome/Edge, `overflow-y-auto` seul affiche une **barre grise native sans design**. Règle critique Blink (Chrome/Edge ≥ 121, **vérifiée en Chrome headed sous Windows**) : **dès qu'une des deux propriétés standard `scrollbar-width` (≠ `auto`) OU `scrollbar-color` (≠ `auto`) est définie sur l'élément, Blink IGNORE tous les pseudo-éléments `::-webkit-scrollbar`** (retour à la barre native Windows 15px avec flèches). On impose donc via `lib/admin-scrollbar.ts` (constantes `SCROLLBAR_DARK` et `SCROLLBAR_LIGHT` en variantes arbitraires Tailwind, sans toucher `app/globals.css`) :
- **`scrollbar-width` et `scrollbar-color` restent à `auto` sur Chrome/Edge** (ne JAMAIS poser `scrollbar-width: thin` ni `[scrollbar-color:…]` en base sur un conteneur stylé avec `::-webkit-scrollbar`).
- **Piste (`track`) et coin (`corner`) : `background: transparent` partout.**
- **Sur fond sombre (sidebar Midnight) — `SCROLLBAR_DARK` :**
  - Largeur `5px` (`[&::-webkit-scrollbar]:w-[5px]` et `h-[5px]`).
  - Thumb : `background: rgba(255,255,255,0.30)` (`bg-white/30`), `border-radius: 3px`, au survol `rgba(255,255,255,0.50)` (`hover:bg-white/50`).
  - Appliqué sur `<nav className="flex-1 overflow-y-auto overflow-x-hidden …">` de la sidebar.
- **Sur fond clair (`<main>` blanc, corps de drawers, modales, listes de popovers) — `SCROLLBAR_LIGHT` :**
  - Largeur `6px` (`[&::-webkit-scrollbar]:w-[6px]` et `h-[6px]`).
  - Thumb : `rgba(100,112,138,0.25)` (`bg-[#64708A]/25`), `border-radius: 3px`, au survol `bg-[#64708A]/40`.
- **Firefox uniquement** : `scrollbar-color` est fourni dans une variante `@supports (-moz-appearance: none)` (`supports-[-moz-appearance:none]:[scrollbar-color:…]`) afin de ne jamais l'activer dans Blink. (Piège de test : Chrome **headless** force les overlay scrollbars à `0px` de large de layout et ne capture pas les thumbs dans `page.screenshot` — pour vérifier la scrollbar Windows réelle, utiliser Chrome **headed** hors écran `--window-position=2600,100` et contrôler `nav.offsetWidth - nav.clientWidth === 5`.)
- Les barres horizontales secondaires internes à la bulk bar restent masquées (`[scrollbar-width:none]` seul y est admis car aucune scrollbar custom n'y est attendue).

### 4.2 Mouvement & micro-interactions

- Transitions courtes : `transition-colors duration-150` sur boutons, lignes, liens, tabs.
- Entrée de drawer : glissement depuis la droite `duration-200 ease-out` (`translate-x-full → translate-x-0`). Quick-preview : fondu + micro-apparition `opacity-0 scale-[0.98] → opacity-100 scale-100` en 150ms.
- **❌ Aucun `translateY(-2px)` au survol des boutons ou des cartes** (l'ancien `.btn` et `.app-btn` lèvent les éléments : pas dans ce design). Le feedback est un changement de luminosité de fond, et éventuellement `active:scale-[0.99]` très léger sur les boutons primaires.
- `prefers-reduced-motion` respecté pour toutes les animations.

---

## 5. ARCHITECTURE DU SHELL (SIDEBAR + ZONE DE TRAVAIL)

C'est le changement structurel le plus visible par rapport à l'actuel `app/(dashboard)/layout.tsx`.

### 5.1 Ce qui change par rapport à l'ancien layout

- **On supprime la grosse topbar blanche `h-16` encombrée** (`AgencySelector` + `GlobalSearch` + `WsBadge` + cloche + langue + avatar entassés en haut). Sur les 4 images Mote, l'espace de travail commence **directement par le titre « Orders » / « Inventory »**.
- La **recherche globale** descend dans la **sidebar sombre** sous le logo (comme `Search  ⌘F` chez Mote), avec raccourci **`⌘K` / `Ctrl+K`** (ouvre une palette de commandes `cmdk` : rechercher ticket, agent, agence, service + actions rapides).
- Le **profil utilisateur** descend **en bas de la sidebar** (avatar 28px + nom 12px medium blanc + menu `⋯` : Mon compte, Langue `FR / RN / SW / EN`, Documentation API, Déconnexion).
- Le **sélecteur d'organisation / agence** se place dans la **sidebar**, sous la recherche (bloc sombre discret **`rounded-[4px]`** `bg-white/[0.04] border border-white/[0.08]` : nom de l'agence tronqué en 12px medium blanc, code `BUJ-001` en 10px `text-white/40`, chevron `ChevronsUpDown` à droite).
- **Le `<main>` de la zone de travail est `bg-white`** (`#FFFFFF`), `overflow-y-auto overflow-x-clip`, avec `SCROLLBAR_LIGHT` (cf. §4.1.1). Les pages posent directement leur contenu dessus (padding `px-4 py-5 sm:px-6 lg:px-7`).
  - Pour `SUPER_ADMIN` : sélecteur d'organisation PUIS d'agence (« Toutes les agences » possible).
  - Pour `ADMIN_ORG` : sélecteur d'agence (« Toutes les agences de l'organisation » ou agence précise).
  - Pour `SUPERVISEUR` / `ADMIN_AGENCE` / `AGENT` : agence verrouillée ou limitée à son périmètre (pas de sélecteur lui donnant accès à d'autres agences non autorisées).
- Le **statut WebSocket / connexion** devient un indicateur ultra-sobre : point de 6px (`#10B981` En direct, `#F59E0B` Reconnexion, `#F43F5E` Hors ligne) + texte 11px, placé à côté du sélecteur d'agence ou dans le pied de sidebar, qui s'ouvre en popover au clic. Pas de gros badge vert `LIVE` criard en permanence.

### 5.2 Anatomie exacte de la Sidebar (Midnight `#0A0E1A`)

1. **Header (`h-14`, `px-4`, flex items-center justify-between, pas de lourde bordure blanche — juste un filet `border-b border-white/[0.06]` ou espace vide) :**
   - Gauche : logo TONDE (icône 26px) + mot-symbole **`TONDE`** en `Inter text-[15px] font-semibold tracking-[-0.02em] text-white` (pas de serif, pas de sous-titre `QUEUE INTELLIGENCE` en tracking 0.26em). Quand sidebar repliée : icône seule.
   - Droite : bouton collapse `PanelLeftClose` / `PanelLeft` (ou icône `|<` style Mote), `size={15}`, `text-white/40 hover:text-white`, masqué sur mobile (où la sidebar est un tiroir avec voile).
2. **Recherche (`px-3 pt-2 pb-2.5`) :**
   - Bouton façon champ : `flex h-8 w-full items-center gap-2 rounded-[4px] border border-white/[0.07] bg-white/[0.04] px-2.5 text-[12px] text-white/40 hover:bg-white/[0.07] hover:text-white/60`
   - Icône `Search` 13px, texte `Rechercher…`, à droite `<kbd class="ml-auto rounded-[3px] bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/40">⌘K</kbd>`.
3. **Sélecteur d'agence / organisation (`px-3 pb-3`) :** comme décrit au §5.1, en `rounded-[4px]`.
4. **Navigation principale (`px-2.5`, `overflow-y-auto overflow-x-hidden`, `SCROLLBAR_DARK` obligatoire — piste transparente, thumb blanc translucide) :**
   - Labels de groupe optionnels et ultra-discrets : `mb-1.5 mt-5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/30` (`Pilotage`, `Organisation`, `Analyse & système`).
   - Item standard : `group relative flex h-8 items-center gap-2.5 rounded-[4px] px-2.5 text-[12.5px] font-medium text-white/60 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white` avec icône Lucide `size={14}` `strokeWidth={1.8}`.
   - **Item ACTIF (signature Mote vue sur « Orders ») :**
     - Ligne : `bg-white/[0.09] text-white` avec **`rounded-[4px]`** (bloc rectangulaire à coins courts comme sur image 4, pas arrondi à 8–12px).
     - Icône dans une **petite tuile carrée blanche** : `flex h-[18px] w-[18px] items-center justify-center rounded-[3px] bg-white text-brand-deep` (icône `size={11}` `strokeWidth={2.2}` en sombre `#0A0E1A` à l'intérieur), reproduisant fidèlement le marqueur compact des captures 1, 3 et 4.
   - **Badge de droite sur un item :**
     - Compteur live sobre (ex: tickets en attente sur `Files d'attente`) : `ml-auto text-[11px] font-medium tabular-nums text-white/40`.
     - **Badge rouge d'alertes non lues** (comme `Notifications  7` chez Mote) : `ml-auto flex h-[16px] min-w-[16px] items-center justify-center rounded-[4px] bg-[#F43F5E] px-1 text-[10px] font-semibold text-white` (compte des alertes critiques non acquittées — carré arrondi 4px comme sur l'image 4, pas une grosse pilule).
5. **Entrées de navigation — calées sur les 10 routes réelles de `main` et le filtrage par modules (`enabledModules`) :**
   - **Règle obligatoire de visibilité (existante sur `main`) :** chaque entrée porte une clé `module: ModuleId` (`lib/modules.ts`, aligné sur `MODULE_REGISTRY` du backend `app/schemas/rbac.py`). La sidebar filtre exactement comme sur `main` : `navItems.filter((n) => enabledModules.includes(n.module))` en conservant `TondeStoreProvider` et le store de modules. On conserve aussi la compatibilité des rôles (`MODULE_REGISTRY[module].roles`).
   - Groupe `Pilotage` :
     - `Aperçu` → `/dashboard` (`LayoutDashboard`, `module: 'dashboard'`)
     - `Files d'attente` → `/queue` (`ListOrdered`, `module: 'queue'`) — sous-onglets internes « Tickets / Files par service / Guichets »
     - `Réservations` → `/bookings` (`Bookmark` ou `CalendarCheck`, `module: 'bookings'`)
     - `Créneaux` → `/slots` (`CalendarClock`, `module: 'slots'`)
     - `Message salle` → `/broadcast` (`Megaphone`, rattaché à `module: 'queue'` dans `navItems` actuel — conserver ce rattachement sauf décision backend d'ajouter un module `broadcast` au registre)
   - Groupe `Organisation` :
     - `Agences` → `/locations` (`MapPin` ou `Building2`, `module: 'locations'`)
     - `Agents` → `/agents` (`Users`, `module: 'agents'`)
   - Groupe `Analyse & Système` :
     - `Statistiques` → `/analytics` (`BarChart3`, `module: 'analytics'`)
     - `Contrôle d'accès` → `/rbac` (`Shield`, `module: 'rbac'`) — rôles autorisés dans `MODULE_REGISTRY.rbac` (`SUPER_ADMIN`, `ADMIN_ORG` ; masqué pour les autres)
     - `Paramètres` → `/settings` (`Settings` / `Settings2`, `module: 'settings'`)
   - Badge rouge `7` (style Mote) : placé sur l'entrée de notifications si on l'affiche ; en l'absence de route `/notifications` dédiée, les alertes non lues restent accessibles depuis une cloche discrète dans le footer sidebar ou l'onglet Alertes de l'Aperçu — **ne pas créer de lien mort vers une route inexistante** (règle `TACHES.md` W-04).
   - Groupe `Écosystème` (séparé par un espace, liens sortants vers d'autres surfaces) :
     - `Écran salle (TV)` → `/tv` (`Tv`) avec petite icône `ArrowUpRight` 12px `text-white/30` à droite, ouverture nouvel onglet
     - `Application mobile` → `/app` (`Smartphone`) avec `ArrowUpRight`, nouvel onglet
6. **Pied de sidebar (`mt-auto border-t border-white/[0.06] p-3`) :**
   - Ligne statut connexion + mode de données (ex: pastille 6px emerald + `En direct` en `text-[11px] text-white/50` si WebSocket/backend joignable ; à droite mention discrète `Démo` en `text-[10px]` **uniquement si des données de démonstration sont effectivement affichées**). ❌ Ne **jamais** laisser la mention en dur `Données de démonstration — aucun backend connecté` actuelle alors que `slots`, `bookings`, `rbac`, `broadcast` appellent déjà le vrai backend (`TACHES.md` W-01 / W-03).
   - Bouton profil : avatar 28px fond violet doux `bg-brand-forest/30 text-white` (ou fond `#6C47FF`), nom `text-[12px] font-medium text-white` + rôle lisible en dessous (`Admin organisation`, `Superviseur` en `text-[10px] text-white/40` — pas le code brut `ADMIN_ORG` en gros), icône `MoreHorizontal` 14px `text-white/40` à droite. Menu contextuel qui s'ouvre **vers le haut**.

### 5.3 Wireframe du Shell général

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────┐
│ ◈ TONDE            |◀ │  [Contenu de la page active : titre h1 à gauche, boutons d'action à droite]│
│ ┌───────────────────┐ │                                                                      │
│ │ 🔍 Rechercher… ⌘K│ │  Tabs / Filter pills                              [Recherche] [Colonnes]│
│ └───────────────────┘ │  ──────────────────────────────────────────────────────────────────  │
│ ┌───────────────────┐ │  [☑] Ticket   Visiteur          Service      Statut     Attente  ⋯   │
│ │ 🏢 Siège  BUJ-001▾│ │  [ ] B-042    (MN) Marie N.     Ouverture    ● Attente  12:04   ⋯   │
│ └───────────────────┘ │  ...                                                               │
│ PILOTAGE              │  ──────────────────────────────────────────────────────────────────  │
│ ▣ Aperçu              │                                                ┌───────────────────┐ │
│ ▣ Files d'attente 142 │            (liste/tableau principal)           │  ╭──────────╮      │ │
│ ▣ Réservations        │                                                │  ╰──────────╯      │ │
│ ▣ Créneaux            │                                                │  Barre bulk noire  │ │
│ ▣ Message salle       │                                                └───────────────────┘ │
│ ORGANISATION          │                                                (apparaît si sélection)│
│ ▣ Agences             │                                                                      │
│ ▣ Agents              │                                                                      │
│ ANALYSE & SYSTÈME     │                                                                      │
│ ▣ Statistiques        │                                                                      │
│ ▣ Contrôle d'accès    │                                                                      │
│ ▣ Paramètres          │                                                                      │
│ ÉCOSYSTÈME            │                                                                      │
│ ▣ Écran salle (TV)  ↗ │                                                                      │
│ ▣ App mobile        ↗ │                                                                      │
│───────────────────────│                                                                      │
│ ● En direct           │                                                                      │
│ (AV) Administrateur ⋯ │                                                                      │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

---

## 6. COMPOSANTS SIGNATURE (SPECS PRÊTES À CODER)

Tous ces composants vivront dans `components/admin/` (ex: `components/admin/ui/`, `components/admin/tables/`, `components/admin/drawers/`, `components/admin/charts/`), **séparés des composants de la landing** et découpés en fichiers **< 200 lignes** chacun.

### 6.1 Boutons (`AdminButton`)

| Variante | Classes de base + spécifiques | Usage |
|---|---|---|
| **Base commune** | `inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none` — tailles : `sm: h-7 px-2.5 text-[11.5px]`, `md: h-8 px-3 text-[12px]`, `icon: h-7 w-7 p-0` | Tous les boutons (icônes Lucide `size={13}` `strokeWidth={1.8}`) |
| `primary` (noir Ink) | `bg-[#0B0F17] text-white hover:bg-[#1E293B] active:bg-[#0A0E1A]` | Action principale : `+ Créer un ticket`, `Enregistrer`, `Appeler` (avec chip `kbd` `[A]`) |
| `secondary` (outline blanc) | `border border-[#E5E8EF] bg-white text-brand-soil hover:bg-[#F8FAFC] hover:border-[#CBD5E1]` | `Exporter` du header de page, `Annuler` des modales, `Filtrer` |
| `soft` (gris clair plein SANS bordure — signature `Print` / `Duplicate` des images 2 & 3) | `bg-[#F3F4F6] text-brand-soil hover:bg-[#E8EAEF]` | **Boutons secondaires des drawers** (`Transférer`, `Rappeler`, `Priorité`, `Réaffecter`) à côté du bouton noir |
| `ghost` | `text-[#475569] hover:bg-[#F1F3F7] hover:text-brand-soil` | Actions discrètes, `Réinitialiser les filtres` (jamais pour `↗` et `×` du haut de drawer qui sont des boutons nus sans fond de survol carré) |
| `danger` | `bg-[#F3F4F6] text-[#BE123C] hover:bg-[#F43F5E]/[0.10]` (ou plein `bg-[#F43F5E] text-white hover:bg-[#E11D48]` uniquement dans une modale de confirmation finale) | `Fermer` un guichet, `Supprimer` |
| `icon` (bouton icône carré) | Base `h-7 w-7 p-0` + variante (`soft` pour `⋯` des drawers — carré gris clair façon Mote —, `secondary` ou `ghost` ailleurs) | `⋯` (dans la rangée d'actions, en `soft` ou nu `p-1`), actions de tableau |

**Détails signature Mote :**
- Icônes : `lucide-react` en `size={13}` (`strokeWidth={1.8}`). Flèches directionnelles fines : `Download` / `ArrowUpFromLine` (`↑`) pour Exporter.
- **Chip de raccourci clavier intégré dans un bouton noir** (vu sur `Export ⌘E` et `Edit ⌘E` des images 2 et 3) :
  ```tsx
  <kbd className="ml-1 rounded-[3px] bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white/85">A</kbd>
  ```
- **Icônes `↗` et `×` des en-têtes de Drawer et Modales : NUES, sans composant `AdminButton`.** Simple `<button type="button" className="rounded-[3px] p-1 text-[#475569] transition-colors hover:text-[#0B0F17] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30">` (sur Midnight header de quick-preview : `text-white/70 hover:text-white`). Pas de fond gris carré autour d'elles comme sur l'ancien `AdminButton variant="ghost"`.
- Dans le menu `⋯` (dropdown Radix) : fond blanc **`rounded-[5px]`** `border border-[#E5E8EF] p-1 shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)]`, items `flex items-center gap-2.5 rounded-[3px] px-2.5 py-1.5 text-[12px] font-medium text-brand-soil hover:bg-[#F1F3F7]`, raccourci à droite `ml-auto text-[11px] text-[#94A3B8]`, séparateur `my-1 h-px bg-[#EEF1F6]`, item danger `text-[#BE123C] focus:bg-[#F43F5E]/[0.08]`.

### 6.2 En-tête de page, View Tabs et Filter Pills

**Ordre vertical strict sur une page liste :**
1. **Ligne 1 — Titre & actions :** `flex flex-wrap items-center justify-between gap-4` → `h1` (+ sous-titre optionnel en dessous avec `mt-1`) | à droite groupe de boutons `flex items-center gap-2` (ex: `Exporter` secondary, `+ Nouveau…` primary noir).
2. **Ligne 2 — Bandeau KPI (optionnel, ex: Agences, Agents, Inventory-like)** ou **View Tabs + Filter Pills** (ex: Files & Tickets).
3. **Ligne des contrôles de liste** (`mt-5 mb-3 flex flex-wrap items-center justify-between gap-3`) :
   - **À gauche : View Tabs (vues sauvegardées) façon `All  Active  Draft  Archived  +` (image 3) :**
     - Conteneur `flex flex-wrap items-center gap-1`.
     - Tab inactif : **`h-7 rounded-[4px] px-2.5 text-[12px] font-medium text-[#64708A] hover:bg-[#F3F4F6] hover:text-brand-soil transition-colors`** (texte simple sans fond au repos).
     - Tab actif : **`h-7 rounded-[4px] bg-[#0B0F17] px-2.5 text-[12px] font-medium text-white`** — **rectangle à coins de 4px, PAS une pilule `rounded-full`** (regarder `All` sur l'image 3).
     - Compteur dans un tab (optionnel, très discret) : `ml-1.5 tabular-nums text-[11px]` (`text-white/65` si actif, `text-[#94A3B8]` sinon) — ex: `En attente 142`.
     - Bouton `+` (ajouter une vue personnalisée / filtre sauvegardé) : `h-7 w-7 rounded-[4px] text-[#94A3B8] hover:bg-[#F3F4F6] hover:text-brand-soil flex items-center justify-center`.
   - **À droite : Filter Pills + recherche locale + bouton réglage colonnes :**
     - Filter pill (dropdown) — **seul élément de contrôle rond (`rounded-full`)** : `inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition-colors duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30` (`border-[#E5E8EF] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]` au repos) + `ChevronDown size={12} className="text-[#94A3B8]"`.
     - Filter pill **avec filtre actif** : bordure `border-brand-forest/35 bg-brand-forest/[0.03] text-brand-soil` + **petit badge compteur carré noir** exactement comme `Type [3]` sur l'image 4 :
       ```tsx
       <span className="flex h-4 min-w-4 items-center justify-center rounded-[3px] bg-[#0B0F17] px-1 text-[10px] font-semibold leading-none text-white">2</span>
       ```
     - Pill `Tous les filtres` avec icône `SlidersHorizontal` ou `ListFilter` `size={12}` en tête, ouvre un popover `rounded-[5px]` de filtres multicritères.
     - Recherche locale de la table : champ compact **`h-7 w-[200px] rounded-[4px]`** `border border-[#E5E8EF] bg-white pl-7 pr-7 text-[12px]` avec loupe `Search` 12px grise positionnée à gauche (`placeholder="Code, visiteur…"`).
     - Switch de mode d'affichage (`Tableau | Statuts | Guichets`) : conteneur `rounded-[4px] border border-[#E5E8EF] bg-white p-0.5`, boutons internes **`rounded-[3px]` `h-6`** actif `bg-[#0B0F17] text-white` ou `bg-[#F1F3F7] text-brand-soil` (choisir `bg-[#0B0F17] text-white` sobre et cohérent).
     - Si sélection active et qu'on affiche une barre contextuelle en haut (optionnel, l'ancien design linéaire en a une) : garder **la barre noire flottante en bas** comme pattern principal (image 4).

---

### 6.3 Tableaux de données (`AdminDataTable`) — cœur du style Mote

**Conteneur : `<div className="bg-white">` SANS bordure externe, SANS `rounded-*` et SANS ombre** — exactement comme `Orders` sur l'image 4 où le tableau repose directement sur la grande surface blanche. À l'intérieur, wrapper de scroll `<div className="relative overflow-x-auto">` (`relative` obligatoire pour contenir les `sr-only` absolus, cf. §13.3). Lorsque le rail droit est ouvert à côté, il est séparé du tableau par son propre filet vertical `border-l border-[#EEF1F6] pl-5` (`gap-6` entre colonnes).

**Règles de structure :**
- `<table className="w-full border-collapse text-left">`
- `<thead>` : fond transparent/blanc, bordure basse unique **`border-b border-[#E5E8EF]`** (légèrement plus visible que le filet des lignes, comme sur l'image 4).
  - `<th>` : `h-9 px-3 text-left align-middle text-[12px] font-medium text-[#64708A] whitespace-nowrap select-none` (premier `th` checkbox à `pl-3 pr-1`, dernier `th` actions à `pr-3`).
  - Tri sur colonnes triables : bouton transparent avec label + icône `ArrowUpDown` (`size={11} className="shrink-0"`), `text-[#94A3B8] hover:text-brand-soil` au repos, `text-brand-soil` quand trié.
- `<tbody>` :
  - `<tr>` : **`h-11`** `border-b border-[#EEF1F6] transition-colors duration-100 hover:bg-[#F8FAFC]` (pas de zébrure `odd:bg-gray-50` ; sur les dernières lignes un filet bas léger reste acceptable ou `last:border-b-0` avant pagination — choisir `last:border-b-0` quand la pagination a son propre filet).
  - `<tr>` **sélectionnée (checkbox cochée)** : `bg-[#6C47FF]/[0.045] hover:bg-[#6C47FF]/[0.07]` (teinte lavande ultra-douce exactement comme les lignes cochées sur l'image 4).
  - Ligne ouvrant un drawer (élément inspecté actif) : même teinte douce.
  - `<td>` : `px-3 py-2.5 align-middle text-[13px] text-brand-soil` (sur `/queue` où 10 colonnes cohabitent avec le rail ≥1400px, `px-1.5` + `min-w-[760px]` validés au pilote pour que `Arrivée` et `⋯` tiennent sans scroll horizontal à 1440px).
  - Colonnes numériques / montants / durées / % : `text-right tabular-nums` (ou alignées de façon cohérente sur toute la colonne ; ne jamais mélanger gauche/droite d'une colonne à l'autre).
  - Dernière colonne : actions ligne — bouton `⋯` (`MoreHorizontal` 15px) discret `opacity-60 hover:opacity-100 group-hover:opacity-100`, menu dropdown aligné à droite (`align="end"`). **Ne jamais aligner un clic ligne ET des boutons d'action qui se propagent** : utiliser `e.stopPropagation()` sur checkbox et boutons d'action.

**Checkbox :**
- Carré `h-4 w-4 rounded-[4px] border border-[#CBD5E1] bg-white`, checked/indeterminate : `bg-[#0B0F17] border-[#0B0F17] text-white` (noir Ink comme sur les images, coche blanche `size={11}` `strokeWidth={3}`), focus ring violet `focus-visible:ring-2 focus-visible:ring-brand-forest/40`.

**Colonne « entité principale » (équivalent `Customer` avec `EH` + `Esther Howard`) :**
- Conteneur `flex items-center gap-2.5 min-w-0`.
- Avatar `h-6 w-6 shrink-0 rounded-full text-[10px] font-semibold flex items-center justify-center` (initiales en capitales sur fond teinté doux).
- Palette déterministe d'avatars initiales (hash simple du nom → 1 des 6 teintes sobres, texte foncé contrasté, fond 10–14 %) :
  - Violet : fond `#F0ECFF` texte `#5B3DF5`
  - Bleu ciel : fond `#E8F4FD` texte `#0369A1`
  - Menthe : fond `#E6F8F1` texte `#047857`
  - Pêche/ambre : fond `#FDF3E7` texte `#B45309`
  - Rose pâle : fond `#FDECEF` texte `#BE123C`
  - Gris ardoise : fond `#F1F3F7` texte `#475569`
- Texte à droite : nom en `text-[13px] font-medium text-brand-soil truncate` + éventuel sous-texte optionnel (`text-[11px] text-[#64708A]`) uniquement si la densité le permet (sinon sous-texte réservé à la colonne `Agence` ou `Agent`).
- **Cas « visiteur anonyme » (très fréquent chez TONDE : ticket pris à la borne sans nom) :**
  - Ne **jamais** inventer un faux nom ! Afficher une tuile ronde grise neutre avec icône `UserRound` (`size={12} text-[#94A3B8] bg-[#F1F3F7]`) et en label `Visiteur` suivi en gris léger de `(sans nom)` ou simplement `—` si la colonne est `Visiteur`, le code ticket `B-042` étant déjà l'identifiant principal de la ligne. Pour un ticket lié à un rendez-vous ou à l'app mobile avec profil connu : afficher le nom + initiales. C'est l'habillage réaliste de TONDE.

**Colonne codes / IDs (équivalent `#192541` ou `DEF-456-BLU`) :**
- `font-mono text-[12px] text-[#64708A]` pour les codes secondaires (`BUJ-001`, `G-03`), et pour le **code ticket principal** (`B-042`, équivalent de la 1re colonne `#192541`) : `font-mono text-[12px] font-medium text-brand-soil` (ou `text-[#0E7490]` si on veut rappeler le cyan TONDE avec contraste suffisant — choix recommandé : `text-brand-soil font-semibold` en mono, accent cyan sur le point live).

**Pied de tableau (pagination) :**
- `flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1F6] px-1 py-2.5 text-[12px] text-[#64708A]` (posé directement sur le blanc, pas de fond gris ni de boîte).
- Gauche : `Affichage de 1–15 sur 33 tickets` (`tabular-nums` medium sur les chiffres).
- Droite : sélecteur `Lignes` `h-7 rounded-[3px]` discret + boutons précédent/suivant carrés `h-7 w-7 rounded-[3px]` outline `#E5E8EF` (ou ghost nus sans bordure) + `1 / 3` tabulaire. Pagination côté serveur dès le branchement API.

---

### 6.4 Badges de statut & de priorité — pastille 6px (ou ✓/✕) + texte coloré, SANS FOND PILULE (v1.2)

En regardant de près `Status` sur les 4 captures (`✓ Paid` en vert, `✕ Cancelled` en rose sourd, `Paid` / `Refunded` dans le rail), **il n'y a aucune capsule de fond coloré** autour des statuts. On aligne donc la règle TONDE de la pastille sur ce rendu exact :

- **Conteneur :** `inline-flex items-center gap-1.5 text-[12px] font-medium leading-none whitespace-nowrap` — **aucun `rounded-full` de fond, aucun `px-2`, aucun `backgroundColor`** (aucun padding de pilule : le badge commence à la pastille et s'aligne net sur la grille de la colonne !).
- **Pastille :** `<span className="h-1.5 w-1.5 shrink-0 rounded-full" />` (6px) de couleur `dot` (pour `DONE`, pastille `#64708A` + texte `#475569`, ou variante `✓` `Check size={11} strokeWidth={2.5}` vert `#047857` façon `✓ Paid` réservée au statut terminé/confirmé si souhaité — **un seul mapping par écran** ; défaut : pastille 6px uniforme).
- **Texte :** couleur `text` assombrie de la même famille pour un contraste ≥ 4.5:1 sur blanc.

#### Statuts officiels `TicketStatus` (`types/tonde.ts` — ne jamais en inventer côté contrat)

| Statut backend | Label FR | Pastille (`dot`) | Texte (`text`, sans fond) |
|---|---|---|---|
| `WAITING` | En attente | `#D97706` | `#92400E` |
| `CALLED` | Appelé | `#06B6D4` | `#0E7490` |
| `SERVING` | En service | `#10B981` | `#047857` |
| `DONE` | Terminé | `#64708A` | `#475569` |
| `ABSENT` | Absent | `#F43F5E` | `#BE123C` |
| `INCOMPLETE` | Incomplet | `#EA580C` | `#C2410C` |

> Notes UX :
> - `DONE` est volontairement neutre/gris pour ne pas transformer tout l'écran en sapin de Noël ; le vert Emerald met en valeur ce qui **est en train d'être servi activement**. Mapping unique appliqué partout.
> - Un ticket ayant dépassé le **seuil SLA d'attente** tout en restant `WAITING` garde son badge `En attente` (couleur du statut réel), mais sa colonne **Attente** devient `text-[#BE123C] font-semibold` avec une petite icône `AlertTriangle` 12px : on ne ment jamais sur la machine à états du backend.
> - **Statut `TRANSFERRED` et priorités — point d'attention contrat (`TACHES.md` dépendance backend `B-12`) :** ne jamais coder en dur une sémantique divergente du backend : se référer à `types/tonde.ts`, et afficher l'historique `TICKET_TRANSFERRED` comme événement de timeline (`Transféré vers …`) sans casser l'enum officiel.

#### Statuts du Lot B (déjà présents dans `types/tonde.ts` sur `main` — même grammaire pastille 6px + texte foncé, sans fond)

| Domaine / Enum | Valeurs & mapping couleur (pastille → texte foncé, fond toujours transparent) |
|---|---|
| **`BookingStatus`** (`/bookings`) | `pending` **En attente** (`#D97706` → `#92400E`) · `confirmed` **Confirmé** (`#06B6D4` → `#0E7490`) · `completed` **Terminé** (`#10B981` → `#047857`) · `cancelled` **Annulé** (`#64708A` → `#475569`) · `absent` **Absent** (`#F43F5E` → `#BE123C`) |
| **`SlotStatus`** (`/slots`) | `available` **Disponible** (`#10B981` → `#047857`) · `booked` **Réservé** (`#6C47FF` → `#6C47FF`) · `occupied` **Occupé** (`#D97706` → `#92400E`) · `closed` **Fermé** (`#64708A` → `#475569`) — pour `published === false` : simple texte gris `Non publié` (`text-[#64708A] text-[11.5px]`, sans fond pilule) |
| **`SlotRuleType`** (règles T3 `/slots`) | `holiday` **Jour férié** (`#6C47FF` texte) · `closure` **Fermeture exceptionnelle** (`#BE123C`) · `special_hours` **Horaires spéciaux** (`#0E7490`) · `absence` **Absence** (`#92400E`) — actif/inactif via `Active` (`#047857` + pastille emerald) ou `En pause` (`#475569` + pastille grise) selon `is_active` |
| **`BroadcastLevel`** (`/broadcast`) | `info` **Information** (`#0284C7` pastille → `#0369A1`) · `warning` **Attention** (`#D97706` → `#92400E`) · `urgent` **Urgent** (`#F43F5E` → `#BE123C`) — icône `size={12}` associée permise à la place de la pastille |
| **Rôles (`UserRole` sur `/rbac`)** | Libellés humains en français **en texte simple coloré sans pastille ni fond** (`text-[12px] font-medium`) : `SUPER_ADMIN` → `Super admin` (`#0E7490`), `ADMIN_ORG` → `Admin institution` (`#6C47FF`), `ADMIN_AGENCE` → `Admin agence` (`#0369A1`), `SUPERVISEUR` → `Superviseur` (`#0369A1`), `AGENT` → `Agent` (`#047857`), `CLIENT` → `Client` (`#475569`). |
| **Origine d'une réservation (`Booking.origin`)** | Texte discret `text-[12px] text-[#475569]` avec petite icône (`UserCog` pour `staff_created` → `Guichet`, `Smartphone` pour mobile → `Mobile`) — pas de chip colorée. |

#### Priorités (`PriorityLevel` — corrige les couleurs incohérentes de l'ancien code)

L'ancien code mettait `standard` en orange et `priority` en vert, ce qui prêtait à confusion. Nouveau mapping propre :
- `standard` → **Standard** : simple texte `text-[12px] text-[#64708A]` (sans pastille pour ne pas surcharger la colonne — équivalent `Shipping` / `Pickups` en texte simple sur l'image 4 !).
- `priority` → **Prioritaire** : pastille `#6C47FF` + texte `#6C47FF` (sans fond).
- `vip` → **VIP** : pastille `#0284C7` + texte `#0369A1` (sans fond).
- `urgent` → **Urgent** : pastille `#F43F5E` + texte `#BE123C` (sans fond).

#### Statuts Guichet / Agent / Agence (pastille + texte, sans fond)
- `online` / `active` → **En ligne** / **Active** : pastille `#10B981` + texte `#047857`.
- `pause` / `maintenance` → **En pause** / **Maintenance** : pastille `#D97706` + texte `#92400E`.
- `overflow` → **Débordé / Surchargé** : pastille `#F43F5E` + texte `#BE123C`.
- `closed` / `offline` → **Fermé** / **Hors ligne** : pastille `#64708A` + texte `#475569`.
- `disabled` → **Désactivé** : pastille `#F43F5E` + texte `#BE123C` (différencié de `offline` gris).

---

### 6.5 Bandeau KPI horizontal (`KpiStrip`) — style « Inventory » (image 3)

Sur l'image 3, les 3 gros KPI (`1,582` `$1.9M` `6.82`) ne sont **ni enfermés dans des cartes, ni dans un bandeau bordé avec séparateurs verticaux** : ils sont posés **directement sur la surface blanche** avec beaucoup d'espace entre eux.

- Conteneur : **`grid grid-cols-2 gap-x-8 gap-y-5 lg:grid-cols-4` directement sur `<main>` blanc — AUCUNE bordure externe, AUCUN `rounded-*` de boîte, AUCUN `divide-x`**. (Optionnel : un filet bas unique `border-b border-[#EEF1F6] pb-5` sous toute la rangée si un séparateur visuel avec la suite de page est utile.)
- Cellule : **aucun padding de carte** (éventuellement `px-0 py-1`).
  - En haut : valeur `text-[26px] sm:text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil` (avec unité éventuelle `$`/`%` plus petite ou intégrée — comme `$1.9M`).
  - En dessous (`mt-2`) : label `text-[12px] text-[#64708A]`.
  - Troisième ligne (optionnelle, très discrète) : micro-variation `text-[11px] font-medium tabular-nums` en `#047857` si positif (attente en baisse = positif !), `#BE123C` si dégradation, `#64708A` pour variation neutre. **Attention au sens métier** : pour l'AWT, une baisse de temps d'attente est une **bonne nouvelle** (flèche ↓ en vert) !
- Micro-sparkline optionnelle (hauteur 24px, largeur 64px à droite de la valeur sur grands écrans) : ligne fine `strokeWidth={1.5}` sans point ni axe, couleur `#6C47FF` ou `#0B0F17`, sans fond de carte.

---

### 6.6 Le Rail d'Insights droit (« Receipt of goods » → « Synthèse / Supervision »)

C'est un composant phare des images 1 et 4 (`RECEIPT OF GOODS` / `ORDERS STATUS` / `OVERVIEW` / `TOP SELLERS`) : une colonne de droite de **280–300px** qui résume la santé du périmètre sélectionné. Sur l'image 4, ce rail **n'a AUCUNE boîte bordée ni fond distinct** : il est posé sur la même surface blanche que le tableau, simplement séparé de la liste par la mise en page (filet vertical très léger recommandé chez nous pour délimiter proprement la colonne).

- `<aside>` desktop : `hidden w-[300px] shrink-0 min-[1400px]:block border-l border-[#EEF1F6] pl-5` (conteneur flex parent en `gap-6` ou `gap-0` avec `pl-5` du rail — si parent en `gap-6`, `border-l` + `pl-5` donne un filet net à mi-chemin ; garder `gap-6` côté page).
- Contenu (`QueueRailContent` ou équivalent) : `<div>` **sans `rounded-*`, sans `border`, sans `bg-*` de carte, sans `p-4` externe** — uniquement des `<section>` empilées séparées par `border-t border-[#EEF1F6]` (`pt-4` / `pb-4`, première section `pt-0` ou alignée sur le haut du tableau : commencer le label `CAPACITÉ D'ACCUEIL` / `SYNTHÈSE` à la même hauteur que les `th` du tableau ou du titre de bloc).
- Vignettes des `Top services` : carrées `h-8 w-8 rounded-[4px] bg-[#F1F3F7]` (coins 4px, pas 6px). Lignes de la liste de statuts du rail : boutons `rounded-[4px]` (actif `bg-brand-forest/[0.06]`, sinon texte simple).

Contenu adapté à TONDE (exemple Aperçu / Files) :

1. **Bloc 1 — En-tête & Jauge radiale :**
   - En-tête : label gauche `ACTIVITÉ EN DIRECT` (`text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]`) + à droite pastille live 6px emerald animée doucement.
   - **Jauge radiale semi-circulaire** (arc de 180° à 210°, SVG pur ou Recharts `RadialBarChart` très contrôlé, sans dépendance lourde — un petit SVG calculé fait ~40 lignes) :
     - Piste de fond : `stroke="#EEF1F6"` épaisseur `10` `strokeLinecap="round"`.
     - Arc actif : `stroke="#6C47FF"` (**notre violet TONDE** à la place du vert sapin de Mote) épaisseur `10` `strokeLinecap="round"`. Couleur de secours selon seuil si jauge de SLA (ex: > 85 % saturation → `#F43F5E`).
     - Centre de l'arc : grosse valeur `text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-brand-soil` (ex: `142` ou `68 %`) + label dessous `text-[11px] text-[#64708A]` (ex: `en attente` ou `capacité guichets`).
   - Sous la jauge, **2 stats côte à côte en 2 colonnes** (`grid grid-cols-2 gap-3 mt-3`) :
     - Valeur avec petite icône flèche (`ArrowUpRight` / `ArrowDownRight` 12px colorée selon sens) + chiffre `text-[15px] font-semibold tabular-nums text-brand-soil` (ex: `342` servis, `18` absents), label dessous `text-[11px] text-[#64708A]` (`Tickets servis`, `Absences`).

2. **Bloc 2 — `RÉPARTITION DES TICKETS` (équivalent `ORDERS STATUS`) :**
   - Ligne d'en-tête : label gauche `STATUTS DES TICKETS` + dropdown compact texte à droite `Aujourd'hui ⌄` (`text-[11px] font-medium text-brand-soil hover:text-brand-forest`).
   - **Barre segmentée horizontale** (`mt-3 flex h-1.5 w-full gap-[2px] overflow-hidden rounded-full` ou segments arrondis indépendants) : segments proportionnels aux statuts avec leurs couleurs (ambre `WAITING`, cyan `CALLED`, emerald `SERVING`, gris `DONE`, rose `ABSENT`). Tooltip au survol de chaque segment.
   - **Liste des statuts** (`mt-3 space-y-2`) : chaque ligne `flex items-center justify-between text-[12px]` → à gauche `flex items-center gap-2` avec pastille `h-1.5 w-1.5 rounded-full` + label `text-[#475569]` ; à droite `%` en `font-medium tabular-nums text-brand-soil` (ex: `42 %`, `28 %`, `24 %`, `6 %`).

3. **Bloc 3 — `APERÇU` (équivalent `OVERVIEW`) :**
   - En-tête `APERÇU` + dropdown période `Cette semaine ⌄`.
   - **Grille 2 colonnes de micro-KPI** (`mt-3 grid grid-cols-2 gap-x-3 gap-y-4`) : valeur d'abord (`text-[15px] font-semibold tabular-nums text-brand-soil`), label dessous (`mt-0.5 text-[11px] text-[#64708A]`).
     - Valeurs TONDE types : `11m 24s` (`Temps d'attente moyen`), `6m 48s` (`Temps de service`), `4,2 %` (`Taux d'absence`), `3` (`VIP en attente`), `4,6/5` (`Satisfaction`), `94 %` (`SLA respecté`).

4. **Bloc 4 — `SERVICES LES PLUS DEMANDÉS` (équivalent `TOP SELLERS`) :**
   - En-tête `TOP SERVICES` + dropdown `Ce mois ⌄`.
   - Liste de 4 lignes (`mt-3 space-y-3`) : vignette carrée `h-8 w-8 rounded-[4px] bg-[#F1F3F7] flex items-center justify-center` avec icône Lucide du domaine (`Wallet` retrait, `CreditCard` dépôt, `FileText` dossier, `Star` VIP — `size={14} text-[#64708A]`), à droite texte sur 1–2 lignes (`text-[12px] font-medium text-brand-soil leading-tight line-clamp-2` + sous-info optionnelle `text-[11px] text-[#94A3B8]` ex `AWT 9m`), et tout à droite le compteur `text-[13px] font-semibold tabular-nums text-brand-soil` (ex: `86`).

**Responsive du rail droit :**
- ≥ `1400px` (`min-[1400px]` : garantit un espace table restant ≥ 720px une fois sidebar 248px, paddings et rail déduits) : affiché en colonne à droite `hidden min-[1400px]:block w-[300px] shrink-0 border-l border-[#EEF1F6] pl-5`.
- < `1400px` : replié ; un bouton secondary dans la ligne d'outils `Synthèse` (icône `PanelRight`) ouvre ce même contenu dans un **drawer à droite** (ou panneau repliable au-dessus du tableau sur mobile). **Jamais** laisser le rail compresser la table à moins de 720px de large.

---

### 6.7 Les 2 niveaux d'inspection : Quick-Preview vs Drawer (règle claire d'usage)

Les images montrent DEUX formats de fiche flottante. Pour que le UX soit cohérent partout (et non aléatoire), voici **la règle d'usage stricte** :

| Format | Quand l'utiliser | Comportement |
|---|---|---|
| **A. Quick-Preview flottante** (images 1 & 4 : carte `w-[320px]` à header Midnight `Order #4567`) | **Aperçu éclair non bloquant** d'une entité référencée ailleurs : clic sur un numéro de ticket dans une alerte, dans une timeline, dans le tableau d'aperçu du dashboard, clic sur le code ticket d'une carte guichet, ou icône « aperçu rapide ». | Non modal (l'utilisateur peut continuer à cliquer dans la liste ; cliquer une autre ligne met à jour la carte). Positionnée à droite au-dessus du contenu (`fixed right-6 top-6 z-30`). Se ferme par `×`, `Escape` (si aucun drawer/modal ouvert), ou bouton `↗` qui ouvre le Drawer complet. |
| **B. Drawer latéral droit** (images 2 & 3) | **Inspection et action principales** : clic simple sur une ligne de tableau (`/queue`, `/agents`, `/locations`), clic sur « Voir la fiche complète » (`↗` de la Quick-Preview ou menu). | Panneau latéral docké à droite (`rounded-none`), voile léger `bg-[#0B0F17]/[0.06]` cliquable pour fermer. Sur desktop large, la table reste visible derrière à gauche. Fermeture par `×`, `Escape`, clic voile. Bouton `↗` en haut à droite agrandit en mode large (`sm:w-[620px] lg:w-[680px]`). |

#### A. Spec Quick-Preview flottante (calquée au pixel sur images 1 & 4)
- Conteneur : `fixed top-6 right-6 z-30 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[5px] border border-[#E5E8EF] bg-white shadow-[0_12px_32px_-8px_rgba(10,14,26,0.22)]`.
- **Header Midnight fin (`flex items-center justify-between bg-brand-deep px-3 py-2 text-white`)** :
  - Gauche : petite icône `Ticket` (ou `LayoutGrid` / `FileText` style icône page Mote) en `size={12} className="text-white/80"` + titre `text-[12px] font-semibold` (`Ticket ` + code en `font-mono` ou sans-serif sobre — sur Mote `Order #4567` est en sans-serif medium/semibold blanc).
  - Droite : 2 icônes **nues** (`gap-2.5`) : `ArrowUpRight` (ou `Maximize2` `size={13}` — Mote montre une petite icône d'agrandissement `↗`/`⊡` ici) et `X` (`size={13}`), `className="text-white/70 transition-colors hover:text-white cursor-pointer"` avec `aria-label` (« Ouvrir la fiche complète », « Fermer l'aperçu »).
- **Corps (`px-3.5 py-3`) :**
  - Mini-bloc de 3 lignes info compactes avec icônes grises foncées (`UserRound`, `Layers`/`Building2`, `Clock` en `size={12} text-[#475569]`) et texte `text-[12px] font-medium text-brand-soil` à côté (`gap-2`, `space-y-1.5`) ; métadonnées/badges éventuels à droite (`ml-auto`, pastille+texte sans fond).
  - **Onglets soulignés** (`mt-3 flex gap-4 border-b border-[#E5E8EF]`) :
    - Onglet actif : `-mb-px border-b-2 border-[#0B0F17] pb-1.5 text-[11.5px] font-semibold text-brand-soil` (`Parcours`, `Détails`, `Journal` — équivalent `Order items`, `Delivery`, `Docs`).
    - Onglet inactif : `-mb-px border-b-2 border-transparent pb-1.5 text-[11.5px] font-medium text-[#64708A] hover:text-brand-soil`.
  - **Contenu type « Order items » adapté** : chaque item `flex items-start justify-between gap-2.5 py-2` avec **vignette carrée `h-7 w-7 rounded-[3px] bg-[#F1F3F7]`** + icône `size={13}`, bloc central (`text-[11.5px] font-semibold text-brand-soil leading-snug line-clamp-2` + sous-ligne `text-[10.5px] text-[#64708A]` façon `1 ×`), et à droite valeur (`text-[11.5px] font-semibold tabular-nums text-brand-soil`, ex durée ou `1 × $…` → chez nous durée tabulaire ou horaire).
  - **Ligne récapitulative type `Total:`** (`mt-1 flex items-center justify-between border-t border-[#EEF1F6] pt-2`) : label gauche `text-[11.5px] text-[#64708A]` (`Total :` ou `Attente cumulée`) + valeur droite **`text-[12.5px] font-bold tabular-nums text-brand-soil`** (gras marqué comme `$1,927.89` sur l'image 1).
- **Barre d'actions en pied — disposition `justify-between` exacte de `↑ Export  ⧉ Duplicate  🖨 Print  ⋯` :**
  - Conteneur : `flex items-center justify-between gap-2 border-t border-[#EEF1F6] px-3.5 py-2.5` (peut être dans le flux normal sous le corps plutôt que dans un `p-4` — `mt-0` pour coller au bloc comme sur l'image 1/4).
  - **4 emplacements répartis sur toute la largeur :**
    1. Action primaire contextuelle en **lien texte+icône nu** : `Appeler` / `Rappeler` (`BellRing` ou `ArrowUpFromLine` 11px) ou `Terminer` (`CheckCheck`) — `inline-flex items-center gap-1 text-[11px] font-semibold text-brand-soil hover:text-brand-forest cursor-pointer` (**pas de fond noir, pas de bordure**).
    2. `Transférer` (`ArrowRightLeft size={11}`) — même style lien texte+icône (masqué selon RBAC/statut ; si masqué, `justify-between` répartit naturellement les liens restants).
    3. **`Imprimer`** (`Printer size={11}`, appelle `actions.onPrint(ticket)` — équivalent direct de `Print` sur Mote !) — même style lien texte+icône.
    4. `⋯` (`MoreHorizontal size={14}` dans un bouton nu `p-0.5 text-brand-soil hover:text-brand-forest`, `aria-label="Plus d’actions"`) ouvrant `TicketActionMenu` aligné `end` vers le haut (`side="top"` si près du bas — défaut Radix acceptable si non coupé).

#### B. Spec Drawer latéral droit complet — structure exacte des images 2 & 3 (obligatoire pour TOUS les drawers : Ticket, Guichet, Agent, Agence, Réservation…)
- Conteneur : `fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l border-[#E5E8EF] bg-white shadow-[-16px_0_40px_-24px_rgba(10,14,26,0.20)]` (**`rounded-none` — aucune classe rounded sur `Dialog.Content`**) ; largeur `sm:w-[450px]` (`expanded` : `sm:w-[620px] lg:w-[680px]`).
- **Zone d'en-tête fixe (`shrink-0 border-b border-[#EEF1F6] px-5 pt-3.5 pb-0` ou `px-6 pt-4 pb-0`) — ordre vertical strict de haut en bas :**
  1. **Rangée d'icônes tout en haut, alignée à droite, AU-DESSUS du titre (`flex items-center justify-end gap-1.5`) :**
     - Bouton agrandir/réduire (si `onToggleExpand` fourni) : `<button>` **nu** `p-1.5 text-[#334155] hover:text-[#0B0F17] transition-colors cursor-pointer outline-none` avec `ArrowUpRight size={15}` (ou `Minimize2 size={14}` quand `expanded`), `aria-label` et `title` explicites.
     - Bouton fermer (`DialogPrimitive.Close asChild`) : `<button>` **nue** `p-1.5 text-[#334155] hover:text-[#0B0F17] transition-colors cursor-pointer outline-none` avec `X size={16}` `strokeWidth={1.8}`, `aria-label="Fermer le panneau"`.
     - ❌ **Interdit** : mettre ces icônes sur la même ligne que le titre à droite, ou les entourer d'un `AdminButton variant="ghost"` avec fond carré au survol massif. C'est précisément l'écart signalé par le propriétaire (« même les modèles ne respectent pas le header que je vois sur ces images »).
  2. **Titre (`DialogPrimitive.Title`) — pleine largeur sous les icônes (`mt-1.5`) :**
     - `text-[22px] font-bold leading-[1.18] tracking-[-0.03em] text-[#0B0F17]` — **700 gras**, pas 600 ! Doit pouvoir wrapper naturellement sur 2–3 lignes comme `Stihl TS 800 cut-off machine incl. 5x diamond cutting discs` sur l'image 3. Exemples : `Ticket B-042` (ou `B-042` selon domaine — sur `/queue` on garde `Ticket B-042` clair), `Guichet G-03`, nom complet de l'agent ou de l'agence.
  3. **Badges & sous-titre sous le titre :**
     - `badges` (si fourni) : `mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5` (pastille+texte sans fond → l'espacement entre badges est large et aéré comme sur les tableaux Mote).
     - `subtitle` (`DialogPrimitive.Description`) : `mt-1.5 text-[12px] leading-snug text-[#64708A]` (ex `Créé à 09:41 via Borne d'accueil`). Toujours rendre une `Description` (visible ou `sr-only` si absente) pour éviter l'avertissement Radix.
  4. **Rangée de boutons d'action (`headerActions`) — juste sous les badges/sous-titre (`mt-3.5 mb-4 flex flex-wrap items-center gap-1.5`) :**
     - **1er bouton = `AdminButton variant="primary" size="md"` (noir `h-8 rounded-[4px]`)** avec icône `size={13}` à gauche et chip raccourci `kbd` à droite (`shortcut="A"` ou `shortcut="Ctrl+E"`).
     - **Boutons suivants = `AdminButton variant="soft" size="md"` (gris clair `#F3F4F6` sans bordure, `h-8 rounded-[4px]`)** avec petite icône (`Transférer`, `Priorité`, `Rappeler`, `Imprimer`, `Mettre en pause`…). Exactement l'esprit `Print` et `Duplicate` des images 2 & 3 !
     - **Bouton `⋯` immédiatement après ces boutons, sans `ml-auto` ni `<div className="ml-auto">`** : `<AdminButton variant="soft" size="icon" className="w-7" aria-label="Plus d’actions">` (`MoreHorizontal size={14}`) ou `<button>` nu `flex h-8 w-7 items-center justify-center text-brand-soil hover:bg-[#F3F4F6] rounded-[4px]` — sur Mote le `⋯` est un petit `⋯` texte ou carré gris clair collé à droite de `Duplicate` avec ~8–12px d'écart (on peut ajouter `ml-1` sur son wrapper pour cet espacement exact, jamais `ml-auto`).
     - S'il y a **zéro action disponible** (ex: rôle sans droits sur ticket terminé), ne pas rendre de rangée vide.
- **Onglets du drawer (rendus dans l'en-tête via la prop `tabs` d'`AdminDrawer` — style `Order items 2 | Delivery | Docs` de l'image 2) :**
  - Implémenté dans `AdminDrawer` : quand `tabs` est fourni, l'en-tête passe en `pb-0` et rend `<div className="flex gap-5 border-b border-[#EEF1F6]">{tabs}</div>` juste après `headerActions` — un seul filet continu sous toute la zone d'en-tête, sans barre dupliquée dans le corps. Chaque onglet utilise `-mb-px`. Sans `tabs`, l'en-tête garde son `border-b border-[#EEF1F6] pb-4`.
  - Onglet actif : `-mb-px border-b-2 border-[#0B0F17] pb-2.5 text-[12.5px] font-semibold text-brand-soil` ; inactif : `-mb-px border-b-2 border-transparent pb-2.5 text-[12.5px] font-medium text-[#64708A] hover:text-brand-soil`.
  - **Compteur gris à droite du libellé sans fond** (exactement `Order items 2`) : `<span className="ml-1 font-normal text-[#94A3B8]">2</span>` (`Parcours 2`, `Chronologie 1` — sur Ticket les 2 onglets sont **`Parcours`** et **`Chronologie`**, les infos & visiteur étant des sections empilées sous `Parcours` comme `Order items` + `Contacts` sur l'image 2).
  - **Pas de `footer` sur le Drawer Ticket** (Mote n'a pas de barre de pied pleine largeur sur ses drawers — le footer reste réservé aux formulaires d'édition dirty-state explicites comme Permissions Agent §8.3).
- **Corps scrollable (`min-h-0 flex-1 overflow-y-auto px-5 py-5` + `SCROLLBAR_LIGHT` + `cn(SCROLLBAR_LIGHT, ...)`).** Sections séparées par **`space-y-6` et de simples filets fins `border-t border-[#EEF1F6]` (ou `pt-5` au-dessus des sections suivantes)**, jamais par des boîtes grises ou bordées imbriquées :
  - **Liste d'items façon `Order items` → `Parcours` :**
    - Quand le nom est déjà dans l'onglet actif (`Parcours 2`), on peut soit afficher un petit en-tête `h3` `text-[13px] font-bold text-brand-soil` (`Étapes du parcours` ou `Parcours` + compteur `text-[12px] font-normal text-[#94A3B8]` aligné à droite), soit lister directement — garder un `h3` `text-[13px] font-bold` cohérent avec les autres sections (`Informations`, `Visiteur`) donne une belle grille verticale.
    - Lignes `StepRow` : `flex items-start justify-between gap-3 py-2.5` ; vignette **`h-8 w-8 rounded-[4px] bg-[#F1F3F7]`** (icône `size={14} text-[#475569]`), titre `text-[12.5px] font-semibold leading-snug text-brand-soil` (2 lignes max), sous-détail `mt-0.5 text-[11px] text-[#64708A]`, valeur à droite **`text-[12.5px] font-semibold tabular-nums text-brand-soil`** (ou `✓ Fait` vert `#047857` `text-[11.5px]` avec `Check size={12}` — comme le `1 × $1,590.00` de Mote). Pas de `divide-y` marqué entre items (espace blanc suffisant, ou `divide-[#F6F7FA]` ultra-léger).
    - Récapitulatif `Total` en bas : bloc `mt-2 border-t border-[#EEF1F6] pt-3 space-y-1.5` avec ligne secondaire éventuelle (`Temps d'attente` en 12px gris) et ligne totale **`Total :` / `Temps total`** (`text-[12px] font-medium text-[#64708A]` ou `font-semibold text-brand-soil` à gauche, **`text-[13px] font-bold tabular-nums text-brand-soil`** à droite — comme `Total:  $1,927.89`).
  - **Section key-value 2 colonnes (`Informations`, `Visiteur`, `Contacts`, `Product info`) :**
    - Titre **`text-[13px] font-bold text-brand-soil mb-2.5`**.
    - Lignes **`grid grid-cols-[110px_1fr] items-baseline gap-x-4 py-1.5 text-[12px]`** (ou `py-1.5` pour 22–24px de hauteur — compact comme `Customer / Email / Phone` et `SKU / Price / Stock` sur images 2 & 3) : label gauche `text-[#64708A]`, valeur droite **`text-right font-medium text-brand-soil`** (codes en `font-mono text-[11.5px]`, badges `DotBadge` sans fond alignés à droite via `justify-end` ou `inline-flex`).
    - Sous `Seuil SLA` : mini-barre de consommation fine `h-1.5 rounded-full bg-[#F1F3F7]` (`h-1` ou `h-1.5` fine comme `Stock` sur image 3) avec pourcentage tabulaire à droite.
    - Lien `Plus de détails →` (ou `Plus` / `Moins` avec chevron 12px) en bas : `mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-brand-soil hover:text-brand-forest cursor-pointer` (équivalent `More →` de l'image 3).
    - **Avatar/vignette à droite (comme la photo produit de `Product info` sur l'image 3)** : `AvatarInitials size={56} className="rounded-[4px]"` (ou `rounded-[5px]`) — **jamais `rounded-xl`** sur ce bloc photo produit, et non plus `rounded-full` pour l'avatar carré 56px du drawer (les petits avatars ronds de 24px restent `rounded-full`). Si un bloc `Notes` est affiché : fond `#F8FAFC` `rounded-[4px]` (pas `rounded-lg`).
  - **Section Timeline (`Chronologie`)** : titre `text-[13px] font-bold text-brand-soil`, rail vertical `border-l border-[#E5E8EF]` à `pl-4 ml-1.5`, points `h-1.5 w-1.5 rounded-full ring-4 ring-white` sur le rail, libellé métier français `text-[12px] font-medium text-brand-soil` (jamais de code WS brut), sous-détail `text-[11px] text-[#64708A]`, heure `font-mono text-[11px] text-[#64708A]`.
  - **Section Carte (`Localisation`)** : titre `text-[13px] font-bold` + encadré `h-40 rounded-[4px] border border-[#E5E8EF] overflow-hidden` avec carte Leaflet (calque `Delivery` de l'image 2). **La carte Leaflet vit aussi ici (drawer Agence / `/locations`) et sur l'Aperçu depuis la décision propriétaire §13.7.**
  - **Section `Statistiques` (façon `Sales statistics` de l'image 3)** :
    - En-tête : titre `text-[13px] font-bold` à gauche + select période discret `Aujourd'hui ⌄` (`text-[11px] text-[#475569]`) à droite.
    - Courbe minimaliste (hauteur 150–170px) : ligne principale fine (`#0B0F17` dans les drawers façon image 3, ou `#6C47FF`), axes Y quasi masqués (graduations grises `10px`), 3–4 labels X (`10px #94A3B8`), crosshair pointillé au survol. Ligne de comparaison pointillée `#94A3B8`.
    - Sous la courbe, exactement comme `Compare to period  ⚪  2023 ● 2024` de l'image 3 : à gauche label `Comparer à la veille` en `text-[11px] text-[#64708A]` + petit **Switch compact** (`h-4 w-7` fond `#E5E8EF` off, `#0B0F17` on, rondelle blanche) ; à droite légende pastilles 6px (`Hier` `#94A3B8`, `Aujourd'hui` `#0B0F17` ou `#6C47FF`).

#### B bis. Spec Drawer « non-Order-items » (Guichet, Agent, Agence) — même header v1.2, corps adapté sans boîtes imbriquées
- Header identique à la spec B (icônes nues `↗`/`×` au-dessus du titre 22px bold, badges pastille+texte, boutons `primary` noir + `soft` gris clair + `⋯` inline `soft`).
- Dans le corps :
  - **Guichet (`GuichetDrawer`) :** boutons `Appeler le suivant` (`primary`), `Mettre en pause`/`Reprendre` (`soft`), `Réaffecter` (`soft`) ; section `Agent assigné` en **key-value 2 colonnes + avatar 56px `rounded-[4px]` à droite** (façon `Product info` — plus de boîte grise `bg-[#FAFBFC]` encadrée pour l'agent !) ; services couverts en simple texte/liste ou petits tags `rounded-[3px] bg-[#F1F3F7] px-2 py-0.5 text-[11px]` ; section `Ticket en cours` : gros code mono `text-[22px] font-bold` cliquable (ouvre quick-preview) + badge statut + service/visiteur en key-value + liens texte (`Fiche complète →`, `Aperçu rapide`) plutôt qu'une sous-carte bordée ; `File concernée` en liste simple `divide-y divide-[#EEF1F6]` **sans bordure englobante `rounded-xl`** ; `Passages récents` en key-value/lignes fines.
  - **Synthèse compacte (`QueueRailCompactDrawer`) :** réutilise `QueueRailContent` qui est maintenant sans boîte externe — parfait.

### 6.8 Barre d'actions groupées flottante (`BulkActionBar`) — barre noire rectangulaire aux angles courts (image 4 & bandeau bulk en haut de l'image 3)

Quand au moins 1 ligne est cochée dans un tableau, regarder la barre noire en bas de l'image 4 et le zoom en haut à gauche de l'image 3 : c'est **un bloc noir presque carré (`rounded` ~3–4px), bas et compact**, pas une capsule de stade !

- **Positionnement technique :** rendue dans le conteneur scrollable principal : wrapper externe `pointer-events-none sticky bottom-5 z-30 mt-3 flex h-9 items-center justify-center`, barre interne en `pointer-events-auto` (centrée automatiquement sur la zone de contenu sans calculer la largeur de sidebar). Conserver `role="region" aria-label="Actions groupées"` et `aria-label="Annuler la sélection"` sur le bouton `×`.
- **Style de la barre :**
  `pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-[4px] bg-[#0B0F17] px-1.5 py-1 text-white shadow-[0_12px_32px_-8px_rgba(10,14,26,0.42)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`
  (Hauteur résultante ≈ **32px** : `py-1` = 8px + boutons `h-6` = 24px.)
- **Contenu de gauche à droite (exactement `[×] Selected [5] | Export  Print  Duplicate  [⋯]` sur l'image 4) :**
  1. **Bouton croix de désélection :** carré gris foncé aux coins courts : `flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer` avec `X size={12}`.
  2. **Libellé + compteur en chip gris sombre :** `flex items-center gap-1.5 px-1.5 text-[11.5px] whitespace-nowrap text-white/90` → `<span>Sélection</span>` (ou `{n} sélectionnés` — pour coller à Mote `Selected 5` : afficher `Sélection` suivi du chip `<span className="rounded-[3px] bg-white/15 px-1.5 py-0.5 text-[10.5px] font-semibold leading-none text-white">{count}</span>` ; format simple accepté : `{count} sélectionné(s)` où le chiffre est dans le chip sombre `bg-white/15 rounded-[3px]`).
  3. **Séparateur vertical discret :** `mx-1 h-3.5 w-px shrink-0 bg-white/15`.
  4. **Boutons d'action = liens/boutons nus blancs (PAS de pilules `rounded-full`) :**
     `inline-flex h-6 items-center gap-1.5 rounded-[3px] px-2 text-[11.5px] font-medium text-white transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap` avec icône `size={12}` (ex: `ArrowRightLeft` `Transférer`, `Flag` `Priorité`, `BellRing` `Appeler`, `Download` `Exporter` / `ArrowUpFromLine`).
  5. **Bouton `⋯` final :** carré discret à droite comme sur le zoom de l'image 3 : `inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-white/10 text-white hover:bg-white/20 cursor-pointer` (`MoreHorizontal size={13}`) ouvrant le menu (`side="top"`).
- **Responsive mobile :** scroll horizontal interne masqué (`max-w-[calc(100vw-2rem)] overflow-x-auto`).
- **Animation :** apparition douce du bas (`animate-in fade-in-0 slide-in-from-bottom-2 duration-150`).

### 6.9 Graphiques (`Recharts`) — style « Sales statistics » / affluence Mote

- **Couleurs :**
  - Série principale : **Violet `#6C47FF`** (ou Ink `#0B0F17` pour une courbe monochrome pure façon image 3 — choix recommandé : **Ink `#0B0F17`** sur les drawers pour le minimalisme extrême Mote, **Violet `#6C47FF`** sur les grandes vues analytics pour signer TONDE).
  - Série de référence / période précédente / moyenne 7 jours : gris `#94A3B8` ou `#CBD5E1` avec `strokeDasharray="4 4"`.
  - Temps réel / flux entrant : Cyan `#00D4FF` (uniquement en trait épais 2px, jamais en texte).
  - Couleurs sémantiques pour seuils SLA : ligne pointillée de seuil `#F43F5E` (`ReferenceLine stroke="#F43F5E" strokeDasharray="4 4"`, label `Seuil SLA` en 10px `#BE123C`).
- **Grille & axes :** `CartesianGrid vertical={false} stroke="#F1F3F7"` (uniquement quelques lignes horizontales très légères, ou `stroke="none"` dans les petites courbes de drawer) ; `XAxis` et `YAxis` avec `axisLine={false}` `tickLine={false}` `tick={{ fontSize: 11, fill: '#64708A' }}`. Aucun cadre autour du graphe.
- **Lignes :** `type="monotone"` `strokeWidth={2}` `dot={false}` `activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}`.
- **Aires (si utilisées) :** remplissage très léger sous la courbe principale (`fillOpacity` de 0.08 à 0.0 en dégradé vertical subtil du violet vers transparent — le seul dégradé autorisé, car c'est une aire de données).
- **Tooltip :** carte blanche `rounded-[4px] border border-[#E5E8EF] bg-white px-3 py-2 shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)]`, label période `text-[11px] text-[#64708A]` en haut, lignes séries : pastille 6px + nom `text-[12px] text-[#475569]` + valeur en `ml-3 font-semibold tabular-nums text-brand-soil`.
- **Barres :** barres fines arrondies en haut (`radius={[4, 4, 0, 0]}`) couleur violet `#6C47FF` ou gris foncé, barres horizontales pour classements. **Éviter les camemberts / donuts multicolores à 7 parts criardes** ; pour une répartition, préférer la barre segmentée + liste à pourcentages du rail droit.

### 6.10 États de chargement, vide, erreur, offline et temps réel

- **Loading :** **Skeletons** obligatoires (jamais de spinner central bloquant une page de tableau).
  - Lignes de skeleton : **`h-11`** répétées 10–12 fois avec blocs `animate-pulse rounded-[3px] bg-[#F1F3F7]` aux largeurs des colonnes (`w-16`, `w-36`, `w-24`…), séparées par `border-b border-[#EEF1F6]`, posées **directement sur le `<main>` blanc sans boîte bordée** (comme le vrai tableau v1.2), et rail skeleton sans boîte `border-l border-[#EEF1F6] pl-5` à `min-[1400px]:block`. Badges skeleton en petites barres `h-3 w-14 rounded-[3px]` (pas de grosses pilules).
  - KPI strip skeleton : 3–4 blocs `h-7 w-20` + `h-3 w-28` directement sur fond blanc.
  - Drawer ouvert avec détail en cours de chargement : conserver le header du drawer avec le nom connu et skeletoner uniquement le corps.
- **Empty state :** dans le conteneur du tableau (même largeur, min-height 280px, centré, directement sur le blanc) : carré arrondi **`h-10 w-10 rounded-[4px] bg-[#F1F3F7]`** flex items-center justify-center avec icône Lucide `size={18} text-[#94A3B8]`, titre `text-[14px] font-semibold text-brand-soil mt-3` (`Aucun ticket dans cette file`), phrase `text-[13px] text-[#64708A] mt-1 max-w-sm` (`Aucun ticket ne correspond aux filtres sélectionnés pour le moment.`), bouton secondary `mt-4` (`Réinitialiser les filtres` ou action de création pertinente selon RBAC). Illustrations 3D/colorées interdites.
- **Erreur API / réseau :** bloc inline discret dans le tableau : icône `AlertCircle` rose, titre `Impossible de charger les données`, message utilisateur traduit (jamais la stack trace ni `error.message` brute), bouton secondary `Réessayer`. En parallèle, toast `sonner` (style sobre : fond blanc, bordure `#E5E8EF`, icône couleur sémantique, position `bottom-right`).
- **Temps réel WebSocket — le flux qui respecte l'utilisateur :**
  - Correspondance des événements officiels (`WsEventType` immuables) :
    - `TICKET_CREATED` → nouveau ticket en file : incrémente les compteurs en attente, affiche en haut du tableau une **pilule de notification flottante** `+ 3 nouveaux tickets — Afficher` (pilule blanche ou noire compacte `sticky top-3 mx-auto w-fit z-20` style Linear) si l'utilisateur est en train de lire/sélectionner des lignes ou a scrollé ; si la table est en haut et au repos, insertion douce avec surbrillance temporaire `bg-brand-forest/[0.05]` pendant 1,5s. Ne jamais faire sauter la sélection sous la souris.
    - `TICKET_CALLED` → passe en `CALLED` : ligne mise à jour en place (ou retirée de la vue `En attente` avec animation de sortie douce + toast sobre optionnel si action locale), point cyan sur le statut.
    - `TICKET_ABSENT` → statut `ABSENT` + notification discrète dans le centre d'alertes.
    - `TICKET_TRANSFERRED` → mise à jour du service/guichet cible + entrée ajoutée à la `Chronologie` ouverte dans le drawer en temps réel (si le drawer est ouvert sur ce ticket).
    - `QUEUE_UPDATE` → rafraîchissement silencieux des compteurs et positions estimées (sans skeleton pleine page !).
    - `GUICHET_STATUS` → pastille du guichet mise à jour + mise à jour du compteur `Guichets actifs` et de la jauge du rail.
    - `AGENT_PAUSE` → statut agent `pause` mis à jour dans la table `/agents` et le drawer.
    - `BROADCAST_MESSAGE` → bannière d'information sobre en haut de la zone de travail (fond `#E8F4FD` / bordure `#BAE6FD` / texte `#0369A1` 13px, bouton `×` pour fermer) si message d'annonce actif.
  - **Connexion dégradée :**
    - `reconnecting` : point ambre + texte `Reconnexion…` dans le pied de sidebar + légère opacité ou badge `Données du HH:MM:SS` à côté du titre live si > 15s sans event.
    - `offline` : bandeau fin non bloquant en haut de la zone principale `bg-[#F59E0B]/10 border-b border-[#F59E0B]/20 text-[#92400E] text-[12px] py-2 px-6 flex items-center gap-2` → `Connexion temps réel interrompue. Les données affichées datent de 14:32:10. Synchronisation automatique dès le retour du réseau.`
    - Philosophie offline-first : **« le backend a toujours raison »** — à la reconnexion, resynchroniser l'état serveur puis rejouer/fusionner les événements ; aucune mutation optimiste définitive non confirmée sans marqueur visuel « en attente de confirmation ».

---

## 7. IMAGINER NOTRE DASHBOARD TONDE DANS CE DESIGN (LE TRADUCTEUR MÉTIER)

Les captures Mote montrent une boutique en ligne (`Orders`, `Inventory`, `Paid`, `SKU`, `Top sellers`). **On ne copie pas les mots ni la logique e-commerce** : on transpose chaque pattern visuel à notre réalité de **gestion de files, d'accueil et de services**.

| Élément visuel Mote | Traduction TONDE concrète | Comment le remplir intelligemment |
|---|---|---|
| `Order #192541` (colonne ID) | **`B-042`** (code public du ticket) | Court, mémorisable, mono 12px semibold Ink. Le vrai UUID reste dans les données, jamais affiché en gros. |
| `Customer` (avatar + nom) | **`Visiteur`** | Nom + initiales pastel si identifié (RDV, app mobile, VIP). Si anonyme (borne sans saisie) : icône neutre + `Anonyme` ou libellé du service (`Client caisse`) — jamais de faux nom généré. |
| `Type` (`Shipping`, `Pickups`) | **`Canal`** (`Borne`, `Mobile`, `Guichet`, `RDV`) ou **`Service`** (`Retrait caisse`, `Ouverture de compte`) | On privilégie **`Service`** en colonne principale ; le canal devient une petite icône 13px grise à côté (`Tablet` pour borne, `Smartphone` pour mobile, `CalendarCheck` pour RDV) avec tooltip. Gain d'info sans ajouter une colonne ! |
| `Status` (`✓ Paid`, `✕ Cancelled`) | **`Statut`** (`En attente`, `Appelé`, `En service`, `Terminé`, `Absent`, `Incomplet`) | **Pastille 6px + texte coloré SANS fond** (§6.4). Option icône `Check` 11px devant `Terminé` façon `✓ Paid` permise si cohérente sur tout l'écran. |
| `Product` (petites miniatures empilées) | **`Services associés`** ou **`Destination`** | Vignettes carrées 20px d'icônes métier + texte du service principal ; s'il y a plusieurs services sur un même dossier/visiteur : 2 petites tuiles empilées + `+2`. |
| `Total` (`$3,127.00`) | **`Attente`** (`12m 04s`) ou **`Durée`** | Colonne alignée à droite en `tabular-nums`, chiffre sombre lisible. C'est notre « métrique clé de ligne » qui remplace le prix. |
| `Date` (`Jun 19`) | **`Arrivée`** (`09:41`) + sous-info ou tooltip (`il y a 12 min`) | Format heure `HH:mm` pour la journée en cours, `31 déc., 09:41` au-delà. |
| `Order items` (liste d'articles + quantité + prix) | **`Parcours du visiteur`** / **`Étapes du ticket`** | Chaque étape = une ligne avec vignette carrée icône, nom du service ou de l'étape sur 2 lignes, `Guichet G-02` en sous-ligne, durée ou horaire à droite. Si un visiteur cumule plusieurs services (ex: `Ouverture de compte` puis `Dépôt initial`), on les liste comme les articles d'une commande ! |
| `Total: $1,927.89` (pied de carte) | **`Temps total passé`** ou **`Temps d'attente cumulé`** | `12m 04s` en gras aligné à droite. Résumé chiffré instantané, exactement au même endroit que le total d'une commande. |
| `Contacts` (key-value `Customer / Email / Phone`) | **`Informations`** (`Visiteur`, `Canal`, `Téléphone`, `N° dossier` si pertinent, `Langue préférée`) | Key-value en 2 colonnes. Téléphone masqué par défaut (`+257 79 •• •• 12`) sauf rôle autorisé (`ADMIN_ORG`, `SUPERVISEUR` sur son périmètre) — respect de la vie privée. `—` si non renseigné. |
| `Delivery` (carte de livraison dans le drawer) | **`Localisation de l'agence`** (carte Leaflet) | Dans le drawer d'une Agence, ou localisation de l'agence du ticket dans l'onglet infos. |
| `Inventory` KPI `1,582` / `1.9M` / `6.82` | **`384`** tickets aujourd'hui / **`11m 24s`** AWT / **`6.82`** tickets par guichet·h (débit) | Les grands chiffres métiers sans boîtes. Le `6.82` de Mote (`Inventory turnover` = rotation de stock) devient notre **productivité / débit de rotation des tickets** ! |
| `Stock: 19` + mini barre | **`Guichets actifs: 6/8`** + mini barre | Capacité disponible de l'agence en temps réel. |
| `SKU: DEF-456-BLU` | **`Code service`** / **`Code agence`** (`BUJ-001`) / **`Matricule`** (`AGT-01`) | Codes techniques en mono discret dans les key-values. |
| Jauge `$2.2m — 242 orders` | **`68 %` capacité utilisée** (ou `142` en attente) | Jauge d'occupation/capacité des guichets de l'agence ou du réseau. |
| Barre `ORDERS STATUS` (`Paid 89%`, `Cancelled 8%`…) | **`STATUTS DES TICKETS`** (`En attente`, `En service`, `Terminés`, `Absents`) | Même visuel à l'identique, vraies proportions TONDE. |
| `OVERVIEW` grille 2×3 | **`APERÇU`** (`AWT`, `AHT/TMT`, `No-show %`, `VIP en attente`, `Satisfaction`, `SLA respecté`) | Nos indicateurs officiels du skill (AWT, AHT, No-show) mis en avant proprement. |
| `TOP SELLERS` | **`TOP SERVICES`** (ou `TOP AGENCES` en vue réseau) | Services les plus demandés (86 tickets, AWT 9m) ou agences les plus sollicitées. |
| Boutons `Import` / `Export` | **`Importer` / `Exporter`** (Excel/PDF des rapports), `+ Nouveau ticket`, `+ Nouvelle agence`, `+ Inviter un agent` | Exports réels préparés pour PDF/Excel (selon dispo libs — voir §9 dépendances). |

### Secteurs & personnalisation TONDE
TONDE cible 6 secteurs (Banques & Microfinance, Hôpitaux & Cliniques, Secteur public, Télécom, Éducation, Automobile). Le **layout Mote reste strictement identique** quelle que soit l'institution ; seuls les **libellés de services** et **icônes** changent selon `Organization.sector` :
- `BANKING` (mock actuel : *Banque de la République* à Bujumbura) : `Retrait caisse`, `Dépôt d'espèces`, `Ouverture de compte`, `Virements`, `Prêts & Crédit`, `VIP Conseil`.
- `HEALTHCARE` : `Consultation générale`, `Urgences`, `Laboratoire`, `Radiologie`, `Caisse & Facturation`, `Pharmacie`.
- `PUBLIC_ADMIN` : `État civil`, `Passeports`, `Permis`, `Fiscalité`, `Renseignements`.
- etc. Les icônes de vignettes viennent d'un petit dictionnaire par type de service (fallback `Layers`).

### Noms réalistes pour nos mocks et aperçus (cohérents avec `store/tonde-store.tsx`)
Utiliser les données existantes du repo pour les exemples et les maquettes : organisation **Banque de la République** (`org-bcb-01`, Burundi, UTC+2) ; agences `BUJ-001` Siège (Boulevard du 1er Novembre), `BUJ-002` Rohero, `GIT-001` Gitega — Centre, `GOM-001` Goma Nord ; responsables comme `Jean-Bosco Ndayishimiye`, `Clarisse Niyonzima` ; agents `Isabelle M.`, `Rodrigue K.`, `Chantal N.`, `Diane U.` ; guichets `G-01` à `G-08` ; tickets `B-042`…`B-057` (ou `T-047` déjà présents — harmoniser sur **un préfixe de file de 1 lettre + 3 chiffres** style `B-042`, cohérent avec l'écran TV et le mobile).

---

## 8. BLUEPRINTS PAGE PAR PAGE (LE CONTENU TONDE QUI HABILLE LE DESIGN)

> **10 routes réelles dans `app/(dashboard)/` sur `origin/main`** (source : `app/(dashboard)/layout.tsx` et `lib/modules.ts`) :
> `/dashboard` (`dashboard`), `/queue` (`queue`), `/slots` (`slots`), `/bookings` (`bookings`), `/broadcast` (`queue`), `/locations` (`locations`), `/agents` (`agents`), `/analytics` (`analytics`), `/settings` (`settings`), `/rbac` (`rbac`).
> Le module `rdv` existe dans `MODULE_REGISTRY` (`Statistiques RDV`, servi par `GET .../rdv/stats` dans `lib/booking-api.ts` sans page dédiée actuellement dans `navItems`) : afficher ses stats dans un bandeau/onglet de `/bookings` plutôt que de créer une route en doublon sans accord.
>
> **Distinction cruciale mock vs API réelle (issue de `TACHES.md`) :**
> - **Pages Lot B DÉJÀ branchées sur l'API réelle :** `/slots` (`slot-api.ts` + `slot-rule-api.ts` + `SlotRulesPanel`), `/bookings` (`booking-api.ts`), `/rbac` (`rbac-api.ts`), `/broadcast` (`broadcast.ts`), et une partie de `/settings` (`tonde-api.ts`).
>   - ⛔ **Interdiction absolue :** lorsqu'on les refond visuellement, **ne jamais remplacer leurs appels API réels par des mocks**, ni supprimer leurs formulaires/validations/mutations fonctionnels. On habille le JSX en réutilisant leurs états, hooks, appels `lib/*-api.ts` et permissions existants. On découpe simplement leurs gros fichiers en sous-composants `< 200 lignes` si nécessaire **sans changer le comportement métier**.
>   - ⚠️ **Blocage connu (`TACHES.md` W-01) :** le login actuel redirige après 1,2 s **sans écrire** `localStorage["tonde:access_token"]` (`sessionToken()`), donc ces pages peuvent recevoir des 401 tant que W-01 n'est pas livrée. Les refontes visuelles doivent gérer proprement cet état 401/erreur réseau (message sobre + lien connexion) sans le masquer par de faux succès.
> - **Pages « cockpit historique » sur données de démo / locales :** `/dashboard`, `/queue`, `/agents` (`lib/landing-demo.ts` ou mocks locaux), et `/analytics` / `/locations` à inventorier (`TACHES.md` W-03 / W-04).
>   - Lors du reskin de ces pages, afficher une **mention `Données de démonstration`** discrète et honnête tant qu'elles ne sont pas branchées (règle `TACHES.md` W-03 : *« Aucune donnée de démonstration n'est présentée comme réelle »*), et isoler les mocks dans un adaptateur pour faciliter W-03 (sans forcément livrer W-01/W-03 dans le chantier design sauf demande explicite).
>
> Règle anti scope-creep : **on ne crée pas de nouvelles routes de premier niveau sans validation de Vital.** Les sous-fonctionnalités s'intègrent en onglets/vues des 10 pages existantes.
>
> **Ordre recommandé de refonte (à valider avec le propriétaire à chaque étape) :**
> **0) Primitives + Shell (filtrage `enabledModules` préservé)** → **1) `/queue` (page pilote visuelle — la plus proche d'« Orders »)** → **2) `/dashboard` (Aperçu avec rail droit)** → **3) `/bookings` ou `/slots` (pour décliner le système sur des pages API réelles Lot B)** → **4) `/agents`** → **5) `/locations`** → **6) `/broadcast`** → **7) `/analytics`** → **8) `/rbac`** → **9) `/settings`**.

### 8.0 Étape préalable : primitives & Shell (sans casser les pages non refondues)
- Créer les composants de `components/admin/` décrits en §6 (avec Storybook-like preview locale ou route temporaire non publique protégée/retirée, ou test direct sur la première page pilote).
- Refondre `app/(dashboard)/layout.tsx` avec la nouvelle Sidebar Midnight (§5) et suppression de la topbar blanche. Vérifier que les 5 autres pages pas encore refondues restent lisibles dans ce nouveau shell pendant la transition (leur fond `bg-brand-canvas` et leurs conteneurs blancs restent compatibles ; on pourra masquer temporairement leurs anciens gros `h1` ou les laisser en attendant leur tour — à valider lors de l'étape pilote).

---

### 8.1 Page 1 — `/queue` : « Files & Tickets » (le calque direct d'« Orders » + « Inventory »)

**C'est la page la plus riche en temps réel.** Elle combine 3 sous-vues via des tabs ou un switch de mode : **Tickets (tableau)** [défaut], **Files par service (colonnes Kanban léger)**, **Guichets (grille supervision)**.

- **En-tête :**
  - Gauche : `h1` **`Files d'attente`** seul, **sans badge/boîte grise `Cockpit`** à côté (comme `Orders` sur l'image 4, le titre se suffit à lui-même) + sous-titre discret en une ligne : `Siège (BUJ-001) · ● Données fictives (Démo)` où la mention `Données fictives (Démo)` est un **bouton texte+pastille ambre SANS bordure pilule ni fond blanc encadré** (`inline-flex items-center gap-1.5 text-[12px] text-[#92400E] hover:underline`, pastille ambre 6px `#F59E0B`, chevron 11px optionnel) ouvrant le popover explicatif W-01/W-03/B-12. Honnêteté W-03 conservée sans ajouter une boîte visuelle.
  - Droite : bouton `secondary` (`h-8 rounded-[4px]` outline fin comme `Export` sur image 4) `Exporter` (dropdown `rounded-[5px]` : CSV vue affichée, CSV tous — `PDF du jour` désactivé tant que jsPDF/serveur non retenu) + bouton `primary` noir `+ Créer un ticket` (selon RBAC `canCreate`).
- **Ligne KPI compacte :** sur `/queue`, les KPI vivent dans le **rail droit repliable** (bouton `Synthèse` `size="sm"`) et on évite de tripler les KPI au-dessus du tableau — comme `Orders` image 4.
- **View Tabs (gauche) :** `Tous` (**bloc noir `rounded-[4px] h-7` actif**) · `En attente 142` · `Appelés` · `En service` · `Terminés` · `Absents` · bouton `+` (`rounded-[4px]`, vues personnalisées : `VIP & urgents`, `SLA dépassé`…).
- **Filter Pills & outils (droite ou ligne dédiée sous les tabs selon largeur) :**
  - `Service ⌄` (multi-select avec compteur noir `[2]` si actif)
  - `Priorité ⌄` (multi-select avec compteur)
  - `Guichet ⌄`
  - `Arrivée ⌄` (`Aujourd'hui`, tranche horaire — équivalent `Order date`)
  - `Tous les filtres ⌄` (icône filtres) : panneau complet (SLA dépassé oui/non, canal Borne/Mobile, statut combinés).
  - Recherche compacte (`B-042`, nom, téléphone).
- **Colonnes du tableau Tickets :**
  1. `[ ]` Checkbox (`w-9`)
  2. **`Ticket`** : code `B-042` en mono 12.5px semibold `text-brand-soil` (+ tout petit point cyan 6px à côté uniquement si événement temps réel tout juste reçu).
  3. **`Visiteur`** : avatar 24px initiales pastel ou icône neutre + nom (`Marie Nkurunziza`) ou `Anonyme` en gris normal (`font-normal text-[#64708A]` pour bien distinguer un anonyme d'une personne identifiée).
  4. **`Service`** : texte 13px `Retrait caisse` (+ icône canal mini discrète à droite au survol ou petite icône fixe `size={12}` grise devant le texte : `Smartphone` / `Tablet`).
  5. **`Priorité`** : badge priorité (§6.4) — `standard` en simple texte gris `Standard` (`text-[12px] text-[#64708A]`), pastille+texte sans fond uniquement sur `Prioritaire`, `VIP`, `Urgent` (calque la colonne `Type` `Shipping` / `Pickups` en texte simple de l'image 4).
  6. **`Statut`** : badge **pastille 6px + texte coloré sans fond** (§6.4).
  7. **`Guichet`** : code mono `G-03` en `text-[12px] text-[#334155]` ou `—` si non assigné.
  8. **`Attente`** (ou `Durée service` selon onglet — colonne adaptative ou deux colonnes `Attente` / `Service` si largeur suffisante) : `12:04` en `text-[13px] font-medium tabular-nums` ; si > seuil SLA : `text-[#BE123C]` + icône alerte.
  9. **`Arrivée`** : `09:41` en `text-[12px] tabular-nums text-[#64708A]`.
  10. **`⋯`** menu ligne (`Appeler` / `Rappeler` si RBAC, `Transférer`, `Changer priorité`, `Marquer absent`, séparateur, `Annuler` en rose).
- **Bulk bar (barre noire rectangulaire `rounded-[4px]` ~32px, spec §6.8)** quand sélection > 0 :
  - Actions visibles : `Transférer` (ouvre popover/drawer de choix service/guichet cible), `Priorité ▴`, `Appeler` (si autorisé par RBAC et cohérent avec le statut `WAITING` — sinon masqué), `Exporter` ; menu `⋯` : `Marquer absents`, `Annuler les tickets`.
  - Toutes les actions groupées envoient de vraies requêtes à l'API (une fois connectée) et s'appuient sur des endpoints validés — si un endpoint de bulk n'existe pas côté FastAPI, **ne pas inventer l'appel silencieusement** : soit boucler proprement sur l'endpoint unitaire existant en limitant la concurrence, soit signaler via `🔗 DÉPENDANCE INTER-COUCHE` à Vital et limiter l'UI le temps de la validation.
- **Drawer Ticket (clic ligne) — calque exact de l'image 2 (`Order #4567`), spec §6.7 B :**
  - Tout en haut à droite : `↗` (agrandir) et `×` **nus au-dessus du titre** ; titre **`Ticket B-042`** en `text-[22px] font-bold` ; dessous badges pastille+texte (`En attente` · `VIP` si non standard) + sous-titre `Créé à 09:41 via Borne d'accueil`.
  - Boutons (`gap-1.5`, `⋯` inline sans `ml-auto`) :
    - `primary` noir `Appeler` avec chip `A` si `WAITING` (ou `Transférer` noir si pas le droit d'appel, ou `Prendre en charge` si `CALLED` avec chip `A`, ou `Terminer` si `SERVING` — raccourci `A` aligné sur le bouton principal actif, §13.2).
    - Boutons **`soft` gris clair sans bordure** : `Rappeler` (si `CALLED` avec droit `canCall`, et porte alors le chip `A` ou non selon règle unique §13.2 — **règle unique retenue : `A` = bouton `Appeler`/`Rappeler` d'appel sonore uniquement**, donc chip `A` sur `Appeler` quand `WAITING` et sur `Rappeler` (`soft`) quand `CALLED`, pas sur `Prendre en charge`/`Terminer` pour éviter toute ambiguïté), `Transférer` (`soft`), `Priorité` (`soft`, menu dropdown `rounded-[5px]`), puis `⋯` en bouton nu ou `soft` carré `h-8 w-7` (`Marquer absent`, `Dossier incomplet`, `Imprimer le ticket`…). Pas de `footer` kbd en bas de drawer.
  - **Onglets soulignés façon `Order items 2` : `Parcours <span gris>N</span>` · `Chronologie <span gris>M</span>`** (plus d'onglet `Détails` séparé — l'onglet `Parcours` empile les 3 sections comme `Order items` + `Contacts` sur l'image 2 !).
  - Onglet `Parcours` (actif par défaut) :
    - Section **`Parcours`** (équivalent `Order items` : étapes avec vignettes `h-8 w-8 rounded-[4px]` et durées à droite) → récapitulatif `Temps d'attente` + **`Temps total` en gras à droite** (ligne `Total`).
    - Filet fin `border-t border-[#EEF1F6]` puis section **`Informations`** (`text-[13px] font-bold`) : key-value 2 colonnes (`Numéro` mono, `Statut` pastille+texte sans fond, `Priorité`, `Agence` `Siège · BUJ-001`, `Service`, `Guichet`, `Agent`, `Canal`, `Position` si connue côté données locales sans prétendre à une position serveur garantie, `Seuil SLA` + mini-barre fine de consommation), lien discret `Plus de détails` / `Moins` (déplie arrivée, premier appel, clôture, notes).
    - Filet fin `border-t border-[#EEF1F6]` puis section **`Visiteur`** (`text-[13px] font-bold`) : key-value 2 colonnes à gauche (`Nom` ou `Non renseigné`, `Téléphone` masqué selon RBAC, `Langue` `Kirundi`/`Français`, `Rendez-vous`) + **avatar carré `56px` `rounded-[4px]` à droite** (façon photo produit de `Product info` image 3). Jamais de faux « historique de visites » non couvert par un contrat API.
  - Onglet `Chronologie` : timeline des événements horodatés traduits en français (rail fin + pastilles 6px).
- **Autres sous-vues de `/queue` (habillées dans la même grammaire v1.2) :**
  - **`Statuts` (colonnes Kanban légères)** : colonnes `rounded-[4px] border border-[#E5E8EF] bg-white` (ou séparées par filets sur blanc — `rounded-[4px]` conservé pour délimiter les colonnes Kanban) côte à côte (`grid-cols-1 md:grid-cols-3 gap-4`), header sobre (pastille 6px + `text-[13px] font-semibold` + compteur carré discret `rounded-[3px] bg-[#F1F3F7] px-1.5 text-[11px]`), cartes ticket **`rounded-[4px] border border-[#E5E8EF] bg-white p-3`** (code mono `B-042` + priorité sans fond, visiteur 12px, ligne bas attente tabulaire + bouton `Suivant`/`Appeler` noir `rounded-[4px]` compact). Aucun fond de colonne pastel criard (fond interne colonne blanc ou `#FAFBFC` ultra léger).
  - **`Guichets` (grille supervision)** : grille `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4` de cartes compactes **`rounded-[4px] border border-[#E5E8EF] bg-white p-4`** (conserver `group cursor-pointer` pour les tests/UX, pas d'ombre, survol `hover:border-[#CBD5E1]` ou `hover:bg-[#FAFBFC]`). Header : code `G-01` mono 13px semibold + badge `En ligne` pastille+texte sans fond ; au centre le ticket en cours en grand chiffre mono `text-[24px] font-semibold` cliquable (ouvre la **Quick-Preview** v1.2) ; ligne du bas agent + bouton `Suivant` noir `rounded-[4px]`. Cliquer la carte ouvre le **drawer du guichet** v1.2.

#### Wireframe `/queue` (tableau + rail repliable ouvert + drawer + bulk bar)

```
Files d’attente                                    [↓ Exporter]  [+ Créer un ticket]
Siège (BUJ-001) · ● Données fictives (Démo) ▾       [Simuler le flux] [Synthèse]

[ Tous ]  En attente 142  Appelés  En service  Terminés  +          [🔍 Code…] (Service ▾) (Priorité ▾) (Tous les filtres ▾)
         └─ bloc noir rounded-[4px]                                  └─ Filter pills seules rondes rounded-full h-7

[ ] Ticket   Visiteur            Service          Priorité   Statut       Attente Arrivée ⋯ │   │ CAPACITÉ D’ACCUEIL
─────────────────────────────────────────────────────────────────────────────────────────── │───│      ╭──────╮  (jauge sans boîte)
[x] B-047    (MN) Marie N.       Ouverture        Standard   ● En attente  12:04   09:41  ⋯ │   │      ╰──────╯
[ ] B-048    (ic) Anonyme        Urgence Méd.     Standard   ● En attente  08:32   09:45  ⋯ │   │ STATUTS DES TICKETS
[x] B-049    (AM) Aline M.       Renseignements   Urgent     ● En service  05:10   09:48  ⋯ │   │ ─────────────────────
[ ] B-050    (ic) Anonyme        Dépôt espèces    Standard   ● Appelé      09:50   09:50  ⋯ │   │ (rail sur le blanc, filet gauche)
   └─ tableau SANS boîte externe, filets #EEF1F6 sur le blanc ─┘
            ┌────────────────────────────────────────────────────┐
            │ [×] Sélection [3] │ ⇄ Transférer  ⚑ Priorité  ↓ Exporter [⋯] │ ← rectangle noir rounded-[4px] (~32px)
            └────────────────────────────────────────────────────┘

Drawer à droite (rounded-none) :
  ────────────────────────────────────────────────────────────────┐
                                                         [↗] [×]  │ ← icônes NUES au-dessus du titre
  Ticket B-047                                                    │ ← text-[22px] font-bold
  ● En attente   VIP                                              │ ← pastille + texte SANS fond
  Créé à 09:41 via Borne d'accueil                                 │
  [🔔 Appeler A] [Transférer] [Priorité] [⋯]                       │ ← noir + soft gris clair + ⋯ inline
  ─────────────────────────────────────────────────────────────── │
  Parcours 2   Chronologie 1                                      │ ← onglets underline, compteur gris
  … items + Total / Informations key-value / Visiteur …           │
```

---

### 8.2 Page 2 — `/dashboard` : « Aperçu » (le calque « Orders + Receipt of goods » de l'image 4 — spec affinée v1.2, validée pour implémentation)

C'est la page qui reproduit **le plus littéralement la composition de l'image 4** : colonne principale riche à gauche + rail de synthèse fixe à droite. Décision propriétaire : *« vas-y pour le dashboard... »* après validation visuelle de `/queue` v1.2 (`3932760`).

- **Réutilisation stricte de l'état & des overlays de session (zéro mock contradictoire) :**
  - Source unique = **`useQueueState(activeBranch, permissions)`** + **`useQueueOverlays(q, activeBranch)`** (mêmes 33 tickets de session `A-043`…, mêmes guichets `G-04` fermé / `G-07` en pause / 6 en ligne, même recalage horaire post-hydratation `rebaseTicketTimestamps`, mêmes règles RBAC et toasts `sonner`). **Supprimer les vieux mocks `T-047`, `142`, `AGT-01` et `LiveCounters` factices.**
  - Overlays montés tels quels via **`<QueueOverlays>`** → `TicketQuickPreview`, `TicketDrawer`, `GuichetDrawer`, `TransferDialog`, `IncompleteDialog` et impression fonctionnent sur `/dashboard` exactement comme sur `/queue` (Quick-Preview masquée dès qu'un drawer s'ouvre, `Escape` ne ferme que la couche supérieure, touche `A` = Appeler/Rappeler selon chip affichée).
  - `saveQueueTicketIndex` est aussi alimenté sur `/dashboard` pour que la recherche ticket de `⌘K` fonctionne depuis l'Aperçu. Simulation automatique d'arrivées (`liveSimEnabled`) **désactivée** sur l'Aperçu : aucun flux automatique ni badge « En direct » mensonger (`W-03` non branché).
- **Layout général :** `<div className="px-4 py-6 sm:px-6 lg:px-7">` puis `mt-5 flex items-start gap-6` → colonne principale `min-w-0 flex-1 space-y-6` (sections posées sur `<main>` blanc, séparées par des filets `border-t border-[#EEF1F6] pt-5` — **aucune carte englobante bordée**) + **rail réutilisé `<QueueRailDesktop>`** (`hidden min-[1400px]:block w-[300px] shrink-0 border-l border-[#EEF1F6] pl-5`) et **`<QueueRailCompactDrawer>`** en `< 1400px`.
- **En-tête de page (`DashboardHeader`) :**
  - `h1` **`Aperçu`** (`text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil` — pas de chip `Cockpit`, pas de `display-md`).
  - Sous-titre (`text-[12px] text-[#64708A]`) : `{activeBranch.name}` + `({activeBranch.code})` en mono + `·` + date du jour (**hydratation-safe** : texte initial fixe `Aujourd’hui` au SSR et 1er rendu client, puis date française complète via `Intl.DateTimeFormat('fr-FR', …)` dans `useEffect`) + `·` + indicateur **`Données fictives (Démo)`** (pastille ambre 6px `#F59E0B` + texte `11.5px` `#92400E` sans fond pilule, ouvrant un Popover Radix `POPOVER_CONTENT_CLASS` `w-[330px] p-4` expliquant `W-01` / `W-03` / `B-12`, texte `Données fictives (Démo)` exact conservé).
  - **Exactement 2 boutons à droite :** `AdminButton variant="secondary" icon={Download}` **`Exporter`** (téléchargement CSV immédiat via `exportTicketsCsv` des lignes actuellement affichées dans la mini-table + toast sobre) et `AdminButton variant="primary" icon={Tv}` **`Écran TV`** (`window.open('/tv', '_blank', 'noopener,noreferrer')` — ouvre `/tv` dans un nouvel onglet). Boutons `h-8 rounded-[4px]`.
- **Ligne d'outils (`mt-5 flex flex-wrap items-center justify-between gap-3`) :**
  - Gauche : micro-indication discrète `Session démo · cliquez un ticket pour l’aperçu rapide` (`text-[11.5px] text-[#94A3B8]`).
  - Droite : `AdminButton variant="secondary" icon={PanelRight}` **`Synthèse`** (`aria-pressed={railOpen}`) : ≥ 1400px bascule l'affichage du rail en colonne (`setRailOpen(v => !v)`), < 1400px ouvre `QueueRailCompactDrawer` (`setRailDrawerOpen(true)`).
- **Colonne principale (haut → bas, `space-y-6`) :**
  1. **`KpiStrip` horizontal (§6.5 — `grid grid-cols-2 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4` directement sur le blanc, AUCUNE boîte, AUCUN `divide-x`)** — valeurs **dérivées de `q.tickets` et `q.guichets`** pour ne jamais contredire le rail ni les lignes (les chiffres de session remplacent les anciens chiffres fictifs isolés `342`/`11m 24s`) :
     - `Tickets servis` → valeur `doneCount` (statut `DONE`) ; sous-info `part des tickets de session` (`{x} % de la session`) ; micro-sparkline SVG 64×24 `stroke="#6C47FF"` `strokeWidth={1.5}` sans axe ni point.
     - `Temps d’attente (AWT)` → valeur `formatDurationFr(avgWait)` calculée avec **la même formule exacte que `QueueRailContent`** ; sous-info `Seuil {sla.maxWaitMinutes} min` + `Objectif tenu` (`#047857`) si `avgWait ≤ seuil`, sinon `Au-dessus du seuil` (`#BE123C`).
     - `Temps de service (AHT)` → valeur `formatDurationFr(avgTmt)` calculée avec **la même formule exacte que `QueueRailContent`** ; sous-info `Objectif ≤ {sla.maxHandleMinutes} min`.
     - `Guichets actifs` → valeur `{onlineCount} / {guichets.length}` (`state === 'online'`, aligné sur le rail) ; sous-info `{pauseCount} en pause · {closedCount} fermé` (`1 en pause · 1 fermé` au chargement).
     - Valeur : `text-[26px] sm:text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil` ; label `mt-2 text-[12px] text-[#64708A]` ; sous-info `mt-1 text-[11px] font-medium tabular-nums`.
  2. **Bloc `Affluence` (section `border-t border-[#EEF1F6] pt-5` sur le blanc, façon `Sales statistics` image 3) :**
     - Header : `h2` **`Affluence`** (`text-[13px] font-bold text-brand-soil`) + mention `Profil de référence (démo)` (`text-[11px] text-[#94A3B8]`) à gauche ; à droite **onglets de période** `Jour` `Semaine` `Mois` (`role="tablist"` `aria-label="Période d’affluence"`, boutons `role="tab"` `aria-selected`, `h-7 rounded-[4px] px-2.5 text-[12px]`, actif `bg-[#F1F3F7] font-semibold text-brand-soil`, inactif `text-[#64708A] hover:text-brand-soil` — défaut `Jour`).
     - Sous-header : total de la série principale en `text-[26px] font-semibold leading-none tabular-nums text-brand-soil` + label `tickets créés` (`ml-2 text-[12px] text-[#64708A]`) à gauche, et `Pic : {label du pic}` (`text-[11px] text-[#94A3B8]`) à droite.
     - **Courbe Recharts hauteur 220px** (`<div className="mt-4 h-[220px] w-full min-w-0">` + `ResponsiveContainer` — jamais de largeur/hauteur nulle) : `ComposedChart` avec `Area` principale violet **`#6C47FF`** `strokeWidth={2}` `type="monotone"` `dot={false}` `activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}` + dégradé vertical 0.08 → 0 (`linearGradient` — seul dégradé autorisé), et `Line` de comparaison **`#94A3B8`** `strokeWidth={1.5}` `strokeDasharray="4 4"` `dot={false}` (rendue uniquement quand le switch de comparaison est actif). `CartesianGrid vertical={false} stroke="#F1F3F7"`, `XAxis`/`YAxis` `axisLine={false} tickLine={false}` `tick={{ fontSize: 11, fill: '#64708A' }}` (`YAxis` `width={30} allowDecimals={false}`). Tooltip custom §6.9 (`rounded-[4px] border border-[#E5E8EF] bg-white px-3 py-2 shadow-…`, label période 11px, lignes pastille 6px + nom 12px + valeur `ml-3 font-semibold tabular-nums`), typé **sans `any`** (type Recharts ou interface structurelle propre).
     - Ligne sous le graphe (`mt-2 flex flex-wrap items-center justify-between gap-3`) : à gauche **switch compact Radix** (`Switch.Root` `h-4 w-7 rounded-full bg-[#E5E8EF] data-[state=checked]:bg-[#0B0F17]`, `Switch.Thumb` `h-3 w-3 translate-x-0.5 rounded-full bg-white data-[state=checked]:translate-x-3.5`, `aria-label` explicite) + label `Comparer à la veille` (Jour) / `Comparer à la semaine précédente` (Semaine) / `Comparer au mois précédent` (Mois) en `text-[11.5px] text-[#64708A]` ; à droite **légende à pastilles 6px** (`#94A3B8` référence, `#6C47FF` période courante, texte `11px` `#64708A`). Switch **activé par défaut** (les deux courbes visibles comme sur l'image de référence).
     - **Provenance des données de la courbe (honnêteté assumée)** : profils horaires/journaliers **déterministes de démonstration** (Jour : `07:00`→`18:00` ; Semaine : `Lun`→`Dim` ; Mois : 30 jours `J1`→`J30` + série de comparaison de la période précédente), car les 33 tickets de session ne couvrent que les ~2 dernières heures. Marqués `Profil de référence (démo)` + couverts par `Données fictives (Démo)` — aucun endpoint ni historique serveur simulé. À brancher plus tard sur l'endpoint d'analytics validé par Vital (dépendance §13.4).
  3. **Grille 2 colonnes (`grid gap-6 lg:grid-cols-2`, englobée dans une section `border-t border-[#EEF1F6] pt-5`) :**
     - **`État des guichets`** (titre honnête plutôt que « Guichets en direct » ; `h2` `text-[13px] font-bold text-brand-soil` + méta `{onlineCount} ouverts sur {total}` en `11px #94A3B8`) : les guichets de l'agence (8 au Siège) en **lignes fines sans cartes colorées** (`flex w-full items-center gap-3 border-b border-[#EEF1F6] py-2.5 last:border-b-0 hover:bg-[#F8FAFC]`, hauteur ~42px) : code mono `G-01` (`w-9 font-mono text-[12px] font-semibold text-brand-soil`) + `GuichetStatusBadge` (pastille 6px + texte, conteneur `w-[80px] shrink-0` pour aligner) + nom agent (`flex-1 truncate text-[12px] text-[#475569]`) + ticket courant mono (`font-mono text-[12px] font-semibold text-brand-soil`, `—` gris clair sinon) + chrono (`w-14 text-right font-mono text-[11.5px] tabular-nums`, `formatElapsed` du temps de service/appel actif, `#BE123C` si dépassement `maxHandleMinutes`). **Clic ligne → `GuichetDrawer`** (en fermant preview/drawer ticket éventuels). Pied : lien `next/link` **`Tous les guichets dans Files →`** vers `/queue` (`text-[12px] font-medium text-brand-soil hover:text-brand-forest`).
     - **`Alertes récentes`** (`h2` `text-[13px] font-bold` + à droite compteur `{n} active(s)` et bouton texte **`Tout marquer lu`** `text-[11.5px]` visible si `n > 0`) : liste d'alertes **dérivées de l'état courant de session** (`buildDashboardAlerts`) — dépassements SLA des tickets `WAITING` (`now - createdAt > maxWaitMinutes`, les plus longs d'abord, pastille rose `#F43F5E`), guichets en pause (pastille ambre `#D97706`), guichets fermés et VIP/urgents en attente (pastille violette `#6C47FF`). Clé stable par alerte (`sla-<id>`, `pause-<id>`, etc.) + masquées localement via `dismissedKeys`. Ligne : pastille 6px + message `text-[12.5px] text-brand-soil line-clamp-2` + temps relatif `il y a X min` (`text-[11px] text-[#94A3B8]`, calculé sur des **deltas** `now - at` donc identique SSR/1er rendu client et invariant au recalage) + bouton d'ignore `×` **frère** du bouton de ligne (`aria-label="Ignorer l’alerte"`, jamais de bouton imbriqué). **Clic alerte ticket → Quick-Preview (`o.handleOpenPreview(ticketId)`) ; clic alerte guichet → `GuichetDrawer`** (arbitrage cohérent §6.7 : la Quick-Preview TONDE est un composant `Ticket <code>`). Après `Tout marquer lu` (ou ignorer de toutes), **empty state §6.10** propre : carré `h-10 w-10 rounded-[4px] bg-[#F1F3F7]` icône `Bell` 18px `#94A3B8`, titre `Aucune alerte active`, phrase discrète. Pied : lien `Ouvrir la page Files →` vers `/queue`.
  4. **Mini-table `File d’attente` (section `border-t border-[#EEF1F6] pt-5`, posée directement sur `<main>` blanc sans boîte) :**
     - Header : `h2` **`File d’attente`** (`text-[13px] font-bold text-brand-soil`) + **chip de filtre de statut** quand `statusFilter !== 'ALL'` (issu du clic sur une ligne de statut du rail : `rounded-[4px] bg-[#F1F3F7] px-2 py-0.5 text-[11.5px]` avec bouton `×` `aria-label="Retirer le filtre de statut"`). À droite : lien `next/link` **`Ouvrir la page Files →`** vers `/queue`.
     - Tableau Mote compact **sans checkboxes**, **5 colonnes exactes** dans l'ordre : **`Ticket`**, **`Service`**, **`Priorité`**, **`Attente`**, **`Statut`**. Scroller interne `<div className="relative overflow-x-auto">` (obligatoire `relative` §13.3) + `<table className="w-full min-w-[480px] border-collapse text-left">` (tient sans scroll interne sur desktop, scroll interne contenu à 390px sans jamais faire déborder `document.documentElement`).
     - En-têtes `h-9 px-1.5 text-[12px] font-medium text-[#64708A]` sur filet `border-b border-[#E5E8EF]` (`first:pl-0` pour aligner le bord gauche sur les autres sections — appliquer `pl-0` au 1er `th` et `pl-1.5` aux autres). Lignes `h-11 cursor-pointer border-b border-[#EEF1F6] last:border-b-0 hover:bg-[#F8FAFC]` (`tabIndex={0}` + activation `Enter` pour le clavier, focus `focus-visible:bg-[#F8FAFC] outline-none`).
     - Cellules : `Ticket` = code `font-mono text-[12.5px] font-semibold text-brand-soil` ; `Service` = `text-[12.5px] text-brand-soil truncate max-w-[180px]` ; `Priorité` = `<PriorityBadge>` (Standard gris simple, non-standard pastille+texte) ; `Attente` = `tabular-nums text-[12.5px]` (`getQueueWaitMs` en attente/clôturé, `getSinceCallMs` pour `CALLED`/`SERVING` comme `/queue`, format `mm:ss` via `formatElapsed` ou `formatDurationFr` — retenir **`formatDurationFr`** ex `13m 00s` / `3m 30s` et `#BE123C font-medium` si dépassement du seuil applicable `maxWaitMinutes` ou `maxHandleMinutes`) ; `Statut` = `<TicketStatusBadge>` (pastille+texte sans fond).
     - **Sélection des lignes :** `statusFilter === 'ALL'` → les **8 prochains tickets à traiter** : `WAITING` triés par `compareCallOrder` d'abord, puis `CALLED`/`SERVING` par `calledAt` croissant. Si `statusFilter !== 'ALL'` → les tickets de ce statut (max 8 ; `WAITING` par `compareCallOrder`, autres par `createdAt` décroissant — tri figé hors `now` comme `/queue` pour ne pas faire sauter les lignes sous la souris).
     - **Clic sur une ligne → `o.handleOpenPreview(t.id)` (Quick-Preview flottante `w-[320px] rounded-[5px]` non modale)** — et non le drawer direct (c'est la règle d'usage §6.7 du dashboard). Le bouton `↗` de la Quick-Preview (`aria-label="Ouvrir la fiche complète"`) ouvre le **`TicketDrawer` complet** (`radius 0px`, `↗ ×` au-dessus du titre 22px bold, onglets `Parcours N` / `Chronologie N`, boutons `primary` + `soft`). Empty state §6.10 dans `<td colSpan={5}>` si le statut filtré n'a plus aucun ticket.
- **Rail droit (`w-[300px]`) :** **réutilisation directe de `QueueRailContent` / `QueueRailDesktop` / `QueueRailCompactDrawer`** (`components/admin/queue/queue-rail.tsx`, déjà v1.2 sans boîte) — il couvre exactement la spec §6.6 (jauge radiale violette « Capacité d’accueil » + 2 stats, « Statuts des tickets » barre segmentée + lignes % cliquables, « Aperçu » grille 2×3 de micro-KPI dérivés, « Top services » 4 lignes vignettes `h-8 w-8 rounded-[4px]`). `activeView={statusFilter}` surligne le statut choisi et `onSelectStatus` fait basculer le filtre local de la mini-table (et referme le drawer `Synthèse` sur petit écran).
- **Carte Leaflet des agences — RÉTABLIE sur l'Aperçu par décision explicite du propriétaire (2 janvier 2027)** : le propriétaire a validé le design de `/dashboard` (`a888710`) et demandé le retour de la carte (*« Il y avait un map d'avant… Si tu peux ajouter le map se serait mieux »*). Cette instruction **prime sur l'ancienne exclusion Leaflet du §8.2** :
  - Position : **section `border-t border-[#EEF1F6] pt-5` placée entre `Affluence` et la grille 2 colonnes `État des guichets` / `Alertes récentes`** (dans la colonne principale, à côté du rail `Synthèse`).
  - En-tête de section : `h2` **`Carte des agences`** (`text-[13px] font-bold text-brand-soil`) + méta `{branches.length} sites · {activeCount} actifs` (`text-[11px] text-[#94A3B8]`) à gauche ; à droite **légende pastilles 6px** (`< 10 min` `#10B981`, `10–20 min` `#D97706`, `> 20 min` `#F43F5E`, `Maintenance` `#64708A`, texte `11px` `#64708A`) + bouton `AdminButton size="sm" variant="secondary" icon={LocateFixed}` **`Recentrer`**.
  - Cadre carte `mt-3 h-[280px] overflow-hidden rounded-[4px] border border-[#E5E8EF] bg-[#F7F8FA]` (rayon `4px` autorisé pour un canevas carte §8.4 — pas de grosse boîte `rounded-xl`). Tuiles OSM désaturées (`grayscale(1) contrast(1.04) brightness(1.03)`), fond `#F7F8FA`.
  - **Données de carte = `branches` de `useTondeStore()`** (les 5 vraies agences du sélecteur : `BUJ-001` Siège, `BUJ-002` Rohero, `GIT-001` Gitega — Centre, `GOM-001` Goma Nord, `NGO-001` Ngozi en maintenance — plus jamais les anciennes villes codées en dur `Buyenzi`/`Kigali` qui contredisaient la sidebar !). Table de correspondance `code → [lat, lng]` locale : `BUJ-001` `[-3.3822, 29.3622]`, `BUJ-002` `[-3.3701, 29.3594]`, `GIT-001` `[-3.4264, 29.9308]`, `GOM-001` `[-1.659, 29.22]`, `NGO-001` `[-2.9075, 29.7945]`. `avgWaitMinutes` / `activeCounters` / `countersCount` / `status` lus sur chaque `Branch`.
  - Marqueurs `CircleMarker` : couleur de remplissage selon l'état (`status === 'maintenance'` → `#64708A` ; sinon selon `avgWaitMinutes` `< 10` emerald / `10–20` ambre / `> 20` rose), **anneau violet `#6C47FF` (`color: '#6C47FF'`, `weight: 2.5`) pour l'agence active** (`activeBranch.id`), `scrollWheelZoom={false}` (jamais de vol de scroll de page) + petits boutons `+` / `−` et `Recentrer` (`fitBounds` des 5 agences, `padding: [36, 36]`, `maxZoom: 8`).
  - **Import obligatoire de `import 'leaflet/dist/leaflet.css'` dans `agency-map-canvas.tsx`** : le CSS officiel vivait dans l'ancien `AgencyMapClient.tsx` supprimé ; sans lui les panes SVG/`.leaflet-tooltip` perdent leur positionnement, `fitBounds` et le hit-testing Leaflet (`_containsPoint`) deviennent faux et les tooltips ne s'ouvrent plus. Les `<style>` locaux ne font que **surcharger** ce CSS officiel, jamais le remplacer.
  - **Déchevauchement des marqueurs proches (Siège `BUJ-001` & Rohero `BUJ-002` à ~1,3 km l'un de l'autre)** : au zoom national (`maxZoom: 8` sur `fitBounds`) ils sont à ~2 px l'un de l'autre → superposition totale et clic impossible sur Rohero. Règle : recalcul des positions **d'affichage** sur `zoomend`/`moveend` (`map.latLngToContainerPoint` / `containerPointToLatLng`) — tout groupe de marqueurs distants de moins de `30px` à l'écran est espacé horizontalement à `30px` d'intervalle autour de son centre, avec un fin tiret de rappel pointillé (`Polyline` `interactive: false`, couleur `#94A3B8`, `weight: 1`, `dashArray: '2 2'`, jamais de classe `.leaflet-interactive` pour ne pas compter comme marqueur) vers la vraie position géographique. Dès que l'utilisateur zoome suffisamment (`distance écran ≥ 30px`), les marqueurs reviennent exactement sur leurs coordonnées réelles.
  - Tooltip Leaflet survol stylé v1.2 via `<style>` local : `border: 1px solid #E5E8EF`, **`border-radius: 5px`**, ombre douce, nom agence `12.5px font-semibold`, code mono + ville `11px #64708A`, lignes `Attente moyenne : 11 min`, `Guichets ouverts : 6/8`, badge `Agence active` violet si `id === activeBranch.id`. **Clic marqueur → `setActiveBranchId(branch.id)` + toast `Agence active : …`** (même effet que le sélecteur de la sidebar — l'Aperçu entier se met à jour).
  - Chargement : `next/dynamic` avec `ssr: false` **uniquement** dans `components/admin/dashboard/dashboard-map.tsx` (`DashboardAgencyMap`), fallback = bloc `h-[280px] animate-pulse rounded-[4px] bg-[#F1F3F7]` (skeleton, pas de spinner). Canevas Leaflet isolé dans `components/admin/dashboard/agency-map-canvas.tsx`. **Supprimer l'ancien fichier non utilisé `app/(dashboard)/dashboard/AgencyMapClient.tsx`.** Mention discrète sous la carte : `Cliquez un marqueur pour changer l’agence active · données locales du store (démo)`.
- **Garde RBAC / module :** `moduleAllowed = enabledModules.includes('dashboard') && MODULE_REGISTRY.dashboard.roles.includes(role)` et `permissions.canViewQueue` ; sinon bloc `Accès restreint` §8.1 (`rounded-[4px] border border-[#E5E8EF]` centré, bouton retour `/queue`). Suspense fallback = `DashboardPageSkeleton` (skeletons sans boîte imitant KPIs + courbe + table + rail, §6.10).

---

### 8.3 Page 3 — `/agents` : « Agents » (calque « Inventory » image 3 + drawer produit — spec affinée v1.2, validée par le feu vert propriétaire du 2 janvier 2027 : *« Va pour la page agent une fois t'as fini »*)

L'ancien `app/(dashboard)/agents/page.tsx` (1377 lignes, mocks purs `MOCK_AGENTS` avec styles inline sombres/arrondis `rounded-xl`/`rounded-lg`/`rounded-md`, boîtes KPI teintées, spinners SVG custom et messages mensongers « PIN hashé (bcrypt) avant d'être stocké en base » / « Réinitialisation envoyée par e-mail ») est **entièrement remplacé**. Aucune API réelle n'est utilisée par cette page sur `main` (0 appel `tondeApi`) → on conserve le modèle de session locale honnête **`Données fictives (Démo)`** (W-03), zéro promesse de persistance ou d'e-mail réel.

- **Garde RBAC / module et périmètre :**
  - `moduleAllowed = enabledModules.includes('agents') && MODULE_REGISTRY.agents.roles.includes(role)` (`MODULE_REGISTRY.agents.roles = ['SUPER_ADMIN', 'ADMIN_ORG', 'ADMIN_AGENCE', 'SUPERVISEUR']` — **`AGENT` n'y a pas droit** : la sidebar masque déjà l'entrée Agents pour `AGENT`, et la page affiche le bloc **`Accès restreint`** v1.2 `rounded-[4px] border border-[#E5E8EF]` avec icône `ShieldAlert` dans carré `bg-[#F1F3F7]` et bouton `primary` retour `Ouvrir Aperçu` vers `/dashboard`).
  - `getAgentPermissions(role)` dans `agents-types.ts` :
    - `canInvite` : `SUPER_ADMIN`, `ADMIN_ORG`, `ADMIN_AGENCE`.
    - `canEdit` (modifier profil/rôle/guichet/services, switches de permissions, réinitialisation PIN simulée, bulk mise en pause) : `SUPER_ADMIN`, `ADMIN_ORG`, `ADMIN_AGENCE`, `SUPERVISEUR` — sauf `SUPERVISEUR` **n'édite pas les permissions individuelles ni le rôle** (`canEditPermissions = role !== 'SUPERVISEUR'` ; switches désactivés avec mention `Réservé aux administrateurs` pour `SUPERVISEUR`).
    - `canDeactivate` (désactiver / réactiver un compte) : `SUPER_ADMIN`, `ADMIN_ORG` **uniquement**.
    - `lockAgency = role === 'ADMIN_AGENCE'` : l'`Agence` est verrouillée à `activeBranch` (pill `Agence` masquée, scope forcé à `activeBranch.id`, sélecteur d'agence désactivé dans l'invitation et la réaffectation).
  - Toute action de modification (création, édition, permissions, réaffectation, mise en pause, désactivation, réinitialisation PIN) affiche un toast explicite **`… (session démo, non persistée)`** — **jamais** « e-mail envoyé » ni « enregistré en base ». `rôle AGENT` simulé depuis le menu profil affiche immédiatement `Accès restreint`.

- **Données de session alignées sur `/queue` et `store/branches` (cohérence inter-pages) :**
  - **15 agents initiaux déterministes** (`buildInitialAgents(branches)` dans `agents-data.ts`) : les 8 agents de `AGENT_POOL` de `/queue` (`EMP-101` Isabelle Muhoza → `G-01`, `EMP-102` Rodrigue Kabura → `G-02`, `EMP-103` Chantal Ndayishimiye → `G-03`, `EMP-104` Eric Bizimana → `G-04`, `EMP-105` Diane Uwera → `G-05`, `EMP-106` Patrick Nsengimana → `G-06`, `EMP-107` Marie Karegeya → `G-07`, `EMP-108` Jean-Claude Minani → `G-08`) rattachés au Siège (`BUJ-001`, `branchId = branches[0].id`), avec des statuts **cohérents avec les guichets de `/queue`** : `G-01,02,03,05,06,08` `online`, `G-07` (`Marie Karegeya`) **`pause`** (guichet `G-07` en pause sur `/queue` et `/dashboard` !), `G-04` (`Eric Bizimana`) **`offline`** (guichet `G-04` fermé !). Rôles : `Isabelle Muhoza` `supervisor`, `Jean-Claude Minani` `admin_agency`, les 6 autres `agent`.
  - + **7 autres agents** rattachés aux vraies branches du store pour rendre le filtre `Agence` utile : `EMP-109` Clarisse Niyonzima (`ADMIN_AGENCE` métier `admin_agency`, Rohero `BUJ-002`, responsable du store, `online`, `G-01`), `EMP-110` Samuel Bizimana (Rohero, `agent`, `online`, `G-02`), `EMP-111` Grace Nshimirimana (Rohero, `agent`, `pause`, `G-03`), `EMP-112` Thierry Hakizimana (Gitega `GIT-001`, `supervisor`, `online`, `G-01`), `EMP-113` Solange Iradukunda (Gitega, `agent`, `offline`, `guichet: null` → vue `Sans guichet`), `EMP-114` Pascal Kambale (Goma Nord `GOM-001`, `admin_agency`, `online`, `G-01`), `EMP-115` Aline Hakizimana (Siège, `agent`, `isActive: false`, `status: 'disabled'`, `guichet: null`, permissions toutes `false`).
  - Comptes initiaux à l'écran `Tous` (toutes agences) : `Agents` **15**, `En ligne` **10**, `En pause` **2**, `Hors ligne` **2**, `Désactivés` **1**. Chaque agent porte `id` (`EMP-…`), `name`, `email` (`prenom.nom@banque.bi`), `phone` (`+257 7…` / `+243 9…`), `role: 'agent' | 'supervisor' | 'admin_agency'`, `branchId`, `services: string[]` (depuis `branch.services`), `guichet: string | null`, `status: 'online' | 'pause' | 'offline' | 'disabled'`, `isActive`, `hiredAt` (texte date FR fixe ex. `14 mars 2024`), `shiftHours` (`07:30 – 17:30` ou `schedule.weekdays` de sa branche), `ticketsToday`, `tmtSeconds`, `satisfaction` (1–5), `hourly` (profil déterministe 8 points horaires `09h`→`16h` + série `prev` de la veille pour la courbe du drawer). Aucun `Math.random()` ni `Date.now()` au rendu SSR.

- **En-tête (`AgentsHeader`) :**
  - `h1` **`Agents`** (`text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil`).
  - Sous-titre (`text-[12px] text-[#64708A]`) : `{activeBranch.name}` (`text-brand-soil font-medium`) + `({activeBranch.code})` mono `11.5px #94A3B8` + `·` `{scopedCount} agents dans le périmètre` (ou `15 collaborateurs · 5 agences` quand `Agence` non filtrée) + `·` **`Données fictives (Démo)`** (même pastille ambre 6px + texte `#92400E` + Popover `POPOVER_CONTENT_CLASS` `w-[330px] p-4` que `/dashboard`, expliquant `W-01` session réelle, `W-03` endpoints agents/rôles/invitation non branchés, `RBAC` permissions stockées en session locale uniquement).
  - Droite (max 2 boutons `h-8 rounded-[4px]`) : `AdminButton variant="secondary" icon={Download}` **`Exporter`** (CSV réel des **lignes actuellement filtrées/visibles** : `Matricule`, `Nom`, `Email`, `Rôle`, `Agence`, `Guichet`, `Statut`, `Services`, `Traités`, `TMT (s)`, `Satisfaction`, séparateur `;`, BOM UTF-8, fichier `tonde-agents-<HH-mm>.csv` + toast `{n} agents exportés en CSV`) et `AdminButton variant="primary" icon={Plus}` **`Inviter un agent`** (masqué si `!perms.canInvite`).

- **`KpiStrip` (`AgentsKpiStrip` — §6.5, 4 KPI sans boîte ni `divide-x` : `grid grid-cols-2 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4`)** — calculés sur l'ensemble du périmètre d'agence courant (indépendants des filtres de recherche/vue pour rester stables, ou sur `scopedAgents` = agence courante) :
  - `Agents` → valeur `scopedAgents.length` ; sous-info `tous périmètres` (ou `Périmètre : {agence}` quand agence filtrée).
  - `En ligne` → valeur `onlineCount` ; label précédé d'une **pastille 6px emerald `#10B981`** à côté du label (`flex items-center gap-1.5` : pastille + `En ligne`) ; sous-info `{offlineCount} hors ligne`.
  - `En pause` → valeur `pauseCount` ; pastille ambre `#D97706` à côté du label `En pause` ; sous-info `{disabledCount} désactivé(s)`.
  - `TMT moyen équipe` → valeur `formatDurationFr(avgTmtSeconds * 1000)` (moyenne des `tmtSeconds > 0` uniquement, `—` si aucun) ; sous-info `Objectif ≤ {sla.maxHandleMinutes} min` en `#047857` si `≤` objectif sinon `#BE123C`.
  - Styles identiques au KpiStrip `/dashboard` (valeur `text-[26px] sm:text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil`, label `mt-2 text-[12px] text-[#64708A]`, sous-info `mt-1 text-[11px] font-medium tabular-nums text-[#64708A]`). Pas de sparkline ici (fidélité §8.3).

- **View Tabs & Filter Pills (`AgentsToolbar` — 2 lignes `space-y-3` comme `QueueToolbar`) :**
  - Ligne 1 : `ViewTabs` (`components/admin/ui/view-tabs.tsx` — actif bloc noir `rounded-[4px]`) avec onglets `Tous`, `En ligne`, `En pause`, `Hors ligne`, `Désactivés` (chacun avec son `count` dans le périmètre) + vues enregistrées (`SavedAgentView[]` local : `Sans guichet`, `TMT élevé` ajoutées via le bouton `+` `onAddView`) ouvrant **`AgentViewsModal`** (`AdminModal` `Vues enregistrées` proposant les presets `Sans guichet` (« Agents actifs sans guichet assigné ») et `TMT au-dessus de l’objectif` (« TMT individuel supérieur au seuil configuré ») + possibilité d'**enregistrer la combinaison de filtres courante** sous un nom saisi via input `MODAL_INPUT_CLASS`, et suppression `Trash2` des vues personnalisées).
  - Ligne 2 (`flex flex-wrap items-center gap-2`) : input recherche `type="search"` `aria-label="Rechercher un agent"` placeholder `Nom, matricule, email…` (`h-7 rounded-[4px] border border-[#E5E8EF]` icône `Search` 12px à gauche et `×` `aria-label="Effacer la recherche"` si non vide, `w-full sm:w-[220px]` — filtre sur `name`, `id` (matricule) et `email` insensible à la casse) ; `FilterPill` **`Agence`** (options `branches` label nom court + code, masquée si `lockAgency`) ; `FilterPill` **`Rôle`** (options `agent` → `Agent`, `supervisor` → `Superviseur`, `admin_agency` → `Admin agence` avec dots `#475569`, `#6C47FF`, `#0369A1`) ; `FilterPill` **`Service`** (services uniques triés de l'ensemble des branches) ; si filtres actifs, bouton texte `Réinitialiser` (`text-[11.5px] font-medium text-brand-forest`) ; à droite (`ml-auto`) **`Menu` Colonnes** : `AdminButton size="sm" variant="secondary" icon={Columns3}` `Colonnes` ouvrant un `MenuContent` (`min-w-[200px]`) avec `MenuCheckboxItem` pour les colonnes optionnelles **`Email`** et **`Services`** (**masquées par défaut** pour garder les 10 colonnes canoniques aérées à 1440px) + `MenuSeparator` + `MenuItem` `Réinitialiser les colonnes`.

- **Tableau `AgentsTable` + `AgentTableRow` (posé directement sur `<main>` blanc, AUCUNE boîte englobante, AUCUNE ligne zébrée, AUCUN style inline de couleur) :**
  - Scroller `<div className={cn('relative overflow-x-auto', SCROLLBAR_LIGHT)}>` (règle §13.6 : `relative` + `SCROLLBAR_LIGHT` sur le scroller lui-même) et `<table className="w-full min-w-[920px] border-collapse text-left">`.
  - En-tête `border-b border-[#E5E8EF]` : `th` `h-9 px-1.5 text-[12px] font-medium text-[#64708A]` (1re `th` `pl-0` sauf si checkbox — ici checkbox en 1re colonne `w-9 pl-0 pr-1.5`, `Agent` 2e colonne). Colonnes triables `Agent`, `Traités`, `TMT`, `Satisfaction` (boutons `<button type="button" className="inline-flex items-center gap-1 text-[12px] font-medium text-[#64708A] hover:text-brand-soil">` avec icône `ArrowUp`/`ArrowDown`/`ArrowUpDown` 11px `#94A3B8` ou `#6C47FF` quand actif, `aria-sort` sur `th`).
  - **Tri par défaut (`sortKey === 'default'`)** : comptes activés d'abord (`isActive`), **ordre de session stable conservé sinon** (ordre `SEED_ROWS` `EMP-101`→`EMP-115` au chargement — NE PAS retrier par `id` — afin que tout nouvel agent invité inséré en tête apparaisse immédiatement à la 1re ligne). Plus haut TMT du seed initial = `Grace Nshimirimana` (`EMP-111`, `870 s` = `14m 30s`, au-dessus de `Marie Karegeya` `830 s`).
  - **Anti-propagation React des menus de ligne portail (règle non négociable sur toute ligne cliquable)** : `MenuContent` de Radix est rendu dans un `Portal` (`document.body`), mais **en React un événement `click` dans un `Portal` remonte l'arbre React parent jusqu'au `<tr>`** (et `e.target.closest('[data-row-interactive]')` en DOM ne reconnaît pas la portail hors du `<td>`). Conséquence sans cette règle : cliquer `Désactiver le compte` ouvre AUSSI le drawer de l'agent (`onOpen` du `<tr>`), ce qui met deux `Dialog` Radix en conflit et peut fermer la modale. Obligation sur toute ligne cliquable avec menu `⋯` : (1) `onClick={(e) => e.stopPropagation()}` sur `<MenuContent>` de la ligne ; (2) dans `<tr onClick>`, ignorer aussi `closest('[role="menu"], [role="menuitem"]')` en garde-fou.
  - **10 colonnes canoniques dans l'ordre exact** (+ `Email` et/ou `Services` insérées après `Agence` si activées dans `Colonnes`) :
    1. `[ ]` Checkbox : bouton `role="checkbox"` `h-4 w-4 rounded-[4px] border` Ink `#0B0F17` + `Check` / `Minus` (`indeterminate`) exactement comme `tickets-table.tsx` (`aria-label={`Sélectionner ${agent.name}`}` par ligne, `aria-label="Sélectionner tous les agents affichés"` pour l'en-tête). Clic checkbox : `stopPropagation` (n'ouvre pas le drawer).
    2. **`Agent`** : `<AvatarInitials name={agent.name} size={28} />` (rond par défaut §0.1) + bloc : nom `text-[13px] font-medium text-brand-soil` (grisé `#64708A` si désactivé) et sous-ligne `font-mono text-[11px] text-[#64708A]` `{agent.id}` (`EMP-101`). Ligne **`h-12`** (`py-2`).
    3. **`Rôle`** : texte simple **sans fond ni pastille** `text-[12px] font-medium` : `Agent` `#475569`, `Superviseur` `#6C47FF`, `Admin agence` `#0369A1`.
    4. **`Agence`** : nom court (`Siège`, `Rohero`, `Gitega`, `Goma Nord` — dérivé `branch.name.split(' — ').pop()` ou nom court mappé) en `text-[12.5px] text-brand-soil` + attribut `title={branch.name}`.
    5. **`Guichet`** : `font-mono text-[12px] font-medium text-brand-soil` `G-01` ou `—` en `text-[#94A3B8] font-normal`.
    6. **`Statut`** : `AgentStatusBadge` — **pastille 6px + texte coloré SANS fond** (`En ligne` dot `#10B981` texte `#047857`, `En pause` dot `#D97706` texte `#92400E`, `Hors ligne` dot `#64708A` texte `#475569`, `Désactivé` dot `#F43F5E` texte `#BE123C`), statut effectif = `!agent.isActive ? 'disabled' : agent.status` (**pas d'animation `pulse-soft`** — le point est fixe comme sur `/queue`).
    7. **`Traités`** : aligné droite `tabular-nums text-[12.5px] font-medium text-brand-soil` (`0` affiché `0` ou `—` si 0 — choisir `—` en `#94A3B8` pour les 0 cohérent avec le drawer, sinon chiffre).
    8. **`TMT`** : aligné droite `tabular-nums text-[12.5px]` `formatDurationFr(tmtSeconds * 1000)` (`6m 12s`) en `text-brand-soil` et **`text-[#BE123C] font-medium` si `tmtSeconds > sla.maxHandleMinutes * 60`** ; `—` (`#94A3B8`) si `0`.
    9. **`Satisfaction`** : `<span className="tabular-nums text-[12.5px] text-brand-soil">4,7</span><span className="text-[11px] text-[#94A3B8]">/5</span>` (virgule française `toFixed(1).replace('.', ',')`, ou `—` `#94A3B8` si `0` — pas de 5 étoiles jaunes encombrantes).
    10. `⋯` : bouton icône fantôme `h-7 w-7 rounded-[4px] text-[#64708A] hover:bg-[#F1F3F7]` `aria-label={`Actions pour ${agent.name}`}` avec `MenuContent` :
        - `Modifier` (`UserCog` / `Pencil`) → ouvre le Drawer Agent en mode édition (`editing` initial true si `canEdit`).
        - `Réaffecter guichet` (`ArrowRightLeft`) → ouvre `ReassignGuichetModal` (`AdminModal` empilée `z-50`) pour cet agent.
        - `Réinitialiser le code PIN` (`KeyRound` ou `RotateCcw`) → visible si `perms.canEdit` et `agent.isActive` → ouvre modale de confirmation honnête.
        - `MenuSeparator` + si `agent.isActive && perms.canDeactivate` → `MenuItem destructive` **`Désactiver le compte`** → ouvre `ConfirmAgentModal` ; sinon si `!agent.isActive && perms.canDeactivate` → `MenuItem` **`Réactiver le compte`** → réactive immédiatement en `offline` + toast démo.
  - Lignes `h-12 cursor-pointer border-b border-[#EEF1F6] last:border-b-0 transition-colors hover:bg-[#F8FAFC]` (`focus-visible:bg-[#F8FAFC] outline-none`, `tabIndex={0}` + `Enter` ouvre le drawer) — **clic ligne → ouvre `AgentDrawer`** (pas de drawer natif improvisé : utiliser `AdminDrawer` v1.2).
  - **Empty state §6.10** dans `<td colSpan={...}>` (`py-12 text-center`) : carré `h-10 w-10 mx-auto rounded-[4px] bg-[#F1F3F7]` icône `Users` 18px `#94A3B8`, titre `Aucun agent trouvé` (`text-[13px] font-medium text-brand-soil`), sous-phrase `Essayez d’ajuster vos filtres ou votre recherche.` + bouton `soft` `Réinitialiser les filtres` si des filtres sont actifs.
  - Pied sous le tableau (sans boîte) : filet `border-t border-[#EEF1F6]` ? Non — les lignes ont déjà leur hairline, ajouter simplement une ligne `mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64708A]` : `{filtered.length} agent{s} affiché{s}` (`sur {scopedAgents.length} dans le périmètre` si filtré) et à droite `Session démo · cliquez une ligne pour ouvrir la fiche` en `text-[11px] text-[#94A3B8]`.

- **Bulk bar (`AgentsBulkBar` — calque exact de `BulkActionBar` `/queue`) :**
  - Conteneur `sticky bottom-5 z-30 mt-3 flex h-9 items-center justify-center pointer-events-none`, capsule `role="region" aria-label="Actions groupées"` `rounded-[4px] bg-[#0B0F17] px-1.5 py-1 text-white`.
  - Bouton `X` `aria-label="Annuler la sélection"` + `Sélection` + chip compteur `rounded-[3px] bg-white/15` ; séparateur vertical `bg-white/15` ; actions (`text-[11.5px]` blanches `hover:bg-white/10 rounded-[3px]`) :
    - **`Réaffecter`** (`ArrowRightLeft`) → ouvre `ReassignGuichetModal` pour tous les IDs sélectionnés (applique le guichet choisi aux agents sélectionnés de l'agence cible ou guichet de leur agence courante — spécifier : modal propose `Agence cible` `<select>` des `branches` (verrouillée à `activeBranch` si `lockAgency`) + `Guichet` (`Non assigné` ou `G-01`..`G-08` en fonction de `countersCount` de l'agence cible) ; réaffecter à une autre agence met à jour `branchId` et `guichet` et réinitialise à `offline` si le guichet change d'agence).
    - **`Exporter`** (`Download`) → CSV des agents sélectionnés uniquement + toast.
    - **`⋯`** (`aria-label="Plus d’actions groupées"`, bouton carré `bg-white/10`) → menu au-dessus (`side="top"`) : `Mettre en pause` (si `perms.canEdit` — passe les sélectionnés actifs en `status: 'pause'`, `isActive` inchangé) + `Réactiver les comptes` (si `perms.canDeactivate` et au moins un désactivé sélectionné) + `MenuSeparator` + `Désactiver` (`destructive`, uniquement si `perms.canDeactivate`, ouvre la modale de confirmation groupée).

- **Drawer Agent (`AgentDrawer` — basé sur `AdminDrawer` v1.2, JAMAIS un `<aside fixed>` custom) :**
  - Props `AdminDrawer` : `open` (`!!agent`), `onOpenChange` (`false` → fermeture après confirmation si dirty ? Non : fermeture directe en réinitialisant le brouillon — prévenir via toast uniquement si non sauvegardé ? Rester simple : fermeture directe sans modale bloquante, brouillon non enregistré abandonné), `title={agent.name}` (`22px font-bold` automatique), `badges` = `<AgentStatusBadge>` + texte rôle coloré sans fond (`Superviseur` etc.), `subtitle` = `{ROLE_META[agent.role].label} · {branchShort} ({branch.code})`, `expanded={expanded}` et `onToggleExpand={() => setExpanded(v => !v)}` (affiche le vrai bouton `↗` / `Minimize2` nu d'`AdminDrawer` en haut à droite à côté de `×` — agrandit le drawer `450px` → `680px`), `footer` conditionnel au dirty state.
  - `headerActions` (`flex flex-wrap items-center gap-1.5`, `⋯` inline **jamais `ml-auto`**) :
    - `AdminButton variant="primary" icon={Pencil} shortcut="Ctrl+E"` **`Modifier`** (si `perms.canEdit` et `agent.isActive` ; sinon non affiché) → bascule `editing` (formulaire inline dans `Profil & affectation`). Raccourci clavier **`Ctrl+E`** (ou `Cmd+E`) actif quand le drawer est ouvert et qu'aucune modale/menu n'est au-dessus (`document.querySelectorAll('[role="dialog"][data-state="open"]').length === 1` et pas de `contentEditable` ciblé pour `Ctrl+E` — `Ctrl+E` `preventDefault()` accepté même dans un input du drawer).
    - `AdminButton variant="soft" icon={ArrowRightLeft}` **`Réaffecter`** (si `perms.canEdit`) → ouvre `ReassignGuichetModal` au-dessus du drawer (`z-50` sur `z-40` — `Escape` ferme d'abord la modale, puis le drawer au second `Escape`).
    - `AdminButton variant="soft" size="icon" className="ml-1" aria-label="Plus d’actions"` `⋯` → `MenuContent` : `Réinitialiser le code PIN` (si `perms.canEdit && agent.isActive`) + `Désactiver le compte` (`destructive` si `perms.canDeactivate`) / `Réactiver le compte` (si `!agent.isActive && perms.canDeactivate`).
  - Section **`Profil & affectation`** (`AgentDrawerProfile` — titre `h3` `text-[13px] font-bold text-brand-soil`, séparée par `border-b border-[#EEF1F6] pb-5` sous l'en-tête interne du corps) :
    - **Lecture (`!editing`) :** flex `justify-between items-start gap-4` → à gauche grille key-value 2 colonnes (`grid grid-cols-2 gap-x-4 gap-y-3 text-[12.5px]` : label `text-[11px] text-[#94A3B8]` au-dessus de valeur `text-brand-soil` — ou ligne `dt` 11px `#64708A` / `dd` 12.5px Ink) : `Matricule` (`font-mono` `EMP-101`), `Rôle` (`Superviseur`), `Agence` (`Siège — BUJ-001`), `Guichet assigné` (`font-mono` `G-01` ou `Non assigné`), `Email` (`text-[12px]` + bouton copie `Copy` 11px `aria-label="Copier l’e-mail"` utilisant `navigator.clipboard?.writeText` protégé par try/catch + toast `E-mail copié`), `Services` (chips sobres `rounded-[3px] bg-[#F1F3F7] px-1.5 py-0.5 text-[11px] text-[#475569]` sans bordure — petits chips internes autorisés, ou texte séparé par virgules si préférence stricte : utiliser chips `bg-[#F1F3F7]` `rounded-[3px]` façon `+2` de `/locations`). **À droite en haut : `<AvatarInitials name={draft.name} size={56} className="rounded-[4px]" />`** (avatar carré 56px `rounded-[4px]` exactement là où est la photo produit de l'image 3 — `cn` merge écrase bien `rounded-full`).
    - Lien bouton **`Plus de détails →`** (`text-[12px] font-medium text-brand-forest hover:underline`, `aria-expanded`) qui déplie `Date d’embauche`, `Téléphone pro` (mono) et `Horaires de shift` (données toujours présentes dans nos seeds).
    - **Édition (`editing`) :** formulaire contrôlé dans `space-y-3` utilisant `FieldLabel` + `MODAL_INPUT_CLASS` (`h-9 rounded-[4px]`, focus `ring-brand-forest/15`) pour `Nom complet` (`name="name"`), `Email professionnel` (`name="email"`, `type="email"`), `Rôle` (`<select>` désactivé si `!perms.canEditPermissions` ou si `!perms.canEdit` — `SUPERVISEUR` ne peut pas changer le rôle), `Guichet assigné` (`<select>` `Non assigné` + `G-01`..`G-{countersCount}` de l'agence de l'agent) et chips `Services` cliquables (`rounded-[4px] border` actif `border-brand-forest/40 bg-brand-forest/[0.05] text-brand-forest`). Validation **Zod** `editAgentSchema` (nom ≥ 3 car., email valide, ≥ 1 service — erreurs affichées sous les champs via `FieldLabel error`). Le pied dirty state enregistre profil + permissions ensemble.
  - Section **`Permissions`** (`AgentDrawerPermissions` — `h3` `text-[13px] font-bold text-brand-soil` + sous-titre `11px #94A3B8` si `!canEditPermissions` : `Modification réservée aux administrateurs`) :
    - Les 6 habilitations `PERMISSION_DEFS` : `can_call` `Appeler un ticket` (`Peut appeler le prochain ticket en file`), `can_transfer` `Transférer` (`Peut transférer un ticket vers un autre guichet ou service`), `can_pause` `Mettre en pause` (`Peut suspendre temporairement son guichet`), `can_noshow` `Marquer absent` (`Peut marquer un client absent après appel`), `can_reports` `Voir les rapports` (`Accès aux statistiques et exports d’activité`), `can_settings` `Modifier les paramètres` (`Peut modifier la configuration du guichet`).
    - Chaque ligne `flex items-center justify-between gap-4 border-b border-[#EEF1F6] py-2.5 last:border-b-0` (AUCUN fond violet teinté !) : label `text-[12.5px] font-medium text-brand-soil` + description `text-[11px] text-[#64708A]` à gauche, **Switch Radix `@radix-ui/react-switch`** à droite (`Switch.Root` `h-4 w-7 shrink-0 rounded-full bg-[#E5E8EF] data-[state=checked]:bg-[#0B0F17] transition-colors disabled:opacity-45 outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35`, `Switch.Thumb` `block h-3 w-3 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-3.5`, `aria-label={p.label}`). Désactivé si `!perms.canEditPermissions` ou `!draft.isActive`.
  - Section **`Performance`** (`AgentDrawerPerformance` — header `flex items-center justify-between` : `h3` `Performance` `text-[13px] font-bold` + `Menu` sélecteur **`Aujourd’hui ⌄`** / **`Moyenne semaine ⌄`** `text-[11.5px] font-medium text-[#475569]` `ChevronDown` 11px changeant les valeurs affichées) :
    - 3 mini-KPI **sans boîte ni fond coloré** (`grid grid-cols-3 gap-3`) : valeur **`text-[18px] font-semibold tabular-nums text-brand-soil` au-dessus du label** (`mt-1 text-[11px] text-[#64708A]`) : `Tickets traités` (`14` ou moyenne arrondie `11`), `TMT individuel` (`10m 24s`), `Satisfaction` (`4,8/5`).
    - Courbe `Tickets traités par heure` : titre `text-[11.5px] font-medium text-[#475569]` + `LineChart` Recharts dans `<div className="mt-2 h-[140px] w-full">` (`ResponsiveContainer`) avec `CartesianGrid vertical={false} stroke="#F1F3F7"`, axes sans lignes `tick={{ fontSize: 10, fill: '#64708A' }}`, `Line` `#6C47FF` `strokeWidth={2}` `dot={false}` `dataKey="count"` + `Line` `#94A3B8` `strokeDasharray="4 4"` `strokeWidth={1.5}` `dataKey="prev"` si comparaison active ; tooltip custom sobre `rounded-[4px]` ou `contentStyle` `{ borderRadius: 4, border: '1px solid #E5E8EF', fontSize: 11 }`.
    - Sous la courbe : switch compact `Comparer à hier` (libellé `Comparer à la moyenne` en mode semaine) + pastille légende à droite (même switch noir `h-4 w-7` qu'`Affluence`, `aria-label="Comparer à la période précédente"`), activé par défaut.
  - **Footer dirty state** (`footer` prop d'`AdminDrawer` — stylé par `AdminDrawer` en `border-t border-[#EEF1F6] bg-white px-5 py-3`) : rendu uniquement quand `isDirty` (`draft` permissions/profil différent de `agent`), contenu `flex items-center justify-between gap-3` : texte `Modifications non enregistrées` (`text-[11.5px] text-[#64708A]`, en erreur `#BE123C` si validation échoue à la tentative de save) + bloc `flex gap-2` : `Annuler` (`AdminButton variant="soft"` → réinitialise `draft` et quitte `editing`) et `Enregistrer` (`AdminButton variant="primary"` → valide Zod si `editing`, commit `onUpdate(updated)` dans le state parent, `setEditing(false)`, toast `Modifications enregistrées (session démo)`).

- **Modales unitaires / groupées (toutes via `AdminModal` — `rounded-[6px]`, `×` nue, `MODAL_INPUT_CLASS`) :**
  - **`InviteAgentModal`** (`title="Inviter un agent"`, `description="Ajout local à la session de démonstration — aucun compte ni e-mail réel n’est créé sur le serveur (W-03)."`, `maxWidthClass="max-w-[520px]"`) :
    - Champs : `Nom complet` (`<input name="name">` auto-focusé par `AdminModal`, placeholder `ex. Jean-Pierre Nkurunziza`), `Email professionnel` (`<input name="email" type="email">` placeholder `prenom.nom@banque.bi`), `Rôle` (`<select>` `Agent` / `Superviseur` / `Admin agence`, description du rôle en `<p className="mt-1 text-[11px] text-[#64708A]">` **SOUS le `<select>`** et non en `FieldLabel hint` — sinon le hint sur 2 lignes désaligne verticalement les deux `<select>` de la grille `sm:grid-cols-2` par rapport à `Agence`), `Agence` (`<select>` `branches` avec noms courts mappés `Siège (BUJ-001)` / `Rohero (BUJ-002)`…, désactivé si `lockAgency` — alors `activeBranch`, note `Périmètre limité à votre agence.` également placée **sous** le `<select>`), `Services autorisés` (chips `rounded-[4px]` multi-sélection à partir de `branch.services` de l'agence choisie — pré-sélection du 1er service par défaut, ≥ 1 requis), `Guichet par défaut` (chips `rounded-[4px]` `Non assigné` + `G-01`…`G-{countersCount}` ; indicateur pastille ambre 6px à côté des guichets déjà occupés par un agent actif de cette agence + légende `Occupé` en pastille 6px — `aria-pressed` sur chaque chip).
    - **Suppression définitive du champ PIN et des mentions bcrypt base de données** (mensonger en démo) — remplacé par une note neutre `text-[11px] text-[#64708A]` : `En production, l’agent définira son code PIN depuis le lien d’activation envoyé par e-mail.` (libellé du futur flux sans prétendre l'avoir fait).
    - Validation **Zod** au submit (`name` trim min 3 → `Le nom doit contenir au moins 3 caractères.`, `email` → `Adresse e-mail invalide.`, `services.length >= 1` → `Sélectionnez au moins un service.`) avec messages sous les champs en `#BE123C` et **pas de `setTimeout` de faux chargement réseau** (création locale instantanée — bouton `loading` inutile puisqu'aucun réseau n'est appelé ; règle anti-faux-spinner).
    - Footer : `Annuler` (`soft` ou `secondary`) + `Inviter l’agent` (`primary`) → ajoute le nouvel agent en **tête** de la liste (`id` `EMP-<max+1>` sur 3 chiffres, `avatar` initiales via `AvatarInitials`, `status: 'offline'`, `isActive: true`, `ticketsToday: 0`, `tmtSeconds: 0`, `satisfaction: 0`, permissions par défaut du rôle), bascule la vue sur `Tous` et remet `search` à `""` (pour que la ligne créée soit visible immédiatement en haut du tableau), ferme la modale et affiche `toast.success('Agent ajouté à la session démo (non enregistré sur le serveur)')`.
  - **`ReassignGuichetModal`** (`title` `Réaffecter le guichet` ou `Réaffecter {n} agents`, `description` explicite) : `<select>` `Agence` (verrouillé si `lockAgency`) + chips `Guichet` (`Non assigné` + `G-01`..`G-N` de l'agence cible) + pied `Annuler` (`soft`) / `Réaffecter` (`primary`) → applique sur tous les `targetIds`, toast `{n} agent(s) réaffecté(s) (session démo)`, referme la modale sans fermer le drawer dessous.
  - **`ConfirmAgentModal`** (réutilisée pour **Désactiver** et **Réinitialiser le PIN**) : `title` explicite (`Désactiver {name} ?` ou `Réinitialiser le code PIN ?`), `description` honnête :
    - Désactivation : `Le compte passera au statut Désactivé dans la session locale et quittera les files actives. Vous pourrez le réactiver depuis son menu.` → bouton `danger-solid` **`Désactiver`** → passe `isActive: false, status: 'disabled', guichet: null` et toutes les permissions à `false` (cohérent avec l'ancien comportement `handleToggle`, en gardant `guichet: null` pour libérer le poste), toast `Compte désactivé (session démo)` et met à jour `selectedId` sans perdre le drawer si ouvert (ou le ferme — fermer la modale et garder le drawer ouvert sur l'état `Désactivé` est très parlant).
    - PIN : `Simulation locale uniquement : aucun e-mail n’est envoyé et aucun PIN n’est modifié sur un serveur.` → bouton `primary` **`Simuler la réinitialisation`** → toast `Réinitialisation simulée (session démo uniquement)` + fermeture.

- **Skeleton & états :** `AgentsPageSkeleton` (`components/admin/agents/agents-skeleton.tsx`) rendu en `<Suspense fallback={...}>` : skeletons `animate-pulse rounded-[4px] bg-[#F1F3F7]` imitant titre, 4 KPI, tabs/pills et 8 lignes de tableau — **zéro spinner SVG `animate-spin` décoratif**. Chaque fichier créé dans `components/admin/agents/` et `app/(dashboard)/agents/page.tsx` fait **≤ 200 lignes**, zéro `any`, Tailwind uniquement (pas de `style={{ backgroundColor: ... }}` décoratif sauf `AvatarInitials`/dot inline `backgroundColor` déjà standard des primitives, et aucun `onMouseEnter` impératif).

---

### 8.4 Page 4 — `/locations` : « Agences » (calque « Inventory / Orders » + carte dans drawer)

- **En-tête :**
  - `h1` **`Agences`**
  - Droite : `secondary` `Exporter` (rapports PDF d'agences prévus au skill) + `primary` noir `+ Nouvelle agence` (uniquement `SUPER_ADMIN` et `ADMIN_ORG` — masqué pour `SUPERVISEUR` / `ADMIN_AGENCE`).
- **`KpiStrip` (3 colonnes façon `1,582 / $1.9M / 6.82` de l'image 3 — directement sur le blanc, sans boîte ni `divide-x`) :**
  - `Agences` → `4` (ou `12`) avec sous-label `Total établissements · 3 actives`
  - `Guichets déployés` → `26` avec sous-label `20 actifs actuellement`
  - `Attente moyenne réseau` → `12m 15s` avec sous-label `Tous établissements confondus`
- **View Tabs :** `Toutes` (noir actif) · `Actives` · `Maintenance` · `Fermées` · `+`.
- **Barre d'outils droite :** Filter pill `Ville ⌄` + Filter pill `Statut ⌄` + switch de mode d'affichage (`Tableau` | `Carte`) — deux petits boutons icônes groupés dans un conteneur `rounded-[4px] border border-[#E5E8EF] p-0.5` avec boutons internes `rounded-[3px]` (`List` / `MapIcon` — le mode actif a un fond `bg-[#0B0F17] text-white` ou `bg-[#F1F3F7] text-brand-soil`, l'autre `text-[#64708A]`).
  - Mode **`Tableau` (par défaut)** : tableau Mote ci-dessous.
  - Mode **`Carte`** : panneau carte Leaflet pleine largeur `h-[520px] rounded-[4px] border border-[#E5E8EF] overflow-hidden` avec légende flottante blanche sobre en haut à gauche (pastilles 6px : `< 10 min` emerald, `10–30 min` ambre, `> 30 min` rose) et clic sur un marqueur → **Quick-Preview de l'agence** (`↗` ouvre le Drawer Agence). C'est ainsi que la carte reste accessible en grand sans polluer l'Aperçu.
- **Colonnes du tableau Agences :**
  1. `Agence` : vignette carrée `h-7 w-7 rounded-[4px] bg-[#F1F3F7]` icône `Building2` + nom (`Banque de la République — Siège` tronqué ou nom court `Siège — Centre-Ville` avec nom complet au survol) + ville en sous-texte discret `Bujumbura`.
  2. `Code` : mono `BUJ-001` (`text-[12px] text-[#64708A]`).
  3. `Services` : texte sobre (`Retrait caisse`, `Virements`) + mention grise `+3` en petit bloc `rounded-[3px] bg-[#F1F3F7] px-1.5 text-[11px] text-[#475569]`, max 2 affichés.
  4. `Guichets actifs` : `6/8` en tabulaire + mini barre fine `h-1 w-14 rounded-full bg-[#F1F3F7]` remplie violet `#6C47FF` ou emerald en dessous / à droite (comme `Stock` image 3).
  5. `En attente` : `24` `tabular-nums` (gras rose `#BE123C` si > seuil).
  6. `AWT` : `11m` ou `11m 12s` tabulaire.
  7. `No-show` : `4,2 %` tabulaire.
  8. `Statut` : badge pastille (`Active`, `Maintenance`, `Fermée`).
  9. `Responsable` : avatar 20px + prénom/nom court (`J.-B. Ndayishimiye` ou `Jean-Bosco N.`).
  10. `⋯`.
- **Bulk bar :** `Modifier horaires` (si permis), `Exporter PDF`, `⋯` (`Passer en maintenance`, `Fermer temporairement` avec confirmation).
- **Drawer Agence :**
  - Icônes `↗` `×` nues en haut à droite ; Titre : nom de l'agence en `text-[22px] font-bold` (wrap 2 lignes si long), sous-titre `BUJ-001 · Bujumbura, Burundi`, badges pastille+texte sans fond, boutons `Modifier` (`primary` noir `Ctrl+E`) + `Horaires` (`soft` gris clair) + `⋯` inline `soft` (sans `ml-auto`).
  - Onglets : `Vue d'ensemble` | `Services & Guichets` | `Horaires`.
  - `Vue d'ensemble` :
    - Section `Informations` key-value (`Code` mono `BUJ-001`, `Statut` badge, `Ville` `Bujumbura`, `Adresse` `Bd du 1er Novembre`, `Téléphone` `+257 22 22 51 00`, `Responsable` `Jean-Bosco Ndayishimiye` avec mini avatar, `Guichets actifs` `6 / 8` + mini barre, `Services` liste compacte).
    - Section **`Localisation`** (façon `Delivery` image 2) : mini-carte Leaflet `h-40` avec pin de l'agence.
    - Section **`Fréquentation`** (façon `Sales statistics` image 3) + `Cette semaine ⌄` : courbe de la courbe d'affluence de l'agence + switch `Comparer à la semaine passée`.
    - Section **`Indicateurs clés`** (grille 2×3 façon `OVERVIEW` du rail) : `AWT 11m`, `TMT 7m`, `No-show 4,2 %`, `Satisfaction 4,7/5`, `En attente 24`, `Traités 142`.
  - `Services & Guichets` : sous-tableau compact des guichets de l'agence (`Guichet`, `Agent`, `Statut`, `Ticket actuel`, `Service`) ouvert en Quick-Preview au clic.
  - `Horaires` : key-value `Lundi – Vendredi` `07:30 – 17:30`, `Samedi` `08:00 – 12:30`, `Dimanche` `Fermé` + bouton `Modifier les horaires` (formulaire RHF + Zod en mode édition).

---

### 8.5 Page 5 — `/analytics` : « Statistiques » (analytique Mote sobre, décisionnelle)

- **En-tête :**
  - `h1` **`Statistiques`**
  - Droite : dropdown période `7 derniers jours ⌄` (`secondary` outline rectangulaire `rounded-[4px] h-8` : `Aujourd'hui`, `Hier`, `7 derniers jours`, `30 derniers jours`, `Personnalisée…`) + Filter pill `Agence ⌄` (si périmètre multi-agences) + `primary` noir **`Exporter`** (menu `↓ CSV` et `PDF/Excel` seulement si libs/endpoints validés).
- **KpiStrip 4 colonnes (sans boîte, directement sur le blanc — spec §6.5) :** `Tickets créés` `2 412` · `Temps d'attente moyen (AWT)` `11m 24s` · `Temps de traitement (AHT)` `7m 05s` · `Taux d'absence (No-show)` `4,8 %`. Chacun avec delta vs période précédente dans le bon sens métier.
- **Blocs analytiques posés sur le blanc (préférer des sections séparées par des filets `border-t border-[#EEF1F6]` avec `pt-5` comme Mote ; si grille de cartes distinctes souhaitée : `rounded-[4px] border border-[#E5E8EF] bg-white` sans ombre, jamais `rounded-xl`, header sans bande grise `px-5 py-4 flex items-center justify-between` avec titre `text-[13px] font-bold text-brand-soil`) :**
  1. **Grande carte `Évolution de l'affluence`** (`lg:col-span-2` sur grille 3 colonnes, ou 2/3 + 1/3) : courbe créés vs servis vs moyenne période précédente (violet `#6C47FF`, ink `#0B0F17`, gris pointillé `#94A3B8`) + switch `Comparer` en pied.
  2. **Carte `SLA & temps d'attente`** (1/3) : jauge radiale ou score `94 %` de tickets servis dans le SLA + histogramme de distribution des temps d'attente par tranches (`0–5 min`, `5–10 min`, `10–15 min`, `15–30 min`, `> 30 min`) en barres verticales violettes/grises sobres, la tranche `> seuil SLA` en rose doux `#F43F5E`.
  3. **Tableau `Performance par agence` (pleine largeur ou 2/3)** — style `Orders` triable : `Agence`, `Tickets`, `AWT`, `AHT`, `No-show %`, `SLA respecté` (avec mini barre horizontale fine dans la cellule : texte % à gauche + barre `w-16` à droite), `Satisfaction`. Tri par défaut sur AWT croissant (les agences les plus rapides en haut).
  4. **Carte `Répartition par service`** (1/3) : liste à barres horizontales fines (`h-2 rounded-full bg-[#F1F3F7]` remplie `#6C47FF` ou opacités du violet `#6C47FF`, `#8B6BFF`, `#AD97FF` — monochromatique violet très chic !) : nom du service à gauche, volume et % à droite en tabulaire. Pas de donut arc-en-ciel.
  5. **Carte `Affluence par tranche horaire` (pleine largeur ou 2/3)** : barres par heure (`07h` à `18h`) monochromes violettes avec intensité ou couleur unique, ligne moyenne pointillée, tooltip détaillant `Créés`, `Servis`, `AWT moyen`. Utile pour dimensionner les guichets (staffing).
  6. **Carte `Qualité & Satisfaction`** : score moyen `4,6 / 5` en gros chiffre + 5 lignes de répartition d'étoiles (`5★` 68 %, `4★` 21 %, `3★` 6 %…) en barres fines, + note du nombre d'avis collectés (`sur 312 évaluations` — afficher le volume d'avis pour ne pas induire en erreur sur une petite base).
- **Export :** appeler les endpoints d'export backend s'ils existent ; sinon générer côté client via les librairies dédiées (`SheetJS` / `jsPDF` prévus au skill — actuellement non installés dans `package.json` : proposer leur installation à Vital lors de l'implémentation d'`/analytics`, ne pas ajouter de dépendances lourdes sans accord). Pendant ce temps, un export CSV simple côté client est un repli honnête.

---

### 8.6 Page 6 — `/settings` : « Paramètres » (formulaires Mote propres)

- **En-tête :** `h1` **`Paramètres`** (+ sous-titre `Configuration de l'organisation et des règles de gestion des files`). Pas de bouton primaire dans le header de page : chaque section enregistre ses propres réglages.
- **Navigation par onglets horizontaux underline (style `Order items / Delivery` agrandi un peu : `text-[13px] font-medium`, actif `border-b-2 border-[#0B0F17] text-brand-soil`, inactif `text-[#64708A] hover:text-brand-soil`, `gap-6 border-b border-[#E5E8EF]`) :**
  - `Organisation` · `Seuils SLA & Alertes` · `Services` (ou dans Agences) · `Rôles & Permissions` · `Langue & Régionalisation` · `Intégrations & API` (selon RBAC : `SUPER_ADMIN` voit tout, `ADMIN_ORG` voit son org, `ADMIN_AGENCE` voit les réglages de son agence, `SUPERVISEUR` accès restreint/lecture seule selon matrice RBAC).
- **Structure d'un panneau de réglages :** largeur confortable mais lisible (`max-w-[860px]`), sections séparées par filets `border-t border-[#EEF1F6]` (ou cartes blanches **`rounded-[4px] border border-[#E5E8EF]`** sans ombre) divisées en lignes réglage par réglage ou grilles de 2 colonnes :
  - En-tête de section : `text-[13px] font-bold text-brand-soil` + description `text-[12px] text-[#64708A]` (`px-5 pt-5 pb-4 border-b border-[#EEF1F6]`).
  - Corps (`p-5 space-y-4`) : champs en `grid grid-cols-1 sm:grid-cols-2 gap-4` pour les couples courts (fuseau horaire / langue par défaut, seuil AWT / seuil AHT) et pleine largeur pour nom, adresse, message broadcast.
  - Lignes de type switch (ex: `Annonce vocale à l'appel`, `SMS de rappel (fallback)` — correspond aux champs `SlaThresholds` de `types/tonde.ts` !) : `flex items-center justify-between py-3 border-b border-[#EEF1F6] last:border-b-0` → gauche : label `text-[13px] font-medium text-brand-soil` + description `text-[12px] text-[#64708A] mt-0.5` ; droite : Switch compact noir (`bg-[#0B0F17]` checked) ou violet `#6C47FF` (un seul choix global : **noir `#0B0F17`** pour rester dans le chroma Mote monochrome, avec focus ring violet).
- **Inputs :**
  - `h-9 w-full rounded-[4px] border border-[#E5E8EF] bg-white px-2.5 text-[12.5px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-brand-forest/15` (`MODAL_INPUT_CLASS` partagé)
  - Label au-dessus : `mb-1.5 block text-[12px] font-medium text-brand-soil` (ou 13px). Texte d'aide en dessous `mt-1 text-[11px] text-[#64708A]`.
  - Erreur Zod/RHF : bordure `border-[#F43F5E] focus:ring-[#F43F5E]/15` + message `mt-1 text-[11px] font-medium text-[#BE123C]`.
  - Préfixe d'unité intégré (ex: `min` ou `%` dans une boîte grise à droite de l'input) : conteneur `relative` + `<span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[12px] text-[#94A3B8]">min</span>` et `pr-12` sur l'input — pour `maxWaitMinutes`, `maxHandleMinutes`, `maxCounterIdleMinutes`, `maxNoShowPercent`.
  - **Pied de sauvegarde :** sticky footer local de la section (`border-t border-[#EEF1F6] px-5 py-3.5 flex items-center justify-between`) : message d'état à gauche (`Modifications non enregistrées` en ambre texte `text-[12px]` quand dirty, ou `Dernière sauvegarde à 10:42` en gris) + à droite bouton `soft` ou `secondary` `Annuler` (reset form) + bouton `primary` noir `Enregistrer` (désactivé tant que le formulaire n'est pas `isDirty` et `isValid`).
- **Conservation des sections réelles existantes :** les sections de `/settings` déjà branchées sur `lib/tonde-api.ts` (horaires, seuils, configuration institution) **conservent leurs mutations API exactes** ; on ne les transforme pas en formulaires mock.
- **Journal d'audit (onglet ou sous-section « Sécurité & Audit » uniquement si les données existent dans l'API/contrat) :** tableau Mote standard (`Horodatage`, `Utilisateur`, `Rôle`, `Action`, `Cible`, `Statut`) — ne pas inventer un journal fictif présenté comme réel. Aucun texte non traduit à terme (centraliser les libellés dans des objets de labels pour préparer i18next).

---

### 8.7 Page 7 — `/bookings` : « Réservations » (calque « Orders » avec créneau, statut RDV et origine — API réelle)

> **Page branchée sur l'API réelle** via `lib/booking-api.ts` (`listBookings` avec filtres `date`, `service_id`, `status`, `origin`, et actions `confirm`, `complete`, `mark-absent`, `remind`, `cancel` sur `/bookings/{id}/...` + création sur slot `/slots/{slot_id}/bookings`). **Conserver toutes ces fonctions.**

- **En-tête :**
  - `h1` **`Réservations`** (remplace `Gestion des réservations` en `font-editorial bold` — on retire `font-editorial` partout dans le dashboard).
  - Sous-titre : date sélectionnée et service (`Mardi 31 décembre · Tous les services`).
  - Droite : `secondary` `Exporter` (si export disponible, sinon CSV simple) + `primary` noir **`+ Nouvelle réservation`** (ouvre modale/drawer RHF+Zod de création sur créneau via l'endpoint `POST .../slots/{slot_id}/bookings` déjà câblé — le RDV `staff_created` du lot B !).
- **Bandeau statistiques RDV (`RdvStats` de `lib/booking-api.ts` — module `rdv` sans route séparée) :**
  - **`KpiStrip` 4 colonnes** alimenté par `GET .../rdv/stats` (ou la fonction stats déjà utilisée dans la page) :
    - `Total réservations` → `total`
    - `Confirmées` → `confirmed` (pastille cyan)
    - `Taux de complétion` → `${completion_rate} %` (sous-label : `${completed} terminés`)
    - `Absences / Annulations` → `absent` (ou `No-show %` = `absent/total` calculé proprement, sous-label `${cancelled} annulées`) — utiliser les chiffres réels `RdvStats`, jamais de chiffres inventés.
- **View Tabs (statuts réels `BookingStatus`) :**
  - `Tous` (`status: 'all'`) (bloc noir `rounded-[4px]` actif) · `En attente` (`pending`) · `Confirmées` (`confirmed`) · `Terminées` (`completed`) · `Absents` (`absent`) · `Annulées` (`cancelled`).
  - `+` pour sauvegarder une vue locale (ex: `RDV du staff` = filtre `origin: 'staff_created'`).
- **Filter Pills & outils :**
  - Sélecteur de date compact (`Aujourd'hui ⌄` / input `date` stylé `h-8 rounded-[4px] border border-[#E5E8EF] px-2.5 text-[12px]`) — paramètre `date` de `BookingQuery` (format ISO `YYYY-MM-DD` via `lib/iso.ts`).
  - `Service ⌄` (multi-select ou simple select `service_id`), `Origine ⌄` (`Toutes`, `Client / App`, `Staff (guichet)` → `origin` param).
  - Recherche locale instantanée sur nom client / code de référence (`reference_code`) / téléphone.
- **Colonnes du tableau Réservations (champs réels de `Booking`) :**
  1. `[ ]` Checkbox (utile pour `Rappel` groupé ou actions compatibles par statut).
  2. **`Référence`** : `reference_code` en mono 12px semibold `text-brand-soil` (fallback court ID tronqué si null, jamais d'UUID complet moche).
  3. **`Client`** : avatar 24px initiales depuis `customer_name` + nom `customer_name` (13px medium) + téléphone en sous-texte 11px gris (`customer_phone ?? '—'`, masqué selon RBAC si exigé). Ici, contrairement aux tickets anonymes de borne, `customer_name` est **obligatoire** sur le type `Booking` → vrais noms et vrais avatars comme `Esther Howard` chez Mote !
  4. **`Service`** : `service_name ?? service_id` (texte 13px) + petite icône canal d'origine à côté.
  5. **`Créneau`** : plage horaire `08:30 – 08:45` (`start_time – end_time` avec fallback déduit des données slot ou `—` si non fourni par l'API) en `tabular-nums` + date si différente du filtre.
  6. **`Origine`** : badge sobre `Staff` / `Mobile` (`OriginBadge` refondu — fond `#F1F3F7` ou `#F0ECFF` discret, pas 5 couleurs vives).
  7. **`Statut`** : badge pastille `BookingStatus` (§6.4) — et si `status === 'pending'` avec `expires_at` proche (réservation en attente d'expiration), petite mention d'expiration discrète au survol (`Expire à HH:mm`).
  8. **`Créée à`** : heure `created_at` formatée `HH:mm` en `text-[12px] tabular-nums text-[#64708A]`.
  9. **Actions ligne (remplace ou complète `⋯`) :** sur `main` il y a des `ActionBtn` (`Confirmer`, `Terminer`, `Absent`, `Rappel`, `Annuler`). Pour la propreté Mote :
     - Afficher **au plus 1 action primaire contextuelle directe** en bouton secondary compact `h-7 px-2 text-[11px]` selon le statut (ex: `pending` → `Confirmer` ; `confirmed` → `Terminer`), et regrouper **toutes** les actions autorisées dans le menu **`⋯`** (`Confirmer`, `Terminer`, `Envoyer un rappel`, `Marquer absent`, séparateur, `Annuler la réservation` en rose avec confirmation).
- **Bulk bar :**
  - `Envoyer un rappel` (`remind` bouclé proprement sur les IDs sélectionnés compatibles, avec rapport de résultat toast : `12 rappels envoyés · 1 échec`), `Confirmer` (uniquement sur `pending`), `⋯` (`Exporter la sélection`, `Annuler` avec `AlertDialog`). Les boutons d'action groupée masquent les statuts non éligibles plutôt que de faire échouer des requêtes incompatibles.
- **Drawer Réservation (clic ligne) — contenu habité par les vrais champs :**
  - Titre : `Réservation` + `reference_code` (ou nom du client `Marie Nkurunziza` en titre et `Réf. RDV-1042` en sous-titre — recommandé : titre `Marie Nkurunziza`, sous-titre mono `Réf. RDV-1042 · Créneau 08:30`).
  - Boutons contextuels (mêmes règles que `ACTION_LABELS` mais style Mote) : action noire principale (`Confirmer` si `pending`, `Terminer` si `confirmed`, sinon `Rappel`), boutons outline (`Rappel`, `Réaffecter` uniquement si endpoint de réaffectation existe — sinon ne pas l'inventer !), `⋯` (`Marquer absent`, `Annuler la réservation`).
  - Section `Créneau & service` (style `Order items` : vignette carrée icône `CalendarClock` + `Retrait caisse` en 2 lignes + `Agence Siège` dessous, à droite `08:30 – 08:45` gras tabulaire ; si plusieurs prestations liées, listées en items). Ligne pied façon `Total:` → label `Statut actuel` + badge aligné à droite (ou `Durée du créneau` `15 min` en gras tabulaire — meilleur équivalent du `Total` chiffré !).
  - Section `Client & contact` (key-value 2 colonnes façon `Contacts` de l'image 2 — correspondance parfaite !) : `Client` `Marie Nkurunziza`, `Téléphone` `+257 79 12 34 56` (avec icône copie discrète), `Email` `marie@…` ou `—`, `Origine` chip `Mobile` / `Staff`, `Notes` texte `notes ?? '—'` sur ligne pleine largeur en dessous si présent (`text-[12px] text-[#475569] bg-[#F8FAFC] rounded-[4px] p-3`).
  - Section `Informations système` (`Plus de détails →` déplie par défaut si court) : `Créée le` `31/12/2026 à 08:12` (`created_at` via `date-fns`), `Mise à jour` (`updated_at`), `Expiration` (`expires_at` formatée ou `—`).

---

### 8.8 Page 8 — `/slots` : « Créneaux » + règles T3 (calque « Inventory » — API réelle)

> **Page branchée sur l'API réelle** via `lib/slot-api.ts` et `lib/slot-rule-api.ts`, avec `SlotRulesPanel` (`components/slots/slot-rules-panel.tsx`) déjà intégré sous des sous-onglets (`Créneaux` / `Règles & exceptions (T3)`). Conserver les dialogues `GenerateDialog` (génération en lot via `SlotGeneratePayload` : `step_minutes`, `capacity`, plage horaire…), `SlotFormDialog` (création/édition `SlotCreatePayload`/`SlotUpdatePayload`), `DeleteDialog` et la logique d'appel API — **refondre leur habillage visuel uniquement**.

- **En-tête :**
  - `h1` **`Créneaux`** (remplace `Gestion des créneaux` avec `font-editorial`).
  - Droite : `secondary` `Publier la journée` ou `Publier` (uniquement si l'action de publication existe côté API — vérifier `slot-api.ts` / tâche B-06 `published` avant d'afficher un bouton publier !) + `secondary` `+ Créneau manuel` (ouvre `SlotFormDialog` refondu) + `primary` noir **`Générer des créneaux`** (ouvre `GenerateDialog` refondu avec le chip `Ctrl+G` si souhaité). Toujours au maximum 3 boutons dans le header, regrouper le reste dans `⋯`.
- **Sous-onglets de page (View Tabs style `Tous / Active` ou onglets underline — utiliser les onglets underline en dessous du titre pour distinguer des View Tabs de statuts) :**
  - Onglet 1 : `Créneaux` (les créneaux matérialisés du jour / de la date choisie).
  - Onglet 2 : `Règles & exceptions` avec petit compteur du nombre de règles actives (`N`) — on retire le suffixe technique `(T3)` du libellé utilisateur (un utilisateur métier ne sait pas ce qu'est « T3 » ; `T3` reste dans les noms de fichiers et la documentation technique). Contenu : `SlotRulesPanel` habillé au style Mote (voir ci-dessous).
- **Onglet 1 — Créneaux matérialisés :**
  - **Filter bar :** date (`input date` ou pill `Aujourd'hui`), `Service ⌄`, `Statut ⌄` (`SlotStatus`), filtre `Disponibles uniquement` (switch compact).
  - **View Tabs de statuts :** `Tous` (noir actif) · `Disponibles` · `Réservés` · `Occupés` · `Fermés`.
  - **KpiStrip 4 colonnes** : `Créneaux du jour` · `Places disponibles` (somme de `capacity - booked_count` sur les créneaux ouverts) · `Taux de remplissage` (%) · `Créneaux complets` (nombre avec `booked_count >= capacity`). Toutes calculées depuis les vrais tableaux retournés par `slot-api.ts`.
  - **Colonnes du tableau `Slot` :**
    - `Horaire` : `08:00 – 08:15` en `tabular-nums font-medium text-brand-soil` (avec icône horloge discrète).
    - `Service` : `service_name` (ou lookup via `service_id` sur la liste des services chargée) en 13px.
    - `Capacité` : **`3 / 5 réservés`** avec **mini barre de progression fine** `h-1.5 w-16 rounded-full bg-[#F1F3F7]` remplie `#6C47FF` (ou `#F43F5E` si plein) — exactement le pattern `Stock` de l'image 3 !
    - `Statut` : badge `SlotStatus` (§6.4).
    - `Publication` : petit badge ou point `Publié` (gris/vert discret) vs `Brouillon` (`bg-[#F1F3F7] text-[#475569]`) selon `published` / `is_active` — n'afficher `published` que si l'API le renvoie réellement.
    - `Jour` / `Date` : `31 déc.` (`date` formatée).
    - `⋯` (`Modifier` → `SlotFormDialog`, `Fermer / Rouvrir` (`status: 'closed'|'available'`), `Activer / Désactiver` (`is_active`), séparateur, `Supprimer` en rose → `DeleteDialog`).
  - **Bulk bar :** `Fermer la sélection` (`status: 'closed'`), `Ouvrir` (`status: 'available'`), `⋯` (`Supprimer` en masse avec confirmation — boucle d'appels API unitaires existants, jamais d'endpoint bulk inventé).
- **Onglet 2 — `SlotRulesPanel` (règles de génération `SlotRuleType`) habillé Mote :**
  - Barre supérieure propre : Filter pills `Type de règle ⌄` (les 4 types) + bouton `primary` noir `+ Nouvelle règle` (remplace le formulaire en modale custom `font-editorial` par une modale/drawer Mote propre avec RHF/Zod existant).
  - Liste ou tableau des règles :
    - Colonne `Libellé` (icône carrée de type `CalendarOff` férié / fermeture, `Clock` horaires spéciaux, `UserX` absence + `label` en 13px medium, sous-ligne en 11px gris du périmètre : `Tous les services` ou nom du service + ressource si précisée).
    - Colonne `Type` : badge `SlotRuleType` (§6.4).
    - Colonne `Période / Récurrence` : dates (`du 01/01 au 02/01` ou `01/01`) + jours de la semaine (`Lun, Mar` si `weekdays` non null) + horaires (`08:00 – 12:00` ou `Journée entière` si `start_time` null) en 12px tabulaire.
    - Colonne `État` : pastille 6px + texte `Active` (emerald) / `En pause` (gris) — bascule via le switch/toggle d'activation existant (appel `is_active` réel de `slot-rule-api.ts`).
    - `⋯` ou bouton icône `Trash2` discret ouvrant le dialogue de confirmation de suppression.
  - Garder les **presets d'exemples** présents dans le panneau (fête nationale, fermeture exceptionnelle, congés agent) comme petits boutons `ghost` discrets (`Exemple : Jour férié`) plutôt que gros blocs colorés.
- **Modales Lot B (`GenerateDialog`, `SlotFormDialog`, `UserFormDialog`, `PermissionsDialog`, `DeleteDialog`) — style commun (composant partagé `AdminModal` v1.2) :**
  - Remplacer `font-editorial` par `Inter text-[19px] font-bold tracking-[-0.02em] text-brand-soil` avec bouton `×` **nu** en haut à droite (`<button className="p-1 text-[#64708A] hover:text-brand-soil">`, pas un `AdminButton` encadré), modale blanche **`rounded-[6px]`** `border border-[#E5E8EF] shadow-[0_24px_64px_-16px_rgba(10,14,26,0.25)] max-w-[480px]` (`max-w-[560px]` si formulaire large), header séparé du corps par filet `border-b border-[#EEF1F6]` (`px-5 pt-4 pb-3.5`), corps `px-5 py-4` avec `SCROLLBAR_LIGHT`, pied `border-t border-[#EEF1F6] bg-[#FAFAFA] px-5 py-3`, voile `bg-[#0B0F17]/25` sans blur lourd. Tous les inputs/selects/textareas en `MODAL_INPUT_CLASS` (`h-9 rounded-[4px]`).
  - Pied de modale : `flex justify-end gap-2 pt-4 border-t border-[#EEF1F6]` → `Annuler` secondary + action `primary` noire (`Générer`, `Enregistrer`, `Créer`), état pending avec spinner discret `Loader2` **uniquement à l'intérieur du bouton de soumission** (pendant l'action utilisateur — les spinners restent interdits en remplacement des skeletons de chargement de page).
  - `DeleteDialog` : bouton de confirmation final en rose plein `bg-[#F43F5E] hover:bg-[#E11D48] text-white` (seul endroit où un bouton plein rose est normal).

---

### 8.9 Page 9 — `/broadcast` : « Message salle » (studio d'annonce épuré — API réelle + relais TV)

> **Source : `lib/broadcast.ts`.** Contrat `AgencyBroadcast` (`id`, `agency_id`, `message` max **280 caractères** — `BROADCAST_MAX_LENGTH`, `level` : `'info' | 'warning' | 'urgent'`, `sent_at`, `expires_at`), TTL prédéfinis `BROADCAST_TTL_OPTIONS` (`15 min`, `30 min`, `1 h`, `2 h`, `4 h`, `Journée (12 h)`). Endpoint réel `POST/GET/DELETE /organizations/{org}/branches/{branch}/broadcast` via `lib/broadcast.ts`, avec **relais local de secours** (`localStorage` + `BroadcastChannel`) uniquement en mode démo/sans backend. Ne pas casser ce double mécanisme.

Cette page n'est pas un tableau de 500 lignes : c'est un **outil de composition + aperçu en direct** (esprit propre et spatial des cartes Mote).

- **En-tête :**
  - `h1` **`Message salle`** (remplace `Message de l'agence` en `font-serif`).
  - Sous-titre : `Diffuser une annonce sur l'écran d'attente et les appareils de l'agence sélectionnée.`
  - Droite (si message actif) : bouton `secondary` danger doux **`Retirer le message`** (`Retirer l'annonce en cours` avec confirmation rapide, appelle la suppression existante de `lib/broadcast.ts`).
- **Layout en 2 colonnes (`grid lg:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start`) :**
  - **Colonne gauche — Section `Nouvelle annonce` (posée sur le blanc, séparée par un filet haut `border-t border-[#EEF1F6] pt-5` ou carte minimale `rounded-[4px] border border-[#E5E8EF] p-5`) :**
    1. **Niveau d'importance (`level`)** : 3 options sous forme de cartes radio sobres en ligne (`grid grid-cols-3 gap-3`) — chaque option : **`rounded-[4px]`** `border p-3.5 text-left cursor-pointer transition-colors` (sélectionnée : `border-[#0B0F17] bg-[#F8FAFC] ring-1 ring-[#0B0F17]`, non sélectionnée : `border-[#E5E8EF] hover:border-[#CBD5E1]`) contenant : pastille colorée 6px + icône Lucide (`Info`, `AlertTriangle`, `Megaphone` en `size={15}`) + label `text-[13px] font-semibold text-brand-soil` (`Information`, `Attention`, `Urgent`) + hint `text-[11px] text-[#64708A] mt-1`.
    2. **Champ message** : `<textarea>` `min-h-[120px] rounded-[4px] border border-[#E5E8EF] p-3 text-[13px] leading-relaxed text-brand-soil focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/15` avec compteur de caractères discret en bas à droite `184 / 280` (`tabular-nums text-[11px] text-[#64708A]`, passe en `text-[#BE123C]` à 280) et petites chips d'insertion rapide optionnelles (`Insérer :` heure actuelle, nom guichet) uniquement si elles insèrent du texte utile sans inventer de variable non supportée par l'affichage TV.
    3. **Durée de diffusion (`TTL`)** : sélecteur par **petits boutons rectangulaires `rounded-[4px]`** (pas des pilules — règle §0.1 : seules les Filter Pills sont rondes) (`flex flex-wrap gap-2`) correspondant exactement à `BROADCAST_TTL_OPTIONS` : bouton `rounded-[4px] border px-2.5 h-7 text-[12px] font-medium` (sélectionné : fond `#0B0F17` texte blanc bordure `#0B0F17`, sinon blanc bordure `#E5E8EF` texte `#475569`) — `15 min` · `30 min` (défaut) · `1 h` · `2 h` · `4 h` · `Journée (12 h)`.
    4. **Pied de formulaire :** récapitulatif en une ligne grise `text-[12px] text-[#64708A]` (`Sera affiché jusqu'à 15:45 sur l'écran de l'agence Siège`) + bouton `primary` noir `Envoyer le message` (icône `Megaphone` 14px, désactivé si message vide ou en cours d'envoi).
  - **Colonne droite (sticky `lg:sticky lg:top-6`) — Aperçu en direct & état actuel :**
    - Petit titre au-dessus : `APERÇU SUR L'ÉCRAN D'ATTENTE` (label rail 11px uppercase `#64708A`) + à droite `En direct` avec point vert si diffusion active.
    - **Maquette miniature de l'écran TV (ratio 16/9, `aspect-video rounded-[4px] bg-brand-deep p-4 flex flex-col justify-between overflow-hidden shadow-sm`)** : fond sombre Midnight comme le vrai `/tv`, simulant le bandeau d'annonce en bas ou en haut selon le vrai composant `/tv` (reprendre les mêmes classes/couleurs que le bandeau TV réel pour un aperçu fidèle à 100 % !) :
      - Niveau `info` : bandeau fond cyan sombre / texte blanc avec icône `Info`.
      - Niveau `warning` : bandeau ambre foncé/jaune sobre avec icône `AlertTriangle`.
      - Niveau `urgent` : bandeau rose/rouge `#E11D48` ou fond rose à texte fort contrasté avec icône `Megaphone`.
      - Texte de l'annonce affiché tel quel en temps réel au fil de la frappe (placeholder gris doux `Votre message apparaîtra ici…` si vide), avec un faux numéro de ticket `B-042` atténué en arrière-plan pour montrer le contexte réel de la salle.
    - Sous l'aperçu, **carte `Annonce actuellement diffusée`** : si `activeBroadcast` non null : message complet en `text-[13px] text-brand-soil`, badge de niveau + horaires `Envoyé à HH:mm · Expire à HH:mm` (compte à rebours `Encore 24 min` en `tabular-nums`) + bouton outline `Retirer maintenant`. Si aucune annonce active : empty state ultra-sobre (`Aucune annonce en cours de diffusion`) en 12px gris centré `py-6`.

---

### 8.10 Page 10 — `/rbac` : « Contrôle d'accès » (calque tableau + matrice permissions — API réelle)

> **Source : `lib/rbac-api.ts` + `app/(dashboard)/rbac/page.tsx` + `lib/modules.ts`.** Deux sections existantes : **`Modules de l'institution`** (interrupteurs d'activation par module et matrice de permissions) et **`Utilisateurs`** (liste des utilisateurs, création `UserFormDialog`, suppression `DeleteDialog`, permissions par utilisateur `PermissionsDialog`). Rôles restreints : `MODULE_REGISTRY.rbac.roles = ['SUPER_ADMIN', 'ADMIN_ORG']`.
> **Tout est branché sur `lib/rbac-api.ts` : préserver 100 % des appels réels, des clés `can_view`, `can_create`, `can_write`, `can_admin` et de la liste `MODULE_REGISTRY` (y compris la clé `rdv` qui n'a pas de route propre mais existe comme module backend).**

- **En-tête :**
  - `h1` **`Contrôle d'accès`**
  - Sous-titre : `Gérez les modules actifs de l'institution, les rôles et les permissions des membres.`
  - Droite : `primary` noir **`+ Inviter un membre`** (ouvre `UserFormDialog` refondu — même libellé que l'action existante, `+ Nouvel utilisateur` possible selon clé existante).
- **View Tabs principales (ou sections empilées séparées par un espacement généreux — recommander des onglets underline pour éviter une page interminable) :**
  - Onglet 1 : `Utilisateurs` (avec compteur du nombre total)
  - Onglet 2 : `Modules & permissions` (gestion des modules de l'institution + matrice globale par rôle si présente)
  *(Si l'utilisateur préfère la vue tout-en-un sur une page comme l'actuel, garder les deux cartes empilées avec le même habillage — les deux specs ci-dessous s'appliquent pareil.)*
- **Section `Utilisateurs` (tableau Mote) :**
  - Filter pills : `Rôle ⌄` (`Super admin`, `Admin institution`, `Admin agence`, `Superviseur`, `Agent`), `Statut` (si champ statut compte actif/désactivé fourni par `rbac-api.ts`, sinon ne pas l'inventer) + recherche `Nom, email…`.
  - Colonnes :
    - `Utilisateur` : avatar 24px initiales pastel + `name` (ou nom complet) en 13px medium + `email` en sous-texte 11px gris.
    - `Rôle` : libellé `UserRole` **en texte français coloré sans pastille ni fond** (`ROLE_LABELS` refondus selon tableau §6.4, jamais `#00d4ff` brut en texte sur blanc).
    - `Agence` (si fournie par l'API utilisateur : `branch_id` résolu en nom d'agence via store/API, sinon `Toutes / Institution` ou `—`) : texte 13px.
    - `Permissions` : résumé compact en texte 12px gris (`Lecture, Créer, Écrire…` ou `4 permissions spéciales` avec lien `Voir` ouvrant `PermissionsDialog`) — éviter de mettre 10 badges dans chaque cellule.
    - `⋯` menu ligne : `Modifier` (si `UserFormDialog` gère l'édition, sinon ouvrir `PermissionsDialog`), `Permissions` (`Shield` — ouvre `PermissionsDialog` refondu), séparateur, `Supprimer` en rose (ouvre `DeleteDialog` avec confirmation, masqué pour soi-même ou `SUPER_ADMIN` protégé selon la règle existante).
- **Section `Modules de l'institution` (cartes sobres façon liste de réglages, pas grille de grosses boîtes colorées) :**
  - Carte blanche `rounded-[4px] border border-[#E5E8EF]` :
    - En-tête `px-5 py-4 border-b border-[#EEF1F6]` : titre `Modules de l'institution` `text-[14px] font-semibold` + description `text-[12px] text-[#64708A]` `Activez ou désactivez les modules visibles pour cette institution. La navigation des utilisateurs s'adapte immédiatement.`
    - Lignes modules (`MODULE_LABELS` + `MODULE_REGISTRY`) : une ligne par module (`divide-y divide-[#EEF1F6]`) de 52px (`px-5 py-3 flex items-center justify-between gap-4`) :
      - Gauche : carré icône `h-8 w-8 rounded-[4px] bg-[#F1F3F7] flex items-center justify-center` avec l'icône Lucide du module (`MODULE_REGISTRY[id].icon` résolue dynamiquement) en `text-[#475569]` + à côté `MODULE_LABELS[id].label` en `text-[13px] font-medium text-brand-soil` et `MODULE_LABELS[id].description` en `text-[11px] text-[#64708A]` (ou badge `module.id` en mono discret pour les modules sans route dédiée comme `rdv` : sous-label précisé).
      - Droite : **Switch compact Mote** (`ModuleSwitch` actuel refondu : fond `#0B0F17` activé, `#E5E8EF` désactivé, sans état chargement qui fait sauter la ligne — l'opacité du switch passe à `opacity-60` pendant `busy`) + éventuel bouton `Permissions` (ouvre `PermissionsDialog` filtré sur ce module).
- **Dialogue `PermissionsDialog` refondu (matrice) :**
  - Titre `Permissions` + sous-titre nom du membre ou du module (`text-[13px] text-[#64708A]`).
  - Tableau matrice ultra-propre à en-têtes casse normale (`Module` / `Fonctionnalité` en première colonne, puis `Lecture` (`can_view`), `Créer` (`can_create`), `Écrire` (`can_write`), `Admin` (`can_admin`)) : en-têtes de colonnes avec petit point de couleur 6px (cyan, emerald, ambre, rose comme `PERMISSION_COLS` existant mais adouci), cellules contenant **des checkboxes carrées centrées** (`h-4 w-4`, cochées noires Ink `#0B0F17` comme dans le tableau Mote !).
  - Ligne `Tout sélectionner` par colonne (checkbox indéterminée dans l'en-tête).
  - Pied sticky : boutons `Réinitialiser` ghost à gauche, `Annuler` secondary + `Enregistrer` primary noir à droite (mutation existante de `rbac-api.ts`).

---

## 9. CONTRAINTES TECHNIQUES, ARCHITECTURE & ÉCOSYSTÈME TONDE

Ces règles garantissent que le beau design reste un vrai produit d'ingénierie TONDE, pas une coquille vide.

### 9.1 État réel du repo sur `main` (à connaître pour ne pas écrire du code qui casse)
- **Installé et utilisable tout de suite :** Next.js `16.0.10` (App Router, builds/dev avec `--webpack`), React `19.2`, TypeScript strict, Tailwind CSS `4`, `shadcn/ui` + Radix (`components/ui` — passer par `className` / variantes locales, ne pas modifier globalement les primitives partagées avec la landing), `cmdk` (palette `⌘K`), `sonner` (toasts), `framer-motion` 14 (animations douces limitées), `react-hook-form` + `zod` (`@hookform/resolvers`), `recharts` 2.15, `leaflet` / `react-leaflet`, `lucide-react`, `next-themes`, `date-fns` 4.
- **Couche HTTP réelle existante (Lot B) — NE PAS LA CONTOURNER :**
  - `lib/tonde-api.ts` fournit `tondeApi<T>(path, options)` (wrapper `fetch` vers l'API, retournant `ApiResult<T>`) et `sessionToken()` (lit `localStorage["tonde:access_token"]`).
  - Modules métier déjà branchés : `lib/slot-api.ts`, `lib/slot-rule-api.ts`, `lib/booking-api.ts` (contient aussi `RdvStats` et les stats RDV), `lib/rbac-api.ts`, `lib/broadcast.ts` (avec fallback local `BroadcastChannel` pour l'aperçu TV sans backend).
  - Pattern de déballage des réponses existant dans ces fichiers : enveloppe `{ success, data, message }` (ou `{ success:false, message/detail }` selon endpoints) gérée par une petite fonction `unwrap` locale (`booking-api.ts`). **Réutiliser `tondeApi` et les fonctions de `lib/*-api.ts`** plutôt que d'inventer un client Axios parallèle ou d'appeler `fetch` en direct dans les composants.
  - Blocage d'authentification connu (`TACHES.md` **W-01**, priorité P0) : le login est encore simulé et n'écrit pas `sessionToken` ; les routes ne sont pas protégées par `middleware.ts`. C'est une tâche indépendante du redesign visuel : ne pas la mélanger silencieusement à une refonte de page, sauf si le propriétaire demande explicitement de traiter W-01.
  - Autres tâches de référence (`TACHES.md` sur `main` — source de vérité des tâches web avec `W-01` à `W-09`) :
    - **W-02 (P0)** : URL API par défaut à aligner sur le backend déployé (`https://tonde-api-bdi.onrender.com` d'après `TACHES.md`, variable `NEXT_PUBLIC_API_URL` et `NEXT_PUBLIC_WS_URL`).
    - **W-03 (P1)** : brancher le cockpit historique (`dashboard`, `queue`, `agents`, `analytics`) sur l'API réelle (dépend de W-01 + W-02, réutilise `lib/tonde-api.ts`, badge `Démo` seulement si backend injoignable en dev, jamais de mock présenté comme réel).
    - **W-04 (P2)** : plus aucun lien de navigation vers un placeholder mort.
    - **B-xx dépendances backend** : `B-08` (OpenAPI pour types/contrats — W-06), `B-12` (sémantique priorités / `TRANSFERRED` — affichage files/agents), `B-06` (disponibilité mensuelle + `published` pour les créneaux).
- **Prescrit par les skills MAIS PAS ENCORE INSTALLÉ :** TanStack Query, Zustand, Axios, i18next, TanStack Table, jsPDF, SheetJS, ESLint fonctionnel (`npm run lint` sans config — `TACHES.md` W-05).
  - **Règle pendant la migration design page par page :**
    - **Ne pas introduire silencieusement des dépendances majeures au milieu d'un redesign visuel sans l'accord du propriétaire / de Vital.** Leurs installations sont des décisions séparées (ex: W-05 pour ESLint/Vitest/CI).
    - Pour les pages historiques sur mocks (`dashboard`, `queue`, `agents`) : isoler les données mockées dans des modules dédiés (ex: adaptateur `lib/admin/demo-adapter.ts` clairement nommé « démo ») **hors du JSX des composants de présentation**, pour brancher `tondeApi` en W-03 sans réécrire l'UI.
    - i18n : même avant i18next, centraliser les libellés dans des objets de labels typés (`FR`/`RN`/`SW`/`EN` via le `lang` du store existant, comme dans le layout actuel) afin de respecter le multilinguisme dès maintenant sans dépendance manquante.
    - Tables : tableau React + Tailwind propre avec tri/filtres/pagination encapsulés dans des hooks `< 200 lignes` pour la phase de refonte ; TanStack Table pourra être introduit plus tard pour les listes complexes à tri/filtre serveur.

### 9.2 Qualité de code obligatoire
- **TypeScript strict, zéro `any`** (`@typescript-eslint` ou équivalent, `unknown` + narrowing si nécessaire).
- **Composants < 200 lignes**, une responsabilité par fichier (découper table, ligne, colonnes config, filtres, drawer, sections du drawer en sous-composants dans `components/admin/<domain>/`).
- **Tailwind uniquement pour le style** — pas de `<style>` inline injecté ni de styles `style={{...}}` pour la mise en page. Exceptions acceptables et limitées aux **valeurs dynamiques de données** impossibles à exprimer statiquement en classes Tailwind : largeur dynamique d'une barre de progression (`style={{ width: `${pct}%` }}`), couleur calculée depuis une map constante typée si aucune classe utilitaire ne correspond, angle d'une jauge SVG. Privilégier des variables CSS locales en ligne uniquement si nécessaire. **Jamais** de couleur hex arbitraire en style inline pour un texte statique : utiliser les classes Tailwind.
- **Icônes : `lucide-react` uniquement** dans le dashboard (cohérence de stroke `1.75`–`1.9`, tailles 12/14/15/16px). Pas d'emojis comme icônes de fonctionnalités (les drapeaux emoji actuels du sélecteur de langue peuvent être remplacés par le code `FR` / `RN` / `SW` / `EN` en texte — plus sobre et professionnel sur Mote, et sans problème d'affichage des drapeaux sous Windows !).
- **Accessibilité :**
  - Contraste texte ≥ 4.5:1 (surtout sur les badges : textes foncés §6.4, jamais cyan clair ou jaune clair en texte sur blanc).
  - Navigation clavier complète : `Escape` ferme drawer/quick-preview/dropdown, `Tab` reste piégé dans un drawer modal, raccourcis `⌘K`/`Ctrl+K` (recherche) et `⌘E`/`Ctrl+E` (éditer l'élément ouvert dans le drawer) documentés et fonctionnels.
  - `aria-label` sur tous les boutons icônes seuls (`⋯`, `×`, `↗`, fermeture sidebar), `aria-current="page"` sur l'item de navigation actif, `role="status"` sur les badges de connexion live (sans `aria-live` bavard qui lirait chaque seconde des chronomètres — **jamais** de chronomètre `mm:ss` en `aria-live` !).
  - Cibles tactiles confortables (min 32px desktop, 40px mobile).

### 9.3 Contrats écosystème & sécurité (non négociables)
- **`org_id` vient du JWT côté backend** : jamais forgé, jamais deviné côté client, jamais stocké en clair comme source de confiance. Les filtres UI ne font que restreindre la vue à l'intérieur du périmètre autorisé par le backend.
- **Hiérarchie** `Organization → Branch → Service → Counter → Ticket` respectée dans les sélecteurs en cascade des formulaires (créer un ticket manuel = choisir Service de l'agence active → ne propose que les services actifs de cette agence ; assigner un agent = choisir un guichet de son agence).
- **Statuts** limités aux 6 valeurs officielles de `types/tonde.ts`. Ne pas créer de statut backend `TRANSFERRED` ou `CANCELLED` dans les types partagés (un transfert émet l'event `TICKET_TRANSFERRED` tout en laissant le ticket dans son cycle de vie `WAITING`/`CALLED` côté moteur — le label « Transféré » est un libellé d'historique ou d'affichage contextuel, pas un 7e statut du ticket à stocker à la place du vrai statut).
- **Contrats API** : succès `{ success: true, data, message }`, erreur `{ success: false, detail: { code, message } }`.
- **Jamais d'endpoint, champ ou événement inventé.** Dès qu'une action ou info de notre maquette suppose un endpoint non confirmé (ex: bulk-transfer de tickets, historique multi-visites d'un visiteur, annotation interne sur un ticket, vues de filtres sauvegardées côté serveur), afficher un mock clairement étiqueté en mode démo ET remonter à Vital avec le format officiel :
  ```
  🔗 DÉPENDANCE INTER-COUCHE DÉTECTÉE
  Couche concernée  : Backend FastAPI
  Besoin identifié  : ...
  Payload attendu   : ...
  Réponse attendue  : ...
  Impact sur mon travail : ...
  Action demandée   : Valide ce contrat ou fournis-moi le schéma existant.
  ```
- **RBAC :** les actions non autorisées par le rôle sont **masquées (non rendues)**, conformément à `.Zed/rules.md` règle 7 et au skill `tonde_web_admin` (pas seulement grisées sauf cas précis où montrer l'existence de l'action avec une explication métier est utile à un `SUPERVISEUR` — règle générale : masquer).
  - Bouton `+ Nouvelle agence` : `SUPER_ADMIN`, `ADMIN_ORG`.
  - `Paramètres` sensibles & matrice RBAC : `SUPER_ADMIN`, `ADMIN_ORG` (lecture limitée pour `ADMIN_AGENCE`/`SUPERVISEUR` selon matrice existante).
  - Actions de supervision temps réel (appel manuel, transfert, changement de priorité, marquer absent) : selon matrice RBAC existante dans `agents/page.tsx` (`can_call`, `can_transfer`, `can_noshow`…).

---

## 10. DO / DON'T — SYNTHÈSE VISUELLE RAPIDE (À RELIRE AVANT CHAQUE ÉCRAN)

| ✅ FAIRE (le reflet exact des 4 images Mote — v1.2) | ❌ NE PAS FAIRE (l'ancien dashboard / erreurs du pilote v1.1) |
|---|---|
| Sidebar Midnight `#0A0E1A`, recherche `⌘K` dedans (`rounded-[4px]`), item actif `bg-white/[0.09]` `rounded-[4px]` + tuile icône blanche `18px` `rounded-[3px]` | Item actif plein cyan fluo, item actif `rounded-lg`/`rounded-xl`, ou barre de scroll Windows grise native dans la sidebar |
| Scrollbar custom `SCROLLBAR_DARK` (piste transparente, thumb blanc `30 %` hover `50 %`) et `SCROLLBAR_LIGHT` sur le contenu | Poser `scrollbar-width: thin` ou `scrollbar-color` non `auto` avec `::-webkit-scrollbar` → Blink les ignore et remet la barre grise moche de Windows |
| `<main>` en **`bg-white`** continu, tableau posé **directement sur le blanc sans boîte bordée**, séparé du rail par un simple filet `border-l border-[#EEF1F6]` | Fond gris `#F7F8FA` avec un tableau enfermé dans une carte `rounded-xl border`, et un rail enfermé dans une autre carte bordée à côté |
| Angles courts **`rounded-[4px]`** boutons/inputs/tabs actifs/cartes, `rounded-[5px]` menus et quick-preview, `rounded-none` drawer docké, `rounded-[6px]` modales | `rounded-xl` (12px), `rounded-lg` (8px), boutons pilules, tabs de vue actifs en `rounded-full` |
| **Seules les Filter Pills (`Service ⌄`) et avatars ronds (`rounded-full`)** | Rendre toutes les Filter Pills rectangulaires, ou à l'inverse rendre tous les boutons et View Tabs ronds |
| Espace de travail commence par `h1` 28px semibold seul + boutons à droite | Grosse barre blanche `h-16` chargée + `h1` éditorial `display-md` + badge `Cockpit` gris à côté du titre |
| Boutons noirs Ink `#0B0F17` (`rounded-[4px] h-8`) et secondaires de drawer **`soft` gris clair sans bordure** (`Print`, `Duplicate` style) | Gros boutons outline blancs bordés partout dans le header de drawer, boutons pilules violets/cyan |
| Badges statut : **pastille 6px (ou ✓/✕) + texte foncé coloré SANS fond** (`✓ Paid` style) | Badges en capsules de fond teinté à 10 % (`bg-amber-500/10` etc.), badges 10px uppercase gras fond néon |
| Drawer docké `rounded-none` : **`↗` `×` nus sur une ligne en haut à droite, PUIS titre `22px font-bold` pleine largeur, puis badges pastille+texte, puis boutons noir + `soft` + `⋯` inline, puis filet + onglets `Order items 2` style, sans footer kbd** | Titre 20px semibold à gauche et boutons ghost carrés sur la même ligne à droite, `⋯` poussé au loin par `ml-auto`, barre de pied kbd inutile |
| Quick-Preview `w-[320px]` `rounded-[5px]` : header Midnight fin avec icône 12px + `↗` `×` nus, vignettes `rounded-[3px]`, pied `justify-between` de **4 liens nus texte+icône** (`Appeler` `Transférer` `Imprimer` `⋯`) | Quick-Preview `rounded-xl` de 340px, gros bouton noir/bordé en bas à gauche et `⋯` isolé à droite |
| Bulk bar **rectangle noir `rounded-[4px]` ~32px** avec `×` carré gris foncé, compteur dans chip `bg-white/15 rounded-[3px]`, actions blanches nues | Grande capsule noire de stade `rounded-full` haute de 48px avec boutons `rounded-full` dedans |
| KPI (`1,582` style) et rail droit posés directement sur le blanc avec filets horizontaux internes | Bandeau KPI dans un conteneur bordé avec `divide-x`, rail droit dans une carte blanche bordée |
| Bordures grises neutres `#E5E8EF` et filets `#EEF1F6` | Bordures violettes `border-brand-forest/10` sur chaque carte et chaque ligne |
| En-têtes de tableaux 12px gris `font-medium` en casse normale (`Ticket`, `Statut`) | En-têtes 10px `uppercase tracking-[0.16em] font-extrabold` |
| Texte tableau 13px, chiffres `tabular-nums`, codes mono 12px | Texte 14–16px partout avec icônes 20px et cartes géantes qui ne montrent que 5 lignes |
| Avatars initiales 24px ronds dans tableaux, miniatures carrées `rounded-[3px]`/`[4px]` pour services/produits | Grosses icônes dans des carrés de couleurs saturées à côté de chaque KPI |
| Drawer à droite avec voile léger `bg-[#0B0F17]/[0.06]` | Modale centrée opaque qui cache toute la liste ou overlay noir à 60 % |
| Courbes fines, grille quasi invisible, crosshair discret, switch comparaison | Grilles grises épaisses, points sur chaque coordonnée, légendes Recharts par défaut, camemberts 6 couleurs |
| Skeletons qui imitent la forme exacte du tableau | Spinners circulaires centrés sur fond blanc vide |
| `FR` / `RN` / `SW` / `EN` texte pour la langue | Emojis drapeaux 🇫🇷🇧🇮 qui s'affichent comme lettres `BI` sous Windows |
| Sidebar avec hiérarchie de 3–4 items principaux clairs et peu de bruit | Des badges, bordures, animations `pulse` et sous-titres en tracking 0.26em partout |

---

## 11. PLAN DE MIGRATION PAGE PAR PAGE (GARDE-FOUS)

1. **Branche de travail : `admin_design` (basée sur `origin/main` à jour, SHA de départ `6e3b78a`).**
   - Pourquoi `main` et non `landing_page_v2` : `main` contient déjà **100 % de la landing v2** (PR #7 mergée) **plus le lot B de Vital** (RBAC, `slots`, `bookings`, règles T3, RDV `staff_created`, `broadcast`) et `TACHES.md` (PR #8/#9). Partir de `landing_page_v2` aurait perdu 15 commits de travail sur le dashboard.
   - Règle `TACHES.md` du dépôt : les branches partent de `main` et passent par **Pull Request**. Pour une intégration propre, on travaille sur `admin_design` (ou des sous-branches `feat/admin-design-<page>` depuis `admin_design` / `main` selon le souhait de Vital), et à l'ouverture d'une PR vers `main` on met à jour la ligne concernée de `TACHES.md` si la PR traite une tâche `W-xx` (statut `🔵 En cours`, n° de PR, responsable, date).
2. **Zéro régression site public :**
   - Ne pas modifier `app/layout.tsx` de manière à changer les variables de la landing (si ajout de `JetBrains Mono`, la charger dans `app/(dashboard)/layout.tsx`, pas dans le layout racine).
   - Ne pas modifier les valeurs de `:root` ou de `@theme` dans `app/globals.css`. Si de nouveaux tokens sont nécessaires, les scoper sous `.admin-shell` (appliqué sur la racine de `app/(dashboard)/layout.tsx`).
   - Ne pas modifier `components/ui/*` partagés de façon globale sans vérifier leurs usages hors dashboard (utiliser `className` au point d'appel ou créer des wrappers dans `components/admin/`).
   - Vérifier après chaque page refaite que `/` (landing v2) et `/login` sont visuellement strictement identiques à avant.
3. **Préserver les connexions API réelles du Lot B :**
   - Sur `/slots`, `/bookings`, `/broadcast`, `/rbac` (et sections réelles de `/settings`), la refonte est **uniquement visuelle et structurelle (découpage en sous-composants)** : mêmes fonctions `lib/*-api.ts`, mêmes payloads, même gestion des erreurs, même filtrage `enabledModules` dans le Shell.
4. **Déroulé type d'une page :**
   - Annoncer la page sur laquelle on travaille (une seule à la fois).
   - Relire ce document + ouvrir les images Mote correspondantes.
   - Construire/découper en composants `components/admin/...` (< 200 lignes chacun, zéro `any`).
   - Brancher sur la route cible uniquement.
   - Tester `npx tsc --noEmit` (TypeScript strict) et `npm run build` (`next build --webpack` — obligatoire sous Windows selon `TACHES.md`).
   - Lancer `npm run dev` et prendre des captures d'écran réelles de la page à 1440px (desktop avec rail + drawer ouvert + sélection bulk) et 1280px / mobile 390px, puis les comparer visuellement aux images Mote et aux specs de ce document.
   - Présenter le résultat au propriétaire pour validation avant de passer à la page suivante (et commit par page propre).
5. **Prochaine page une fois la précédente validée.** Ne jamais enchaîner toutes les pages refondues non vérifiées d'un coup.

---

## 12. CHECKLIST FINALE AVANT DE LIVRER UNE PAGE DU DASHBOARD

Cocher mentalement (et vérifier sur capture d'écran) chaque point :

- [ ] Ai-je relu ce fichier (notamment **§0.1 Règle d'or v1.2**) et regardé au moins `mote-04-orders-rail-bulkbar.png` (et les images 1/2/3 pour quick-preview et drawers) ?
- [ ] Nos couleurs TONDE sont-elles respectées (Violet `#6C47FF`, Cyan `#00D4FF` en accents, Midnight `#0A0E1A` sidebar, Ink `#0B0F17` boutons primaires) sans détourner la palette d'une autre marque ?
- [ ] **Rayons :** boutons/inputs/sidebar items/View Tabs actifs/cartes en `rounded-[4px]`, menus/popovers/quick-preview en `rounded-[5px]`, drawer docké en `rounded-none` (`0px`), modales en `rounded-[6px]` ? **Aucun `rounded-xl`/`rounded-lg`/`rounded-md` résiduel ? Seules les Filter Pills et avatars ronds (`rounded-full`) ?**
- [ ] **Surfaces :** `<main>` en `bg-white`, tableau **sans boîte externe bordée**, `KpiStrip` sans boîte ni `divide-x`, rail droit sans boîte externe (filet gauche + filets internes `#EEF1F6`) ?
- [ ] **Scrollbars :** `SCROLLBAR_DARK` sur la `<nav>` de sidebar (piste transparente, thumb blanc translucide) et `SCROLLBAR_LIGHT` sur `<main>`, drawers, modales et listes de popovers — aucune barre Windows grise native ?
- [ ] Titre `h1` en Inter semibold ~26–28px tracking `-0.025em` (pas de serif, pas de `display-md` landing, pas de badge `Cockpit` gris à côté) ?
- [ ] Bouton d'action principal en noir Ink `#0B0F17` `rounded-[4px]` (`h-8` / `h-7`, chip `kbd` `rounded-[3px]` si raccourci) ?
- [ ] Tableau : en-têtes 12px medium casse normale gris `#64708A` (`h-9`), lignes `h-11`, cellules 13px, chiffres tabulaires, zéro zébrure, zéro bordure verticale, sélection lavande `bg-brand-forest/[0.045]` ?
- [ ] Badges de statut : **pastille 6px + texte coloré SANS fond pilule**, mapping officiel §6.4 respecté (aucun `backgroundColor` de badge) ?
- [ ] **Header Drawer :** `↗`/`×` **nus** au-dessus du titre en haut à droite, titre `text-[22px] font-bold` pleine largeur, badges sans fond, bouton `primary` noir + boutons `soft` gris clair sans bordure + `⋯` **inline sans `ml-auto`**, filet bas puis onglets underline avec compteur gris (`Parcours 2` style), **pas de footer kbd** ?
- [ ] **Quick-Preview :** `rounded-[5px]` `w-[320px]`, header Midnight fin avec icône + `↗` `×` nus, vignettes `rounded-[3px]`, pied `justify-between` de 4 liens nus texte+icône (`Appeler`/`Transférer`/`Imprimer`/`⋯`) ?
- [ ] **Bulk bar :** rectangle noir `rounded-[4px]` ~32px avec chip compteur `rounded-[3px]` et actions nues (pas de `rounded-full`) ?
- [ ] Le contenu est-il **vraiment métier TONDE** (tickets, services, agences, guichets, AWT, AHT, no-show, SLA, visiteurs anonymes gérés proprement) et non du contenu e-commerce générique ou des données inventées mensongères ?
- [ ] Drawer / Quick-preview / Bulk bar fermables au clavier (`Escape` ne ferme que la couche supérieure, focus correct) ?
- [ ] Actions interdites au rôle courant **masquées** (RBAC) et `org_id` jamais forgé ?
- [ ] États Skeleton, Empty, Error et Offline prévus et propres ?
- [ ] Aucun `any`, aucun composant > 200 lignes, aucun CSS inline décoratif, aucune modification de la landing (`/`), `tsc --noEmit` et `next build --webpack` au vert ?
- [ ] Aucun endpoint / event inventé : toute dépendance manquante signalée via `🔗 DÉPENDANCE INTER-COUCHE` ?

---

## 13. NOTES D'IMPLÉMENTATION v1.1 — PILOTE `/queue` (validé techniquement, en attente de validation produit)

Cette section consigne les arbitrages concrets faits lors de la réalisation du pilote `/queue` et du nouveau Shell admin. Elle fait foi pour les pages suivantes.

### 13.1 Shell admin et navigation
- **`app/(dashboard)/layout.tsx`** monte désormais `TondeStoreProvider` + `AdminShell` (sidebar Midnight `248px` / repliée `68px`, pas de topbar desktop, barre `h-14` mobile uniquement).
- **`⌘K` (Ctrl+K)** : palette `cmdk` avec pages autorisées par `enabledModules` + rôle, actions rapides (`Créer un ticket manuel` → `/queue?new=1`), changement d'agence active, et **recherche dans les tickets indexés** (mis en cache `sessionStorage` par `/queue` via `lib/admin-ticket-index.ts` en attendant W-03). Les clics ticket naviguent vers `/queue?search=<code>` : la page lit `useSearchParams()` à l'intérieur d'une frontière `<Suspense>` (fallback `QueuePageSkeleton`) et nettoie l'URL par `router.replace('/queue', { scroll: false })` — réactif même quand on est déjà sur `/queue`.
- **Test RBAC sans backend** : le menu profil propose `Rôle RBAC (test)` (`ADMIN_ORG`, `ADMIN_AGENCE`, `SUPERVISEUR`, `AGENT`) pour vérifier immédiatement le masquage des actions interdites. À retirer lors du branchement W-01.
- **Honnêteté `Démo` (W-03)** : aucun indicateur « En direct » mensonger. Pied de sidebar = pastille ambre `Mode démo` + chip `local` ; badge `Données fictives (Démo)` dans l'en-tête `/queue` avec popover expliquant les dépendances (`W-01`, `W-02`, `W-03`, `B-12`).

### 13.2 Règles métier appliquées sur `/queue`
- **Raccourci clavier contextuel `A` (Appeler / Rappeler) — aligné v1.2 sur la chip affichée :** `A` déclenche **uniquement l'appel sonore** : `Appeler` quand `status === 'WAITING'`, `Rappeler` quand `status === 'CALLED'` (tous deux `actions.onCall(ticket.id)`), à condition que `permissions.canCall` soit vrai. La chip `A` s'affiche **sur ce bouton précis** (`shortcut="A"` sur `Appeler` quand `WAITING`, et sur `Rappeler` (`variant="soft"`) quand `CALLED`). `Prendre en charge` (quand `CALLED`) et `Terminer` (quand `SERVING`) sont des boutons `primary` noirs **sans chip `A`** et ne réagissent pas à la touche `A` — ainsi la chip affichée et le raccourci réel ne divergent jamais. Inactif si focus dans un input/textarea, avec modificateur, ou si plus d'un drawer/modal Radix est ouvert (`document.querySelectorAll('[role="dialog"][data-state="open"]').length !== 1`).
- **Statuts officiels uniquement** (`TicketStatus`) et niveaux de priorité officiels (`standard | priority | vip | urgent`). Aucune valeur `TRANSFERRED` ajoutée à `TicketStatus`.
- **Événements WS jamais inventés** : `WsEventType` ne contient ni `TICKET_COMPLETED` ni `SERVICE_STARTED`. Dans le journal **local UI uniquement**, `TicketEventType` distingue des types UI internes clairement nommés (`SERVICE_STARTED`, `TICKET_COMPLETED`, `PRIORITY_CHANGED`, `AGENT_REASSIGNED`) et les libellés affichés sont toujours en français (« Service terminé », etc.), jamais des codes bruts. Pour la persistance backend, les événements `QUEUE_UPDATE` portent la mise à jour — **contrat exact à confirmer (voir §13.4)**.
- **Préfixes de tickets cohérents avec l'écran TV (branche Siège)** : `urgent` → `U` ; sinon service `VIP` → `V` ; Ouverture/Prêt/Crédit → `C` ; Mobile Money/Renseignements → `M` ; Retrait/Dépôt/Virement/Change/Caisse → `A` ; sinon `R`. Numérotation = max existant du préfixe + 1 sur 3 chiffres.
- **Cohérence guichets ↔ tickets** : `Guichet` ne stocke pas de `currentTicket` — le ticket courant est **dérivé** des tickets `CALLED`/`SERVING` (max 1 actif par guichet). Pause/fermeture d'un guichet occupé bloquée avec toast explicite. Badge `Débordé` dérivé du chrono de service > `sla.maxHandleMinutes`. Alignement TV Siège au chargement : `G-04` fermé, `G-07` en pause, guichets actifs TV `G-01, G-02, G-03, G-05, G-06, G-08`.
- **Transfert** : remet le ticket en `WAITING` sur le service cible (orientation vers un guichet préféré possible, sans appel automatique) ; note bleue honnête dans la modale l'expliquant. Limites d'éligibilité : `WAITING`, `CALLED`, `ABSENT` (pas en plein service).
- **Simulation de flux** : désactivée par défaut. Quand activée, les nouveaux tickets sont **tamponnés** derrière le bandeau noir flottant **`rounded-[4px]`** `+ N nouveaux tickets · Afficher` (rectangle compact à coins 4px — pas une grosse capsule — aucune ligne qui saute sous la souris). Le tri par attente n'est pas recalculé chaque seconde.

### 13.3 Pièges techniques résolus (à ne pas reproduire)
- **Empilement Drawer + Modal Radix** : `DismissableLayerContext` gère nativement les couches. Nos z-index (`Quick-Preview z-30` non modale < `Drawer z-40` modal < `Modale z-50` modal) permettent d'ouvrir `Transférer` / `Réaffecter` / `Dossier incomplet` par-dessus un drawer : `Escape` ne ferme que la couche la plus haute. La Quick-Preview est non modale et masquée dès qu'un drawer s'ouvre (pour ne jamais rester derrière son voile).
- **Hydratation React (#418) sur les chronos** : interdiction de `Date.now()` dans le rendu initial SSR. Utiliser `DEMO_BASE_TIME` (`queue-utils.ts`) pour `useNow` et `buildDemoTickets`, puis un recalage unique au montage client (`rebaseTicketTimestamps` protégé par ref, compatible StrictMode) qui préserve les durées écoulées et affiche les vraies heures du jour.
- **Débordement horizontal mobile invisible au test `body.scrollWidth`** : un `<span className="sr-only">` (`position: absolute`) dans un conteneur `overflow-x-auto` **non positionné** se positionne par rapport au viewport initial et fait exploser `document.documentElement.scrollWidth` (ex. `963` à 390 px de viewport) malgré `overflow-x: hidden` sur `body` (propagé au viewport).
  - **Règle** : toujours mettre `relative` sur tout wrapper `overflow-x-auto` contenant des éléments positionnés en absolu (`sr-only` compris), et `overflow-x-clip` sur le `<main>` du Shell.
- **Couleur d'accent cyan globale** : `--accent: #00d4ff` du `globals.css` partagé rend les focus natifs Radix et checkboxes navigateur cyan. Toujours surcharger explicitement (`focus-visible:ring-brand-forest/40`, checkboxes custom Ink `#0B0F17` ou `accent-[#0B0F17]`).

### 13.4 🔗 DÉPENDANCES INTER-COUCHE (à signaler à Vital — aucun endpoint inventé ici)
Pour brancher `/queue` sur le vrai backend (`W-01` session réelle, `W-02` URL API, `W-03` cockpit sur API), les points suivants doivent être confirmés dans `tonde-docs/api-contract.md` (fichier **absent de cette machine**) et/ou par le backend :

1. **Lecture des files par agence (`W-03`)** : route de liste des tickets d'une branche (`WAITING` + actifs + historique du jour), filtres/pagination serveur, et présence des champs utilisés par le design : `priority` (4 niveaux), `channel` (borne/mobile/guichet/RDV), `lang` (FR/RN/SW/EN), `has_appointment` / heure de RDV, `notes` (motif incomplet), `guichet` assigné, `called_at` / `serving_at` / `completed_at` (indispensables pour AWT/AHT/SLA exacts — le client ne doit pas deviner les durées).
2. **Commandes ticket (unitaires et/ou batch)** : appel + assignation guichet (et **gestion du conflit** si deux agents appellent le même ticket : code métier dans `error.detail.code`), rappel, prise en charge, clôture normale, clôture `INCOMPLETE` avec motif obligatoire, absence, changement de priorité, transfert vers service/guichet. Préciser si le batch est une route unique ou des appels unitaires.
3. **Sémantique `B-12` (`priority` / `TRANSFERRED`)** : confirmer la liste exacte des statuts côté base (`TRANSFERRED` existe-t-il en persistance ?) et le comportement au transfert (le ticket garde-t-il sa priorité, sa position d'arrivée, son `code` préfixé du service d'origine ou reçoit-il un nouveau code ?). Aujourd'hui l'UI remet en `WAITING` avec priorité conservée — à aligner.
4. **Contrat WebSocket des clôtures et états** : `WsEventType` (`types/tonde.ts`) ne liste pas `TICKET_COMPLETED` ni d'event de prise en charge explicite hors `QUEUE_UPDATE` / `TICKET_CALLED` — confirmer quels events déclenchent `DONE` / `INCOMPLETE` / `SERVING` côté TV et Admin pour synchroniser l'écran salle et `/queue` en temps réel sans polling approximatif.
5. **Cycle de vie guichet et agent** : endpoints/événements officiels pour ouverture, pause, fermeture, réaffectation d'agent (`GUICHET_STATUS` et `AGENT_PAUSE` existent dans `WsEventType` — confirmer payloads et permissions) et règle backend en cas de pause d'un guichet avec ticket `CALLED` non résolu.
6. **RBAC fin et téléphone visiteur** : la matrice actuelle déduit `canReassign`, `canViewPhone` (masqué `SUPERVISEUR` et `AGENT`), `canPriority` des 6 `UserRole`. Confirmer les rôles réels du JWT et si le numéro de téléphone visiteur doit être masqué côté serveur selon le rôle (sécurité ≠ simple masquage UI).
7. **Export PDF du jour** : l'export CSV est fonctionnel côté client ; l'entrée `PDF du jour` est volontairement désactivée (`bientôt disponible`) tant qu'aucune lib PDF (jsPDF non installé) ni route d'export serveur n'a été retenue par Vital.

`TACHES.md` n'est volontairement pas modifié sur la branche de design `admin_design` (ce chantier ne livre pas `W-03` lui-même ; la ligne concernée sera mise à jour lors de la PR de branchement API vers `main`).

---

## 13.5 RECTIFICATION DESIGN v1.2 — FIDÉLITÉ EXEMPLAIRE MOTE & SCROLLBAR (avant `/dashboard`)

Contexte : le propriétaire a validé l'ensemble fonctionnel et l'ambiance générale du pilote v1.1 (*« c'est vraiment parfait »*), mais a relevé deux écarts précis avant de lancer `/dashboard` :
1. **Scrollbar de la sidebar non stylée sous Windows** (barre grise native visible malgré `scrollbar-width: thin`).
2. **Border-radius trop arrondis et headers de modèles non conformes** aux 4 captures Mote (`rounded-xl` 12px sur tableaux/rail/kanban/quick-preview, `rounded-lg` 8px sur boutons, View Tabs `rounded-full`, badges à fond teinté 10 %, titre du drawer à gauche avec icônes ghost sur la même ligne, `⋯` repoussé par `ml-auto`, footer kbd dans le drawer ticket).

Corrections actées et appliquées dans la présente v1.2 (avant de coder `/dashboard`) :
- **Charte mise à jour EN PREMIER** (§0.1 Règle d'or, §2.1, §3.2, §4.1 + §4.1.1 scrollbars, §5 sidebar, §6.1 à §6.10, §7, §8 blueprints, §10 Do/Don't, §12 checklist, §13.2 règle touche `A`).
- **Scrollbar custom sans toucher `globals.css` :** création de `lib/admin-scrollbar.ts` exportant `SCROLLBAR_DARK` et `SCROLLBAR_LIGHT` (variantes arbitraires Tailwind `[&::-webkit-scrollbar]:w-[5px]` / `w-[6px]`, `[&::-webkit-scrollbar-track]:bg-transparent`, `[&::-webkit-scrollbar-thumb]:bg-white/30` hover `/50` sur sidebar, `bg-[#64708A]/25` hover `/40` sur fond clair, `rounded-[3px]` ; `scrollbar-color` réservé à Firefox via `supports-[-moz-appearance:none]` uniquement, car en Blink `scrollbar-color` non `auto` **ou** `scrollbar-width` non `auto` neutralise `::-webkit-scrollbar` — vérifié en Chrome headed Windows : `offsetWidth - clientWidth === 5` et thumb blanc translucide sur piste invisible). Appliquée à `<nav>` de la sidebar, `<main>` du Shell (`bg-white` désormais), corps de `AdminDrawer` et `AdminModal`, `Command.List` de la palette, listes de `FilterPill` et `NotificationsPopover`.
- **Primitives refondues :** `AdminButton` (`rounded-[4px]`, tailles `sm h-7` / `md h-8` / `icon h-7 w-7`, variante **`soft`** `bg-[#F3F4F6]` sans bordure, icônes 13px, chip kbd `rounded-[3px]`), `DotBadge` (pastille 6px + texte coloré sans fond ni padding pilule), `AdminDrawer` (en-tête empilé v1.2 : icônes nues `↗`/`×` en haut à droite, titre 22px `font-bold`, badges `gap-x-4`, boutons + `soft`, corps avec `SCROLLBAR_LIGHT`), `AdminModal` (`rounded-[6px]`, `×` nue, titre 19px bold, filet sous header, pied `bg-[#FAFAFA]`, `MODAL_INPUT_CLASS` `h-9 rounded-[4px]`), menus `rounded-[5px]` / items `rounded-[3px]`, `ViewTabs` actif `rounded-[4px]` `h-7`, `FilterPill` `rounded-full` `h-7` (seul contrôle rond).
- **Shell :** `<main>` blanc + `SCROLLBAR_LIGHT`, toasts `rounded-[5px]`, items de sidebar `h-8 rounded-[4px]` `text-[12.5px]` + tuile active `18px` `rounded-[3px]`, recherche/sélecteur d'agence/profil en `rounded-[4px]`.
- **`/queue` :** tableau sans boîte externe sur le blanc (`<div className="bg-white">` + scroller interne `relative overflow-x-auto` — attention aux sélecteurs de tests qui ciblaient `closest('div.overflow-hidden')`, désormais `closest('.overflow-x-auto')`), lignes `h-11`, rail sans boîte avec filet gauche `border-l border-[#EEF1F6] pl-5` à `min-[1400px]`, `TicketDrawer` avec onglets **`Parcours N`** / `Chronologie N` (l'onglet `Parcours` contient `ParcoursSection` + `InformationsSection` + `VisitorSection` avec avatar 56px `rounded-[4px]`), boutons drawer `primary` + `soft` et `⋯` inline sans `ml-auto`, plus de `footer` kbd, règle `A` = Appeler/Rappeler ; `TicketQuickPreview` en `w-[320px]` `rounded-[5px]` avec pied `justify-between` de 4 actions nues (`Appeler`/`Terminer`, `Transférer`, `Imprimer` via `actions.onPrint`, `⋯`) ; `BulkActionBar` rectangulaire `rounded-[4px]` ~32px ; header de page sans chip `Cockpit` et mention `Données fictives (Démo)` en texte+pastille ambre sans bordure pilule ; guichets/kanban/dialogs en `rounded-[4px]`.
- **Périmètre de l'étape v1.2 initiale (`3932760`) :** `/dashboard` n'était volontairement pas modifié à cette étape (consigne *« Ne code pas encore dashboard »*). **Mise à jour suivante :** le propriétaire a validé le rendu v1.2 de `/queue` et donné le feu vert **`« vas-y pour le dashboard... »`** → la page 2 `/dashboard` (« Aperçu ») est réalisée selon le blueprint affiné **§8.2** et les notes **§13.6** ci-dessous, sans toucher aux autres pages admin non migrées.

---

## 13.6 NOTES D'IMPLÉMENTATION — PAGE 2 `/dashboard` (« Aperçu », Mote × TONDE v1.2)

Décisions actées **avant** l'écriture du code de `/dashboard` (charte d'abord), en complément du §8.2 affiné :

1. **Fichiers dédiés dans `components/admin/dashboard/` (tous < 200 lignes, zéro `any`, `'use client'` quand hooks/événements) :**
   - `dashboard-metrics.ts` : types et fonctions pures (`DashboardPeriod = 'jour' | 'semaine' | 'mois'`, profils déterministes de courbe Affluence + comparaison par période, agrégats KPI identiques à ceux de `QueueRailContent` — mêmes formules `avgWait`, `avgTmt`, `doneCount`, `openGuichets` — et `buildDashboardAlerts(tickets, guichets, sla, now)` retournant des `DashboardAlert[]` typées `{ key, tone: 'critical' | 'warning' | 'info', message, at, target: { kind: 'ticket'; ticketId: string } | { kind: 'guichet'; guichetId: string } }`). Aucun `Date.now()` au niveau module ni dans les valeurs SSR initiales.
   - `dashboard-header.tsx` : `h1` `Aperçu`, sous-titre agence + date hydratation-safe + popover `Données fictives (Démo)` (mêmes explications `W-01`/`W-03`/`B-12` que `QueuePageHeader`), boutons `Exporter` (`secondary`) et `Écran TV` (`primary`).
   - `dashboard-kpis.tsx` : `KpiStrip` 4 KPI boxless + micro-sparklines SVG pures (`<polyline>` sans librairie de graphe pour 64×24).
   - `dashboard-affluence.tsx` : onglets période `Jour`/`Semaine`/`Mois`, total + pic, `ComposedChart` Recharts 220px, tooltip custom typé sans `any` (type `{ active?: boolean; label?: string | number; payload?: Array<{ dataKey?: string | number; value?: number | string }> }` ou type officiel Recharts vérifié à la compilation), switch Radix `@radix-ui/react-switch` `h-4 w-7` et légende pastilles.
   - `dashboard-panels.tsx` (ou 2 fichiers `dashboard-guichets-panel.tsx` et `dashboard-alerts-panel.tsx` si > 190 lignes) : panneau `État des guichets` (8 lignes hairlines, réutilise `getGuichetDisplayStatus` et `GuichetStatusBadge`) et panneau `Alertes récentes` (alertes dérivées + `dismissedKeys` local, ignore unitaire `×` et `Tout marquer lu`, empty state `Aucune alerte active`).
   - `dashboard-alerts.ts` (fichier séparé de `dashboard-metrics.ts` pour rester < 200 lignes) : `buildDashboardAlerts`, `ALERT_TONE_DOT`, `formatRelativeMinutes` et types `DashboardAlert`/`AlertTone`/`AlertTarget`.
   - `dashboard-live-table.tsx` : mini-table 5 colonnes `Ticket`, `Service`, `Priorité`, `Attente`, `Statut` sans checkbox, réutilisant `PriorityBadge`, `TicketStatusBadge`, `formatDurationFr`, `getQueueWaitMs`, `getSinceCallMs` ; clic ligne (`tr` cliquable + clavier `Enter`) → Quick-Preview ; chip filtre statut actif + empty state ; lien `Ouvrir la page Files →`. **Scroller horizontal interne `cn('relative overflow-x-auto', SCROLLBAR_LIGHT)` obligatoire** : sans `SCROLLBAR_LIGHT` sur le scroller lui-même, Windows affiche la barre horizontale native avec flèches `<` `>` à 390px (le `SCROLLBAR_LIGHT` de `<main>` ne s'applique pas aux descendants scrollables). Règle générale §4.1.1 : appliquer `SCROLLBAR_LIGHT` (fond clair) ou `SCROLLBAR_DARK` (fond sombre) à **chaque** conteneur `overflow-x-auto` / `overflow-y-auto`, pas seulement à `<main>`.
   - Micro-sparklines du `KpiStrip` : `whitespace-nowrap` sur les valeurs (`8m 44s` ne doit jamais casser sur 2 lignes) et vignette SVG masquée sous `min-[460px]` (`hidden min-[460px]:block`) afin de laisser toute la largeur au chiffre en grille 2×2 sur mobile 390px.
   - `dashboard-skeleton.tsx` : `DashboardPageSkeleton` §6.10 sans boîte bordée (réutilisable en fallback `<Suspense>` même si la page n'appelle pas `useSearchParams` — garde la structure cohérente).
   - `app/(dashboard)/dashboard/page.tsx` (< 200 lignes) : composition uniquement, gardes RBAC/module, `saveQueueTicketIndex`, `railOpen`/`railDrawerOpen`/`statusFilter`, `<QueueOverlays>` + `<QueueRailDesktop>` + `<QueueRailCompactDrawer>`. `page.tsx` **n'importe aucun Leaflet directement** : il insère `<DashboardAgencyMap>` (composant client qui encapsule le `next/dynamic(..., { ssr: false })` du canevas Leaflet) entre `<DashboardAffluence />` et la grille 2 colonnes. *(Mis à jour le 2 janvier 2027 suite au retour de la carte demandé par le propriétaire — voir §8.2 et §13.7.)*

2. **Cohérence chiffrée et honnêteté produit (`W-03`) :**
   - Les KPI, le rail, les guichets, les alertes et la mini-table lisent tous le **même état `useQueueState`** : appeler `A-043` depuis la Quick-Preview de l'Aperçu le fait passer en `Appelé`, le retire des 8 prochains `WAITING` prioritaires, met à jour les compteurs du rail et de `Guichets actifs` (ticket courant affiché sur son guichet), et fait réagir les alertes SLA correspondantes. Aucune divergence type ancien dashboard (`142` vs `24` en file, `T-047` inexistants).
   - Libellés de sections : `État des guichets`, `Alertes récentes`, `File d’attente` (on n'écrit pas `en direct` sur des blocs locaux fictifs). Seuls subsistent les libellés internes déjà validés de `QueueRailContent` (`Calculé en direct` = calculé en temps réel à partir de l'état local) et `Données fictives (Démo)` bien visible dans l'en-tête + `Mode démo` au pied de la sidebar.
   - `Exporter` exporte les **lignes actuellement affichées dans la mini-table** (CSV réel `exportTicketsCsv(rows, Date.now(), 'apercu')` + toast `{n} tickets exportés en CSV`), donc cohérent avec le filtre de statut éventuellement choisi dans le rail.

3. **Tests attendus (hors dépôt ou script temporaire, jamais commités avec des artefacts) :**
   - Chrome réel `headless: false` hors écran (`--window-position=2600,80`) pour ne pas souffrir des bugs de scrollbar/overlay du headless.
   - Vérifier : `tsc --noEmit` = 0 erreur, `wc -l` ≤ 200 sur tous les nouveaux fichiers, aucun `rounded-xl`/`rounded-lg`/`rounded-md` ni classe `app-surface`/`app-badge`/`display-md` résiduel dans les fichiers `/dashboard` refondus, zéro erreur console/page (#418 compris).
   - Parcours : popover Démo, export CSV réel + nouvel onglet `/tv`, onglets `Semaine`/`Mois` + switch comparaison + tooltip Recharts, clic guichet → `GuichetDrawer` (`Guichet G-…`, radius `0px`, titre `22px` `700`), clic alerte ticket → Quick-Preview (`320px`, radius `5px`), `Tout marquer lu` → `Aucune alerte active`, mini-table 5 colonnes / 8 lignes → ligne → Quick-Preview → `↗` → `TicketDrawer` complet (`Parcours`/`Chronologie`, empilement `Transférer` + `Escape` en 2 temps), filtre statut via rail + réinitialisation chip, toggle `Synthèse` à 1440 et drawer `Synthèse de l’agence` à 1280, RBAC `AGENT` masque `Priorité`, mobile 390px `document.documentElement.scrollWidth <= 390`.
   - Non-régression obligatoire : `verify.cjs` de `/queue` **100 % PASS** (y compris scrollbar sidebar `barPx === 5` et `scrollbar-color: auto`) et capture de `/` (landing v2 sombre) inchangée. Ne jamais commiter `.workbuddy-ai/memory/*`, `public/*.zip` ni `public/*.jpeg` non trackés.

4. **Dépendances inter-couches à remonter à Vital pour brancher `/dashboard` plus tard (aucun endpoint inventé ici) :**
   - En plus de `W-01`, `W-03` et `B-12` (§13.4) : endpoint agrégé **d'historique d'affluence par période** (`jour` horaire, `semaine` journalier, `mois` journalier, avec série de comparaison période précédente / moyenne 7 jours et fuseau de l'agence) — le client ne doit pas reconstruire des courbes jour/semaine/mois en téléchargeant tous les tickets historiques. À confirmer par Vital / `tonde-docs/api-contract.md` (absent de cette machine) avant tout appel réseau.

---

## 13.7 NOTES D'IMPLÉMENTATION — CARTE DE L'APERÇU RÉTABLIE & PAGE 3 `/agents` (2 janvier 2027)

Décisions actées **avant** l'écriture du code de cette passe (charte d'abord), à la suite du message propriétaire : *« Il y avait un map d'avant je ne sais pas pourquoi vous l'aviez supprime mais le design a l'air bien. Si tu peux ajouter le map se serait mieux. Va pour la page agent une fois t'as fini »*.

1. **Pourquoi la carte avait disparu et comment elle revient :**
   - La charte initiale §8.2 excluait la carte de l'Aperçu (`elle vit dans /locations`) pour calquer à 100 % l'image 4 Mote ; le propriétaire préfère la conserver sur l'Aperçu. Sa demande explicite prime → la carte revient sur `/dashboard`, redessinée en v1.2 (plus de `border-radius: 10px` ni `app-num` dans le tooltip, données issues de `branches` du store au lieu des villes fictives `Buyenzi`/`Kigali` qui ne correspondaient pas au sélecteur d'agence).
   - Fichiers carte : `components/admin/dashboard/agency-markers.tsx` (`AgencyMarkers` + calcul de déchevauchement `30px` + tirets de rappel `interactive: false`), `components/admin/dashboard/agency-map-canvas.tsx` (Leaflet pur : `MapContainer`, `TileLayer`, `import 'leaflet/dist/leaflet.css'`, `fitBounds` et boutons `+`/`−` en `rounded-[4px] border border-[#E5E8EF] bg-white`) et `components/admin/dashboard/dashboard-map.tsx` (section `Carte des agences` + légende pastilles + `Recentrer` + `dynamic(() => import('./agency-map-canvas'), { ssr: false, loading: ... })`). Suppression de l'ancien `app/(dashboard)/dashboard/AgencyMapClient.tsx` devenu obsolète. `app/(dashboard)/dashboard/page.tsx` reçoit `setActiveBranchId` de `useTondeStore()` et monte `<DashboardAgencyMap branches={branches} activeBranchId={activeBranch.id} onSelectBranch={...} />` sous `<DashboardAffluence />` — fichier maintenu ≤ 200 lignes.
   - `import 'leaflet/dist/leaflet.css'` **en tête de `agency-map-canvas.tsx`** (fournit positionnement panes, `overflow: hidden` conteneur, hit-testing SVG `_containsPoint`, transitions de tuiles). Puis `<style>` local scopé à `AgencyMapCanvas` **en surcharge uniquement** pour `.leaflet-container` (`font-family: inherit`, fond `#F7F8FA`), `.leaflet-tile-pane` (`filter: grayscale(1) contrast(1.04) brightness(1.03)`), `.leaflet-control-attribution` (compact `10px`, fond blanc 88 %, liens `#64708A`) et `.leaflet-tooltip` (`border-radius: 5px`, bordure `#E5E8EF`, texte Ink) — **sans toucher à `app/globals.css`**. Déchevauchement Siège/Rohero géré par positions d'affichage espacées à `30px` + tirets de rappel pointillés `interactive: false` (voir §8.2).

2. **Organisation des fichiers `/agents` (`components/admin/agents/`, tous ≤ 200 lignes, zéro `any`) :**
   - `agents-types.ts` : types `AgentRole`, `AgentStatus`, `PermissionKey`, `AgentRecord`, `AgentPermissions`, `AgentFilters`, `AgentColumnKey`, `SortKey`, `SavedAgentView` ; constantes `ROLE_META` (label + couleur texte sans fond), `STATUS_META` (`label`, `dot`, `text`), `PERMISSION_DEFS` (6 habilitations label + description), `ROLE_DESCRIPTIONS`, `getAgentPermissions(role)`.
   - `agent-status-badge.tsx` : pastille 6px + texte coloré sans fond (même rendu que `DotBadge` d'`admin-badge.tsx` qui n'est pas exporté).
   - `agents-data.ts` : `buildInitialAgents(branches)` (15 agents alignés `AGENT_POOL` + managers du store), `computeAgentKpis(agents, maxHandleMinutes)` (moyenne TMT sur `tmtSeconds > 0` via `formatDurationFr`), `getAgentHourlySeries(agent, period: 'today' | 'week')` (8 points `09h`→`16h` déterministes dérivés de `ticketsToday` + série `prev`), `filterAndSortAgents(agents, filters, maxHandleSeconds)` (vues `all`/`online`/`pause`/`offline`/`disabled` + presets `no-guichet`/`high-tmt` + vues enregistrées sauvegardant leur filtre) et `exportAgentsCsv(agents)` (CSV `;` + BOM UTF-8 via Blob).
   - `agents-header.tsx` (`h1` `Agents` + popover `Données fictives (Démo)` + `Exporter` + `Inviter un agent` si `canInvite`), `agents-kpis.tsx` (`AgentsKpiStrip` 4 KPI boxless avec pastilles label sur `En ligne`/`En pause`), `agents-toolbar.tsx` (`ViewTabs` + `FilterPill` Agence/Rôle/Service + recherche + menu `Colonnes` + bouton `Réinitialiser`), `agents-views-modal.tsx` (`AdminModal` presets + sauvegarde combinaison courante + suppression).
   - `agents-table.tsx` (en-têtes triables `aria-sort`, checkbox maître indéterminée, colSpan dynamique, empty state §6.10, ligne récapitulative) et `agents-table-row.tsx` (rendu d'une ligne `h-12` + menu `⋯` Radix).
   - `agents-bulk-bar.tsx` (capsule Ink `rounded-[4px]` : `Réaffecter`, `Exporter`, `⋯` `Mettre en pause` / `Réactiver les comptes` / `Désactiver`).
   - `agent-drawer.tsx` (`AdminDrawer` `expanded`/`onToggleExpand`, `headerActions` `Modifier` primary `Ctrl+E` / `Réaffecter` soft / `⋯` inline `ml-1`, gestion `draft` + `isDirty` + `footer` `Annuler`/`Enregistrer`, listener `Ctrl+E` conditionné à un seul dialog ouvert) découpé avec `agent-drawer-profile.tsx` (key-values + avatar 56px `rounded-[4px]` haut droite + copie email + `Plus de détails →` + form Zod en édition), `agent-drawer-permissions.tsx` (6 switches Radix `h-4 w-7` Ink), `agent-drawer-performance.tsx` (3 mini-KPI sans boîte valeur 18px au-dessus du label + menu période + `LineChart` 140px + switch `Comparer à hier`).
   - `invite-agent-modal.tsx` (`AdminModal` `max-w-[520px]`, validation `zod` 3.25.76 `safeParse` — zod est bien installé —, chips services & guichets `aria-pressed`, info honnête sans PIN/bcrypt factice, création immédiate sans faux `setTimeout`) et `agent-action-modals.tsx` (`ReassignGuichetModal` + `ConfirmAgentModal` via `AdminModal`).
   - `agents-skeleton.tsx` (`AgentsPageSkeleton` skeletons `animate-pulse` sans boîte ni spinner) et `app/(dashboard)/agents/page.tsx` (composition + `Suspense` + gardes RBAC/module `enabledModules.includes('agents') && MODULE_REGISTRY.agents.roles.includes(role)`, état local `agents`, `selectedId`, `selectedIds`, filtres, modales, toasts honnêtes `session démo`). `zod` est bien présent (`package.json` `zod: 3.25.76`) — utiliser `import { z } from 'zod'` (`safeParse` + `error.issues`).

3. **Cohérence d'état & pièges évités sur `/agents` :**
   - Le drawer lit toujours l'agent **à jour** par son `id` (`agents.find(a => a.id === selectedId)`) plutôt qu'un objet snapshot obsolète quand `agents` change (ex. réaffectation depuis une modale empilée met à jour le drawer ouvert). Le `draft` interne du drawer est resynchronisé au changement d'`agent.id` (et non à chaque frappe — `key={agent.id}` sur le sous-composant de contenu ou `useEffect` sur `[agent.id]` uniquement pour ne pas écraser une saisie en cours après un `onUpdate` parent).
   - Empilement Radix : `AdminDrawer` (`z-40`) → `ReassignGuichetModal` / `ConfirmAgentModal` (`z-50`) → `Menu` / `Popover` (`z-50`). `Escape` et `Ctrl+E` vérifient qu'un seul `[role="dialog"][data-state="open"]` est monté pour le `Ctrl+E` (la modale empilée a priorité).
   - Lien `Agent` ↔ guichet à l'état initial : si `EMP-104` est désactivé ou réaffecté, c'est une session locale indépendante de `useQueueState` de `/dashboard` — on le documente dans le popover Démo de `/agents` (`les modifications locales de cette page ne modifient pas les guichets de la session Files tant que l’API n’est pas branchée`). Évite toute promesse de synchronisation cross-page non câblée.

4. **Vérifications attendues (Chrome réel `headless: false` hors écran) :**
   - Carte `/dashboard` : tuiles Leaflet chargées dans le DOM (`.leaflet-tile` > 0), **5 marqueurs SVG** `path.leaflet-interactive` rendus, 1 anneau violet actif, légende 4 pastilles visible, tooltip au survol avec rayon `5px`, clic marqueur non actif (ex. `Gitega`) change l'agence active (sous-titre de l'en-tête contient `Gitega`) puis retour à Siège via marqueur ou sélecteur sidebar, bouton `Recentrer` fonctionnel. `dynamic` `ssr: false` : aucune erreur `window is not defined` au build.
   - `/agents` : `h1` `Agents` 26px, `Données fictives (Démo)` popover, KPIs `15` / `10` / `2` (sur Tous périmètres), 5 ViewTabs (`Tous`, `En ligne`, `En pause`, `Hors ligne`, `Désactivés`) avec filtrage réel et tab actif fond `rgb(11, 15, 23)` radius `4px`, recherche `EMP-106` → 1 ligne (`Patrick Nsengimana`), `FilterPill` Rôle `Superviseur` → lignes filtrées, `Colonnes` menu affiche `Email` et `Services`, tri `TMT` change l'ordre.
   - Tableau : checkbox sélection (`Sélectionner …`) → `region` `Actions groupées` radius `4px` (`Réaffecter` ouvre modale `z-50` qui s'applique au clic `Réaffecter` dans le footer modal et met à jour la colonne `Guichet`, `Exporter` télécharge `.csv`); `Mettre en pause` via `⋯` met à jour le statut; `Annuler la sélection` masque la barre.
   - Clic ligne → `AdminDrawer` radius `0px`, titre `22px` `700`, `↗` `×` nus au-dessus, avatar `56px` `border-radius: 4px`, `Plus de détails →` déplie horaires, switch `can_transfer` crée le dirty state (`Modifications non enregistrées` + bouton `Enregistrer` dans le pied) → `Enregistrer` persiste dans l'état local et fait disparaître le footer ; `Réaffecter` dans le drawer ouvre une modale `radius 6px` empilée (2 dialogs ouverts) → `Escape` ne ferme que la modale (1 dialog restant) → second `Escape` ferme le drawer. Raccourci `Ctrl+E` active les inputs d'édition.
   - `Inviter un agent` : ouverture → focus sur `input[name="name"]` (sans boîte focus grise sur `×`), submit vide affiche erreurs Zod rouges sans fermer, remplissage nom + email + rôle → `Inviter l’agent` ajoute l'agent en tête du tableau (`EMP-116`), toast mentionnant `session démo`, nouveau compteur `Agents` = 16.
   - Désactivation via menu `⋯` avec confirmation `danger-solid` passe le statut en `Désactivé` (`dot` rose, texte `#BE123C`), onglet `Désactivés` la compte (`2`), réactivation remet `Hors ligne`.
   - RBAC via menu profil : `SUPERVISEUR` n'a pas `Inviter un agent` et les switches de permissions du drawer sont désactivés ; `ADMIN_AGENCE` n'a pas de pill `Agence` et `Inviter un agent` verrouille le sélecteur Agence ; `AGENT` → écran **`Accès restreint`** et item sidebar `Agents` absent. Retour à `Admin institution`.
   - Responsive & non-régression : 1440px, 1280px et **390px `document.documentElement.scrollWidth <= 390`** (scroller interne `relative overflow-x-auto` + `SCROLLBAR_LIGHT` → `scrollbar-color: auto`), drawer agent utilisable à 390px ; landing `/` inchangée ; suites `verify.cjs` (`/queue`) et `verify-dashboard.cjs` **100 % PASS** (adapter uniquement les sélecteurs de `verify-dashboard.cjs` impactés par l'ajout de la section Carte si nécessaire, sans affaiblir les assertions).

5. **Dépendances inter-couches à signaler à Vital pour brancher `/agents` plus tard (`W-03`, aucun endpoint inventé) :**
   - Contrat de **liste et gestion des utilisateurs/agents d'agence** : endpoint liste des agents (matricule `EMP-…` ou id UUID, rôles `SUPER_ADMIN`/`ADMIN_ORG`/`ADMIN_AGENCE`/`SUPERVISEUR`/`AGENT` mappés sur `agent`/`supervisor`/`admin_agency`, `counter_id` assigné, `services` autorisés, statut de présence `online`/`pause`/`offline` issu de WS `AGENT_PAUSE`/`GUICHET_STATUS` vs activation du compte `is_active` — bien distinguer **statut de présence** et **compte activé/désactivé**, que nos 4 états visuels regroupent côté UI mais que le backend modélise séparément).
   - Endpoints **invitation / création d'utilisateur** (envoi réel de l'e-mail d'activation, définition du PIN côté serveur hashé — jamais de PIN en clair persisté par le client, confirmation de l'e-mail), **reset PIN**, **activation/désactivation** de compte, et **matrice de permissions fines par agent** (`can_call`, `can_transfer`, `can_pause`, `can_noshow`, `can_reports`, `can_settings` — aujourd'hui `MODULE_REGISTRY` ne gère que l'accès par module et rôle, pas ces 6 booléens individuels). Conflits de réaffectation de guichet (un seul agent actif par guichet ? confirmation ou refus `detail.code`).

---

## 13.8 NOTES D'IMPLÉMENTATION — PAGE 4 `/locations` (« Agences », Mote × TONDE v1.2)

Décisions actées **avant** l'écriture du code de `/locations` (charte d'abord), à la suite de l'enchaînement rapide demandé par le propriétaire après `/agents` (*« bien on page donc a la page suivante ? cette fois prend pas trop de temps ok ? »*).

1. **Source de données & honnêteté produit (`W-03` / `W-04`, aucun mock remplaçant une vraie API) :**
   - `/locations` lit **directement `useTondeStore()`** (`branches`, `activeBranch`, `activeBranchId`, `setActiveBranchId`, `addBranch`, `updateBranch`, `role`, `sla`, `enabledModules`) — c'est le store local de démonstration déjà utilisé par l'ancienne page (pas une API réelle Lot B ; `lib/tonde-api.ts` n'est pas appelé).
   - Badge honnête **`Données fictives (Démo)`** (pastille ambre 6px + texte `#92400E` sans fond) dans le sous-titre du header + popover expliquant que `branches` vient du store local en mémoire, qu'ajout/édition/statuts/horaires modifient ce store côté client uniquement et ne persistent pas en base, et listant `W-01`, `W-03`/`W-04`. Jamais de libellé « En direct ».
   - `addBranch` et `updateBranch` du store existant sont réutilisés **sans modifier `store/tonde-store.tsx`**. Pas de faux `setTimeout` réseau.

2. **Permissions RBAC `/locations` :**
   - Garde module/rôle : `enabledModules.includes('locations') && MODULE_REGISTRY.locations.roles.includes(role)` (sinon écran `Accès restreint` carré `rounded-[4px]` comme `/agents`, `AGENT` et `CLIENT` exclus par `MODULE_REGISTRY`).
   - `Nouvelle agence` (`primary` noir + icône `Plus`) : **uniquement `SUPER_ADMIN` et `ADMIN_ORG`** (spec §8.4 ligne 917 — `ADMIN_AGENCE` et `SUPERVISEUR` ne le voient pas).
   - `canEdit` / `canChangeStatus` : `SUPER_ADMIN`, `ADMIN_ORG`, et `ADMIN_AGENCE` **limité à son agence active** (`lockAgency: true` pour `ADMIN_AGENCE` : liste restreinte à `activeBranch`, pas de filtres globaux). `SUPERVISEUR` : lecture seule (peut consulter, filtrer, exporter CSV, ouvrir drawer/carte, mais ni Modifier ni créer ni changer statuts/horaires ni bulk d'écriture).

3. **Export = CSV réel uniquement (pas de faux PDF) :**
   - `jsPDF` n'est pas installé et aucun endpoint PDF d'agences n'est confirmé (§13.4 point 7). Les boutons `Exporter` (header) et `Exporter` (bulk bar) génèrent un **CSV UTF-8 `;` téléchargé immédiatement** (colonnes : Code, Nom, Ville, Adresse, Statut, Guichets actifs, Guichets totaux, Services, En attente, AWT (min), No-show (%), Responsable, Téléphone) + toast `N agence(s) exportée(s) en CSV`. Libellé « Exporter » sans promettre « PDF » (§8.4 adapté par honnêteté fonctionnelle).

4. **Structure & composants (`components/admin/locations/`, chaque fichier ≤ 200 lignes, zéro `any`) :**
   - `locations-types.ts` (`STATUS_META` : `Active` dot `#10B981` texte `#047857`, `Maintenance` dot `#D97706` texte `#92400E`, `Fermée` dot `#F43F5E` texte `#BE123C` ; `getLocationPermissions(role)` ; types filtres/saved views/tri), `branch-status-badge.tsx` (pastille 6px + texte sans fond), `locations-utils.ts` (coords fallback pour nouvelles agences non présentes dans `BRANCH_COORDS`, séries hebdo déterministes `base`/`prev`, lignes guichets déterministes `G-01..G-N`, filtrage/tri, CSV).
   - `locations-header.tsx`, `locations-kpis.tsx` (KpiStrip 3 colonnes boxless `Agences` / `Guichets déployés` / `Attente moyenne réseau`), `locations-toolbar.tsx` (`ViewTabs` `Toutes`/`Actives`/`Maintenance`/`Fermées` + `+` → `locations-views-modal.tsx` presets + sauvegarde/suppression de vues ; recherche, `FilterPill` `Ville`, `FilterPill` `Statut`, switch icônes `Tableau` | `Carte` dans conteneur `rounded-[4px]`).
   - `locations-table.tsx` : colonnes §8.4 (checkbox sélection si `canEdit`, `Agence` vignette 28px `Building2` + nom + ville, `Code` mono, `Services` max 2 + chip `+N` `rounded-[3px] bg-[#F1F3F7]`, `Guichets actifs` `x/y` + mini barre violet `#6C47FF`, `En attente`, `AWT` rouge si > `sla.maxWaitMinutes`, `No-show`, `Statut`, `Responsable` avatar 20px, `⋯` menu). Indicateur discret `Pilotage` texte violet (sans fond) sur l'agence active du cockpit. `⋯` : `MenuContent` avec `onClick` `stopPropagation()` + garde `closest('[role="menu"], [role="menuitem"]')` dans `<tr onClick>` (piège Radix → React synthetic events connu). Scroller interne `relative overflow-x-auto` + `SCROLLBAR_LIGHT`. Tri sur `Agence`, `En attente`, `AWT`, `Guichets actifs` (`aria-sort`).
   - `locations-bulk-bar.tsx` (capsule Ink `rounded-[4px]` : `Horaires` si `canEdit`, `Exporter` CSV, `⋯` `Passer en maintenance`, `Fermer temporairement` avec confirmation `AdminModal`, `Réactiver`).
   - Carte (`locations-map-canvas.tsx` Leaflet pur avec **`import 'leaflet/dist/leaflet.css'`** en tête, chargé via `next/dynamic(..., { ssr: false })` dans `locations-map.tsx`) :
     - Mode `Carte` pleine largeur `h-[520px] rounded-[4px] border border-[#E5E8EF]` : marqueurs cercles colorés par AWT/statut, légende blanche flottante en haut à gauche, clic marqueur → **Quick-Preview de l'agence** flottante `w-[320px] rounded-[5px]` header Midnight fin (`↗`/`×` nus) avec infos compactes et pied d'actions nues (`Ouvrir la fiche` → Drawer, `Piloter` → `setActiveBranchId`).
     - Drawer `Localisation` : mini-carte `h-40 rounded-[4px] border` réutilisant le même canevas en mode `mini` (1 agence centrée).
   - `branch-form-modal.tsx` : `AdminModal` (`rounded-[6px]`, Zod `safeParse` via schéma partagé de `locations-utils.ts`) pour **créer** et **modifier** une agence (`code` regex `^[A-Z]{3}-\d{3}$` + unicité hors agence courante, `name`, `city`, `address`, `manager`, `phone`, `countersCount` 1–40, `servicesRaw` ≥ 1 service). Ajout via `addBranch` (place l'agence en tête du store et l'affecte en agence active — comportement natif du store, signalé dans le toast).
   - `branch-schedule-modal.tsx` : `AdminModal` horaires (`weekdays`, `saturday`, `sunday`) applicable à 1 agence ou à la sélection (bulk), validation Zod `min(3)`.

5. **Drawer Agence (`branch-drawer.tsx` + `branch-drawer-overview.tsx` + `branch-drawer-guichets.tsx`, basé sur `AdminDrawer`) :**
   - Radius `0px`, `↗`/`×` nus au-dessus du titre 22px bold (`expanded` 680px via bouton `↗`/`Minimize2`), badges pastille sans fond, sous-titre `{code} · {city}`, `headerActions` : `Modifier` (`primary` `shortcut="Ctrl+E"`, si `canEdit`) + `Horaires` (`soft`, si `canEdit`, sinon bouton `soft` lecture seule masqué) + `⋯` `soft` inline `ml-1` (jamais `ml-auto` : `Piloter cette agence`, `Passer en maintenance` / `Réactiver`, `Fermer temporairement`).
   - `tabs` via `<button>` soulignés (`-mb-px border-b-2`) : `Vue d’ensemble`, `Services & Guichets`, `Horaires` (pas de `role="tab"`).
   - `Vue d'ensemble` : `Informations` key-value 2 colonnes (+ avatar 20px responsable, chips services `rounded-[3px] bg-[#F1F3F7]`), formulaire inline contrôlé en mode édition (`MODAL_INPUT_CLASS`, erreurs Zod) avec **dirty footer** `Modifications non enregistrées` (`Annuler` soft / `Enregistrer` primary, toast session démo) ; `Localisation` mini-carte `h-40` ; `Fréquentation` (`LineChart` Recharts 140px `#6C47FF` + comparaison `#94A3B8` pointillée, menu période, switch Radix `Comparer à la semaine passée`) ; `Indicateurs clés` grille 2×3 sans boîte (`AWT`, `TMT`, `No-show`, `Satisfaction`, `En attente`, `Traités` estimés depuis guichets actifs — mention estimation dans l'infobulle/libellé).
   - `Services & Guichets` : chips services + tableau compact des guichets (`Guichet`, `Agent`, `Statut` pastille, `Ticket actuel`, `Service`) ; clic ligne guichet déplie **un panneau détail inline compact** (plutôt qu'une Quick-Preview de ticket, un guichet n'étant pas un ticket).
   - `Horaires` : key-value `Lundi – Vendredi` / `Samedi` / `Dimanche` + bouton `Modifier les horaires` (`soft`) ouvrant `BranchScheduleModal` (`z-50` au-dessus du drawer `z-40`, `Escape` ferme la modale d'abord).
   - `Ctrl+E` actif uniquement quand exactement 1 dialog est ouvert (`document.querySelectorAll('[role="dialog"][data-state="open"]').length === 1`).
   - Drawer lit l'agence **à jour** par `selectedId` depuis `branches` du store (jamais un snapshot figé après `updateBranch`).

6. **Dépendances inter-couches à signaler à Vital (`W-03`/`W-04` pour brancher `/locations` plus tard, aucun endpoint inventé) :**
   - Endpoints référentiel agences : liste/création/édition (`name`, `code`, `city`, `address`, `phone`, `manager_user_id` vs nom libre, `counters_count`, `services` par codes d'ID de service et non simples libellés, `status` `active|maintenance|closed`, horaires structurés `open_time`/`close_time` par jour plutôt que chaînes libres, fuseau `timezone` par agence Burundi/RDC, `lat`/`lng` persistés en base — aujourd'hui les coordonnées sont un mapping frontend `BRANCH_COORDS` + repli déterministe pour les nouvelles agences).
   - Règles métier statut : que devient la file d'attente (`WAITING`) et les tickets `CALLED`/`SERVING` quand une agence passe en `maintenance` ou `closed` ? Confirmation obligatoire côté backend, permissions (`ADMIN_AGENCE` peut-il fermer son agence ou seul `ADMIN_ORG` ?), et endpoint d'export PDF si le PDF est exigé.

7. **Vérifications rapides :** `tsc --noEmit` = 0 erreur, fichiers ≤ 200 lignes, aucun `rounded-xl`/`rounded-lg`/`app-surface`/`app-btn` dans `/locations`, contrôle visuel Playwright Chrome headed hors écran (`tsc` prioritaire pour aller vite), non-régression rapide console 0 erreur + mobile 390px `scrollWidth <= 390` + RBAC `SUPERVISEUR` / `ADMIN_AGENCE` / `AGENT`.

---

## 13.9 NOTES D'IMPLÉMENTATION — FIX CARTE SOUS DRAWER `/locations` & PAGE 5 `/analytics` (« Statistiques »)

Décisions actées **avant** le code de `/analytics`, suite au message propriétaire : *« tout est bon sauf ca : … la fiche est derriere le map. Tu fixes ca vite fait et tu y vas avec la page suivante »* (validation visuelle globale de `/locations` acquise, enchaînement direct sur `/analytics`).

1. **Fix d'empilement Leaflet sous le Drawer (`/locations`) :**
   - Cause : les panes et contrôles internes de Leaflet ont des `z-index` de 400 à 1000 (`ZoomButtons` en `z-[500]`, légende et quick-preview passées à `z-[1000]`). Comme le conteneur `relative` de la carte ne créait pas de contexte d'empilement, ces descendants participaient au contexte racine et se peignaient **au-dessus** du drawer `AdminDrawer` (`z-40`) — d'où les boutons `+`/`−` et tuiles qui recouvrent la fiche ouverte depuis la quick-preview de la carte.
   - Fix : **`relative isolate`** sur le `<div>` wrapper de `LocationsMap` (`components/admin/locations/locations-map.tsx`). `isolation: isolate` confine tous les `z-index` internes de Leaflet à l'intérieur de la carte (contexte local empilé au niveau 0/auto du workspace) : le drawer (`z-40`), les modales (`z-50`), menus et popovers (`z-50`) et les toasts passent désormais tous **au-dessus** de la carte. Vérifié par test `document.elementFromPoint` à l'intérieur du drawer ouvert en mode Carte (le point retourné appartient au drawer, plus à la carte).
   - Règle générale ajoutée : tout canevas Leaflet intégré dans une page admin doit être enveloppé dans un conteneur `isolate` (`relative isolate`) pour isoler ses `z-index` internes.

2. **`/analytics` — Données et honnêteté produit :**
   - `/analytics` appartient au cockpit local de démonstration (`W-03` non livré) : séries agrégées historiques (`created`, `served`, `awt`, `aht`, `noshow` par jour/semaine/tranche horaire) construites de façon **déterministe** à partir des indicateurs réels du store `branches` et de `sla` (`useTondeStore()`), avec mise à l'échelle cohérente quand on filtre par agence (`FilterPill` `Agence` : le facteur d'échelle dépend du ratio de guichets des agences sélectionnées sur le périmètre autorisé). Badge honnête **`Données fictives (Démo)`** + popover explicatif (`W-01`, `W-03` historique analytique agrégé à brancher ; aucun appel API inventé).
   - Le `FilterPill` `Agence` est masqué (ou verrouillé) pour `ADMIN_AGENCE` qui ne voit que son `activeBranch` (cohérence périmètre `SUPERVISEUR` voit le réseau en lecture, `ADMIN_AGENCE` son agence).

3. **`/analytics` — Structure (`components/admin/analytics/`, fichiers ≤ 200 lignes, zéro `any`, Tailwind uniquement) :**
   - `analytics-data.ts` : types (`AnalyticsPeriod = 'today' | 'yesterday' | '7d' | '30d'`, `PERIOD_LABELS` : `Aujourd’hui`, `Hier`, `7 derniers jours`, `30 derniers jours`), `buildAnalyticsData(period, branchIds, branches, lockBranchId)` et `exportAnalyticsCsv(data, periodLabel)` (CSV réel UTF-8 `;` : synthèse KPI + tableau par agence + services, sans librairie PDF/Excel non installée).
   - `analytics-header.tsx` : `h1` **`Statistiques`** + sous-titre + badge/popover `Données fictives (Démo)`, à droite menu période (`AdminButton variant="secondary"` libellé `7 derniers jours ⌄` avec `ChevronDown` → `MenuContent` 4 périodes avec coche sur l'actif), `FilterPill` `Agence` (si `!lockAgency`) et bouton `primary` noir **`Exporter`** (`Download`, télécharge le CSV de la période et du périmètre courant + toast honnête mentionnant CSV). Pas de bouton « PDF » factice (`window.print()` et jsPDF non retenus dans cette passe).
   - `analytics-kpis.tsx` : KpiStrip **4 colonnes boxless** (`Tickets créés`, `Temps d’attente moyen (AWT)`, `Temps de traitement (AHT)`, `Taux d’absence (No-show)`), valeur 26–28px `tabular-nums`, sous chaque valeur delta vs période précédente en **texte + icône flèche sans fond pilule** (`#047857` vert quand le sens métier est bon — AWT/AHT/No-show en baisse ou volume en hausse —, `#BE123C` sinon ; libellé `vs période préc.` en `#94A3B8`). Format durées `formatDurationFr` ou `Xm Ys` cohérent (ex. `12m 10s` à partir de secondes calculées, pas de fausse seconde fixe répétée : secondes déterministes).
   - `analytics-main-charts.tsx` (2 sections séparées par filets `border-t border-[#EEF1F6] pt-5` sur grille `lg:grid-cols-3`, pas de boîtes bordées autour des graphes) :
     - **`Évolution de l’affluence`** (`lg:col-span-2`) : `ComposedChart` Recharts h-[230px] (`Line` créés violet `#6C47FF` strokeWidth 2, `Line` servis Ink `#0B0F17` strokeWidth 1.8, `Line` moyenne période précédente `#94A3B8` pointillée `strokeDasharray="4 4"` si `compare` actif — séries `avgPrev` point par point ou moyenne glissante simple de la série `prev` ; utiliser série `prev` par point nommée « Période précédente » ou ligne moyenne : utiliser `prev` point par point pour une vraie comparaison temporelle, libellé légende `Période précédente`). Header avec total formaté fr + sous-titre ; pied avec **switch Radix `Comparer à la période précédente`** (`h-4 w-7` Ink) et pastilles légende 6px. Tooltip custom typé sans `any` (`rounded-[4px] border border-[#E5E8EF]`).
     - **`SLA & temps d’attente`** (`lg:col-span-1`) : gros score `%` de tickets servis dans le SLA (`text-[28px] font-semibold tabular-nums`, sous-label `Objectif ≤ {sla.maxWaitMinutes} min` + `RadialGauge` optionnel — privilégier score + mini-barre fine `h-1.5` pour éviter toute dépendance non vérifiée) + histogramme Recharts `BarChart` h-[150px] des 5 tranches (`0–5 min`, `5–10 min`, `10–15 min`, `15–30 min`, `> 30 min`) avec `Cell` par barre : violet `#6C47FF` sous le seuil SLA, rose `#F43F5E` au-dessus du seuil `sla.maxWaitMinutes`.
   - `analytics-table.tsx` : section **`Performance par agence`** posée sur le blanc (`border-t border-[#EEF1F6] pt-5` + `h2` 13px bold + sous-label `Tri par défaut : AWT croissant`), tableau **sans boîte englobante** (en-têtes `border-b border-[#E5E8EF]`, lignes `border-b border-[#EEF1F6] h-11`), colonnes triables (`aria-sort`) `Agence` (code mono + nom court), `Tickets`, `AWT`, `AHT`, `No-show %`, `SLA respecté` (pourcentage à gauche + barre fine `h-1 w-16 rounded-full bg-[#F1F3F7]` remplie `#6C47FF` à droite), `Satisfaction` (`4,7` + `/5` discret). `AWT` ou `No-show` rouge `#BE123C` si au-dessus du seuil SLA. Scroller `relative overflow-x-auto` + `SCROLLBAR_LIGHT`. Lignes non cliquables (pas de `cursor-pointer` mensonger).
   - `analytics-breakdown.tsx` (3 sections séparées par filets sur grille `lg:grid-cols-3`) :
     - `Répartition par service` (`lg:col-span-1`) : liste à barres horizontales fines `h-2 rounded-full bg-[#F1F3F7]` avec remplissage monochromatique violet (`#6C47FF`, `#7D5AFF`, `#8B6BFF`, `#9D82FF`, `#AD97FF`, `#C4B5FD` via style backgroundColor inline), nom du service à gauche, volume et % à droite en `tabular-nums`. Aucun donut.
     - `Affluence par tranche horaire` (`lg:col-span-2`) : `BarChart` Recharts h-[190px] heures `07h` à `18h` en barres violettes uniques (`fill="#6C47FF"`, `radius={[3, 3, 0, 0]}` — petit rayon haut 3px discret sur barres) + `ReferenceLine` de la moyenne en pointillés `#64708A` avec label discret `Moy.` ; tooltip custom affichant `Créés`, `Servis` et `AWT moyen`.
     - `Qualité & Satisfaction` (pleine largeur sous la grille précédente en section `border-t border-[#EEF1F6] pt-5` ou en `lg:col-span-3` de la grille avec mise en page flex `score` à gauche + 5 barres à droite en 2 colonnes `md:grid-cols-2`) : score moyen `4,6 / 5` en gros chiffre 26px + mention `sur N évaluations (démo)` (volume affiché obligatoirement), 5 lignes de répartition `5★` → `1★` avec barre fine `h-1.5` (`#6C47FF` pour 4–5★, `#CBD5E1` pour 1–3★) et % à droite en tabulaire.
   - `analytics-skeleton.tsx` : `AnalyticsPageSkeleton` skeletons `animate-pulse rounded-[4px] bg-[#F1F3F7]` sans boîte englobante ni spinner.
   - `app/(dashboard)/analytics/page.tsx` (< 200 lignes, `Suspense` + skeleton) : garde `enabledModules.includes('analytics') && MODULE_REGISTRY.analytics.roles.includes(role)` (rôles autorisés : `SUPER_ADMIN`, `ADMIN_ORG`, `ADMIN_AGENCE`, `SUPERVISEUR` ; `AGENT` → écran `Accès restreint` + item sidebar déjà masqué par le shell).

4. **Dépendances inter-couches à signaler à Vital pour `/analytics` (`W-03`, aucun endpoint inventé) :**
   - Endpoint **d'agrégats analytiques multi-périodes et multi-agences** (métriques pré-agrégées côté serveur avec bornes temporelles explicites et fuseau de l'agence : `created_count`, `served_count`, `avg_wait_seconds`, `avg_handle_seconds`, `no_show_count`, `satisfaction_avg`, `satisfaction_count`, distribution de tranches d'attente personnalisables selon les seuils SLA, répartition par `service_id`, séries temporelles par heure/jour/semaine + série de la période précédente pour les deltas et le switch Comparer). Le client ne doit pas calculer les No-show % et scores de satisfaction en téléchargeant des milliers de tickets.
   - Endpoint ou format d'**export serveur** (CSV / PDF / Excel) si un export lourd multi-périodes est exigé ; à court terme export CSV côté client des agrégats affichés uniquement.

---

*Fin de la charte v1.2 — TONDE Web Admin « Mote Clean × TONDE ». Toute évolution de cette charte doit être discutée avec le propriétaire du projet et mise à jour dans ce fichier sur la branche `admin_design`.*
