# TONDE Web Admin — Charte Design de Référence « Mote Clean × TONDE »

> **Version 1.0 — 31 décembre 2026 — Branche `admin_design`**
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
   - `docs/design/references/mote-03-inventory-kpis-drawer.png` → bandeau de 3 gros KPI sans boîtes, tabs vues (`All` pilule noire), drawer avec vignette à droite + courbe minimaliste + switch `Compare to period`.
3. **Respecter la règle absolue de migration : PAGE PAR PAGE.**
   - ❌ **Jamais** de refonte massive de toutes les pages en un seul commit.
   - ❌ **Jamais** toucher au design du site public / landing (`app/(landing)`, `components/landing*`, tokens landing).
   - ✅ On livre **une page pilote à la fois**, validée visuellement (capture navigateur) avant d'enchainer sur la suivante.
4. Ne pas confondre les règles de ce document avec celles de la landing v2 (`Sora` + boutons indigo `rounded-full` géants sur fond sombre) ni avec l'ancien skill « Dark Fintech 100 % sombre » : **le Dashboard Admin adopte ici le workspace clair à sidebar sombre des images, avec NOS couleurs TONDE** (décision explicite du propriétaire : *« TU GARDES NOS PROPRES COULEURS À NOUS MAIS LA TYPO ET LE UX/UI RESSEMBLERONT À CE QUE TU VOIS SUR LES IMAGES »*).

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
| `bg-brand-canvas` / `bg-background` | `#F7F8FA` | Fond général de la zone de travail claire |
| `bg-brand-cream` / `bg-card` / `bg-white` | `#FFFFFF` | Cartes, conteneur de tableau, drawer, popovers |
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
5. **Ombres réservées aux éléments flottants.** Une carte posée sur le canvas n'a **pas d'ombre** (juste `border border-[#E5E8EF]`), ou au maximum `shadow-[0_1px_2px_rgba(10,14,26,0.03)]`. Les ombres portées servent aux popovers, menus, quick-preview, drawer et barre bulk.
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
| Titre de drawer / panneau principal | `text-[19px] sm:text-[20px] font-semibold leading-snug tracking-[-0.02em] text-brand-soil` | Comme `Order #4567` dans le drawer image 2 |
| Titre de section dans drawer / carte (`h2`/`h3`) | `text-[14px] font-semibold leading-snug tracking-[-0.01em] text-brand-soil` | Comme `Order items`, `Contacts`, `Product info`, `Sales statistics` |
| **En-tête de colonne de tableau (`th`)** | `text-[12px] font-medium leading-normal text-[#64708A]` (casse normale : `Ticket`, `Visiteur`, `Statut`…) | ❌ **Jamais** `uppercase tracking-[0.16em] text-[10px]` (ancien `.app-table`) |
| **Cellule primaire** (nom, service) | `text-[13px] font-medium text-brand-soil` | Net et lisible |
| Cellule secondaire | `text-[13px] font-normal text-[#334155]` | Texte courant de tableau |
| Cellule meta / ID / date | `text-[12px] font-normal tabular-nums text-[#64708A]` (ID en `font-mono text-[12px]`) | Ex: code agence, heure d'arrivée |
| Chiffre tabulaire de tableau (durée, quantité, %) | `text-[13px] font-medium tabular-nums text-brand-soil` | Durées SLA dépassées : `text-[#BE123C]` |
| Label de bloc du rail droit (`ORDERS STATUS`…) | `text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]` | Seul endroit avec les en-têtes de tableau où le uppercase est autorisé (avec le label sidebar groupe) |
| Texte courant long / description / aide formulaire | `text-[14px] leading-relaxed text-[#475569]` (aide : `text-[12px] text-[#64708A]`) | Textes descriptifs |
| Bouton standard | `text-[12px] font-medium` (ou `text-[13px] font-medium` dans un formulaire) | Raccourci dans bouton noir : chip `kbd` en `text-[10px]` |
| Badge de statut | `text-[11px] font-medium leading-none` | Pas en gras excessif 800 |

> **Arbitrage assumé sur le skill `tonde_web_admin` (qui impose 16px minimum au corps de texte) :** la direction validée par les captures Mote privilégie la densité d'un outil pro (Linear/Stripe) : **données de tableau en 13px**, métadonnées en **12px**, textes longs et descriptions en **14–16px**. Les labels et textes critiques restent contrastés (`#0B0F17` / `#475569` / `#64708A` sur blanc ≥ 4.6:1).

---

## 4. GÉOMÉTRIE, ESPACEMENTS, RAYONS & OMBRES

### 4.1 Dimensions de référence

