import { useState, type DragEvent } from "react";
import { ChevronDown, ChevronRight, GripVertical, Key, Hash, Type, Calendar, Loader2, ToggleLeft, PanelRightClose } from "lucide-react";
import { useSchema } from "@/hooks/use-schema";
import { getColumnCategory, isNumericCategory, isCategoricalCategory } from "@/lib/column-categories";
import { useI18n } from "@/lib/i18n";
import type { Column, Table } from "@/lib/schema";
import type { VisualConfig } from "@/lib/visuals";
import { cn } from "@/lib/utils";

function getColumnIcon(tableName: string, col: Column) {
  if (col.isPrimaryKey) return <Key className="h-3 w-3 text-primary" />;
  const category = getColumnCategory(tableName, col.name, col.type);
  if (category === "binary") return <ToggleLeft className="h-3 w-3 text-chart-3" />;
  if (category === "numeric") return <Hash className="h-3 w-3 text-chart-4" />;
  if (col.type.startsWith("DATE")) return <Calendar className="h-3 w-3 text-chart-3" />;
  return <Type className="h-3 w-3 text-chart-2" />;
}

interface DataPanelProps {
  onDragField?: (table: string, column: string) => void;
  onClose?: () => void;
  className?: string;
}

function buildDefaultConfig(table: Table, column: Column): VisualConfig {
  const categories = table.columns.map((col) => getColumnCategory(table.name, col.name, col.type));
  const colCategory = getColumnCategory(table.name, column.name, column.type);

  const firstCategorical = table.columns.find((_, i) => isCategoricalCategory(categories[i]))?.name ?? null;
  const firstNumeric = table.columns.find((_, i) => isNumericCategory(categories[i]))?.name ?? null;

  if (isNumericCategory(colCategory)) {
    return { xField: firstCategorical ?? table.columns[0]?.name, yField: column.name };
  }

  return { xField: column.name, yField: firstNumeric ?? table.columns[0]?.name };
}

export function DataPanel({ onDragField, onClose, className }: DataPanelProps) {
  const { data: schema = [], isLoading, isError, error } = useSchema();
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set(["locations"]));
  const { t } = useI18n();

  const toggleTable = (name: string) => {
    setExpandedTables((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const handleDragStart = (e: DragEvent, table: Table, column: Column) => {
    const config = buildDefaultConfig(table, column);
    e.dataTransfer.setData("text/plain", JSON.stringify({ table: table.name, column: column.name, config }));
    e.dataTransfer.effectAllowed = "copy";
    onDragField?.(table.name, column.name);
  };

  return (
    <div className={cn("flex h-full w-72 flex-col border-l border-border bg-card", className)}>
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{t("data.title")}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("data.subtitle")}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title={t("data.closePanel")}
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <span className="text-xs">{t("data.loadingSchema")}</span>
          </div>
        ) : isError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            {error instanceof Error ? error.message : t("data.loadSchemaError")}
          </div>
        ) : (
          schema.map((table) => (
            <div key={table.name}>
              <button
                onClick={() => toggleTable(table.name)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {expandedTables.has(table.name) ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="font-mono text-xs">{table.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{table.columns.length}</span>
              </button>
              {expandedTables.has(table.name) && (
                <div className="ml-3 space-y-0.5 pb-1">
                  {table.columns.map((col) => (
                    <div
                      key={col.name}
                      draggable
                      onDragStart={(e) => handleDragStart(e, table, col)}
                      className="group flex cursor-grab items-center gap-2 rounded px-2 py-1 text-xs transition-colors hover:bg-secondary/80 active:cursor-grabbing"
                    >
                      <GripVertical className="h-3 w-3 text-muted-foreground/50 group-hover:text-muted-foreground" />
                      {getColumnIcon(table.name, col)}
                      <span className="font-mono text-muted-foreground group-hover:text-foreground">{col.name}</span>
                      <span className="ml-auto text-[10px] text-muted-foreground/60">{col.type.split("(")[0]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
