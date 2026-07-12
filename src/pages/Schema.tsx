import { ArrowRight, Key, Link2, Network, Split } from "lucide-react";
import { useSchema } from "@/hooks/use-schema";
import { relationships } from "@/lib/relationships";
import { datasetCatalog } from "@/lib/dataset-catalog";
import { useI18n } from "@/lib/i18n";

export default function Schema() {
  const { data: schema = [], isLoading, isError, error } = useSchema();
  const { t } = useI18n();
  const rels = relationships.map((rel) => ({
    from: rel.fromTable,
    fromCol: rel.fromColumn,
    to: rel.toTable,
    toCol: rel.toColumn,
  }));
  const tableRoleMap = rels.reduce<Record<string, { parents: string[]; children: string[] }>>((acc, rel) => {
    acc[rel.from] ??= { parents: [], children: [] };
    acc[rel.to] ??= { parents: [], children: [] };
    if (!acc[rel.from].children.includes(rel.to)) {
      acc[rel.from].children.push(rel.to);
    }
    if (!acc[rel.to].parents.includes(rel.from)) {
      acc[rel.to].parents.push(rel.from);
    }
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("schema.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("schema.subtitle")}
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">{t("schema.sources")}</h3>
        <div className="grid gap-2 md:grid-cols-2">
          {datasetCatalog.map((dataset) => (
            <div key={dataset.key} className="rounded-md border border-border bg-secondary/20 px-3 py-2 text-xs">
              <div className="font-mono text-foreground">{dataset.key}</div>
              <div className="text-muted-foreground">{dataset.fileName}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">{t("schema.relationships")}</h3>
        <p className="mb-4 text-sm text-muted-foreground">{t("schema.relationshipsSubtitle")}</p>
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          {rels.map((rel, i) => (
            <div key={i} className="rounded-lg border border-border bg-secondary/15 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                <Link2 className="h-3.5 w-3.5" />
                {t("schema.joinPath")}
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="rounded bg-background px-2 py-1 text-foreground">
                  {rel.from}.{rel.fromCol}
                </span>
                <ArrowRight className="h-3 w-3 text-primary" />
                <span className="rounded bg-background px-2 py-1 text-foreground">
                  {rel.to}.{rel.toCol}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {t("schema.relationshipHint", {
                  parent: rel.from,
                  child: rel.to,
                  key: rel.fromCol,
                })}
              </p>
            </div>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {datasetCatalog.map((dataset) => {
            const role = tableRoleMap[dataset.key] ?? { parents: [], children: [] };

            return (
              <div key={dataset.key} className="rounded-lg border border-border bg-background/40 p-3">
                <div className="mb-3 flex items-center gap-2">
                  <Network className="h-4 w-4 text-primary" />
                  <div className="font-mono text-sm text-foreground">{dataset.key}</div>
                </div>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <Split className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <div>
                      <span className="font-semibold text-foreground">{t("schema.parents")} </span>
                      {role.parents.length ? role.parents.join(", ") : t("schema.none")}
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <div>
                      <span className="font-semibold text-foreground">{t("schema.children")} </span>
                      {role.children.length ? role.children.join(", ") : t("schema.none")}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          {t("schema.loading")}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error instanceof Error ? error.message : t("schema.error")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {schema.map((table) => (
            <div key={table.name} className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="border-b border-border bg-primary/10 px-4 py-2.5">
                <h3 className="text-sm font-bold font-mono text-primary">{table.name}</h3>
              </div>
              <div className="divide-y divide-border/50">
                {table.columns.map((col) => (
                  <div key={col.name} className="flex items-center gap-2 px-4 py-1.5 text-xs">
                    {col.isPrimaryKey && <Key className="h-3 w-3 shrink-0 text-primary" />}
                    {col.isForeignKey && <ArrowRight className="h-3 w-3 shrink-0 text-chart-4" />}
                    {!col.isPrimaryKey && !col.isForeignKey && <span className="w-3" />}
                    <span className="font-mono text-foreground">{col.name}</span>
                    <span className="ml-auto font-mono text-[10px] text-muted-foreground">{col.type}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border/50 bg-secondary/10 px-4 py-2 text-[11px] text-muted-foreground">
                {t("schema.legend")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
