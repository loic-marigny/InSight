# Modèle de données InSight

Ce document décrit le modèle de données de référence utilisé par `InSight`.

## Finalité du modèle

Le modèle de données sert à trois usages simultanés :

- guider l'interface ;
- documenter les relations métier ;
- fournir au LLM une base stable pour la génération SQL.

## Datasets de démonstration

La démonstration repose sur cinq datasets :

- `locations`
- `locationspec`
- `assets`
- `assetspec`
- `workorders`

Les sorties générées de référence sont conservées dans :

- [data/demo-generated](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/data/demo-generated)

Les JSON réellement servis au front sont publiés dans :

- [public/demo-data](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/public/demo-data)

## Catalogue canonique

Le catalogue canonique est défini dans :

- [src/lib/dataset-catalog.ts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/lib/dataset-catalog.ts:1)

Il décrit pour chaque dataset :

- son identifiant interne ;
- son nom de fichier source ;
- ses colonnes ;
- les types attendus ;
- les clés ;
- les relations connues.

## Tables normalisées

### `locations`

- `location_id`
- `parent_location_id`
- `name`
- `type`
- `status`

### `locationspec`

- `locationspec_id`
- `location_id`
- `spec_name`
- `spec_value`
- `unit`
- `data_type`
- `updated_at`

### `assets`

- `asset_id`
- `location_id`
- `asset_code`
- `name`
- `asset_type`
- `manufacturer`
- `model`
- `serial_number`
- `installation_date`
- `status`
- `criticality`
- `parent_asset_id`
- `commissioning_date`
- `expected_lifetime_years`
- `created_at`
- `updated_at`

### `assetspec`

- `assetspec_id`
- `asset_id`
- `spec_name`
- `spec_value`
- `unit`
- `data_type`
- `updated_at`

### `workorders`

- `workorder_id`
- `asset_id`
- `workorder_code`
- `workorder_type`
- `priority`
- `status`
- `opened_at`
- `scheduled_start`
- `started_at`
- `completed_at`
- `downtime_hours`
- `labor_hours`
- `failure_category`
- `description`
- `technician_team`
- `cost_eur`
- `created_at`
- `updated_at`

## Relations

Les relations de référence sont exposées dans :

- [src/lib/relationships.ts](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/src/lib/relationships.ts:1)

Relations métier principales :

- `locations.location_id -> assets.location_id`
- `locations.location_id -> locationspec.location_id`
- `assets.asset_id -> assetspec.asset_id`
- `assets.asset_id -> workorders.asset_id`

## Particularités métier

### Hiérarchie `locations`

La table `locations` porte une hiérarchie de site industriel, par exemple :

- `Factory`
- `Building`
- `Workshop`
- `ProductionLine`
- `Zone`
- `Workstation`

### Tables `spec`

`locationspec` et `assetspec` sont des tables de type EAV :

- `spec_name` contient le nom de l'attribut ;
- `spec_value` contient la valeur ;
- `data_type` indique comment interpréter la valeur.

Cette structure est utile pour la démonstration, car elle force le LLM à raisonner sur des attributs semi-structurés plutôt que sur une base totalement plate.

## Utilisation applicative

Le schéma normalisé alimente :

- le panneau de données ;
- la page `Schéma` ;
- le contexte SQL envoyé au Worker ;
- les jointures disponibles pour la création de visuels.
