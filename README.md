# angelo-catalog

Plateforme SaaS permettant à tout commerçant de créer et gérer **sans code** le catalogue de sa boutique. En quelques minutes, sans compétence technique et sans budget, un commerçant dispose d'une vitrine publique personnalisée, d'un canal de contact WhatsApp et de statistiques d'audience.

Le projet est conçu comme une alternative simple et gratuite aux plateformes e-commerce lourdes, pensée pour les commerçants francophones (marchés, boutiques physiques, artisans) qui veulent digitaliser leur catalogue sans infrastructure technique.

## Fonctionnalités principales

- **Inscription et authentification commerçant** (email/mot de passe, session sécurisée par cookies)
- **Création de boutique** avec logo, description et numéro WhatsApp
- **Gestion des catégories** (création, édition, suppression, réorganisation par glisser-déposer)
- **Gestion des produits** (nom, description, prix optionnel « sur demande », stock optionnel, statut brouillon/publié)
- **Upload d'images produit** avec compression automatique côté navigateur (max 5 par produit, WebP)
- **Vitrine publique** accessible à une URL personnalisée (`/{slug-boutique}`)
- **Recherche, filtres par catégorie et tri** (prix, nouveautés, coups de cœur)
- **Quatre dispositions de catalogue** au choix : grille 2, 3 ou 4 colonnes, ou liste détaillée
- **Thème personnalisable** (mode clair/sombre et couleur principale)
- **Langue de l'interface** au choix : français ou anglais
- **Panier client** avec envoi du récapitulatif de commande sur WhatsApp
- **Formulaire de contact** enregistré en base, avec notifications dans le dashboard
- **Mises à jour temps réel** de la vitrine quand le commerçant modifie un produit
- **Statistiques** : vues produit, clics WhatsApp, demandes reçues, top 5 produits

## Périmètre du MVP

Le périmètre est volontairement restreint pour livrer un produit fonctionnel et testable avec zéro budget d'infrastructure.

### Inclus dans le MVP

- **Une boutique par commerçant** (relation 1:1 entre un compte utilisateur et une boutique)
- **Interface commerçant entièrement bilingue** FR/EN
- **Contenu saisi non traduit** : les noms de produits, descriptions et catégories restent dans la langue où le commerçant les a saisis. Seule l'interface (boutons, titres, messages) est traduite.
- **Contact via WhatsApp** (lien `wa.me` avec message pré-rempli) et **formulaire de contact** enregistré en base
- **Envoi du récapitulatif de commande** sur WhatsApp depuis le panier
- **Statistiques** : vues, clics WhatsApp, demandes reçues, top produits sur 7 ou 30 jours
- **Mises à jour temps réel** de la vitrine via Supabase Realtime
- **Isolation stricte des données** entre boutiques (Row Level Security PostgreSQL)
- **Compression automatique des images** côté client (aucune configuration serveur)

### Hors périmètre du MVP

Les fonctionnalités suivantes ne sont **pas** implémentées et ne doivent pas être attendues :

- Paiement en ligne (le commerçant encaisse hors plateforme : espèces, mobile money, virement)
- Comptes clients ou historique de commandes pour les visiteurs
- Facture PDF (le récapitulatif WhatsApp joue ce rôle)
- Multi-devises dans un même panier (une seule devise par panier)
- Réservation de stock (le stock affiché est informatif, non bloquant)
- Traduction du contenu produit (multilingue par produit)
- Codes promotionnels, frais de livraison calculés
- Import CSV de produits existants
- Notifications email automatiques
- Plusieurs boutiques par commerçant
- Thèmes prédéfinis (seuls le mode et la couleur principale sont personnalisables)

## Technologies

| Catégorie | Technologie | Rôle |
|-----------|-------------|------|
| Framework | **Next.js 16** (App Router) | Server Components, Server Actions, Turbopack |
| Langage | **TypeScript** | Typage strict de bout en bout |
| Style | **Tailwind CSS v4** | Classes utilitaires, thème dynamique via CSS variables |
| Base de données | **Supabase PostgreSQL** | Données relationnelles, Row Level Security sur toutes les tables |
| Authentification | **Supabase Auth** | Email/mot de passe, session via cookies `@supabase/ssr` |
| Stockage fichiers | **Supabase Storage** | Buckets `shop-assets` et `product-images` |
| Temps réel | **Supabase Realtime** | Publication Postgres sur `products`, `categories`, `product_images` |
| i18n | **next-intl** | Interface FR/EN, mode sans routing d'URL |
| Thème | **next-themes** | Mode clair/sombre et couleur principale dynamique |
| Drag & drop | **@dnd-kit/sortable** | Réorganisation des catégories et images produit |
| Compression images | **browser-image-compression** | Compression côté navigateur avant upload |
| Tests unitaires | **Vitest** | Validation, slug, reducer panier, invoice |
| Tests E2E | **Playwright** | 8 scénarios couvrant les parcours critiques |
| Linting | **ESLint** (config Next.js) | Qualité et cohérence du code |
| Déploiement | **Vercel** | Hébergement Next.js (plan gratuit) |
| Backend cloud | **Supabase Cloud** | PostgreSQL, Auth, Storage, Realtime (plan gratuit) |

## Lancement du projet

### Prérequis

- **Node.js** version 20 ou supérieure ([nodejs.org](https://nodejs.org))
- **npm** (installé avec Node.js)
- Un **compte Supabase** gratuit ([supabase.com](https://supabase.com))
- Un **compte Vercel** pour le déploiement (optionnel en développement local)

### Installation locale

```bash
# 1. Cloner le projet
git clone <url-du-repo>
cd angelo-catalog

# 2. Installer les dépendances
npm install

# 3. Créer un projet Supabase
# → https://supabase.com/dashboard → New Project
# → Noter le mot de passe de la base (non récupérable ensuite)
# → Attendre la fin du provisioning (~2 min)

# 4. Récupérer les clés d'API
# → Supabase Dashboard → Settings → API
# → Copier « Project URL » et « anon public key »

# 5. Créer le fichier .env.local à la racine du projet