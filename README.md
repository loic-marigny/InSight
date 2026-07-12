# InSight

InSight est une application web légère de visualisation de données orientée GMAO, enrichie par un LLM capable de transformer une question métier en requête SQL exploitable.

## Genèse du projet

InSight s'inspire directement d'un projet mené chez Enedis.

Le besoin d'origine était de permettre à des consultants d'accéder à la base de données GMAO de l'entreprise en no-code, sans exiger de compétences SQL ni d'accès direct aux outils techniques de requêtage. L'objectif était double :

- rendre la donnée de maintenance plus accessible ;
- réduire la dépendance à une intermédiation technique pour les analyses simples.

Cette version du dépôt est une reproduction volontairement plus légère de cette idée.

Elle ne reprend pas la base Enedis ni son contexte exact. Elle s'appuie ici sur une base de démonstration GMAO différente, conçue pour illustrer le concept dans un cadre publiable. Le projet est toujours en cours d'adaptation pour transformer cette base historique en une démonstration technique claire, propre et crédible.

## Objectif du dépôt

Le dépôt vise une démonstration technique publique, modeste mais propre, d'un produit analytique capable de :

- présenter un jeu de données GMAO préchargé ;
- exposer un schéma compréhensible par un utilisateur et par un LLM ;
- générer des requêtes SQL depuis un prompt en langage naturel ;
- exécuter ces requêtes de manière contrôlée côté backend ;
- restituer les résultats sous forme tabulaire et visuelle.

Le projet ne cherche pas, à ce stade, à livrer une plateforme BI généraliste ni un produit complet d'import utilisateur.

## Fonctionnalités actuelles

### Front

- dashboard léger de type "Power BI like" ;
- panneau de données ;
- panneaux `Sources` et `Schéma` ;
- création de visuels simples ;
- redimensionnement et réorganisation des cartes ;
- i18n basique français / anglais ;
- affichage du SQL généré et de la réponse brute du modèle.

### Backend

- Cloudflare Worker dédié à la génération SQL ;
- Workers AI pour l'inférence LLM ;
- D1 pour la base SQL de démonstration ;
- Durable Object pour le quota quotidien ;
- exécution SQL côté backend uniquement ;
- CORS restreint par origine autorisée ;
- garde-fous sur les requêtes SQL.

## Architecture actuelle

### Frontend

- `Vite`
- `React`
- `TypeScript`
- `TanStack Query`
- `Tailwind CSS`
- `shadcn/ui`
- `Recharts`

Le front ne génère plus seul le prompt final en production et n'exécute plus de SQL libre contre la base distante.

### Backend

- `Cloudflare Workers`
- `Cloudflare Workers AI`
- `Cloudflare D1`
- `Cloudflare Durable Objects`

Le Worker :

- reçoit le prompt utilisateur ;
- construit le prompt complet avec le contexte métier et le schéma ;
- interroge le modèle Workers AI ;
- extrait et nettoie le SQL ;
- valide la requête ;
- force un plafond de lignes ;
- exécute la requête sur D1 ;
- renvoie SQL, sortie brute, statut de validation et lignes de résultat.

## Jeu de données de démonstration

La démonstration repose sur cinq tables :

- `locations`
- `assets`
- `locationspec`
- `assetspec`
- `workorders`

Le schéma canonique est défini dans :

- [src/lib/dataset-catalog.ts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/lib/dataset-catalog.ts:1)

Les données exposées au front sont publiées dans :

- [public/demo-data](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/public/demo-data)

Les sorties générées de référence sont conservées dans :

- [data/demo-generated](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/data/demo-generated)

Les anciens échantillons historiques sont conservés dans :

- [data/legacy-samples](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/data/legacy-samples)

## Structure du repo

### Répertoires principaux

- [src](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src) : application frontend
- [worker](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/worker) : backend Cloudflare
- [common](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/common) : logique partagée LLM / SQL
- [public](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/public) : assets statiques et données de démo servies au front
- [scripts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/scripts) : scripts utilitaires
- [data](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/data) : artefacts de données hors runtime
- [docs](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs) : documentation projet
- [local-llm](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/local-llm) : artefacts historiques liés à l'ancien mode local `llama.cpp`

### Organisation frontend

- [src/components](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/components) : composants applicatifs et UI
- [src/pages](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/pages) : pages principales
- [src/lib](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/lib) : logique métier front, types, helpers, accès aux données
- [src/hooks](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/hooks) : hooks React
- [src/test](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/test) : tests unitaires

