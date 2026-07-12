# Mise en route Cloudflare Workers AI pour InSight

Ce document décrit la mise en route du backend Cloudflare de `InSight`.

## Fichiers principaux

- [wrangler.jsonc](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/wrangler.jsonc:1)
- [worker/src/index.ts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/worker/src/index.ts:1)
- [.dev.vars.example](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/.dev.vars.example:1)

## Prérequis

- un compte Cloudflare ;
- `Node.js` ;
- `npm` ;
- `wrangler` via `npx`.

## Configuration du front

Dans `.env.local` :

```env
VITE_API_BASE_URL=http://127.0.0.1:8787
```

ou, pour le Worker déjà déployé :

```env
VITE_API_BASE_URL=https://data-weaver-api.<subdomain>.workers.dev
```

## Configuration du Worker

Le Worker utilise :

- un binding Workers AI nommé `AI` ;
- un Durable Object nommé `QUOTA_LIMITER` ;
- un binding D1 nommé `DB` ;
- les variables `AI_MODEL`, `DAILY_LLM_REQUEST_LIMIT`, `DAILY_IP_LLM_REQUEST_LIMIT`, `ALLOWED_ORIGINS`.

## Modèle par défaut

- `@cf/openai/gpt-oss-20b`

## Variables configurables

### Quotas

- `DAILY_LLM_REQUEST_LIMIT`
- `DAILY_IP_LLM_REQUEST_LIMIT`

### CORS

- `ALLOWED_ORIGINS`

Exemple de configuration pour le front local et GitHub Pages :

```env
ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080,https://<ton-compte>.github.io
```

## Commandes utiles

Développement local :

```sh
npm run cf:dev
```

Déploiement :

```sh
npm run cf:deploy
```

## Endpoints exposés

- `GET /api/health`
- `POST /api/llm/sql`

`POST /api/llm/sql` couvre toute la chaîne :

- consommation du quota ;
- génération SQL ;
- validation serveur ;
- exécution D1 ;
- retour des lignes.

L'ancien endpoint d'exécution SQL directe est volontairement désactivé.

## Coût et prudence

Même en local, `wrangler dev` peut appeler Workers AI et consommer le quota du compte Cloudflare.

Documentation officielle :

- https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/
