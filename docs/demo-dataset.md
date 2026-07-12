# Dataset de démonstration InSight

InSight est actuellement centré sur un dataset GMAO préchargé.

Ce choix est volontaire : la priorité est de démontrer proprement la valeur du produit sur un cas d'usage réaliste avant d'ouvrir un vrai flux d'import libre.

## Pourquoi un dataset préchargé

Le dataset de démonstration permet de :

- stabiliser les comportements du LLM ;
- contrôler le schéma et les relations ;
- produire une démonstration reproductible ;
- limiter les sources d'échec non essentielles.

## Génération

Le générateur principal se trouve dans :

- [scripts/demo/generate_demo_dataset.py](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/scripts/demo/generate_demo_dataset.py:1)

Les fichiers générés sont écrits dans :

- [data/demo-generated](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/data/demo-generated)

Commande usuelle :

```sh
python scripts/demo/generate_demo_dataset.py all
```

## Publication côté front

Les JSON servis par l'application se trouvent dans :

- [public/demo-data](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/public/demo-data)

Ils constituent la source de données du front pour :

- le dashboard ;
- le panneau de données ;
- la page `Schéma` ;
- les visualisations standards.

## Alimentation de D1

Le script suivant transforme les JSON de démonstration en seed SQL :

- [scripts/demo/build_d1_seed.py](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/scripts/demo/build_d1_seed.py:1)

Il produit :

- [worker/d1/seed.sql](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/worker/d1/seed.sql:1)

Commande usuelle :

```sh
python scripts/demo/build_d1_seed.py
```

## Datasets produits

- `locations`
- `locationspec`
- `assets`
- `assetspec`
- `workorders`

## Périmètre actuel

À ce stade, le dataset préchargé est la base officielle de la démonstration.

L'import de données utilisateur n'est pas abandonné conceptuellement, mais il n'est pas prioritaire dans cette version du projet.
