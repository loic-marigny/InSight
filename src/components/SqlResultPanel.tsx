import { useI18n } from "@/lib/i18n";

interface SqlResultPanelProps {
  sql: string;
  rows: Record<string, unknown>[];
  isLoading: boolean;
  error?: string;
}

export function SqlResultPanel({ sql, rows, isLoading, error }: SqlResultPanelProps) {
  const columns = rows.length ? Object.keys(rows[0]) : [];
  const hasQuery = Boolean(sql);
  const { t } = useI18n();

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        <span className="text-xs font-semibold text-foreground">{t("sql.title")}</span>
        {isLoading && <span className="text-xs text-muted-foreground">{t("sql.loading")}</span>}
      </div>
      <div className="px-4 py-3">
        <div className="text-[11px] text-muted-foreground mb-2">{t("sql.query")}</div>
        <pre className="max-h-44 overflow-x-auto rounded-md bg-secondary/40 p-3 text-[11px] sm:text-xs">{sql || t("sql.noQuery")}</pre>
      </div>
      <div className="border-t border-border px-4 py-3">
        {isLoading ? (
          <div className="text-xs text-muted-foreground">{t("sql.running")}</div>
        ) : error ? (
          <div className="text-xs text-destructive">{error}</div>
        ) : rows.length === 0 ? (
          <div className="text-xs text-muted-foreground">
            {hasQuery ? t("sql.noRows") : t("sql.noRowsYet")}
          </div>
        ) : (
          <div className="overflow-auto max-h-80">
            <table className="w-full min-w-[36rem] text-[11px] font-mono sm:text-xs">
              <thead>
                <tr className="border-b border-border">
                  {columns.map((col) => (
                    <th key={col} className="text-left py-2 px-3 text-muted-foreground font-semibold uppercase tracking-wider">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-secondary/30">
                    {columns.map((col) => (
                      <td key={col} className="py-1.5 px-3 text-foreground">
                        {String(row[col] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
