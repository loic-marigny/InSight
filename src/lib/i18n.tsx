import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "fr" | "en";

type TranslationKey =
  | "app.title"
  | "nav.dashboard"
  | "nav.sources"
  | "nav.schema"
  | "nav.about"
  | "lang.fr"
  | "lang.en"
  | "theme.light"
  | "theme.dark"
  | "sidebar.expand"
  | "sidebar.collapse"
  | "data.title"
  | "data.subtitle"
  | "data.openPanel"
  | "data.closePanel"
  | "data.loadingSchema"
  | "data.loadSchemaError"
  | "app.openNavigation"
  | "app.closeNavigation"
  | "dashboard.emptyTitle"
  | "dashboard.emptySubtitle"
  | "dashboard.visualCreated"
  | "dashboard.llmInvalidSelect"
  | "dashboard.llmFailed"
  | "dashboard.default.locations"
  | "dashboard.default.assetsByCriticality"
  | "dashboard.default.workorderCost"
  | "dashboard.default.assetsByType"
  | "llm.badge"
  | "llm.placeholder"
  | "llm.prompt.assetsByType"
  | "llm.prompt.costByPriority"
  | "llm.prompt.criticalAssets"
  | "llm.prompt.openWorkorders"
  | "sql.title"
  | "sql.loading"
  | "sql.query"
  | "sql.noQuery"
  | "sql.parsed"
  | "sql.modelOutput"
  | "sql.running"
  | "sql.noRows"
  | "sql.noRowsYet"
  | "sql.quotaReached"
  | "sql.limitDialogTitle"
  | "sql.limitDialogDescription"
  | "sql.limitDialogClose"
  | "schema.title"
  | "schema.subtitle"
  | "schema.sources"
  | "schema.relationships"
  | "schema.relationshipsSubtitle"
  | "schema.joinPath"
  | "schema.relationshipHint"
  | "schema.parents"
  | "schema.children"
  | "schema.none"
  | "schema.legend"
  | "schema.loading"
  | "schema.error"
  | "sources.title"
  | "sources.subtitle"
  | "sources.demoTitle"
  | "sources.demoDescription"
  | "sources.catalog"
  | "sources.columns"
  | "addVisual.button"
  | "addVisual.title"
  | "addVisual.loadError"
  | "addVisual.placeholder"
  | "addVisual.chartType"
  | "addVisual.library"
  | "addVisual.source"
  | "addVisual.joinTables"
  | "addVisual.relationship"
  | "addVisual.xField"
  | "addVisual.yField"
  | "addVisual.aggregation"
  | "addVisual.label"
  | "addVisual.value"
  | "addVisual.cancel"
  | "addVisual.create"
  | "chart.bar"
  | "chart.line"
  | "chart.area"
  | "chart.pie"
  | "chart.table"
  | "visual.noData"
  | "visual.unsupported"
  | "visual.move"
  | "visual.save"
  | "visual.rename"
  | "visual.remove"
  | "visual.loading"
  | "visual.loadError"
  | "about.badge"
  | "about.title"
  | "about.intro"
  | "about.genesisTitle"
  | "about.genesisBody1"
  | "about.genesisBody2"
  | "about.scopeTitle"
  | "about.scopeBody"
  | "about.archTitle"
  | "about.archBody"
  | "about.statusTitle"
  | "about.statusBody"
  | "notFound.message"
  | "notFound.home";

