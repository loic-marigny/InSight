import { Database, TableProperties } from "lucide-react";

import { datasetCatalog } from "@/lib/dataset-catalog";
import { useI18n } from "@/lib/i18n";

export default function Sources() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("sources.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("sources.subtitle")}</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Database className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">{t("sources.demoTitle")}</h2>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">{t("sources.demoDescription")}</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <TableProperties className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">{t("sources.catalog")}</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {datasetCatalog.map((dataset) => (
            <div key={dataset.key} className="rounded-lg border border-border bg-secondary/15 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-sm text-foreground">{dataset.key}</div>
                  <div className="text-xs text-muted-foreground">{dataset.fileName}</div>
                </div>
                <span className="rounded bg-primary/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  {dataset.columns.length} {t("sources.columns")}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {dataset.columns.map((column) => (
                  <span
                    key={column.normalizedName}
                    className="rounded bg-background px-2 py-1 text-[10px] font-mono text-muted-foreground"
                  >
                    {column.normalizedName}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
