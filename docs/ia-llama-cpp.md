# Historique : ancienne piste `llama.cpp`

Ce document conserve la mémoire de l'ancienne orientation locale du projet.

## Contexte

Au début du travail sur ce dépôt, une piste locale basée sur `llama.cpp` et un modèle SQL quantifié avait été étudiée pour :

- garder un coût nul ;
- exécuter le modèle localement ;
- tester rapidement la génération SQL sans backend cloud.

Les artefacts historiques de cette piste sont désormais rangés dans :

- [local-llm](/abs/path/C:/Users/loicm/Desktop/Code/data-weaver/local-llm)

## Ce qui avait été envisagé

- un serveur `llama.cpp` local ;
- un modèle de type `sqlcoder` au format `.gguf` ;
- un endpoint local compatible OpenAI ;
- une génération SQL directement pilotée par le front.

## Pourquoi cette piste n'est plus la cible principale

Cette option était utile pour le prototypage, mais elle posait plusieurs limites pour une démonstration web partageable :

- environnement plus lourd à reproduire ;
- forte dépendance à la machine locale ;
- moins bonne expérience pour une démo publique ;
- séparation front / backend moins claire ;
- difficulté à cadrer proprement l'exploitation distante.

## Position actuelle

La cible officielle de `InSight` est désormais :

- frontend statique ;
- backend Cloudflare Worker ;
- Workers AI pour l'inférence ;
- D1 pour l'exécution SQL.

La piste `llama.cpp` reste donc un historique utile du projet, mais plus le socle principal de l'application.
