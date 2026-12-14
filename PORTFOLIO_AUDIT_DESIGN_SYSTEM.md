# Audit et design system — Portfolio SAËR

**État au 14 décembre 2026** · Audit du site public, du code du dépôt et des éléments visibles sur le portfolio de référence.

## Résumé

La refonte publique est en place et publiée sur [saer-sarr.vercel.app](https://saer-sarr.vercel.app/). Elle conserve les routes, projets et données déjà gérés par Supabase, tout en ajoutant une direction éditoriale plus marquée, une méthode, une FAQ, une section d’outils, des interactions de projets et une galerie accessible.

Les vérifications observées directement sur les sites couvrent l’accueil, les pages Projets, À propos, Services, Contact, Ressources, CV, une fiche projet, la connexion Admin et les pages principales de référence. Le filtre de projets Saer fonctionne; la galerie de référence s’ouvre et ses commandes font défiler les images. Le déploiement précédent et la section Outils sont visibles en production.

Ce document distingue les faits vérifiés des éléments qui n’ont pas pu être établis. Aucun chiffre de carrière, témoignage, lien social ou code couleur de la référence n’est inventé.

## Audit des sites

### Portfolio Montana PxL

Adresses consultées : [accueil](https://portfolio-montana-pxl.vercel.app/#accueil), [archive projets](https://portfolio-montana-pxl.vercel.app/projets.html), [parcours](https://portfolio-montana-pxl.vercel.app/parcours.html), [fiche Pizza Time](https://portfolio-montana-pxl.vercel.app/projet.html?id=proj-mxal7w6t).

- L’accueil présente une navigation capsule, des liens sociaux, un contrôle clair/sombre, un grand titre éditorial, des filtres projets, une présentation, des expertises, une méthode, des outils, des indicateurs, un CTA, un formulaire, une FAQ et un footer détaillé.
- Les filtres de l’accueil incluent Branding, Direction artistique, UI/UX, Communication et Motion. Le filtre Branding a été actionné pendant l’audit.
- L’archive publique expose une recherche, trois catégories, un tri (ordre, récent, ancien, A–Z) et deux modes de présentation. Elle annonce 37 projets, mais ses compteurs de groupes et de projets sont affichés à zéro dans l’interface observée : ne pas reprendre ces indicateurs sans les corriger.
- Une fiche projet ouvre un dossier de neuf visuels. Le dossier révèle les cartes; l’ouverture d’une carte affiche une visionneuse et la commande « suivant » est passée de 01/09 à 02/09.
- Le parcours est une page dédiée avec récit chronologique, expériences, formations, filtres Photos/Vidéos et médiathèque de 12 éléments.
- Une FAQ native et un formulaire détaillé sont présents. Le formulaire n’a pas été envoyé pendant l’audit.
- Le rendu sombre (fond presque noir, texte clair, accents chauds) et le rendu clair (fond blanc cassé, texte foncé) ont été vus à l’écran. Les familles de polices et valeurs CSS exactes de ce site n’étaient pas exposées par les surfaces consultables; aucune valeur HEX ou police exacte n’est attribuée à Montana PxL ici.

### Portfolio SAËR

Adresses consultées : [accueil](https://saer-sarr.vercel.app/), [Projets](https://saer-sarr.vercel.app/projects), [À propos](https://saer-sarr.vercel.app/about), [Services](https://saer-sarr.vercel.app/services), [Contact](https://saer-sarr.vercel.app/contact), [Ressources](https://saer-sarr.vercel.app/resources), [CV](https://saer-sarr.vercel.app/cv), [fiche TOKTOK](https://saer-sarr.vercel.app/projects/toktok) et la connexion privée redirigée vers `/sarr/login`.

- L’accueil réunit portrait, domaines d’intervention, projets récents, à propos, parcours, services, méthodologie, outils, FAQ et contact.
- Six projets publiés ont été observés dans la liste. Le filtre « UI Design Challenge · E-commerce » ramène la liste à un seul projet et met à jour le compteur.
- La page À propos contient l’expérience, la formation et les outils déjà documentés. Les certifications sont conditionnelles aux données présentes.
- La fiche TOKTOK affiche sa charte, ses outils, ses couleurs, ses typographies et un document consultable.
- La page Contact expose les moyens de contact, la localisation et un formulaire à quatre champs. Le code valide et enregistre les messages via l’API et Supabase; un envoi réel n’a pas été soumis.
- La page CV affiche une prévisualisation PDF et des commandes d’ouverture/téléchargement. La page Ressources est vide pour l’instant et indique que les ressources seront ajoutées plus tard.
- La connexion Admin est protégée. Le formulaire de connexion est visible; les mutations et l’espace authentifié n’ont pas été testés sans compte autorisé.
- Le thème sombre reste sélectionné après rechargement. Le logo bascule entre `logo-original.svg` et `logo-blanc.svg` selon le thème.

## Comparatif et décisions

| Élément | Montana PxL observé | SAËR observé | Décision SAËR |
|---|---|---|---|
| Préloader | Non observé de façon fiable au chargement | Intro avec progression, uniquement à la première visite de l’accueil et sans mouvement réduit | Garder l’intro légère et conditionnelle |
| Header | Capsule centrée, navigation ancrée, réseaux, thème | Header sticky, routes dédiées, langue, thème, CTA, menu mobile | Garder la navigation multi-page existante |
| Hero | Grande phrase éditoriale centrée | Nom, métier, portrait et actions | Conserver l’identité et le portrait personnels |
| Typographie | Sans géométrique et contraste serif italique visibles; nom exact non établi | Bodoni Moda pour les titres, DM Sans pour le texte | Garder les polices chargées par Next |
| Couleurs | Sombre et clair observés; valeurs exactes non établies | Palette documentée ci-dessous | Garder la palette SAËR; ne pas recopier une couleur estimée |
| Dégradés | Pas de source CSS exacte accessible | Lueurs radiales et filets linéaires dans le CSS | Garder les effets SAËR documentés |
| Animations | Révélations/états animés visibles; inventaire temporel complet non établi | Révélation, progression, route, parallaxe, curseur/tilt desktop, marquee | Garder les effets utiles et respecter `prefers-reduced-motion` |
| Projets | Filtres, archive avec tri/recherche/modes, fiches détaillées | Filtres accessibles et fiches par slug | Filtres et fiches conservés; l’archive avancée reste une amélioration possible |
| Galerie | Dossier empilé, 9 cartes et visionneuse vérifiés | Galerie de fiche en dialogue, commandes clavier et tactiles | Adapter la visionneuse, sans copier la présentation du dossier |
| À propos | Récit narratif et page parcours illustrée | Biographie et parcours professionnel/formation réels | Conserver les informations réelles de Saer; aucune biographie de référence reprise |
| Expertises | Six domaines | Domaines d’intervention et services CMS | Garder le contenu CMS de Saer |
| Outils | Liste logiciels dans l’environnement créatif | Outils existants sur À propos et nouvelle section de six familles | Ajouter la section demandée sans retirer les outils déjà publiés |
| Parcours | Page dédiée avec chronologie et médiathèque | Expérience, études, certificats optionnels sur À propos | Garder la page À propos; aucune donnée de carrière externe importée |
| Contact | Formulaire détaillé, FAQ, liens de contact | Formulaire fonctionnel à quatre champs, contact direct et FAQ sur l’accueil | Garder le parcours court; ne pas soumettre de message en production |
| Footer | Navigation, coordonnées et liens sociaux remplis | Footer et liens sociaux construits depuis le profil | N’afficher que les liens réellement configurés |
| Responsive | Ordinateur observé; tous les formats ne sont pas établis | Breakpoints et adaptations CSS examinés, quelques vues de production consultées | Réaliser une passe visuelle dédiée à chaque largeur listée ci-dessous |
| Indicateurs | L’archive affiche 0 dans ses compteurs malgré ses projets | Pas de statistiques vérifiables établies | Ne pas ajouter de chiffres non vérifiés |
| Témoignages | Aucun avis authentique vérifié dans les pages auditées | Aucun témoignage fourni | Ne pas créer de témoignage |

## Inventaire des sections et routes SAËR

| Surface | Contenu vérifié |
|---|---|
| Accueil `/` | Hero, domaines, sélection de projets, à propos, expérience, services, méthode, outils, FAQ, contact, footer |
| À propos `/about` | Profil, expérience, études, compétences/outils et certifications si elles sont renseignées |
| Projets `/projects` | Filtres dynamiques, compteur, liste horizontale et médias de projet |
| Fiche `/projects/[slug]` | Description, visuel, outils, éléments de charte, documents, galerie disponible et navigation entre projets |
| Services `/services` | Six services pilotés par le contenu public |
| Contact `/contact` | Email, téléphone/WhatsApp, localisation et formulaire |
| Ressources `/resources` | Liste CMS; état vide observé à la date de l’audit |
| CV `/cv` | PDF intégrable, ouverture, téléchargement et retour accueil |
| Administration | Connexion privée; pages protégées projets, profil, à propos, services, certifications, ressources, médias et messages |
| Système | Proxy, API contact, API médias, API fichiers pédagogiques, analytics, robots et sitemap |

## Éléments ajoutés ou adaptés

1. **Déjà intégrés et déployés** : filtres de projets avec état accessible et compteur, adaptations de la navigation/hero/tablette, méthodologie, FAQ, footer dynamique, progression du préloader, galerie en dialogue avec clavier et balayage tactile, canonicals/domaine et section outils bilingue.
2. **À adapter seulement si les données existent** : parcours dédié avec médiathèque, archive avec tri/recherche, statistiques issues des données publiques, témoignages authentiques, liens vers les profils sociaux.
3. **Écartés** : compteurs affichés à zéro sur la référence, textes personnels de son propriétaire, effets lourds WebGL/3D sans besoin observé, témoignages ou réalisations fictifs.

## Palette SAËR et effets

Les valeurs ci-dessous proviennent des variables CSS du projet. Les couleurs sont centralisées dans `app/globals.css`; les tokens sémantiques ajoutés y font référence au lieu de remplacer l’identité existante.

| Rôle | Clair | Sombre |
|---|---:|---:|
| Texte / premier plan (`--ink`) | `#161613` | `#F3EFE8` |
| Fond (`--paper`) | `#FBF8F2` | `#080909` |
| Surface carte (`--card-background`) | `#FFFFFF` | `#111211` |
| Surface élevée (`--beige`, `--surface-raised`) | `#F2EDE6` | `#171817` / `#111211` |
| Primaire / orange (`--orange`) | `#B86446` | `#EE7658` |
| Secondaire / brun (`--brown`) | `#8E462F` | `#F0A184` |
| Accent du texte (`--accent-text`) | `#8E462F` | `#F0A184` |
| Texte secondaire | `#625F59` | `#C2BDB5` |
| Texte atténué | `#6B675F` | `#AAA49B` |
| Bordure (`--line`) | `#D8D1C7` | `#343431` |
| Contraste de section | `#161613` | `#111211` |
| Accent de contraste | `#D29A82` | `#F0A184` |
| État de disponibilité | `#267143` | `#A6DFB9` |

Transparences fonctionnelles présentes : fond header `rgba(251,248,242,.92)` / `rgba(8,9,9,.84)`; lignes contrastées `rgba(255,255,255,.16)` / `.14`; ombre claire `rgba(22,22,19,.12)` et ombre sombre `rgba(0,0,0,.28)`. Les teintes de projets (par exemple la charte TOKTOK) restent des couleurs de contenu de projet, pas des tokens de l’identité du site.

Dégradés et lueurs du CSS :

- Hero : lueur `radial-gradient(circle, rgba(238,118,88,.08), transparent 64%)` et filet vertical linéaire quasi transparent; le filet prend une variante sombre en thème clair.
- Contact : lueur radiale elliptique centrée en bas, superposée à `#101110`.
- Cartes de compétences : lueur radiale en haut à droite superposée à la surface.
- CTA de services : lueur radiale elliptique en bas à droite.
- Défilement des compétences : masque linéaire transparent sur les bords.

Les couleurs exactes du site de référence n’ont pas été extraites de sa feuille CSS. Les descriptions visuelles ne sont donc pas converties en HEX approximatifs.

## Typographie et échelle

- **Titres** : Bodoni Moda, chargée avec `next/font/google`, graisse principale 400, italique pour les accents éditoriaux.
- **Texte et interface** : DM Sans, chargée avec `next/font/google`; textes de corps 14–16 px selon le contexte.
- **Display accueil** : `clamp(88px, 10.4vw, 148px)` dans le style éditorial principal, adapté par les règles mobile.
- **H1 de page intérieure** : `clamp(64px, 8vw, 108px)`; contact `clamp(56px, 7vw, 82px)`.
- **H2 de section** : `clamp(42px, 5vw, 64px)` pour les sections éditoriales principales; tailles plus modestes sur les modules.
- **H3 de contenu** : typiquement 24–28 px; boutons, tags et labels 10–14 px.
- Les espacements de lettres sont serrés sur les display et augmentés sur les labels en capitales.

## Tokens et composants

Le CSS contient désormais des rôles sémantiques (`--color-primary`, `--color-secondary`, `--color-background`, `--color-surface`, `--color-foreground`, `--color-muted`, `--color-border`, `--color-hover`, `--color-active`, `--color-focus`, `--color-success`, `--color-warning`, `--color-error`) reliés aux valeurs de thème déjà utilisées.

- **Espacement** : 4, 8, 12, 16, 20, 24, 32, 40, 48 et 64 px.
- **Rayons** : 4 px, 8 px et pilule 999 px; les galeries et certains panneaux conservent leurs formes propres.
- **Ombre** : `--shadow-soft`, avec une variante sémantique flottante.
- **Mouvement** : 180, 250 et 550 ms, courbe standard `cubic-bezier(.22, 1, .36, 1)`.
- **Boutons** : primaire, secondaire, texte et boutons iconiques contextuels, avec focus visible.
- **Composants** : header et navigation mobile, boutons de langue/thème, filtres, lignes projet, formulaires, timeline, FAQ native, footer, prévisualisation projet, galerie modale.
- Les états avertissement/erreur partagent volontairement les tons chauds de SAËR; les interfaces doivent conserver un libellé ou pictogramme pour ne pas reposer uniquement sur la couleur.

## Outils, architecture et mouvements

### Technologies confirmées dans `package.json`

Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind CSS 4.3, Supabase SSR/JS, Zod et ESLint. L’interface utilise CSS, IntersectionObserver, requestAnimationFrame et les APIs navigateur; aucun GSAP, Motion, Lenis, Three.js, WebGL ou Lottie n’a été ajouté. Les icônes de liens de projet sont dessinées en SVG local.

### Interactions repérées dans le code

- Préloader progressif, transitions de routes hors Admin, révélations au scroll et barre de progression.
- Parallaxe conditionnelle, prévisualisation projet au pointeur, tilt et mouvement magnétique sur pointeur précis; aucun curseur personnalisé sur pointeur grossier ou écran étroit.
- Marquee des compétences (pause au survol), filtres et compteurs de projets, FAQ natives, changement de thème et de langue.
- Galerie de fiche projet avec dialogue natif, fermeture Escape, flèches clavier, précédente/suivante et balayage tactile.
- Les animations principales sont neutralisées ou révélées immédiatement avec `prefers-reduced-motion`.

### Architecture des composants

- Routes publiques App Router dans `app/`; pages clientes dans `components/*-page-content.tsx`.
- `components/site-header.tsx`, `brand-logo.tsx`, `creative-interactions.tsx`, `locale-provider.tsx` et `profile-content.tsx` portent les comportements transversaux.
- `lib/portfolio-data.ts` sert les contenus publics; `lib/supabase/*` contient clients et types; `components/admin/*` porte les éditeurs.
- Les opérations de formulaire passent par `app/api/contact/route.ts`; médias et fichiers pédagogiques ont leurs propres routes API.

## Admin, Supabase, SEO et accessibilité

- Le formulaire public valide les champs, limite le débit, sauvegarde dans Supabase et envoie une notification seulement si la configuration mail est présente.
- L’Admin reste sous authentification; les écrans de gestion existants n’ont pas été supprimés et aucune migration ni donnée Supabase n’a été modifiée pendant cette refonte.
- Les médias locaux et les médias du CMS ont des champs/éditeurs dédiés. Les fonctionnalités de mutation n’ont pas été exécutées avec un compte Admin pendant cet audit.
- SEO : metadata, canonicals, Open Graph, JSON-LD, `robots.txt` et sitemap sont présents; les routes privées/API Admin sont exclues des robots.
- Clavier/focus : navigation mobile accessible, état pressé sur les filtres, compteur annoncé, résumé natif FAQ, commandes de galerie nommées, focus visible.
- Le formulaire public n’a pas été soumis en production et l’Admin n’a pas été connecté.

## Tests et limites de vérification

- `npm run lint` : 0 erreur; 4 avertissements `@next/next/no-img-element` préexistants dans des prévisualisations Admin.
- `npm run build` : compilation et génération des 39 pages réussies.
- `git diff --check` : propre lors de la dernière vérification avant ajout du présent rapport.
- Production : les pages publiques citées répondent; le filtre projet fonctionne; thème persistant vérifié après rechargement; le contenu de la section Outils est visible après déploiement.
- L’environnement navigateur disponible n’a pas fourni de contrôle de viewport dimensionné. Les largeurs 360, 390, 430, 768, 1024, 1280, 1440 et 1920 px n’ont donc pas toutes été mesurées visuellement. Les règles responsive correspondantes ont été contrôlées dans le CSS (breakpoints 1100, 900, 800 et 640 px); une passe appareil par appareil reste à réaliser avec un viewport contrôlable.
- L’accessibilité de lecture du navigateur a indiqué un état tampon/lecture impossible pour le média vidéo Mereum sur la liste de projets; la lecture réelle sur un appareil n’a pas été confirmée.
- La référence a été observée visuellement et à l’aide de son arbre d’accessibilité; ses CSS exactes, animations temporelles au scroll et rendu mobile n’étaient pas accessibles dans cette session.

## Modifications enregistrées dans Git

- `87086d3` — refonte des expériences publiques, interactions, contenu et SEO.
- `a675d2b` — section outils de la page d’accueil.
- Modifications de ce passage : tokens sémantiques dans `app/globals.css` et ajout de ce rapport.