- **Grille d'espacement :** base 8px (`p-2`=8, `p-4`=16, `p-6`=24, `p-8`=32) ; multiples de 4px autorisés à l'intérieur d'un composant (`gap-1.5`=6, `gap-2.5`=10).
- **Padding de page principal :** `px-4 py-5 sm:px-6 sm:py-6 lg:px-8` (24–32px desktop).
- **Largeur max :** le dashboard utilise toute la largeur disponible (`w-full`), pas de conteneur étroit centré type landing. C'est un outil de travail plein écran.
- **Rayons :**
  - Cartes / conteneurs de tableau / panneaux blancs : `rounded-xl` (**12px**, conforme au skill TONDE).
  - Boutons d'action, inputs, selects : `rounded-lg` (**8px**). ❌ Pas de boutons d'action en pilule `rounded-full` géante (c'est l'ancien style).
  - Filter pills & View tabs (`Tous` actif noir) : `rounded-full` (pilules, comme `Type 3` et `All` sur les captures).
  - Pastilles de statut : `rounded-full` ou `rounded-md` (choisir **`rounded-full`** partout pour l'uniformité, `h-5` ou `py-1 px-2`).
  - Avatars personnes : `rounded-full` (24px dans tableaux compacts, 28px standard, 36px dans drawer).
  - Vignettes carrées (icône service, icône guichet, miniature produit-like, tuile icône item) : `rounded-md` (**6px**) ou `rounded-lg` (8px) — forme carrée arrondie exactement comme les miniatures produits de Mote.
  - Barre d'actions groupées flottante (Bulk bar) : `rounded-full` (grande capsule noire).
- **Hauteurs :**
  - Ligne de tableau : **44–48px** (`h-12` ou `py-2.5 px-4`), contenu vertical aligné `items-center`.
  - Boutons de barre d'outils / filtres : `h-8` (**32px**) à `h-9` (**36px**) pour le header de page.
  - Inputs / selects : `h-9` (36px) en barre d'outils, `h-10` (40px) dans les formulaires de drawer/paramètres.
  - Sidebar : largeur **248px** déployée (`w-[248px]`), **68px** repliée (`w-[68px]`, rail d'icônes avec tooltips).
  - Drawer latéral droit : largeur **420px** standard (`sm:w-[440px]`), **480px** pour fiches riches ; pleine hauteur viewport (`fixed inset-y-0 right-0 z-50`), bord gauche `border-l border-[#E5E8EF]`.
- **Ombres exactes (à réutiliser telles quelles) :**
  - Carte au repos : aucune (`border border-[#E5E8EF] bg-white`).
  - Dropdown / menu contextuel / popover simple : `shadow-[0_12px_32px_-12px_rgba(10,14,26,0.16)]` + `border border-[#E5E8EF]`.
  - Drawer / Quick-preview flottante : `shadow-[0_24px_64px_-16px_rgba(10,14,26,0.22)]` (drawer docké : `shadow-[-16px_0_40px_-24px_rgba(10,14,26,0.20)]`).
  - Bulk bar noire : `shadow-[0_16px_40px_-12px_rgba(10,14,26,0.45)]`.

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
- Le **sélecteur d'organisation / agence** se place dans la **sidebar**, sous la recherche (carte sombre discrète `rounded-lg bg-white/[0.04] border border-white/[0.08]` : nom de l'agence tronqué en 12px medium blanc, code `BUJ-001` en 10px `text-white/40`, chevron `ChevronsUpDown` à droite).
  - Pour `SUPER_ADMIN` : sélecteur d'organisation PUIS d'agence (« Toutes les agences » possible).
  - Pour `ADMIN_ORG` : sélecteur d'agence (« Toutes les agences de l'organisation » ou agence précise).
  - Pour `SUPERVISEUR` / `ADMIN_AGENCE` / `AGENT` : agence verrouillée ou limitée à son périmètre (pas de sélecteur lui donnant accès à d'autres agences non autorisées).
- Le **statut WebSocket / connexion** devient un indicateur ultra-sobre : point de 6px (`#10B981` En direct, `#F59E0B` Reconnexion, `#F43F5E` Hors ligne) + texte 11px, placé à côté du sélecteur d'agence ou dans le pied de sidebar, qui s'ouvre en popover au clic. Pas de gros badge vert `LIVE` criard en permanence.

### 5.2 Anatomie exacte de la Sidebar (Midnight `#0A0E1A`)

1. **Header (`h-14`, `px-4`, flex items-center justify-between, pas de lourde bordure blanche — juste un filet `border-b border-white/[0.06]` ou espace vide) :**
   - Gauche : logo TONDE (icône 26px) + mot-symbole **`TONDE`** en `Inter text-[15px] font-semibold tracking-[-0.02em] text-white` (pas de serif, pas de sous-titre `QUEUE INTELLIGENCE` en tracking 0.26em). Quand sidebar repliée : icône seule.
   - Droite : bouton collapse `PanelLeftClose` / `PanelLeft` (ou icône `|<` style Mote), `size={15}`, `text-white/40 hover:text-white`, masqué sur mobile (où la sidebar est un tiroir avec voile).
2. **Recherche (`px-3 pt-2 pb-3`) :**
   - Bouton façon champ : `flex h-8 w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.04] px-2.5 text-[12px] text-white/40 hover:bg-white/[0.07] hover:text-white/60`
   - Icône `Search` 13px, texte `Rechercher…`, à droite `<kbd class="ml-auto rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-white/40">⌘K</kbd>`.
3. **Sélecteur d'agence / organisation (`px-3 pb-3`) :** comme décrit au §5.1.
4. **Navigation principale (`px-3`, `overflow-y-auto`, scrollbars discrètes) :**
   - Labels de groupe optionnels et ultra-discrets : `mb-1.5 mt-5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/30` (`Pilotage`, `Supervision`, `Système`).
   - Item standard : `group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-white/60 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white` avec icône Lucide `size={15} strokeWidth={1.8}`.
   - **Item ACTIF (signature Mote vue sur « Orders ») :**
     - Ligne : `bg-white/[0.08] text-white`.
     - Icône dans une **petite tuile carrée blanche** : `flex h-5 w-5 items-center justify-center rounded-[5px] bg-white text-brand-deep` (icône `size={12}` en sombre `#0A0E1A` à l'intérieur) — OU pour plus de sobriété si on préfère une variante monochrome : tuile `bg-white/[0.12] text-white`. **Choix par défaut : tuile blanche `bg-white` + icône `#0A0E1A`**, qui reproduit fidèlement le marqueur visuel des captures 1 et 4.
   - **Badge de droite sur un item :**
     - Compteur live sobre (ex: tickets en attente sur `Files & Tickets`) : `ml-auto text-[11px] font-medium tabular-nums text-white/40`.
     - **Badge rouge d'alertes non lues** (comme `Notifications  7` chez Mote) : `ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-md bg-[#F43F5E] px-1 text-[10px] font-semibold text-white` (compte des alertes critiques non acquittées).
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
| **Base commune** | `inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/40 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 cursor-pointer` (variante compacte barre d'outils : `h-8 px-2.5`) | Tous les boutons |
| `primary` (noir Ink) | `bg-[#0B0F17] text-white hover:bg-[#1E293B] active:bg-[#0A0E1A]` | Action principale : `+ Nouveau ticket`, `Enregistrer`, `Appeler`, `Exporter` principal du drawer |
| `secondary` (outline blanc) | `border border-[#E5E8EF] bg-white text-brand-soil hover:bg-[#F8FAFC] hover:border-[#CBD5E1]` | `Exporter`, `Importer`, `Filtrer`, actions secondaires du drawer |
| `ghost` | `text-[#475569] hover:bg-[#F1F3F7] hover:text-brand-soil` | Actions discrètes, `Réinitialiser les filtres`, navigation secondaire |
| `danger` | `border border-[#F43F5E]/25 bg-white text-[#BE123C] hover:bg-[#F43F5E]/[0.06]` (ou plein `bg-[#F43F5E] text-white hover:bg-[#E11D48]` uniquement dans une modale de confirmation finale) | `Supprimer`, `Désactiver` (souvent dans le menu `⋯` avec confirmation) |
| `icon` (bouton icône carré) | Base `h-8 w-8 p-0` + style `secondary` ou `ghost` | `⋯`, `×`, fermeture, `↗`, colonnes |

**Détails signature Mote :**
- Icônes : `lucide-react` en `size={14}` (`strokeWidth={1.8}`). Flèches directionnelles fines : `Download` / `Upload` ou `ArrowDownToLine` / `ArrowUpFromLine` pour Importer/Exporter (Mote utilise `↓ Import` et `↑ Export`).
- **Chip de raccourci clavier intégré dans un bouton noir** (vu sur `Export ⌘E` et `Edit ⌘E` des images 2 et 3) :
  ```tsx
  <kbd className="ml-1 rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white/80">⌘E</kbd>
  ```
  (sur Windows, afficher `Ctrl+E` en texte `text-[9.5px]` — adapter au système via détection simple de plateforme côté client).
- Dans le menu `⋯` (dropdown Radix) : fond blanc `rounded-xl border border-[#E5E8EF] p-1 shadow-[0_12px_32px_-12px_rgba(10,14,26,0.16)]`, items `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-brand-soil hover:bg-[#F1F3F7]`, raccourci à droite `ml-auto text-[11px] text-[#94A3B8]`, séparateur `my-1 h-px bg-[#EEF1F6]`, item danger `text-[#BE123C] focus:bg-[#F43F5E]/8`.

### 6.2 En-tête de page, View Tabs et Filter Pills

**Ordre vertical strict sur une page liste :**
1. **Ligne 1 — Titre & actions :** `flex flex-wrap items-center justify-between gap-4` → `h1` (+ sous-titre optionnel en dessous avec `mt-1`) | à droite groupe de boutons `flex items-center gap-2` (ex: `Exporter` secondary, `+ Nouveau…` primary noir).
2. **Ligne 2 — Bandeau KPI (optionnel, ex: Agences, Agents, Inventory-like)** ou **View Tabs + Filter Pills** (ex: Files & Tickets).
3. **Ligne des contrôles de liste** (`mt-5 mb-3 flex flex-wrap items-center justify-between gap-3`) :
   - **À gauche : View Tabs (vues sauvegardées) façon `All  Active  Draft  Archived  +` (image 3) :**
     - Conteneur `flex items-center gap-1`.
     - Tab inactif : `h-8 rounded-full px-3 text-[12px] font-medium text-[#64708A] hover:bg-[#EEF1F6] hover:text-brand-soil transition-colors` (texte simple, ou léger fond gris).
     - Tab actif : `h-8 rounded-full bg-[#0B0F17] px-3.5 text-[12px] font-medium text-white`.
     - Compteur dans un tab (optionnel, très discret) : `ml-1.5 tabular-nums text-[11px]` (`text-white/65` si actif, `text-[#94A3B8]` sinon) — ex: `En attente 142`.
     - Bouton `+` (ajouter une vue personnalisée / filtre sauvegardé) : `h-7 w-7 rounded-full text-[#94A3B8] hover:bg-[#EEF1F6] hover:text-brand-soil flex items-center justify-center`.
   - **À droite : Filter Pills + recherche locale + bouton réglage colonnes :**
     - Filter pill (dropdown) : `inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E5E8EF] bg-white px-3 text-[12px] font-medium text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] transition-colors` + `ChevronDown size={12} className="text-[#94A3B8]"`.
     - Filter pill **avec filtre actif** : bordure `border-brand-forest/30 bg-brand-forest/[0.03] text-brand-soil` + **petit badge compteur carré noir** exactement comme `Type [3]` sur l'image 4 :
       ```tsx
       <span className="flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-[#0B0F17] px-1 text-[10px] font-semibold leading-none text-white">2</span>
       ```
     - Pill `Tous les filtres` avec icône `SlidersHorizontal` ou `ListFilter` `size={13}` en tête, ouvre un popover/panneau de filtres multicritères.
     - Recherche locale de la table : champ compact `h-8 w-[200px] rounded-lg border border-[#E5E8EF] bg-white pl-8 pr-2.5 text-[12px]` avec loupe `Search` 13px grise positionnée à gauche (`placeholder="Ticket, visiteur…"`).
     - Si sélection active et qu'on affiche une barre contextuelle en haut (optionnel, l'ancien design linéaire en a une) : garder **la barre noire flottante en bas** comme pattern principal (image 4).

---

### 6.3 Tableaux de données (`AdminDataTable`) — cœur du style Mote

**Conteneur :** `overflow-hidden rounded-xl border border-[#E5E8EF] bg-white`. Pas de fond gris derrière le tableau quand il est seul ; s'il est accompagné du rail droit, le rail est dans une colonne séparée à côté.

**Règles de structure :**
- `<table className="w-full border-collapse text-left">`
- `<thead>` : fond blanc (`bg-white`), bordure basse unique `border-b border-[#E5E8EF]`.
  - `<th>` : `h-10 px-3 text-left align-middle text-[12px] font-medium text-[#64708A] whitespace-nowrap select-none` (premier `th` à `pl-4`, dernier à `pr-4`).
  - Tri sur colonnes triables : bouton transparent avec label + icône `ArrowUpDown` ou `ChevronUp/Down` (`size={12}`), visible en `text-[#CBD5E1]` au survol du `th` et `text-brand-soil` quand trié.
- `<tbody>` :
  - `<tr>` : `border-b border-[#EEF1F6] transition-colors duration-100 hover:bg-[#F8FAFC] last:border-b-0` (pas de zébrure `odd:bg-gray-50` !).
  - `<tr>` **sélectionnée (checkbox cochée)** : `bg-[#6C47FF]/[0.045] hover:bg-[#6C47FF]/[0.07]` (teinte lavande ultra-douce exactement comme les lignes `#192539` sélectionnées sur l'image 4).
  - Ligne ouvrant un drawer (élément inspecté actif) : même teinte douce + option fine barre gauche `shadow-[inset_2px_0_0_#6C47FF]` si souhaité (sobre).
  - `<td>` : `px-3 py-2.5 align-middle text-[13px] text-brand-soil` (`first:pl-4 last:pr-4`).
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
- `flex items-center justify-between border-t border-[#E5E8EF] px-4 py-2.5 text-[12px] text-[#64708A]`.
- Gauche : `1–25 sur 142 tickets` (`tabular-nums`) + sélecteur `25 par page ⌄` discret si besoin.
- Droite : boutons précédent/suivant carrés `h-7 w-7` outline gris + numéros de pages sobres (page active `bg-[#F1F3F7] text-brand-soil font-medium`). Pagination côté serveur dès le branchement API.

---

### 6.4 Badges de statut & de priorité (pastille 6px + fond 10 %)

Règle TONDE conservée et adaptée à la lisibilité sur fond blanc : **pastille de 6px (`h-1.5 w-1.5 rounded-full`) + fond coloré à ~10 % + texte de la même famille colorée mais assombrie pour un contraste ≥ 4.5:1**.

Conteneur badge : `inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium whitespace-nowrap leading-none` + pastille `<span className="h-1.5 w-1.5 shrink-0 rounded-full" />`.

#### Statuts officiels `TicketStatus` (`types/tonde.ts` — ne jamais en inventer côté contrat)

| Statut backend | Label FR | Pastille | Fond (10–12 %) | Texte |
|---|---|---|---|---|
| `WAITING` | En attente | `#D97706` | `rgba(245, 158, 11, 0.12)` | `#92400E` |
| `CALLED` | Appelé | `#06B6D4` (ou `#00D4FF`) | `rgba(0, 212, 255, 0.13)` | `#0E7490` |
| `SERVING` | En service | `#10B981` | `rgba(16, 185, 129, 0.11)` | `#047857` |
| `DONE` | Terminé | `#64708A` | `rgba(100, 112, 138, 0.11)` | `#475569` |
| `ABSENT` | Absent | `#F43F5E` | `rgba(244, 63, 94, 0.10)` | `#BE123C` |
| `INCOMPLETE` | Incomplet | `#EA580C` | `rgba(234, 88, 12, 0.11)` | `#C2410C` |

> Notes UX :
> - `DONE` est volontairement neutre/gris pour ne pas transformer tout l'écran en sapin de Noël ; le vert Emerald met en valeur ce qui **est en train d'être servi activement**. (Alternative autorisée si l'équipe préfère `✓ Terminé` vert façon `✓ Paid` : `SERVING` en cyan `#0E7490` et `DONE` en emerald `#047857` — **mais un seul mapping choisi et appliqué partout**.) Mapping par défaut retenu : tableau ci-dessus.
> - Un ticket ayant dépassé le **seuil SLA d'attente** tout en restant `WAITING` garde son badge `En attente` (couleur du statut réel), mais sa colonne **Attente** devient `text-[#BE123C] font-semibold` avec une petite icône `ClockAlert` 12px : on ne ment jamais sur la machine à états du backend.
> - **Statut `TRANSFERRED` et priorités — point d'attention contrat (`TACHES.md` dépendance backend `B-12`) :** `TACHES.md` signale une dépendance backend `B-12 — sémantique priorités/TRANSFERRED` (impactant l'affichage files/agents). Ne jamais coder en dur une sémantique divergente du backend : se référer à `types/tonde.ts` et au contrat OpenAPI une fois B-12/B-08 tranchés, et afficher l'historique `TICKET_TRANSFERRED` comme événement de timeline (`Transféré vers …`) sans casser l'enum officiel.

#### Statuts du Lot B (déjà présents dans `types/tonde.ts` sur `main` — même grammaire pastille 6px + fond 10 %)

| Domaine / Enum | Valeurs & mapping couleur (pastille / fond 10 % / texte foncé) |
|---|---|
| **`BookingStatus`** (`/bookings`) | `pending` **En attente** (`#D97706` / ambre 12 % / `#92400E`) · `confirmed` **Confirmé** (`#06B6D4` / cyan 13 % / `#0E7490`) · `completed` **Terminé** (`#10B981` / emerald 11 % / `#047857`) · `cancelled` **Annulé** (`#64708A` / ardoise 11 % / `#475569`) · `absent` **Absent** (`#F43F5E` / rose 10 % / `#BE123C`) |
| **`SlotStatus`** (`/slots`) | `available` **Disponible** (`#10B981` / emerald 11 % / `#047857`) · `booked` **Réservé** (`#6C47FF` / violet 10 % / `#6C47FF`) · `occupied` **Occupé** (`#D97706` / ambre 12 % / `#92400E`) · `closed` **Fermé** (`#64708A` / ardoise 11 % / `#475569`) — ajouter un chip secondaire neutre `Non publié` (fond `#F1F3F7`, texte `#475569`) si `published === false` (sensibilité B-06 `published`) |
| **`SlotRuleType`** (règles T3 `/slots`) | `holiday` **Jour férié** (violet `#6C47FF`) · `closure` **Fermeture exceptionnelle** (rose `#BE123C`) · `special_hours` **Horaires spéciaux** (cyan `#0E7490`) · `absence` **Absence professionnel** (ambre `#92400E`) — actif/inactif via pastille verte `Active` ou grise `En pause` selon `is_active` |
| **`BroadcastLevel`** (`/broadcast`) | `info` **Information** (`#0284C7` / bleu 10 % / `#0369A1`, icône `Info`) · `warning` **Attention** (`#D97706` / ambre 12 % / `#92400E`, icône `AlertTriangle`) · `urgent` **Urgent** (`#F43F5E` / rose 10 % / `#BE123C`, icône `Megaphone`) |
| **Rôles (`UserRole` sur `/rbac`)** | Libellés humains en français, pas le code brut : `SUPER_ADMIN` → `Super admin` (cyan `#0E7490`), `ADMIN_ORG` → `Admin institution` (violet `#6C47FF`), `ADMIN_AGENCE` → `Admin agence` (bleu `#0369A1`), `SUPERVISEUR` → `Superviseur` (violet doux ou bleu ardoise `#0369A1`), `AGENT` → `Agent` (emerald `#047857`), `CLIENT` → `Client` (ardoise `#475569`). |
| **Origine d'une réservation (`Booking.origin`)** | Origine inconnue par défaut, origine `staff_created` (créée au guichet par un agent — T5) → chip neutre `Guichet / Staff` (fond `#F1F3F7`, texte `#475569`, icône `UserCog`), origine client mobile/app → chip `Mobile / App` ou canal correspondant (`OriginBadge` sobre, sans couleur criarde). |

#### Priorités (`PriorityLevel` — corrige les couleurs incohérentes de l'ancien code)

L'ancien code mettait `standard` en orange et `priority` en vert, ce qui prêtait à confusion. Nouveau mapping propre :
- `standard` → **Standard** : neutre (`#94A3B8` pastille, fond `rgba(148,163,184,0.14)`, texte `#475569`).
- `priority` → **Prioritaire** : violet TONDE (`#6C47FF` pastille, fond `rgba(108,71,255,0.10)`, texte `#6C47FF`).
- `vip` → **VIP** : cyan-bleu profond (`#0284C7` pastille, fond `rgba(2,132,199,0.10)`, texte `#0369A1`).
- `urgent` → **Urgent** : rose TONDE (`#F43F5E` pastille, fond `rgba(244,63,94,0.10)`, texte `#BE123C`).

#### Statuts Guichet / Agent / Agence
- `online` / `active` → **En ligne** / **Active** : Emerald (`#10B981` / fond 10 % / `#047857`).
- `pause` / `maintenance` → **En pause** / **Maintenance** : Ambre (`#D97706` / fond 12 % / `#92400E`).
- `overflow` → **Débordé / Surchargé** : Rose (`#F43F5E` / fond 10 % / `#BE123C`).
- `closed` / `offline` → **Fermé** / **Hors ligne** : Ardoise (`#64708A` / fond 11 % / `#475569`).
- `disabled` → **Désactivé** : Rose sourd ou Ardoise barré — utiliser Rose (`#BE123C`) pour bien différencier d'une simple déconnexion passagère (`offline` gris).

---

### 6.5 Bandeau KPI horizontal (`KpiStrip`) — style « Inventory » (image 3)

Sur l'image 3, les 3 gros KPI (`1,582` `1.9M` `6.82`) ne sont **pas enfermés dans 3 grosses cartes** : c'est une bande horizontale propre de chiffres + labels.

- Conteneur : `rounded-xl border border-[#E5E8EF] bg-white` (ou directement sur le canvas sans boîte si on veut l'ultra-légèreté — choix par défaut : **conteneur blanc unique avec séparateurs verticaux fins internes**, qui structure la page sans multiplier les boîtes).
- Grille : `grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#EEF1F6]` (ou `flex flex-wrap` avec séparateurs `w-px bg-[#EEF1F6]`).
- Cellule : `px-4 py-4 sm:px-6 sm:py-5`.
  - En haut : valeur `text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil` (+ à droite de la valeur, optionnel : icône contextuelle 14px `text-[#94A3B8]` ou delta discret).
  - En dessous (`mt-2`) : label `text-[12px] text-[#64708A]`.
  - Troisième ligne (optionnelle, très discrète) : micro-variation `text-[11px] font-medium tabular-nums` en `#047857` si positif (attente en baisse = positif !), `#BE123C` si dégradation, `#64708A` pour variation neutre. **Attention au sens métier** : pour l'AWT, une baisse de temps d'attente est une **bonne nouvelle** (flèche ↓ en vert) ! Toujours calculer le sens « bon/mauvais » selon la métrique.
- Micro-sparkline optionnelle (hauteur 28px, largeur 72px à droite de la valeur sur grands écrans) : ligne fine `strokeWidth={1.5}` sans point ni axe, couleur `#6C47FF` ou `#0B0F17`, fond dégradé très léger optionnel (`fill` violet à 5 % max).

---

### 6.6 Le Rail d'Insights droit (« Receipt of goods » → « Synthèse / Supervision »)

C'est un composant phare des images 1 et 4 : une colonne de droite de **280–310px** (`w-[300px] shrink-0`) qui résume la santé du périmètre sélectionné. Présenté comme **un panneau blanc unique** `rounded-xl border border-[#E5E8EF] bg-white p-4` (ou 2 petits panneaux empilés de même gabarit, séparés par `space-y-4`). Pour la cohérence maximale avec l'image 4, utiliser **un seul panneau blanc continu avec filets horizontaux `border-t border-[#EEF1F6]` entre les blocs**.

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
   - Liste de 4 lignes (`mt-3 space-y-3`) : vignette carrée `h-8 w-8 rounded-md bg-[#F1F3F7] flex items-center justify-center` avec icône Lucide du domaine (`Wallet` retrait, `CreditCard` dépôt, `FileText` dossier, `Star` VIP — `size={14} text-[#64708A]`), à droite texte sur 1–2 lignes (`text-[12px] font-medium text-brand-soil leading-tight line-clamp-2` + sous-info optionnelle `text-[11px] text-[#94A3B8]` ex `AWT 9m`), et tout à droite le compteur `text-[13px] font-semibold tabular-nums text-brand-soil` (ex: `86`).

**Responsive du rail droit :**
- ≥ `1400px` (`min-[1400px]` : garantit un espace table restant ≥ 760px une fois sidebar 248px, paddings 56px et rail+gap 324px déduits) : affiché en colonne à droite `hidden min-[1400px]:block w-[300px]`.
- < `1400px` : replié ; un bouton secondary dans la ligne d'outils `Synthèse` (icône `PanelRight`) ouvre ce même contenu dans un **drawer à droite** (ou panneau repliable au-dessus du tableau sur mobile). **Jamais** laisser le rail compresser la table à moins de 720px de large.

---

### 6.7 Les 2 niveaux d'inspection : Quick-Preview vs Drawer (règle claire d'usage)

Les images montrent DEUX formats de fiche flottante. Pour que le UX soit cohérent partout (et non aléatoire), voici **la règle d'usage stricte** :

| Format | Quand l'utiliser | Comportement |
|---|---|---|
| **A. Quick-Preview flottante** (image 1 : carte `w-[340px]` à header Midnight `Order #4567`) | **Aperçu éclair non bloquant** d'une entité référencée ailleurs : clic sur un numéro de ticket dans une alerte, dans une timeline, dans le tableau d'aperçu du dashboard, survol/long-press sur une puce guichet, ou icône « aperçu rapide ». | Non modal (l'utilisateur peut continuer à cliquer dans la liste ; cliquer une autre ligne met à jour la carte). Positionnée à droite au-dessus du tableau (`fixed right-6 top-24 z-30`, ou ancrée près de l'élément en restant dans le viewport). Se ferme par `×`, `Escape`, clic extérieur, ou bouton `↗` qui ouvre le Drawer complet. |
| **B. Drawer latéral droit** (images 2 & 3) | **Inspection et action principales** : clic simple sur une ligne de tableau (`/queue`, `/agents`, `/locations`), clic sur « Voir détails » depuis une Quick-Preview. | Panneau latéral docké à droite, voile léger `bg-[#0B0F17]/[0.06]` cliquable pour fermer. Sur desktop large, la table reste visible derrière à gauche. Fermeture par `×`, `Escape`, clic voile. Bouton `↗` (ou `Expand`) agrandit en mode large (`w-[640px]` ou page pleine détail si une route dédiée existe et est validée). |

#### A. Spec Quick-Preview flottante (calquée sur image 1)
- Conteneur : `w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#E5E8EF] bg-white shadow-[0_24px_64px_-16px_rgba(10,14,26,0.24)]`.
- **Header Midnight (`bg-brand-deep px-3.5 py-2.5 flex items-center justify-between text-white`)** :
  - Gauche : titre `text-[13px] font-semibold` (ex: `Ticket B-042` ou `Guichet G-03`) précédé optionnellement d'une pastille de statut live.
  - Droite : icônes `ArrowUpRight` (`size={14}` `text-white/65 hover:text-white`, tooltip « Ouvrir la fiche complète ») et `X` (`size={14}` `text-white/65 hover:text-white`).
- **Corps (`p-4`) :**
  - Mini-bloc de 3 lignes info avec icônes grises (`UserRound` / `Building2`, `Layers` / `Mail`, `Clock` / `Phone`) en `size={13} text-[#94A3B8]` et texte `text-[12px] font-medium text-brand-soil` à côté (`gap-2.5`, `space-y-2`) : ex: service demandé, agence + guichet, arrivée `09:41 · il y a 12 min`.
  - **Onglets soulignés** (`mt-4 flex gap-4 border-b border-[#EEF1F6]`) :
    - Onglet actif : `-mb-px border-b-2 border-[#0B0F17] pb-2 text-[12px] font-semibold text-brand-soil` (`Parcours`, `Détails`, `Journal` — équivalent `Order items`, `Delivery`, `Docs`).
    - Onglet inactif : `pb-2 text-[12px] font-medium text-[#64708A] hover:text-brand-soil`.
  - **Contenu type « Order items » adapté** (liste d'étapes ou de services associés) : chaque item `flex items-start justify-between gap-3 py-2.5` avec vignette carrée `h-8 w-8 rounded-md bg-[#F1F3F7]` + icône, bloc central (`text-[12px] font-semibold text-brand-soil leading-snug line-clamp-2` titre de l'étape/service + `text-[11px] text-[#64708A]` ex `Guichet G-02` ou quantité), et à droite valeur (`text-[12px] font-semibold tabular-nums text-brand-soil`, ex: `08:12` ou `2 min` ; quantité style `1 ×` en dessous `text-[11px] text-[#64708A]`).
  - **Ligne récapitulative type `Total:`** (`mt-1 flex items-center justify-between border-t border-[#EEF1F6] pt-3`) : label gauche `text-[12px] font-medium text-[#64708A]` (`Attente cumulée` ou `Durée totale`) + valeur droite `text-[14px] font-semibold tabular-nums text-brand-soil` (`12m 04s`).
  - **Barre d'actions en pied** (`mt-3 flex items-center justify-between border-t border-[#EEF1F6] pt-3 text-[12px]`): 3–4 actions texte + icône compactes façon `Export  Duplicate  Print  ⋯` → boutons `inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-soil hover:text-brand-forest transition-colors` (`Transférer`, `Appeler` ou `Priorité`, `⋯` pour le reste). Si une action principale noire est plus claire, la garder à gauche et `⋯` à droite.

#### B. Spec Drawer latéral droit complet (calquée sur images 2 & 3)
- Conteneur : `fixed inset-y-0 right-0 z-50 flex w-full sm:w-[440px] lg:w-[460px] flex-col bg-white shadow-[-16px_0_40px_-24px_rgba(10,14,26,0.20)] border-l border-[#E5E8EF]`. En-tête et pied fixes, corps `flex-1 overflow-y-auto` (`px-5 py-4`).
- **Zone d'en-tête (`px-5 pt-5 pb-4 border-b border-[#EEF1F6]`) :**
  - Ligne titre : `flex items-start justify-between gap-3` → `h2` `text-[20px] font-semibold tracking-[-0.02em] text-brand-soil` (`Ticket B-042` ou `Isabelle Moreau`) + à droite 2 boutons icône ghost carrés `h-7 w-7` (`Expand` / `ArrowUpRight` et `X`).
  - Sous le titre (ou juste à côté en ligne si court) : badge(s) de statut / priorité + sous-info (`text-[12px] text-[#64708A]` ex `Créé à 09:41 · Borne d'accueil`).
  - **Rangée de boutons d'action (`mt-4 flex flex-wrap items-center gap-2`)** — exactement la logique de l'image 2/3 :
    1. Bouton `primary` noir avec son raccourci `kbd` (ex: `Modifier` `Ctrl+E` pour Agent/Agence ; `Appeler` pour un ticket `WAITING` si l'utilisateur a le droit).
    2. 1 ou 2 boutons `secondary` blancs outline (ex: `Transférer`, `Imprimer` / `Exporter`).
    3. Bouton icône `⋯` tout à droite (`ml-auto` si espace) regroupant les actions secondaires/destructives (`Marquer absent`, `Annuler le ticket`, `Désactiver l'agent`…) avec `AlertDialog` de confirmation si destructif.
- **Onglets du drawer** (optionnels mais recommandés pour Ticket & Agence — style underline identique à la quick-preview, placés sous la rangée d'action avec `mt-4 -mb-4` dans l'en-tête) :
  - Pour un Ticket : `Détails` | `Chronologie` (avec compteur `4` en gris à côté, comme `Order items 2` de l'image 2) | `Visiteur`.
  - Pour une Agence : `Vue d'ensemble` | `Services & Guichets` | `Horaires`.
  - Pour un Agent : pas besoin d'onglets si la fiche tient en sections empilées façon image 3 (`Profil` + `Permissions` + `Performance`) — scroller verticalement comme `Inventory`.
- **Sections internes (rythme vertical `space-y-6` dans le corps scrollable) :**
  - **Section liste `Order items` → `Parcours du ticket` :** titre de section `flex items-center gap-1.5 text-[14px] font-semibold text-brand-soil` avec compteur gris à droite `text-[#94A3B8] font-normal` (ex: `Parcours` `3` étapes). Lignes avec vignette icône, titre sur 2 lignes max (`text-[12px] font-semibold`), sous-détail (`text-[11px] text-[#64708A]`), valeur chiffrée/durée à droite (`text-[12px] font-semibold tabular-nums`). Séparateur `Total` en bas : ligne gras `Temps total` / `12m 04s`.
  - **Section key-value 2 colonnes (`Contacts` / `Product info` / `Informations`) :**
    - Titre `text-[14px] font-semibold text-brand-soil mb-3`.
    - Si utile, **avatar ou vignette carrée de 64–72px à droite** (comme la photo produit à droite de `Product info` sur l'image 3 : avatar de l'agent en 56px `rounded-xl` à droite des infos de profil, ou icône/miniature agence).
    - Lignes `grid grid-cols-[110px_1fr] items-baseline gap-x-4 py-1.5 text-[12px]` : label à gauche `text-[#64708A]`, valeur à droite `text-right font-medium text-brand-soil` (ou badge aligné à droite, mini-barre de capacité `h-1.5 w-20 ml-auto bg-[#F1F3F7] rounded-full` sous `Stock` → chez nous sous `Guichets actifs` ou `SLA consommé` !).
    - Lien `Plus de détails →` discret en bas (`text-[12px] font-medium text-brand-soil hover:text-brand-forest mt-2 inline-flex items-center gap-1`) qui déplie les champs secondaires (comme `More →` sur l'image 3 — idéal pour éviter de surcharger le drawer !).
  - **Section Timeline (`Chronologie`)** : rail vertical `border-l border-[#E5E8EF]` à `pl-4 ml-1.5`, points colorés sur le rail (6px), chaque événement : nom lisible de l'événement métier (`Ticket créé`, `Appelé au guichet G-02`, `Transfert vers Virements` — traduit depuis l'événement WS réel, jamais le code brut `TICKET_TRANSFERRED` affiché au client) en `text-[12px] font-medium text-brand-soil`, sous-détail `text-[11px] text-[#64708A]` (guichet, agent, service cible), heure à droite `text-[11px] font-mono text-[#64708A]`.
  - **Section Carte (`Delivery` → `Localisation de l'agence`)** : titre `Localisation` + encadré `h-40 rounded-xl border border-[#E5E8EF] overflow-hidden` contenant la carte Leaflet (`AgencyMapClient` ou mini-carte non interactive centrée sur l'agence avec un pin violet). **La carte Leaflet quitte ainsi l'écran d'aperçu principal pour vivre ici, dans le contexte de l'agence** (comme la map `Delivery` de l'image 2).
  - **Section `Statistiques` (façon `Sales statistics` de l'image 3)** :
    - En-tête : `Activité` ou `Performance` à gauche + select période discret `Aujourd'hui ⌄` (`text-[11px] text-[#475569]`) à droite.
    - Courbe minimaliste (hauteur 150–170px) : une seule ligne principale fine (`#0B0F17` ou `#6C47FF`, `strokeWidth={2}`), axes Y masqués (`hide` ou 2 graduations grises `10px`), axe X avec 2–3 labels seulement (`07h`, `13h`, `18h` en `10px #94A3B8`), pas de grille verticale, pas de points permanents ; au survol : crosshair pointillé vertical `strokeDasharray="3 3" stroke="#CBD5E1"` + point plein `r={3.5}` + tooltip blanc propre. Ligne de comparaison optionnelle grise pointillée (`#94A3B8`).
    - Sous la courbe, exactement comme `Compare to period  ⚪  2023 ● 2024` de l'image 3 : à gauche label `Comparer à la veille` en `text-[11px] text-[#64708A]` + petit **Switch** compact (`h-4 w-7` fond `#E5E8EF` off, `#0B0F17` on, rondelle blanche) ; à droite légende pastilles 6px (`Hier` gris `#94A3B8`, `Aujourd'hui` foncé `#0B0F17` ou violet `#6C47FF`).

### 6.8 Barre d'actions groupées flottante (`BulkActionBar`) — la capsule noire (image 4)

Quand au moins 1 ligne est cochée dans un tableau :

- **Positionnement technique (important) :** rendue **à l'intérieur du conteneur scrollable principal** en `sticky bottom-6 z-30 mx-auto w-fit` (ou wrapper `pointer-events-none sticky bottom-6 flex justify-center` contenant la barre en `pointer-events-auto`). Ainsi elle est **automatiquement centrée sur la zone de contenu** sans calculer la largeur de la sidebar, et flotte au-dessus du bas du tableau avec un dégagement de 24px.
- **Style de la capsule :**
  `flex items-center gap-1 rounded-full bg-[#0B0F17] p-1.5 text-white shadow-[0_16px_40px_-12px_rgba(10,14,26,0.45)]`
- **Contenu de gauche à droite :**
  1. Bouton croix de désélection : `flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20` avec `X size={13}`.
  2. Libellé sélection : `px-2 text-[12px] text-white` → `5` en gras/chip : afficher `Selected` façon Mote mais en français : `5 sélectionnés` (ou `<span class="font-semibold">5</span> sélectionnés` ; si on veut reproduire exactement la pastille claire autour du chiffre vue sur l'image 4 : `<span className="ml-0.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-brand-deep">{count}</span>` précédé de `Sélection` — forme sobre : texte blanc simple + compteur en gras suffit, restons net).
  3. Séparateur vertical : `mx-1.5 h-4 w-px bg-white/15`.
  4. Boutons d'action (3 max visibles + overflow) : `inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-white/85 hover:bg-white/10 hover:text-white transition-colors` avec icône `size={13}` (ex: `ArrowRightLeft` `Transférer`, `Flag` `Priorité`, `Download` `Exporter`, `BellRing` `Notifier`) + optionnellement leurs propres petits dropdowns (ex: `Priorité ▴`).
  5. Bouton `⋯` final (`MoreHorizontal`) pour les actions moins fréquentes ou destructives (`Annuler les tickets`, fond hover `bg-[#F43F5E]/20 text-[#FDA4AF]`).
- **Responsive mobile :** la capsule devient `max-w-[calc(100vw-2rem)] overflow-x-auto` (scroll horizontal interne sans scrollbar visible) ou compacte icônes + compteur.
- **Animation :** apparition douce du bas (`translate-y-3 opacity-0 → translate-y-0 opacity-100`, 180ms).

### 6.9 Graphiques (`Recharts`) — style « Sales statistics » / affluence Mote

- **Couleurs :**
  - Série principale : **Violet `#6C47FF`** (ou Ink `#0B0F17` pour une courbe monochrome pure façon image 3 — choix recommandé : **Ink `#0B0F17`** sur les drawers pour le minimalisme extrême Mote, **Violet `#6C47FF`** sur les grandes vues analytics pour signer TONDE).
  - Série de référence / période précédente / moyenne 7 jours : gris `#94A3B8` ou `#CBD5E1` avec `strokeDasharray="4 4"`.
  - Temps réel / flux entrant : Cyan `#00D4FF` (uniquement en trait épais 2px, jamais en texte).
  - Couleurs sémantiques pour seuils SLA : ligne pointillée de seuil `#F43F5E` (`ReferenceLine stroke="#F43F5E" strokeDasharray="4 4"`, label `Seuil SLA` en 10px `#BE123C`).
- **Grille & axes :** `CartesianGrid vertical={false} stroke="#F1F3F7"` (uniquement quelques lignes horizontales très légères, ou `stroke="none"` dans les petites courbes de drawer) ; `XAxis` et `YAxis` avec `axisLine={false}` `tickLine={false}` `tick={{ fontSize: 11, fill: '#64708A' }}`. Aucun cadre autour du graphe.
- **Lignes :** `type="monotone"` `strokeWidth={2}` `dot={false}` `activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}`.
- **Aires (si utilisées) :** remplissage très léger sous la courbe principale (`fillOpacity` de 0.08 à 0.0 en dégradé vertical subtil du violet vers transparent — le seul dégradé autorisé, car c'est une aire de données).
- **Tooltip :** carte blanche `rounded-lg border border-[#E5E8EF] bg-white px-3 py-2 shadow-[0_12px_32px_-12px_rgba(10,14,26,0.16)]`, label période `text-[11px] text-[#64708A]` en haut, lignes séries : pastille 6px + nom `text-[12px] text-[#475569]` + valeur en `ml-3 font-semibold tabular-nums text-brand-soil`.
- **Barres :** barres fines arrondies en haut (`radius={[4, 4, 0, 0]}`) couleur violet `#6C47FF` ou gris foncé, barres horizontales pour classements. **Éviter les camemberts / donuts multicolores à 7 parts criardes** ; pour une répartition, préférer la barre segmentée + liste à pourcentages du rail droit.

### 6.10 États de chargement, vide, erreur, offline et temps réel

- **Loading :** **Skeletons** obligatoires (jamais de spinner central bloquant une page de tableau).
  - Lignes de skeleton : `h-11` répétées 8–10 fois avec blocs `animate-pulse rounded bg-[#F1F3F7]` aux largeurs des colonnes (`w-16`, `w-36`, `w-24`…).
  - KPI strip skeleton : 3–4 blocs `h-8 w-24` + `h-3 w-28` sur fond blanc.
  - Drawer ouvert avec détail en cours de chargement : conserver le header du drawer avec le nom connu et skeletoner uniquement le corps.
- **Empty state :** dans le conteneur du tableau (même largeur, min-height 280px, centré) : carré arrondi `h-10 w-10 rounded-xl bg-[#F1F3F7] flex items-center justify-center` avec icône Lucide `size={18} text-[#94A3B8]`, titre `text-[14px] font-semibold text-brand-soil mt-3` (`Aucun ticket dans cette file`), phrase `text-[13px] text-[#64708A] mt-1 max-w-sm` (`Aucun ticket ne correspond aux filtres sélectionnés pour le moment.`), bouton secondary `mt-4` (`Réinitialiser les filtres` ou action de création pertinente selon RBAC). Illustrations 3D/colorées interdites.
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
| `Status` (`✓ Paid`, `✕ Cancelled`) | **`Statut`** (`En attente`, `Appelé`, `En service`, `Terminé`, `Absent`, `Incomplet`) | Pastille 6px + fond 10 %. On peut garder une icône de confirmation `Check` 11px devant `Terminé` comme le `✓` vert de Mote si souhaité, mais la pastille 6px reste la règle par défaut. |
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
  - Gauche : `h1` `Files & Tickets` (ou `Files d'attente` selon le libellé i18n retenu) + sous-titre discret `Agence Siège (BUJ-001) · Mise à jour en direct` avec pastille emerald 6px.
  - Droite : bouton `secondary` `Exporter` (dropdown `Excel (.xlsx)`, `PDF du jour` — désactivé avec tooltip « Bientôt disponible » si librairie non installée, ou export CSV propre en attendant) + bouton `primary` noir `+ Créer un ticket` (réservé aux rôles habilités à l'émission/accueil — pour un `SUPERVISEUR` ou `ADMIN_AGENCE` d'accueil physique) ; si l'utilisateur est orienté supervision pure, l'action noire principale peut être **`Supervision live`** ou **`Annonce générale`** (ouvre drawer de message broadcast `BROADCAST_MESSAGE` — à confirmer endpoint avec Vital via `DÉPENDANCE INTER-COUCHE` si absent).
- **Ligne KPI compacte (optionnelle au-dessus des tabs, ou intégrée au rail) :** si le rail droit est affiché, on évite de tripler les KPI : sur `/queue`, mettre le rail droit **repliable** (icône `PanelRight` activée par défaut sur ≥1440px) et garder la table large.
- **View Tabs (gauche) :** `Tous` (pilule noire actif) · `En attente 142` · `Appelés` · `En service` · `Terminés` · `Absents` · bouton `+` (vues personnalisées : ex `VIP uniquement`, `SLA dépassé`).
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
  5. **`Priorité`** : badge priorité (§6.4) — si `standard`, on peut n'afficher qu'un texte gris discret `Standard` sans pilule pour ne pas surcharger visuellement la colonne (règle : ne mettre une pilule colorée que sur `Priority`, `VIP`, `Urgent` ; `Standard` en simple texte gris 12px — encore plus proche du calme Mote !).
  6. **`Statut`** : badge pastille 6px + fond 10 % (§6.4).
  7. **`Guichet`** : code mono `G-03` en `text-[12px] text-[#334155]` ou `—` si non assigné.
  8. **`Attente`** (ou `Durée service` selon onglet — colonne adaptative ou deux colonnes `Attente` / `Service` si largeur suffisante) : `12:04` en `text-[13px] font-medium tabular-nums` ; si > seuil SLA : `text-[#BE123C]` + icône alerte.
  9. **`Arrivée`** : `09:41` en `text-[12px] tabular-nums text-[#64708A]`.
  10. **`⋯`** menu ligne (`Appeler` / `Rappeler` si RBAC, `Transférer`, `Changer priorité`, `Marquer absent`, séparateur, `Annuler` en rose).
- **Bulk bar (barre noire capsule)** quand sélection > 0 :
  - Actions visibles : `Transférer` (ouvre popover/drawer de choix service/guichet cible), `Priorité ▴`, `Appeler` (si autorisé par RBAC et cohérent avec le statut `WAITING` — sinon masqué), `Exporter` ; menu `⋯` : `Marquer absents`, `Annuler les tickets`.
  - Toutes les actions groupées envoient de vraies requêtes à l'API (une fois connectée) et s'appuient sur des endpoints validés — si un endpoint de bulk n'existe pas côté FastAPI, **ne pas inventer l'appel silencieusement** : soit boucler proprement sur l'endpoint unitaire existant en limitant la concurrence, soit signaler via `🔗 DÉPENDANCE INTER-COUCHE` à Vital et limiter l'UI le temps de la validation.
- **Drawer Ticket (clic ligne) — contenu exact :**
  - Header : `Ticket B-042` ; sous-titre `En attente` badge + `Créé à 09:41 via Borne d'accueil`.
  - Boutons : `Appeler` (noir, `Ctrl+A` — uniquement si le rôle et le statut le permettent, sinon bouton noir `Transférer` ou `Modifier la priorité`), secondaires `Transférer`, `Imprimer` ; `⋯` (`Marquer absent`, `Noter un dossier incomplet` si `INCOMPLETE` pertinent, `Annuler le ticket` en rose).
  - Onglets : `Détails` · `Chronologie 3` · `Visiteur`.
  - `Détails` :
    - Section `Parcours` (équivalent `Order items`) : liste des services demandés/étapes avec vignettes carrées et temps à droite → ligne récapitulative `Temps d'attente` `12m 04s`.
    - Section `Informations` (key-value 2 colonnes) : `Numéro` `B-042` (mono), `Statut` badge, `Priorité` `VIP` ou badge, `Agence` `Siège · BUJ-001`, `Service` `Retrait caisse`, `Guichet` `G-02`, `Agent` `Rodrigue K.`, `Canal` `Borne d'accueil`, `Position` `4e dans la file` (si connu côté moteur — sinon ne pas inventer de position précise non fournie par le backend !), `Seuil SLA` `15 min` + mini-barre de consommation du SLA (`w-full h-1.5 rounded-full bg-[#F1F3F7]` avec remplissage violet si < 80 %, ambre 80–100 %, rose > 100 %).
  - `Chronologie` : timeline des événements horodatés (`TICKET_CREATED`, `TICKET_CALLED` éventuels rappels, `TICKET_TRANSFERRED`…).
  - `Visiteur` : key-value `Nom` (ou `Non renseigné`), `Téléphone` (masqué selon RBAC), `Langue` `Kirundi` / `Français`, `Rendez-vous` (`14:00` ou `Sans rendez-vous`), historique des visites récentes **uniquement si un endpoint métier le fournit et si la politique de confidentialité l'autorise** (sinon ne pas afficher de fausse section « 5 visites précédentes » sans contrat — le signaler à Vital). Note privacy : privilégier l'onglet `Chronologie` et fusionner les infos visiteur dans `Détails` plutôt que promettre un historique inter-visites non couvert par les contrats. **Choix retenu pour éviter toute surpromesse : onglets `Détails` | `Chronologie` uniquement**, les infos visiteur étant une sous-section `Visiteur` (key-value) dans `Détails` ! Simple, propre et 100 % honnête par rapport aux contrats.
- **Autres sous-vues de `/queue` (habillées dans la même grammaire) :**
  - **`Files par service` (colonnes)** : panneaux blancs `rounded-xl border border-[#E5E8EF] bg-white` côte à côte avec scroll horizontal (`min-w-[280px]`), header de colonne sobre (nom du service 13px semibold + compteur pilule grise `12` + bouton `⋯`), cartes ticket à l'intérieur ultra-plates (`rounded-lg border border-[#E5E8EF] bg-white p-3` : code mono `B-042` + badge priorité, nom/visiteur 12px, ligne bas attente tabulaire + guichet cible). Aucune colonne colorée pastel criarde : seule la pastille de statut et le chrono SLA portent la couleur. Colonnes de statut (`En attente` / `Appelés` / `En service`) ou groupées par service — recommander **colonnes = statuts actifs (`En attente`, `Appelés`, `En service`) avec filtre par service en pill**, plus lisible qu'un Kanban par service qui multiplierait les files d'attente de la même personne.
  - **`Guichets` (grille supervision)** : grille `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4` de cartes compactes (`rounded-xl border border-[#E5E8EF] bg-white p-4`, pas d'ombre, header : code `G-01` mono 13px semibold + badge `En ligne` à droite ; au centre le ticket en cours en grand chiffre mono `text-[24px] font-semibold text-brand-soil` ex `B-038` ou `Libre` en 13px gris si vide ; ligne du bas agent (`Isabelle M.`) + chrono de service `04:12` tabulaire). Cliquer une carte ouvre le **drawer du guichet** (agent assigné, ticket courant, file qui pointe vers ce guichet, historique court, boutons `Mettre en pause` / `Réaffecter agent` selon RBAC).

#### Wireframe `/queue` (tableau + rail repliable ouvert + drawer + bulk bar)

```
Files & Tickets                                  [Exporter]  [+ Créer un ticket]
Agence Siège (BUJ-001) · ● En direct                            [Synthèse ⓘ]

(Tous)  En attente 142  Appelés  En service  Terminés  Absents  (+)     [Service ▾] [Priorité ¹▾] [Tous les filtres ▾]  [🔍 B-042…]

┌───────────────────────────────────────────────────────────────────┐
│ [ ] Ticket   Visiteur            Service          Statut    Attente Arrivée ⋯ │
│ [x] B-047    (MN) Marie N.       Ouverture        ● Attente  12:04   09:41  ⋯ │ ← teinte lavande (sélection)
│ [ ] B-048    (ic) Anonyme        Urgence Méd.     ● Attente  08:32   09:45  ⋯ │
│ [x] B-049    (AM) Aline M.       Renseignements   ● Attente  05:10   09:48  ⋯ │ ← teinte lavande
│ [ ] B-050    (ic) Anonyme        Dépôt espèces    ● Appelé   G-02    09:50  ⋯ │
└───────────────────────────────────────────────────────────────────┘
            ┌────────────────────────────────────────────────────┐
            │ (×)  3 sélectionnés  │ ⇄ Transférer  ⚑ Priorité  ↓ Exporter  ⋯ │ ← capsule noire flottante en bas
            └────────────────────────────────────────────────────┘
(avec drawer ouvert à droite par-dessus le tableau : voile léger, panneau blanc 450px « Ticket B-047 »)
```

---

### 8.2 Page 2 — `/dashboard` : « Aperçu » (le calque « Orders + Receipt of goods » de l'image 4)

C'est la page qui reproduit **le plus littéralement la composition de l'image 4** : colonne principale riche à gauche + rail de synthèse fixe à droite.

- **Layout général :** `flex gap-6 items-start` → colonne principale `flex-1 min-w-0` + rail droit `hidden min-[1400px]:block w-[300px] shrink-0` (avec toggle `Synthèse` permettant de masquer/afficher le rail sur grand desktop ≥ 1400px et ouvrant le drawer `Synthèse` en dessous de 1400px).
- **En-tête de page :**
  - `h1` **`Aperçu`** (plutôt que le long `Vue d'ensemble de l'agence` en 32px — le nom de l'agence est déjà dans le sélecteur en haut de la sidebar et dans le sous-titre).
  - Sous-titre : `Banque de la République — Siège · Mardi 31 décembre` (données dynamiques date).
  - Boutons droite : `secondary` `Exporter le rapport` + `primary` noir `Ouvrir l'écran TV` (ouvre `/tv` nouvel onglet) ou `secondary` `Écran TV` + `primary` `Annonce` selon priorité métier. Garder au max 2 boutons.
- **Colonne principale (haut → bas, `space-y-5`) :**
  1. **`KpiStrip` horizontal (3 ou 4 KPI sans sous-cartes internes) :**
     - `Tickets servis` → valeur `342` (sous-info `+12 % vs hier` vert)
     - `Temps d'attente (AWT)` → valeur `11m 24s` (sous-info `Seuil 15 min` gris / `Objectif tenu` vert)
     - `Temps de service (AHT)` → valeur `6m 48s` (sous-info `−0m 42s vs hier`)
     - `Guichets actifs` → valeur `6 / 8` (sous-info `1 en pause · 1 fermé`)
     *(4 colonnes sur `lg`, 2×2 sur petit écran).*
  2. **Carte `Affluence` (courbe principale façon `Sales statistics`, en plus grande) :**
     - Header carte : titre `Affluence` (`text-[14px] font-semibold text-brand-soil`) à gauche ; à droite tabs de période texte (`Jour` `Semaine` `Mois` ou `Aujourd'hui ⌄` dropdown) + sélecteur `Toutes les agences` si multi-agence.
     - Sous-header chiffre principal façon style : gros `384` `text-[26px] font-semibold tabular-nums` + label `tickets créés` à côté en gris 12px (optionnel, garde la courbe respirante).
     - Courbe Recharts hauteur **220px** : série principale violet `#6C47FF` (créés) + série de comparaison grise pointillée `#CBD5E1` (moyenne 7 jours, comme l'actuel `avg7j` du mock mais dessinée finement) + `ReferenceLine` optionnelle pour l'heure courante. En bas, switch `Comparer à la semaine dernière` à gauche et légende à pastilles à droite (exactement la ligne sous le graphe de l'image 3).
  3. **Bloc à 2 colonnes internes (`grid lg:grid-cols-2 gap-5`) :**
     - Carte **`Guichets en direct`** : liste compacte des 8 guichets (pas des grosses cartes colorées !) : lignes fines de 40px séparées par filets `#EEF1F6` : code mono `G-01` + pastille statut + nom agent `Isabelle M.` (tronqué) + ticket courant mono `B-043` à droite + chrono `08:00`. Lien pied `Voir tous les guichets →` (bascule `/queue` vue Guichets).
     - Carte **`Alertes récentes`** : liste des alertes avec pastille sémantique 6px (Rose critique, Ambre warning, Violet/Cyan info) + message 12.5px `text-brand-soil` sur 2 lignes max (`Guichet G-04 inactif depuis 8 min`) + temps `il y a 3 min` en `text-[11px] text-[#94A3B8]` ; clic sur une alerte ouvre la **Quick-Preview flottante** de l'entité concernée (guichet ou file) ! Lien pied `Tout voir` + bouton `Tout marquer lu` discret.
  4. **Carte `File en direct` (mini-tableau des 8 prochains tickets en attente) :**
     - Header : titre `File d'attente en direct` + lien `Ouvrir la page Files →` à droite (ouvre `/queue`).
     - Tableau Mote compact **sans checkboxes** (ou avec si on veut agir en masse dès l'aperçu — sans checkboxes pour rester propre sur l'aperçu, 5 colonnes suffisent : `Ticket`, `Service`, `Priorité` (badges non standard uniquement), `Attente`, `Statut`). Clic sur une ligne → **Quick-Preview flottante** (image 1) — c'est LE cas d'usage naturel de la quick-preview depuis l'aperçu, avec bouton `↗` pour ouvrir le Drawer complet !
- **Rail droit (`w-[300px]`) :** exactement la spec §6.6 :
  - `ACTIVITÉ EN DIRECT` + jauge radiale violette (`68 %` capacité guichets utilisée ou `142` en attente) + 2 stats sous jauge (`342` servis / `18` absents).
  - `STATUTS DES TICKETS` + `Aujourd'hui ⌄` + barre segmentée + lignes % (`En attente 32 %`, `En service 41 %`, `Terminés 21 %`, `Absents 6 %`).
  - `APERÇU` + `Aujourd'hui ⌄` + grille 2×3 : `11m 24s` AWT, `6m 48s` AHT, `4,2 %` No-show, `3` VIP en attente, `4,6/5` Satisfaction, `94 %` SLA.
  - `TOP SERVICES` + `Ce mois ⌄` + 4 services avec vignettes icônes et compteurs.
- **La carte Leaflet des agences n'est PAS sur l'Aperçu** (elle vit dans `/locations` et dans le drawer Agence — tranche la vieille question Kiro restée sans réponse).

---

### 8.3 Page 3 — `/agents` : « Agents & Équipes » (calque « Inventory » image 3 + drawer produit)

- **En-tête :**
  - `h1` **`Agents`**
  - Droite : `secondary` `Exporter Excel` (statistiques de performance agents — prévu par le skill) + `primary` noir `+ Inviter un agent` (masqué sauf `SUPER_ADMIN`, `ADMIN_ORG`, et `ADMIN_AGENCE` limité à sa propre agence si permis par RBAC).
- **`KpiStrip` (4 KPI) :** `Agents` `42` (`tous périmètres`) · `En ligne` `28` (petite pastille emerald 6px à côté du label) · `En pause` `4` (pastille ambre) · `TMT moyen équipe` `8m 12s` (`Objectif ≤ 10 min`).
- **View Tabs :** `Tous` (actif noir) · `En ligne` · `En pause` · `Hors ligne` · `Désactivés` · `+` (ex: vue `Agents VIP`, `Sans guichet`).
- **Filter Pills :** `Agence ⌄` (si non verrouillé) · `Rôle ⌄` (`Agent`, `Superviseur`, `Admin agence`…) · `Service ⌄` · recherche `Nom, matricule, email…` · bouton colonnes.
- **Colonnes :**
  1. `[ ]` Checkbox
  2. **`Agent`** : avatar 28px initiales pastel + bloc (`Nom complet` 13px medium `Isabelle Moreau` et email en sous-texte optionnel `text-[11px] text-[#64708A]` ou email en colonne dédiée masquable — préférer nom + matricule ou nom + email en sous-ligne, hauteur ligne 48px `py-2`).
  3. **`Rôle`** : badge discret texte coloré fond 8 % sans pastille (`Agent` gris ardoise, `Superviseur` violet `#6C47FF`, `Admin agence` bleu `#0369A1`).
  4. **`Agence`** : nom court (`Siège` / `Rohero`) ou code `BUJ-001` selon largeur.
  5. **`Guichet`** : code mono `G-01` ou `—`.
  6. **`Statut`** : pastille 6px (`En ligne`, `En pause`, `Hors ligne`, `Désactivé`).
  7. **`Traités`** (tickets du jour) : `24` aligné droite `tabular-nums font-medium`.
  8. **`TMT`** (temps moyen de traitement individuel) : `6m 12s` aligné droite `tabular-nums` (rouge `#BE123C` si au-dessus du seuil configuré).
  9. **`Satisfaction`** : `4,7` + petite étoile `Star` 11px ou `/5` gris (`4,7/5`).
  10. `⋯` menu ligne (`Modifier`, `Réaffecter guichet`, `Réinitialiser accès` si supporté, `Désactiver` en rose avec confirmation).
- **Bulk bar :** `Réaffecter` (guichet/service), `Exporter`, `⋯` (`Mettre en pause`, `Désactiver`).
- **Drawer Agent (structure exacte du drawer Inventory image 3) :**
  - Titre : `Isabelle Moreau` ; sous-titre `Agent · Siège (BUJ-001)` ; icônes `↗` `×`.
  - Boutons : `Modifier` noir avec chip `Ctrl+E` + `Réaffecter` outline + `⋯` (`Désactiver le compte`).
  - Section **`Profil & affectation`** (façon `Product info` de l'image 3) :
    - **Avatar 56px `rounded-xl` en haut à droite** du bloc infos (exactement là où est la photo du produit sur l'image 3).
    - Key-value 2 colonnes : `Matricule` `AGT-01` (mono), `Rôle` `Agent`, `Agence` `Siège — BUJ-001`, `Guichet assigné` `G-01`, `Statut` badge `En ligne`, `Email` `isabelle.m@banque.bi` (ou masqué tronqué avec bouton copier), `Services` tags texte sobres (`Retrait`, `Dépôt`).
    - Lien `Plus de détails →` qui déplie date d'embauche, téléphone pro, horaires de shift (uniquement si données présentes).
  - Section **`Permissions`** (existante dans `agents/page.tsx` actuel !) : liste des 6 habilitations (`can_call`, `can_transfer`, `can_pause`, `can_noshow`, `can_reports`, `can_settings`) avec libellés traduits et leur description en 11px gris, à droite des **Switch compacts** (`h-4 w-7` fond `#0B0F17` quand actif — style switch noir de `Compare to period` sur l'image 3). Modification enregistrée via bouton `Enregistrer` qui apparaît en pied de drawer (sticky footer `border-t border-[#E5E8EF] bg-white px-5 py-3 flex justify-end gap-2`) quand des modifications non sauvegardées existent (dirty state).
  - Section **`Performance`** + sélecteur `Aujourd'hui ⌄` à droite :
    - Ligne de 3 mini-KPI sans boîte colorée (`text-[18px] font-semibold tabular-nums` au-dessus du label 11px gris) : `Tickets traités` `24`, `TMT individuel` `6m 12s`, `Satisfaction` `4,7/5` (remplace les 3 grosses boîtes violettes/vertes/jaunes actuelles de `agents/page.tsx` !).
    - Courbe minimaliste `Tickets traités par heure` (style image 3) avec switch `Comparer à hier`.

---

### 8.4 Page 4 — `/locations` : « Agences » (calque « Inventory / Orders » + carte dans drawer)

- **En-tête :**
  - `h1` **`Agences`**
  - Droite : `secondary` `Exporter` (rapports PDF d'agences prévus au skill) + `primary` noir `+ Nouvelle agence` (uniquement `SUPER_ADMIN` et `ADMIN_ORG` — masqué pour `SUPERVISEUR` / `ADMIN_AGENCE`).
- **`KpiStrip` (3 colonnes façon `1,582 / $1.9M / 6.82` de l'image 3) :**
  - `Agences` → `4` (ou `12`) avec sous-label `Total établissements · 3 actives`
  - `Guichets déployés` → `26` avec sous-label `20 actifs actuellement`
  - `Attente moyenne réseau` → `12m 15s` avec sous-label `Tous établissements confondus`
- **View Tabs :** `Toutes` (noir actif) · `Actives` · `Maintenance` · `Fermées` · `+`.
- **Barre d'outils droite :** Filter pill `Ville ⌄` + Filter pill `Statut ⌄` + switch de mode d'affichage (`Tableau` | `Carte`) — deux petits boutons icônes groupés dans un conteneur `rounded-lg border border-[#E5E8EF] p-0.5` (`List` / `MapIcon` — le mode actif a un fond `bg-[#F1F3F7] text-brand-soil`, l'autre `text-[#64708A]`).
  - Mode **`Tableau` (par défaut)** : tableau Mote ci-dessous.
  - Mode **`Carte`** : panneau carte Leaflet pleine largeur `h-[520px] rounded-xl border border-[#E5E8EF] overflow-hidden` avec légende flottante blanche sobre en haut à gauche (pastilles 6px : `< 10 min` emerald, `10–30 min` ambre, `> 30 min` rose) et clic sur un marqueur → **Quick-Preview de l'agence** (`↗` ouvre le Drawer Agence). C'est ainsi que la carte reste accessible en grand sans polluer l'Aperçu.
- **Colonnes du tableau Agences :**
  1. `Agence` : vignette carrée `h-7 w-7 rounded-md bg-[#F1F3F7]` icône `Building2` + nom (`Banque de la République — Siège` tronqué ou nom court `Siège — Centre-Ville` avec nom complet au survol) + ville en sous-texte discret `Bujumbura`.
  2. `Code` : mono `BUJ-001` (`text-[12px] text-[#64708A]`).
  3. `Services` : chips texte sobres (`Retrait caisse`, `Virements`) + pastille grise `+3` (`rounded-md bg-[#F1F3F7] px-1.5 text-[11px] text-[#475569]`), max 2 affichés.
  4. `Guichets actifs` : `6/8` en tabulaire + mini barre fine `h-1 w-14 rounded-full bg-[#F1F3F7]` remplie violet `#6C47FF` ou emerald en dessous / à droite (comme `Stock` image 3).
  5. `En attente` : `24` `tabular-nums` (gras rose `#BE123C` si > seuil).
  6. `AWT` : `11m` ou `11m 12s` tabulaire.
  7. `No-show` : `4,2 %` tabulaire.
  8. `Statut` : badge pastille (`Active`, `Maintenance`, `Fermée`).
  9. `Responsable` : avatar 20px + prénom/nom court (`J.-B. Ndayishimiye` ou `Jean-Bosco N.`).
  10. `⋯`.
- **Bulk bar :** `Modifier horaires` (si permis), `Exporter PDF`, `⋯` (`Passer en maintenance`, `Fermer temporairement` avec confirmation).
- **Drawer Agence :**
  - Titre : nom de l'agence (`Agence Siège — Centre-Ville`), sous-titre `BUJ-001 · Bujumbura, Burundi`, boutons `Modifier` (noir `Ctrl+E`) + `Horaires` (outline, scroll vers onglet horaires ou ouvre modale RHF/Zod) + `⋯`.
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
  - Droite : dropdown période `7 derniers jours ⌄` (`secondary` style filtre ou outline rectangulaire `rounded-lg h-9` : `Aujourd'hui`, `Hier`, `7 derniers jours`, `30 derniers jours`, `Personnalisée…` avec calendrier) + Filter pill `Agence ⌄` (si périmètre multi-agences) + `primary` noir **`Exporter`** (menu `↓ Rapport PDF` / `↓ Données Excel`).
- **KpiStrip 4 colonnes :** `Tickets créés` `2 412` · `Temps d'attente moyen (AWT)` `11m 24s` · `Temps de traitement (AHT)` `7m 05s` · `Taux d'absence (No-show)` `4,8 %`. Chacun avec delta vs période précédente dans le bon sens métier.
- **Grille de cartes analytiques blanches (`rounded-xl border border-[#E5E8EF]`, header sans lourde bande grise : `px-5 py-4 flex items-center justify-between` avec titre `text-[14px] font-semibold text-brand-soil` et contrôle discret à droite, séparateur bas optionnel) :**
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
- **Structure d'un panneau de réglages :** largeur confortable mais lisible (`max-w-[860px]`), cartes blanches `rounded-xl border border-[#E5E8EF]` divisées en lignes réglage par réglage ou grilles de 2 colonnes :
  - En-tête de carte : `text-[14px] font-semibold text-brand-soil` + description `text-[12px] text-[#64708A]` (`px-5 pt-5 pb-4 border-b border-[#EEF1F6]`).
  - Corps (`p-5 space-y-4`) : champs en `grid grid-cols-1 sm:grid-cols-2 gap-4` pour les couples courts (fuseau horaire / langue par défaut, seuil AWT / seuil AHT) et pleine largeur pour nom, adresse, message broadcast.
  - Lignes de type switch (ex: `Annonce vocale à l'appel`, `SMS de rappel (fallback)` — correspond aux champs `SlaThresholds` de `types/tonde.ts` !) : `flex items-center justify-between py-3 border-b border-[#EEF1F6] last:border-b-0` → gauche : label `text-[13px] font-medium text-brand-soil` + description `text-[12px] text-[#64708A] mt-0.5` ; droite : Switch compact noir (`bg-[#0B0F17]` checked) ou violet `#6C47FF` (un seul choix global : **noir `#0B0F17`** pour rester dans le chroma Mote monochrome, avec focus ring violet).
- **Inputs :**
  - `h-10 w-full rounded-lg border border-[#E5E8EF] bg-white px-3 text-[13px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-brand-forest/15`
  - Label au-dessus : `mb-1.5 block text-[12px] font-medium text-brand-soil` (ou 13px). Texte d'aide en dessous `mt-1 text-[11px] text-[#64708A]`.
  - Erreur Zod/RHF : bordure `border-[#F43F5E] focus:ring-[#F43F5E]/15` + message `mt-1 text-[11px] font-medium text-[#BE123C]`.
  - Préfixe d'unité intégré (ex: `min` ou `%` dans une boîte grise à droite de l'input) : conteneur `relative` + `<span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[12px] text-[#94A3B8]">min</span>` et `pr-12` sur l'input — pour `maxWaitMinutes`, `maxHandleMinutes`, `maxCounterIdleMinutes`, `maxNoShowPercent`.
  - **Pied de sauvegarde :** sticky footer local de la carte (`border-t border-[#EEF1F6] px-5 py-3.5 flex items-center justify-between`) : message d'état à gauche (`Modifications non enregistrées` en ambre texte `text-[12px]` quand dirty, ou `Dernière sauvegarde à 10:42` en gris) + à droite bouton ghost `Annuler` (reset form) + bouton `primary` noir `Enregistrer` (désactivé tant que le formulaire n'est pas `isDirty` et `isValid`).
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
  - `Tous` (`status: 'all'`) (pilule noire actif) · `En attente` (`pending`) · `Confirmées` (`confirmed`) · `Terminées` (`completed`) · `Absents` (`absent`) · `Annulées` (`cancelled`).
  - `+` pour sauvegarder une vue locale (ex: `RDV du staff` = filtre `origin: 'staff_created'`).
- **Filter Pills & outils :**
  - Sélecteur de date compact (`Aujourd'hui ⌄` / input `date` stylé `h-8 rounded-lg border border-[#E5E8EF] px-2.5 text-[12px]`) — paramètre `date` de `BookingQuery` (format ISO `YYYY-MM-DD` via `lib/iso.ts`).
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
  - Section `Client & contact` (key-value 2 colonnes façon `Contacts` de l'image 2 — correspondance parfaite !) : `Client` `Marie Nkurunziza`, `Téléphone` `+257 79 12 34 56` (avec icône copie discrète), `Email` `marie@…` ou `—`, `Origine` chip `Mobile` / `Staff`, `Notes` texte `notes ?? '—'` sur ligne pleine largeur en dessous si présent (`text-[12px] text-[#475569] bg-[#F8FAFC] rounded-lg p-3`).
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
- **Modales Lot B (`GenerateDialog`, `SlotFormDialog`, `UserFormDialog`, `PermissionsDialog`, `DeleteDialog`) — style commun :**
  - Remplacer `font-editorial` par `Inter text-[18px] font-semibold tracking-[-0.015em] text-brand-soil`, modale blanche `rounded-xl border border-[#E5E8EF] shadow-[0_24px_64px_-16px_rgba(10,14,26,0.25)] p-6 max-w-[480px]` (`max-w-[560px]` si formulaire large), voile `bg-[#0B0F17]/30` léger (ou `[0.24]` + `backdrop-blur-[1px]` maximum).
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
  - **Colonne gauche — Carte `Nouvelle annonce` (fond blanc `rounded-xl border border-[#E5E8EF] p-5`) :**
    1. **Niveau d'importance (`level`)** : 3 grandes options sous forme de cartes radio sobres en ligne (`grid grid-cols-3 gap-3`) — chaque option : `rounded-xl border p-3.5 text-left cursor-pointer transition-colors` (sélectionnée : `border-[#0B0F17] bg-[#F8FAFC] ring-1 ring-[#0B0F17]`, non sélectionnée : `border-[#E5E8EF] hover:border-[#CBD5E1]`) contenant : pastille colorée 6px + icône Lucide (`Info`, `AlertTriangle`, `Megaphone` en `size={15}`) + label `text-[13px] font-semibold text-brand-soil` (`Information`, `Attention`, `Urgent`) + hint `text-[11px] text-[#64708A] mt-1` (`Horaires, rappel de documents…`, `Guichet fermé, ralentissement…`, `Coupure, fermeture…`). ❌ Plus de gros fonds bleus/jaunes/rouges saturés sur les cartes radio non sélectionnées.
    2. **Champ message** : `<textarea>` `min-h-[120px] rounded-xl border border-[#E5E8EF] p-3.5 text-[14px] leading-relaxed text-brand-soil focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/15` avec compteur de caractères discret en bas à droite `184 / 280` (`tabular-nums text-[11px] text-[#64708A]`, passe en `text-[#BE123C]` à 280) et petites chips d'insertion rapide optionnelles (`Insérer :` heure actuelle, nom guichet) uniquement si elles insèrent du texte utile sans inventer de variable non supportée par l'affichage TV.
    3. **Durée de diffusion (`TTL`)** : sélecteur par **pills** (`flex flex-wrap gap-2`) correspondant exactement à `BROADCAST_TTL_OPTIONS` : bouton `rounded-full border px-3 h-8 text-[12px] font-medium` (sélectionné : fond `#0B0F17` texte blanc, sinon blanc bordure `#E5E8EF` texte `#475569`) — `15 min` · `30 min` (défaut) · `1 h` · `2 h` · `4 h` · `Journée (12 h)`.
    4. **Pied de formulaire :** récapitulatif en une ligne grise `text-[12px] text-[#64708A]` (`Sera affiché jusqu'à 15:45 sur l'écran de l'agence Siège`) + bouton `primary` noir `Envoyer le message` (icône `Megaphone` 14px, désactivé si message vide ou en cours d'envoi).
  - **Colonne droite (sticky `lg:sticky lg:top-6`) — Aperçu en direct & état actuel :**
    - Petit titre au-dessus : `APERÇU SUR L'ÉCRAN D'ATTENTE` (label rail 11px uppercase `#64708A`) + à droite `En direct` avec point vert si diffusion active.
    - **Maquette miniature de l'écran TV (ratio 16/9, `aspect-video rounded-xl bg-brand-deep p-4 flex flex-col justify-between overflow-hidden shadow-sm`)** : fond sombre Midnight comme le vrai `/tv`, simulant le bandeau d'annonce en bas ou en haut selon le vrai composant `/tv` (reprendre les mêmes classes/couleurs que le bandeau TV réel pour un aperçu fidèle à 100 % !) :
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
    - `Rôle` : badge `UserRole` avec **libellés français** (`ROLE_LABELS` actuels refondus : texte coloré assombri sur fond 10 %, pas `#00d4ff` brut en texte sur blanc — voir tableau §6.4).
    - `Agence` (si fournie par l'API utilisateur : `branch_id` résolu en nom d'agence via store/API, sinon `Toutes / Institution` ou `—`) : texte 13px.
    - `Permissions` : résumé compact en texte 12px gris (`Lecture, Créer, Écrire…` ou `4 permissions spéciales` avec lien `Voir` ouvrant `PermissionsDialog`) — éviter de mettre 10 badges dans chaque cellule.
    - `⋯` menu ligne : `Modifier` (si `UserFormDialog` gère l'édition, sinon ouvrir `PermissionsDialog`), `Permissions` (`Shield` — ouvre `PermissionsDialog` refondu), séparateur, `Supprimer` en rose (ouvre `DeleteDialog` avec confirmation, masqué pour soi-même ou `SUPER_ADMIN` protégé selon la règle existante).
- **Section `Modules de l'institution` (cartes sobres façon liste de réglages, pas grille de grosses boîtes colorées) :**
  - Carte blanche `rounded-xl border border-[#E5E8EF]` :
    - En-tête `px-5 py-4 border-b border-[#EEF1F6]` : titre `Modules de l'institution` `text-[14px] font-semibold` + description `text-[12px] text-[#64708A]` `Activez ou désactivez les modules visibles pour cette institution. La navigation des utilisateurs s'adapte immédiatement.`
    - Lignes modules (`MODULE_LABELS` + `MODULE_REGISTRY`) : une ligne par module (`divide-y divide-[#EEF1F6]`) de 52px (`px-5 py-3 flex items-center justify-between gap-4`) :
      - Gauche : carré icône `h-8 w-8 rounded-lg bg-[#F1F3F7] flex items-center justify-center` avec l'icône Lucide du module (`MODULE_REGISTRY[id].icon` résolue dynamiquement) en `text-[#475569]` + à côté `MODULE_LABELS[id].label` en `text-[13px] font-medium text-brand-soil` et `MODULE_LABELS[id].description` en `text-[11px] text-[#64708A]` (ou badge `module.id` en mono discret pour les modules sans route dédiée comme `rdv` : sous-label précisé).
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

| ✅ FAIRE (le reflet des images) | ❌ NE PAS FAIRE (l'ancien dashboard / pièges à éviter) |
|---|---|
| Sidebar Midnight `#0A0E1A`, recherche `⌘K` dedans, item actif `bg-white/[0.08]` + tuile icône blanche | Item actif plein cyan fluo (`bg-brand-sprout text-brand-deep`) qui saute aux yeux |
| Espace de travail commence par `h1` 28px semibold + boutons à droite | Grosse barre blanche `h-16` chargée + `h1` éditorial `display-md` de 30px bold en dessous |
| Boutons d'action noirs Ink `#0B0F17` (`rounded-lg h-9`) | Tous les boutons en pilules `rounded-full` violets ou cyan |
| Bordures grises neutres `#E5E8EF` et filets `#EEF1F6` | Bordures violettes `border-brand-forest/10` sur chaque carte et chaque ligne |
| En-têtes de tableaux 12px gris `font-medium` en casse normale (`Ticket`, `Statut`) | En-têtes 10px `uppercase tracking-[0.16em] font-extrabold` |
| Texte tableau 13px, chiffres `tabular-nums`, codes mono 12px | Texte 14–16px partout avec icônes 20px et cartes géantes qui ne montrent que 5 lignes |
| Avatars initiales pastel 24px, miniatures services carrées arrondies | Grosses icônes dans des carrés de couleurs saturées à côté de chaque KPI |
| KPI en grand chiffre au-dessus du label gris dans un bandeau unique | 4 grosses cartes indépendantes avec 4 icônes de couleurs différentes dans des carrés colorés |
| Badges statut : pastille 6px + fond 10 % + texte foncé lisible | Badges 10px uppercase gras fond néon ou couleurs prioritaires incohérentes (`Standard` orange) |
| Drawer à droite avec voile léger `bg-[#0B0F17]/[0.06]` | Modale centrée opaque qui cache toute la liste ou overlay noir à 60 % |
| Capsule noire flottante en bas pour les actions groupées | Barre d'actions blanche fixe moche ou boutons dispersés dans chaque ligne |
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

- [ ] Ai-je relu ce fichier et regardé au moins `mote-04-orders-rail-bulkbar.png` (et l'image spécifique au pattern de ma page) ?
- [ ] Nos couleurs TONDE sont-elles respectées (Violet `#6C47FF`, Cyan `#00D4FF` en accents, Midnight `#0A0E1A` sidebar, Canvas `#F7F8FA`, blanc) sans utiliser la palette verte/ambre d'une autre marque ?
- [ ] Bordures neutres grises (`#E5E8EF` / `#EEF1F6`), aucune bordure violette décorative sur les cartes ?
- [ ] Titre `h1` en Inter semibold ~28px tracking `-0.025em` (pas de serif, pas de `display-md` landing) ?
- [ ] Bouton d'action principal en noir Ink `#0B0F17` `rounded-lg` (avec chip `kbd` si raccourci) ?
- [ ] Tableau : en-têtes 12px medium casse normale gris `#64708A`, lignes 44–48px, cellules 13px, chiffres tabulaires, zéro zébrure, zéro bordure verticale, sélection lavande `bg-brand-forest/[0.045]` ?
- [ ] Badges de statut : pastille 6px + fond 10 % + texte foncé à contraste suffisant, mapping officiel respecté ?
- [ ] Le contenu est-il **vraiment métier TONDE** (tickets, services, agences, guichets, AWT, AHT, no-show, SLA, visiteurs anonymes gérés proprement) et non du contenu e-commerce générique ou des données inventées mensongères ?
- [ ] Drawer / Quick-preview / Bulk bar utilisés selon la règle d'usage du §6.7 et §6.8, avec fermeture `Escape` et focus correct ?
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
- **Raccourci clavier contextuel `A`** (plutôt que `Ctrl+A`, qui sélectionnerait tout le texte de la page) sur le bouton d'action principal du drawer : `Appeler` → `Prendre en charge` → `Terminer`. Inactif si focus dans un input/textarea, avec modificateur, ou si un drawer/modal Radix est ouvert (`[role="dialog"][data-state="open"]`).
- **Statuts officiels uniquement** (`TicketStatus`) et niveaux de priorité officiels (`standard | priority | vip | urgent`). Aucune valeur `TRANSFERRED` ajoutée à `TicketStatus`.
- **Événements WS jamais inventés** : `WsEventType` ne contient ni `TICKET_COMPLETED` ni `SERVICE_STARTED`. Dans le journal **local UI uniquement**, `TicketEventType` distingue des types UI internes clairement nommés (`SERVICE_STARTED`, `TICKET_COMPLETED`, `PRIORITY_CHANGED`, `AGENT_REASSIGNED`) et les libellés affichés sont toujours en français (« Service terminé », etc.), jamais des codes bruts. Pour la persistance backend, les événements `QUEUE_UPDATE` portent la mise à jour — **contrat exact à confirmer (voir §13.4)**.
- **Préfixes de tickets cohérents avec l'écran TV (branche Siège)** : `urgent` → `U` ; sinon service `VIP` → `V` ; Ouverture/Prêt/Crédit → `C` ; Mobile Money/Renseignements → `M` ; Retrait/Dépôt/Virement/Change/Caisse → `A` ; sinon `R`. Numérotation = max existant du préfixe + 1 sur 3 chiffres.
- **Cohérence guichets ↔ tickets** : `Guichet` ne stocke pas de `currentTicket` — le ticket courant est **dérivé** des tickets `CALLED`/`SERVING` (max 1 actif par guichet). Pause/fermeture d'un guichet occupé bloquée avec toast explicite. Badge `Débordé` dérivé du chrono de service > `sla.maxHandleMinutes`. Alignement TV Siège au chargement : `G-04` fermé, `G-07` en pause, guichets actifs TV `G-01, G-02, G-03, G-05, G-06, G-08`.
- **Transfert** : remet le ticket en `WAITING` sur le service cible (orientation vers un guichet préféré possible, sans appel automatique) ; note bleue honnête dans la modale l'expliquant. Limites d'éligibilité : `WAITING`, `CALLED`, `ABSENT` (pas en plein service).
- **Simulation de flux** : désactivée par défaut. Quand activée, les nouveaux tickets sont **tamponnés** derrière la pilule noire `+ N nouveaux tickets · Afficher` (aucune ligne qui saute sous la souris). Le tri par attente n'est pas recalculé chaque seconde.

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

*Fin de la charte v1.1 — TONDE Web Admin « Mote Clean × TONDE ». Toute évolution de cette charte doit être discutée avec le propriétaire du projet et mise à jour dans ce fichier sur la branche `admin_design`.*
