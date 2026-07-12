import { BrainCircuit, Building2, Database, ShieldCheck } from "lucide-react";

import { useI18n } from "@/lib/i18n";

export default function About() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          <BrainCircuit className="h-3.5 w-3.5" />
          {t("about.badge")}
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {t("about.title")}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          {t("about.intro")}
        </p>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            {t("about.genesisTitle")}
          </h2>
        </div>
        <div className="space-y-3 text-sm leading-6 text-muted-foreground">
          <p>{t("about.genesisBody1")}</p>
          <p>{t("about.genesisBody2")}</p>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              {t("about.scopeTitle")}
            </h2>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            {t("about.scopeBody")}
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              {t("about.archTitle")}
            </h2>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            {t("about.archBody")}
          </p>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          {t("about.statusTitle")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          {t("about.statusBody")}
        </p>
      </section>
    </div>
  );
}