## Prérequis

- `Node.js` 20+ recommandé
- `npm`
- un compte Cloudflare
- `wrangler` via `npx`

## Installation locale

```sh
npm install
```

## Configuration locale

Créer un fichier `.env.local` à partir de [.env.example](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/.env.example:1).

Configuration minimale pour utiliser le backend déployé :

```env
VITE_API_BASE_URL=https://data-weaver-api.<subdomain>.workers.dev
```

Configuration minimale pour utiliser un Worker local :

```env
VITE_API_BASE_URL=http://127.0.0.1:8787
```

## Commandes utiles

### Front

```sh
npm run dev
npm run build
npm run preview
```

### Qualité

```sh
npm run lint
npx tsc --noEmit
npm run test
```

### Cloudflare

```sh
npm run cf:dev
npm run cf:deploy
```

## Mise en route Cloudflare

Le fichier de configuration principal est :

- [wrangler.jsonc](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/wrangler.jsonc:1)

Le Worker attend notamment :

- un binding `AI`
- un binding D1 `DB`
- un Durable Object `QUOTA_LIMITER`
- des variables `AI_MODEL`, `DAILY_LLM_REQUEST_LIMIT`, `DAILY_IP_LLM_REQUEST_LIMIT`, `ALLOWED_ORIGINS`

Pour les détails d'installation :

- [docs/cloudflare-workers-ai-setup.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/cloudflare-workers-ai-setup.md:1)
- [docs/cloudflare-d1-setup.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/cloudflare-d1-setup.md:1)

## Flux LLM actuel

1. l'utilisateur saisit une question ;
2. le front envoie `prompt + schema` à `POST /api/llm/sql` ;
3. le Worker construit le prompt complet ;
4. Workers AI génère une réponse texte ;
5. le Worker extrait un `SELECT` exploitable ;
6. le Worker valide la requête et force un `LIMIT` maximum ;
7. le Worker exécute la requête sur D1 ;
8. le front affiche la requête, la réponse brute et les lignes.

La logique partagée de construction / extraction SQL se trouve ici :

- [common/llm/project-context.ts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/common/llm/project-context.ts:1)
- [common/llm/sql-generation.ts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/common/llm/sql-generation.ts:1)

## Sécurité et garde-fous actuels

- quota quotidien global ;
- quota quotidien par IP configurable ;
- exécution SQL côté backend uniquement ;
- endpoint SQL direct désactivé ;
- validation de lecture seule ;
- plafond serveur de lignes ;
- allowlist CORS.

Ce n'est pas encore une sécurité de niveau produit entreprise. C'est un socle sérieux pour une démonstration publique légère.

## Déploiement cible

### Front

Le front est destiné à être publié sur GitHub Pages.

### Backend

Le backend reste déployé sur Cloudflare Workers.

### Point d'attention

Avant mise en ligne publique, il faut mettre à jour `ALLOWED_ORIGINS` dans [wrangler.jsonc](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/wrangler.jsonc:1) pour inclure le domaine GitHub Pages réel.

## État du projet

Le projet est en cours d'adaptation.

Ce qui est déjà solide :

- la chaîne front -> Worker -> LLM -> D1 fonctionne ;
- le dataset de démonstration est cohérent ;
- la base du produit est proprement structurée ;
- le repo est désormais plus lisible et moins chargé d'héritage prototype.

Ce qui reste en cours :

- raffinement du design et de l'expérience visuelle ;
- approfondissement de la documentation ;
- fiabilisation supplémentaire du comportement LLM ;
- préparation finale de la mise en ligne publique.

## Limites connues

- pas d'authentification ;
- pas de rate limiting avancé ;
- pas de streaming ;
- pas de journalisation métier ;
- génération SQL encore heuristique selon le modèle choisi ;
- import libre utilisateur non prioritaire à ce stade.

## Documentation complémentaire

- [docs/development-plan.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/development-plan.md:1)
- [docs/data-model.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/data-model.md:1)
- [docs/demo-dataset.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/demo-dataset.md:1)
- [docs/cloudflare-workers-ai-architecture.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/cloudflare-workers-ai-architecture.md:1)
- [docs/cloudflare-workers-ai-setup.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/cloudflare-workers-ai-setup.md:1)
- [docs/cloudflare-d1-setup.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/cloudflare-d1-setup.md:1)
- [docs/ia-llama-cpp.md](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/docs/ia-llama-cpp.md:1)
