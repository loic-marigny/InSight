# Plan de développement InSight

Ce document sert de référence pour planifier l'évolution de `InSight`, une application web légère de visualisation de données GMAO assistée par LLM.

## Positionnement

InSight n'est pas conçu comme une plateforme BI généraliste.

La cible actuelle est une démonstration technique publique, propre et crédible, inspirée d'un besoin réel observé en contexte entreprise :

- rendre des données GMAO accessibles en no-code ;
- permettre l'exploration métier par visualisation et langage naturel ;
- garder une architecture simple, peu coûteuse et explicable.

## Vision produit

Construire une application capable de :

- exposer un jeu de données GMAO de démonstration ;
- présenter un schéma compréhensible par un utilisateur non technique ;
- générer des requêtes SQL fiables depuis des prompts métier ;
- exécuter ces requêtes dans un backend contrôlé ;
- restituer des résultats lisibles et rapidement visualisables.

## Principes directeurs

- le LLM ne doit pas être le seul mécanisme de vérité ;
- le backend doit porter les garde-fous sensibles ;
- le produit doit rester compréhensible même quand l'IA échoue ;
- la démonstration doit privilégier la clarté à l'exhaustivité ;
- le coût d'exploitation doit rester compatible avec un usage public léger.

## État actuel

### Déjà en place

- frontend React opérationnel ;
- backend Cloudflare Workers AI ;
- exécution SQL sécurisée via D1 ;
- quota quotidien ;
- dataset GMAO de démonstration stabilisé ;
- structure du repo clarifiée.

### Encore en cours

- consolidation documentaire ;
- raffinage design et UX ;
- meilleure robustesse des sorties LLM ;
- préparation du déploiement final front sur GitHub Pages.

## Phases de travail

### Phase 1 - Socle technique

Objectif : obtenir une chaîne complète front -> LLM -> SQL -> résultat.

- backend Cloudflare minimal ;
- intégration Workers AI ;
- base D1 ;
- quota de démonstration ;
- première extraction SQL.

### Phase 2 - Fiabilisation données

Objectif : faire reposer le produit sur un schéma clair et un dataset stable.

- définition du catalogue canonique ;
- publication des JSON de démonstration ;
- génération du seed D1 ;
- clarification des relations inter-tables.

### Phase 3 - Hardening backend

Objectif : rendre la démo publiable sans exposer un backend naïf.

- suppression de l'exécution SQL libre côté client ;
- validation serveur des requêtes ;
- `LIMIT` forcé ;
- CORS restreint ;
- endpoint SQL direct désactivé.

### Phase 4 - Lisibilité du repo

Objectif : disposer d'un dépôt modeste mais clair.

- suppression des branches mortes du prototype ;
- séparation des types, fallbacks, helpers et logique métier ;
- rangement des artefacts locaux ;
- clarification des responsabilités de dossier.

### Phase 5 - Documentation

Objectif : rendre le projet lisible par un recruteur, un lecteur technique ou un collaborateur.

- README complet ;
- explication de la genèse ;
- guide Cloudflare ;
- documentation dataset, architecture et exploitation.

### Phase 6 - Expérience produit

Objectif : améliorer la qualité perçue de la démonstration.

- passe design ;
- amélioration de l'ergonomie dashboard ;
- narration produit plus claire ;
- meilleure hiérarchie visuelle.

## Priorités à court terme

1. finaliser la documentation ;
2. améliorer le front et le design ;
3. préparer la publication sur GitHub Pages ;
4. resserrer la configuration Cloudflare juste avant mise en ligne.

## Points d'attention

- le quota gratuit Cloudflare n'est pas illimité ;
- le comportement du modèle dépend encore de la qualité du parsing ;
- l'application est pensée pour une démonstration publique légère, pas pour une exposition à fort trafic ;
- l'import libre utilisateur reste volontairement secondaire pour l'instant.
