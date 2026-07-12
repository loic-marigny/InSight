# Mise en place de D1 pour InSight

Ce document décrit la mise en place de la base D1 utilisée par `InSight`.

## Fichiers de référence

- [worker/d1/schema.sql](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/worker/d1/schema.sql:1)
- [worker/d1/seed.sql](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/worker/d1/seed.sql:1)
- [scripts/demo/build_d1_seed.py](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/scripts/demo/build_d1_seed.py:1)

## Principe

- le front envoie un prompt ;
- le Worker demande au LLM un SQL ;
- le Worker valide la requête ;
- le Worker exécute cette requête sur D1 ;
- le front affiche les résultats.

## Régénérer le seed

Quand les JSON de [public/demo-data](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/public/demo-data) changent :

```sh
python scripts/demo/build_d1_seed.py
```

## Étapes Cloudflare

1. créer une base D1 ;
2. lier cette base au Worker avec le binding `DB` ;
3. exécuter `worker/d1/schema.sql` sur la base distante ;
4. exécuter `worker/d1/seed.sql` sur la base distante ;
5. redéployer le Worker ;
6. vérifier `GET /api/health` ;
7. tester `POST /api/llm/sql`.

## État actuel

Le dépôt est déjà structuré pour cette architecture.

Le front peut pointer vers le Worker déployé via :

```env
VITE_API_BASE_URL=https://data-weaver-api.loic-marigny.workers.dev
```
