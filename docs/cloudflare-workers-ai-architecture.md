# Architecture Cloudflare de InSight

Ce document décrit l'architecture backend actuelle de `InSight`.

## Objectif

Sortir toute la logique sensible liée au LLM du navigateur.

Le Worker Cloudflare doit porter :

- la construction du prompt ;
- le choix du modèle ;
- l'appel Workers AI ;
- l'extraction SQL ;
- la validation ;
- l'exécution D1 ;
- les garde-fous d'accès et de quota.

## Vue d'ensemble

### Frontend

Le front :

- affiche le dashboard ;
- affiche le schéma et les sources ;
- transmet le prompt utilisateur ;
- affiche la requête générée, la sortie brute et les résultats.

Le front appelle :

- `POST /api/llm/sql`

### Worker Cloudflare

Le Worker :

- reçoit `prompt` et `schema` ;
- applique le contexte métier partagé ;
- interroge Workers AI ;
- extrait un SQL exploitable ;
- force un plafond de lignes ;
- exécute la requête sur D1 ;
- renvoie un payload JSON standardisé.

### Base D1

D1 contient la version SQL de la démonstration GMAO.

Le Worker est le seul composant autorisé à exécuter les requêtes distantes.

## Endpoints

### `GET /api/health`

Permet de vérifier :

- que le Worker répond ;
- que D1 est bien configurée ;
- que l'état du quota est lisible.

### `POST /api/llm/sql`

Entrée attendue :

- `prompt`
- `schema`

Sortie attendue :

- `sql`
- `raw`
- `isValid`
- `rows`
- `quota`

## Variables d'environnement importantes

### Front

- `VITE_API_BASE_URL`

### Worker

- `AI`
- `DB`
- `QUOTA_LIMITER`
- `AI_MODEL`
- `DAILY_LLM_REQUEST_LIMIT`
- `DAILY_IP_LLM_REQUEST_LIMIT`
- `ALLOWED_ORIGINS`

## Sécurité actuelle

- quota quotidien global ;
- quota par IP configurable ;
- exécution SQL directe côté client désactivée ;
- CORS limité aux origines autorisées ;
- validation de requête en lecture seule ;
- plafond de `LIMIT`.

## Limites actuelles

- pas d'authentification ;
- pas de rate limiting avancé ;
- pas de streaming ;
- pas d'observabilité métier poussée ;
- extraction SQL encore dépendante du comportement du modèle.

## Cible suivante

1. rendre la sortie LLM plus structurée ;
2. améliorer l'observabilité ;
3. préparer la configuration finale de publication front ;
4. réduire encore la part heuristique du parsing SQL.
