import { useEffect, useMemo, useState, type ElementType } from "react";
import { Plus, BarChart3, LineChart, PieChart, AreaChart, Table2 } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSchema } from "@/hooks/use-schema";
import { getColumnCategory, isNumericCategory, isCategoricalCategory } from "@/lib/column-categories";
import { relationships } from "@/lib/relationships";
import { useI18n } from "@/lib/i18n";
import type { Table } from "@/lib/schema";
import type { ChartType, JoinAggregation, VisualConfig } from "@/lib/visuals";

interface AddVisualDialogProps {
  onAdd: (type: ChartType, title: string, library: string, dataSource: string, config: VisualConfig) => void;
}

const libraries = ["Recharts"] as const;
const aggOptions = ["sum", "avg", "max", "min", "count"] as const;
const fallbackTables: Table[] = [
  { name: "locations", columns: [] },
  { name: "workorders", columns: [] },
  { name: "assets", columns: [] },
  { name: "locationspec", columns: [] },
  { name: "assetspec", columns: [] },
];

export function AddVisualDialog({ onAdd }: AddVisualDialogProps) {
  const isMobile = useIsMobile();
  const { data: schema = [], isError, error } = useSchema();
  const { t } = useI18n();
  const chartTypes: { type: ChartType; label: string; icon: ElementType }[] = [
    { type: "bar", label: t("chart.bar"), icon: BarChart3 },
    { type: "line", label: t("chart.line"), icon: LineChart },
    { type: "area", label: t("chart.area"), icon: AreaChart },
    { type: "pie", label: t("chart.pie"), icon: PieChart },
    { type: "table", label: t("chart.table"), icon: Table2 },
  ];
  const tables = useMemo(
    () => (schema.length ? schema : isError ? [] : fallbackTables),
    [isError, schema]
  );

  const [open, setOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<ChartType>("bar");
  const [title, setTitle] = useState("");
  const [library, setLibrary] = useState<(typeof libraries)[number]>("Recharts");
  const [dataSource, setDataSource] = useState("locations");
  const [xField, setXField] = useState("");
  const [yField, setYField] = useState("");
  const [labelField, setLabelField] = useState("");
  const [valueField, setValueField] = useState("");
  const [useJoin, setUseJoin] = useState(false);
  const [joinIndex, setJoinIndex] = useState(0);
  const [aggFn, setAggFn] = useState<JoinAggregation>("sum");

  const selectedTable = useMemo(
    () => tables.find((t) => t.name === dataSource) ?? tables[0],
    [tables, dataSource]
  );

  useEffect(() => {
    if (!tables.length) return;
    if (!tables.find((t) => t.name === dataSource)) {
      setDataSource(tables[0].name);
    }
  }, [tables, dataSource]);

  const columns = useMemo(() => selectedTable?.columns ?? [], [selectedTable]);
  const columnCategories = useMemo(
    () => columns.map((col) => getColumnCategory(selectedTable?.name ?? "", col.name, col.type)),
    [columns, selectedTable]
  );
  const numericColumns = useMemo(
    () => columns.filter((_, i) => isNumericCategory(columnCategories[i])),
    [columnCategories, columns]
  );
  const categoricalColumns = useMemo(
    () => columns.filter((_, i) => isCategoricalCategory(columnCategories[i])),
    [columnCategories, columns]
  );

  const tableMap = useMemo(() => new Map(tables.map((t) => [t.name, t])), [tables]);
  const joinOptions = relationships.filter(
    (rel) => tableMap.has(rel.fromTable) && tableMap.has(rel.toTable)
  );
  const activeJoin = joinOptions[joinIndex] ?? joinOptions[0];
  const leftTable = activeJoin?.fromTable;
  const rightTable = activeJoin?.toTable;
  const leftColumns = useMemo(
    () => (leftTable ? tableMap.get(leftTable)?.columns ?? [] : []),
    [leftTable, tableMap]
  );
  const rightColumns = useMemo(
    () => (rightTable ? tableMap.get(rightTable)?.columns ?? [] : []),
    [rightTable, tableMap]
  );
  const rightColumnCategories = useMemo(
    () => rightColumns.map((col) => getColumnCategory(rightTable ?? "", col.name, col.type)),
    [rightColumns, rightTable]
  );
  const rightNumericColumns = useMemo(
    () => rightColumns.filter((_, i) => isNumericCategory(rightColumnCategories[i])),
    [rightColumnCategories, rightColumns]
  );

  useEffect(() => {
    if (!selectedTable) return;
    if (useJoin && leftTable && rightTable) {
      const leftNames = leftColumns.map((col) => col.name);
      const rightNames = rightColumns.map((col) => col.name);
      const nextX = leftNames.includes(xField) ? xField : leftColumns[0]?.name || "";
      const nextY = rightNames.includes(yField)
        ? yField
        : rightNumericColumns[0]?.name || rightColumns[0]?.name || "";
      setXField(nextX);
      setYField(nextY);
      return;
    }
    if (selectedType === "pie") {
      setLabelField((prev) => prev || categoricalColumns[0]?.name || columns[0]?.name || "");
      setValueField((prev) => prev || numericColumns[0]?.name || columns[1]?.name || columns[0]?.name || "");
      return;
    }
    if (selectedType === "table") return;
    setXField((prev) => prev || categoricalColumns[0]?.name || columns[0]?.name || "");
    setYField((prev) => prev || numericColumns[0]?.name || columns[1]?.name || columns[0]?.name || "");
  }, [
    selectedType,
    selectedTable,
    columns,
    categoricalColumns,
    numericColumns,
    useJoin,
    leftTable,
    rightTable,
    leftColumns,
    rightColumns,
    rightNumericColumns,
    xField,
    yField,
  ]);

  const handleAdd = () => {
    const trimmedTitle = title.trim();
    const fallbackTitle = `${selectedType.toUpperCase()} - ${dataSource}`;
    const finalTitle = trimmedTitle || fallbackTitle;
    let config: VisualConfig;
    let finalSource = dataSource;
    if (useJoin && activeJoin && selectedType !== "table") {
      finalSource = leftTable || dataSource;
      config = {
        xField: "x",
        yField: "y",
        labelField: "x",
        valueField: "y",
        join: {
          leftTable: activeJoin.fromTable,
          rightTable: activeJoin.toTable,
          leftKey: activeJoin.fromColumn,
          rightKey: activeJoin.toColumn,
          xCol: xField,
          yCol: yField,
          agg: aggFn,
          leftColumns: leftColumns.map((col) => col.name),
          rightColumns: rightColumns.map((col) => col.name),
        },
      };
    } else {
      config =
        selectedType === "pie"
          ? { labelField, valueField }
          : selectedType === "table"
            ? {}
            : { xField, yField };
    }
    onAdd(selectedType, finalTitle, library, finalSource, config);
    setTitle("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-card/50 px-4 py-3 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-all duration-200"
      >
        <Plus className="h-4 w-4" />
        {t("addVisual.button")}
      </button>
    );
  }

  const content = (
    <div className="rounded-lg border border-primary/30 bg-card p-4 space-y-4 glow-sm">
      <h4 className="text-sm font-semibold text-foreground">{t("addVisual.title")}</h4>

      {isError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {error instanceof Error ? error.message : t("addVisual.loadError")}
        </div>
      )}

      <input
        type="text"
        placeholder={t("addVisual.placeholder")}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-secondary rounded-md px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary"
        autoFocus
      />

      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">{t("addVisual.chartType")}</label>
        <div className="flex flex-wrap gap-1.5">
          {chartTypes.map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                selectedType === type
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">{t("addVisual.library")}</label>
        <div className="flex flex-wrap gap-1.5">
          {libraries.map((lib) => (
            <button
              key={lib}
              onClick={() => setLibrary(lib)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                library === lib
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {lib}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs text-muted-foreground font-medium mb-1.5 block">{t("addVisual.source")}</label>
        <div className="flex flex-wrap gap-1.5">
          {tables.map((src) => (
            <button
              key={src.name}
              onClick={() => setDataSource(src.name)}
              className={`rounded-md px-2.5 py-1 text-xs font-mono font-medium transition-colors ${
                dataSource === src.name
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {src.name}
            </button>
          ))}
        </div>
      </div>

      {selectedType !== "table" && joinOptions.length > 0 && (
        <div className="rounded-md border border-border bg-secondary/20 p-3 space-y-3">
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={useJoin}
              onChange={(e) => setUseJoin(e.target.checked)}
              className="rounded accent-primary"
            />
            {t("addVisual.joinTables")}
          </label>
          {useJoin && activeJoin && (
            <>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.relationship")}</label>
                <select
                  value={joinIndex}
                  onChange={(e) => setJoinIndex(Number(e.target.value))}
                  className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
                >
                  {joinOptions.map((rel, idx) => (
                    <option key={`${rel.fromTable}-${rel.toTable}-${idx}`} value={idx}>
                      {rel.fromTable}.{rel.fromColumn} {"->"} {rel.toTable}.{rel.toColumn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.xField")}</label>
                  <select
                    value={xField}
                    onChange={(e) => setXField(e.target.value)}
                    className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
                  >
                    {leftColumns.map((col) => (
                      <option key={col.name} value={col.name}>
                        {leftTable}.{col.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.yField")}</label>
                  <select
                    value={yField}
                    onChange={(e) => setYField(e.target.value)}
                    className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
                  >
                    {(rightNumericColumns.length ? rightNumericColumns : rightColumns).map((col) => (
                      <option key={col.name} value={col.name}>
                        {rightTable}.{col.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.aggregation")}</label>
                <select
                  value={aggFn}
                  onChange={(e) => setAggFn(e.target.value as (typeof aggOptions)[number])}
                  className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
                >
                  {aggOptions.map((agg) => (
                    <option key={agg} value={agg}>
                      {agg}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      )}

      {!useJoin && selectedType !== "table" && selectedType !== "pie" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.xField")}</label>
            <select
              value={xField}
              onChange={(e) => setXField(e.target.value)}
              className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
            >
              {columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.yField")}</label>
            <select
              value={yField}
              onChange={(e) => setYField(e.target.value)}
              className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
            >
              {columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {!useJoin && selectedType === "pie" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.label")}</label>
            <select
              value={labelField}
              onChange={(e) => setLabelField(e.target.value)}
              className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
            >
              {columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium mb-1 block">{t("addVisual.value")}</label>
            <select
              value={valueField}
              onChange={(e) => setValueField(e.target.value)}
              className="w-full bg-secondary rounded-md px-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary font-mono"
            >
              {columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
        <button
          onClick={() => setOpen(false)}
          className="rounded-md px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("addVisual.cancel")}
        </button>
        <button
          onClick={handleAdd}
          className="rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t("addVisual.create")}
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[90svh] overflow-y-auto rounded-t-2xl border-t border-border bg-card p-4">
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return content;
}