const translations: Record<Locale, Record<TranslationKey, string>> = {
  fr: {
    "app.title": "InSight",
    "nav.dashboard": "Tableau de bord",
    "nav.sources": "Sources",
    "nav.schema": "Schéma",
    "nav.about": "À propos",
    "lang.fr": "FR",
    "lang.en": "EN",
    "theme.light": "Clair",
    "theme.dark": "Sombre",
    "sidebar.expand": "Déplier",
    "sidebar.collapse": "Replier",
    "data.title": "Données",
    "data.subtitle": "Glissez les champs sur le canvas",
    "data.openPanel": "Ouvrir le volet de données",
    "data.closePanel": "Replier le volet de données",
    "data.loadingSchema": "Chargement du schéma...",
    "data.loadSchemaError": "Impossible de charger le schéma.",
    "app.openNavigation": "Ouvrir la navigation",
    "app.closeNavigation": "Fermer la navigation",
    "dashboard.emptyTitle": "Glissez des champs depuis le panneau de droite",
    "dashboard.emptySubtitle": "ou utilisez l’IA en bas de l’écran",
    "dashboard.visualCreated": "Visuel \"{title}\" créé",
    "dashboard.llmInvalidSelect": "L’IA n’a pas retourné une requête SELECT exploitable.",
    "dashboard.llmFailed": "La requête IA a échoué.",
    "dashboard.default.locations": "Emplacements",
    "dashboard.default.assetsByCriticality": "Nombre d'assets par criticité",
    "dashboard.default.workorderCost": "Coût des ordres de travail par priorité",
    "dashboard.default.assetsByType": "Répartition des assets par type",
    "llm.badge": "IA",
    "llm.placeholder": "Ex. : montre le coût de maintenance par priorité",
    "llm.prompt.assetsByType": "Compte les assets par type",
    "llm.prompt.costByPriority": "Montre le coût de maintenance par priorité",
    "llm.prompt.criticalAssets": "Liste les assets critiques avec leur emplacement",
    "llm.prompt.openWorkorders": "Montre les ordres de travail ouverts par équipe technique",
    "sql.title": "Résultat SQL",
    "sql.loading": "Chargement...",
    "sql.query": "Requête",
    "sql.noQuery": "Aucune requête pour le moment.",
    "sql.parsed": "SQL interprété",
    "sql.modelOutput": "Réponse brute du modèle",
    "sql.running": "Exécution de la requête...",
    "sql.noRows": "La requête n’a retourné aucune ligne.",
    "sql.noRowsYet": "Exécute une requête IA pour voir le résultat ici.",
    "sql.quotaReached": "Le quota quotidien de démonstration a été atteint. Réessayez plus tard.",
    "sql.limitDialogTitle": "Limite de démonstration atteinte",
    "sql.limitDialogDescription": "Cette démonstration a temporairement bloqué la requête pour éviter de dépasser les quotas gratuits. Réessayez plus tard.",
    "sql.limitDialogClose": "Fermer",
    "schema.title": "Schéma de la base de données",
    "schema.subtitle": "Vue d’ensemble des tables, colonnes et relations",
    "schema.sources": "Sources connues",
    "schema.relationships": "Relations",
    "schema.relationshipsSubtitle": "Chaque relation décrit un chemin de jointure direct entre deux tables de démonstration.",
    "schema.joinPath": "Chemin de jointure",
    "schema.relationshipHint": "La table {child} réutilise la clé {key} provenant de {parent}.",
    "schema.parents": "Tables parentes :",
    "schema.children": "Tables enfants :",
    "schema.none": "aucune",
    "schema.legend": "Légende : clé primaire = icône clé, clé étrangère = flèche de relation.",
    "schema.loading": "Chargement du schéma...",
    "schema.error": "Impossible de charger le schéma.",
    "sources.title": "Sources de données",
    "sources.subtitle": "Cette démonstration s’appuie sur un jeu de données GMAO déjà préparé et chargé côté plateforme.",
    "sources.demoTitle": "Jeu de données de démonstration",
    "sources.demoDescription": "L’application utilise cinq tables préchargées : locations, assets, locationspec, assetspec et workorders. L’import de fichiers utilisateur est volontairement désactivé pour cette phase afin de concentrer la démonstration sur la visualisation et l’assistance LLM.",
    "sources.catalog": "Catalogue connu",
    "sources.columns": "colonnes",
    "addVisual.button": "Ajouter un visuel",
    "addVisual.title": "Nouveau visuel",
    "addVisual.loadError": "Impossible de charger les sources de données.",
    "addVisual.placeholder": "Titre du visuel...",
    "addVisual.chartType": "Type de graphique",
    "addVisual.library": "Bibliothèque",
    "addVisual.source": "Source de données",
    "addVisual.joinTables": "Joindre des tables",
    "addVisual.relationship": "Relation",
    "addVisual.xField": "Champ X",
    "addVisual.yField": "Champ Y",
    "addVisual.aggregation": "Agrégation",
    "addVisual.label": "Libellé",
    "addVisual.value": "Valeur",
    "addVisual.cancel": "Annuler",
    "addVisual.create": "Créer",
    "chart.bar": "Barres",
    "chart.line": "Lignes",
    "chart.area": "Aire",
    "chart.pie": "Camembert",
    "chart.table": "Tableau",
    "visual.noData": "Aucune donnée à afficher",
    "visual.unsupported": "Type non supporté",
    "visual.move": "Déplacer",
    "visual.save": "Enregistrer",
    "visual.rename": "Renommer",
    "visual.remove": "Supprimer",
    "visual.loading": "Chargement...",
    "visual.loadError": "Erreur de chargement",
    "about.badge": "Application",
    "about.title": "À propos d’InSight",
    "about.intro": "InSight est une démonstration légère de visualisation de données GMAO assistée par LLM. Le projet montre comment traduire une question métier en requête SQL exploitable, puis en résultat lisible et visualisable.",
    "about.genesisTitle": "Genèse du projet",
    "about.genesisBody1": "À l’origine, ce travail s’inspire d’un projet mené chez Enedis pour permettre à des consultants d’accéder en no-code à une base de données GMAO d’entreprise, sans exiger de maîtrise SQL ni d’outils techniques de requêtage.",
    "about.genesisBody2": "Cette version est une reproduction volontairement plus légère. Elle ne reprend pas la base Enedis, mais un jeu de données GMAO de démonstration, afin de rendre le concept publiable, testable et progressivement adaptable.",
    "about.scopeTitle": "Périmètre actuel",
    "about.scopeBody": "Le produit se concentre aujourd’hui sur une démonstration technique avec données préchargées, schéma explicite, visuels simples et assistance LLM pour générer des requêtes SQL. L’import libre de données utilisateur n’est pas encore la priorité.",
    "about.archTitle": "Architecture",
    "about.archBody": "Le front React sert l’expérience utilisateur, tandis que le backend Cloudflare porte la logique sensible : prompt, appel Workers AI, extraction SQL, validation, quota et exécution sur D1. Le navigateur n’exécute plus de SQL libre contre la base distante.",
    "about.statusTitle": "État du projet",
    "about.statusBody": "InSight est encore en cours d’adaptation. Le socle technique fonctionne déjà de bout en bout, mais le design, la narration produit et certains raffinements LLM continuent d’évoluer avant la mise en ligne publique finale.",
    "notFound.message": "Oups, page introuvable",
    "notFound.home": "Retour à l’accueil",
  },
  en: {
    "app.title": "InSight",
    "nav.dashboard": "Dashboard",
    "nav.sources": "Sources",
    "nav.schema": "Schema",
    "nav.about": "About",
    "lang.fr": "FR",
    "lang.en": "EN",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "sidebar.expand": "Expand",
    "sidebar.collapse": "Collapse",
    "data.title": "Data",
    "data.subtitle": "Drag fields onto the canvas",
    "data.openPanel": "Open data panel",
    "data.closePanel": "Collapse data panel",
    "data.loadingSchema": "Loading schema...",
    "data.loadSchemaError": "Unable to load schema.",
    "app.openNavigation": "Open navigation",
    "app.closeNavigation": "Close navigation",
    "dashboard.emptyTitle": "Drag fields from the right panel",
    "dashboard.emptySubtitle": "or use AI at the bottom of the screen",
    "dashboard.visualCreated": "Visual \"{title}\" created",
    "dashboard.llmInvalidSelect": "The AI did not return a usable SELECT query.",
    "dashboard.llmFailed": "The AI query failed.",
    "dashboard.default.locations": "Locations",
    "dashboard.default.assetsByCriticality": "Asset count by criticality",
    "dashboard.default.workorderCost": "Work order cost by priority",
    "dashboard.default.assetsByType": "Asset distribution by type",
    "llm.badge": "AI",
    "llm.placeholder": "Example: show maintenance cost by priority",
    "llm.prompt.assetsByType": "Count assets by type",
    "llm.prompt.costByPriority": "Show maintenance cost by priority",
    "llm.prompt.criticalAssets": "List critical assets with their location",
    "llm.prompt.openWorkorders": "Show open work orders by technician team",
    "sql.title": "SQL Result",
    "sql.loading": "Loading...",
    "sql.query": "Query",
    "sql.noQuery": "No query yet.",
    "sql.parsed": "Parsed SQL",
    "sql.modelOutput": "Raw model output",
    "sql.running": "Running query...",
    "sql.noRows": "The query returned no rows.",
    "sql.noRowsYet": "Run an AI query to see results here.",
    "sql.quotaReached": "The daily demo quota has been reached. Please try again later.",
    "sql.limitDialogTitle": "Demo limit reached",
    "sql.limitDialogDescription": "This demo temporarily blocked the request to avoid exceeding the free quotas. Please try again later.",
    "sql.limitDialogClose": "Close",
    "schema.title": "Database schema",
    "schema.subtitle": "Overview of tables, columns, and relationships",
    "schema.sources": "Known sources",
    "schema.relationships": "Relationships",
    "schema.relationshipsSubtitle": "Each relationship describes a direct join path between two demo tables.",
    "schema.joinPath": "Join path",
    "schema.relationshipHint": "The {child} table reuses the {key} key coming from {parent}.",
    "schema.parents": "Parent tables:",
    "schema.children": "Child tables:",
    "schema.none": "none",
    "schema.legend": "Legend: key icon = primary key, relation arrow = foreign key.",
    "schema.loading": "Loading schema...",
    "schema.error": "Unable to load schema.",
    "sources.title": "Data sources",
    "sources.subtitle": "This demo relies on a CMMS dataset that is already prepared and loaded on the platform side.",
    "sources.demoTitle": "Demo dataset",
    "sources.demoDescription": "The application uses five preloaded tables: locations, assets, locationspec, assetspec, and workorders. User file import is intentionally disabled for this phase so the demo stays focused on visualization and LLM assistance.",
    "sources.catalog": "Known catalog",
    "sources.columns": "columns",
    "addVisual.button": "Add a visual",
    "addVisual.title": "New visual",
    "addVisual.loadError": "Unable to load data sources.",
    "addVisual.placeholder": "Visual title...",
    "addVisual.chartType": "Chart type",
    "addVisual.library": "Library",
    "addVisual.source": "Data source",
    "addVisual.joinTables": "Join tables",
    "addVisual.relationship": "Relationship",
    "addVisual.xField": "X field",
    "addVisual.yField": "Y field",
    "addVisual.aggregation": "Aggregation",
    "addVisual.label": "Label",
    "addVisual.value": "Value",
    "addVisual.cancel": "Cancel",
    "addVisual.create": "Create",
    "chart.bar": "Bars",
    "chart.line": "Lines",
    "chart.area": "Area",
    "chart.pie": "Pie",
    "chart.table": "Table",
    "visual.noData": "No data to display",
    "visual.unsupported": "Unsupported type",
    "visual.move": "Move",
    "visual.save": "Save",
    "visual.rename": "Rename",
    "visual.remove": "Remove",
    "visual.loading": "Loading...",
    "visual.loadError": "Loading error",
    "about.badge": "Application",
    "about.title": "About InSight",
    "about.intro": "InSight is a lightweight CMMS data-visualization demo enhanced by an LLM. The project shows how a business question can be translated into usable SQL, then into readable and visual results.",
    "about.genesisTitle": "Project origin",
    "about.genesisBody1": "This work is inspired by a project carried out at Enedis to let consultants access an enterprise CMMS database in a no-code way, without requiring SQL fluency or direct use of technical querying tools.",
    "about.genesisBody2": "This repository is a deliberately lighter reproduction. It does not reuse the Enedis database, but a different CMMS demo dataset so the concept can be published, tested, and progressively adapted.",
    "about.scopeTitle": "Current scope",
    "about.scopeBody": "The product currently focuses on a technical demo with preloaded data, an explicit schema, simple visuals, and LLM assistance to generate SQL queries. Free-form user data import is not the current priority.",
    "about.archTitle": "Architecture",
    "about.archBody": "The React frontend delivers the user experience, while the Cloudflare backend carries the sensitive logic: prompt construction, Workers AI call, SQL extraction, validation, quota handling, and D1 execution. The browser no longer executes unrestricted SQL against the remote database.",
    "about.statusTitle": "Project status",
    "about.statusBody": "InSight is still being adapted. The technical backbone already works end to end, but the design, product narrative, and some LLM refinements are still evolving before final public release.",
    "notFound.message": "Oops, page not found",
    "notFound.home": "Return home",
  },
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "fr";
  const stored = window.localStorage.getItem("locale");
  if (stored === "fr" || stored === "en") return stored;
  return window.navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    window.localStorage.setItem("locale", locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<I18nContextValue>(() => ({
    locale,
    setLocale,
    t: (key, params) => {
      const template = translations[locale][key] ?? key;
      if (!params) return template;
      return Object.entries(params).reduce(
        (result, [paramKey, paramValue]) => result.replaceAll(`{${paramKey}}`, String(paramValue)),
        template
      );
    },
  }), [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}
