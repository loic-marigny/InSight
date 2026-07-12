import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { Database, PanelRightOpen } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { VisualCard } from "@/components/VisualCard";
import { DataPanel } from "@/components/DataPanel";
import { LLMPromptBar } from "@/components/LLMPromptBar";
import { AddVisualDialog } from "@/components/AddVisualDialog";
import { SqlResultPanel } from "@/components/SqlResultPanel";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { generateSqlFromPrompt } from "@/lib/llm-client";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSchema } from "@/hooks/use-schema";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import type { Visual, ChartType, VisualConfig, VisualLayout } from "@/lib/visuals";

const MULTI_COLUMN_MIN_WIDTH = 1100;

export default function Dashboard() {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [visuals, setVisuals] = useState<Visual[]>(() => [
    { id: "1", type: "table", title: t("dashboard.default.locations"), library: "Recharts", dataSource: "locations", config: {}, layout: { colStart: 1, colSpan: 6, height: 320 } },
    { id: "2", type: "bar", title: t("dashboard.default.assetsByCriticality"), library: "Recharts", dataSource: "assets", config: { xField: "criticality", yField: "asset_id", aggregation: "count" }, layout: { colStart: 7, colSpan: 6, height: 320 } },
    { id: "3", type: "bar", title: t("dashboard.default.workorderCost"), library: "Recharts", dataSource: "workorders", config: { xField: "priority", yField: "cost_eur", aggregation: "sum" }, layout: { colStart: 1, colSpan: 6, height: 320 } },
    { id: "4", type: "pie", title: t("dashboard.default.assetsByType"), library: "Recharts", dataSource: "assets", config: { labelField: "asset_type", valueField: "asset_id", aggregation: "count" }, layout: { colStart: 7, colSpan: 6, height: 320 } },
  ]);
  const [llmLoading, setLlmLoading] = useState(false);
  const [sqlText, setSqlText] = useState("");
  const [sqlRows, setSqlRows] = useState<Record<string, unknown>[]>([]);
  const [sqlError, setSqlError] = useState<string | undefined>(undefined);
  const [limitDialogOpen, setLimitDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gridWidth, setGridWidth] = useState(0);
  const [desktopDataPanelOpen, setDesktopDataPanelOpen] = useState(true);
  const [mobileDataPanelOpen, setMobileDataPanelOpen] = useState(false);

  // Selection is only visual in fixed-card mode.
  const { data: schema = [] } = useSchema();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const observer = new ResizeObserver(([entry]) => {
      setGridWidth(entry.contentRect.width);
    });

    observer.observe(grid);
    setGridWidth(grid.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  const resolvedVisuals = useMemo(() => resolveVisualLayouts(visuals), [visuals]);
  const useMultiColumnLayout = gridWidth >= MULTI_COLUMN_MIN_WIDTH;

  const addVisual = (type: ChartType, title: string, library: string, dataSource: string, config: VisualConfig = {}) => {
    const lastResolved = resolveVisualLayouts(visuals);
    const lastVisual = lastResolved[lastResolved.length - 1];
    const nextStart = lastVisual?.layout?.colStart === 1 ? 7 : 1;
    const newVisual: Visual = {
      id: Date.now().toString(),
      type,
      title,
      library,
      dataSource,
      config,
      layout: { colStart: nextStart, colSpan: 6, height: 320 },
    };
    setVisuals((prev) => [...prev, newVisual]);
    toast.success(t("dashboard.visualCreated", { title }));
  };

  const removeVisual = (id: string) => {
    setVisuals((prev) => prev.filter((v) => v.id !== id));
  };

  const renameVisual = (id: string, title: string) => {
    setVisuals((prev) => prev.map((v) => (v.id === id ? { ...v, title } : v)));
  };

  const resizeVisual = (id: string, layout: VisualLayout) => {
    setVisuals((prev) => prev.map((visual) => (
      visual.id === id ? { ...visual, layout } : visual
    )));
  };

  const [dragId, setDragId] = useState<string | null>(null);

  const handleDragStart = (id: string) => {
    setDragId(id);
    setSelectedId(id);
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    setVisuals((prev) => {
      const next = [...prev];
      const fromIndex = next.findIndex((v) => v.id === dragId);
      const toIndex = next.findIndex((v) => v.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setDragId(null);
  };


  const handleLLMPrompt = async (prompt: string) => {
    setLlmLoading(true);
    setSqlError(undefined);
    try {
      const { sql, isValid, rows } = await generateSqlFromPrompt(prompt, schema);
      setSqlText(sql);
      if (!isValid) {
        setSqlError(t("dashboard.llmInvalidSelect"));
        setSqlRows([]);
      } else {
        setSqlRows(rows ?? []);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      if (isLimitError(message)) {
        setSqlError(undefined);
        setLimitDialogOpen(true);
      } else {
        setSqlError(message);
      }
      setSqlRows([]);
      toast.error(t("dashboard.llmFailed"));
    } finally {
      setLlmLoading(false);
    }
  };

  const handleFieldDrop = (e: DragEvent) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData("text/plain"));
      if (data.table && data.column) {
        addVisual("bar", `${data.table}.${data.column}`, "Recharts", data.table, data.config ?? {});
      }
    } catch {
      toast.error(t("dashboard.llmFailed"));
    }
  };

  return (
    <div className="flex h-full min-h-[calc(100svh-61px)] flex-col md:min-h-screen">
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div
          className="flex-1 overflow-auto p-4 md:p-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFieldDrop}
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <AddVisualDialog onAdd={addVisual} />
            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileDataPanelOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground transition-colors hover:bg-secondary"
                title={t("data.openPanel")}
              >
                <Database className="h-4 w-4 text-primary" />
                <span>{t("data.title")}</span>
              </button>
            )}
          </div>
          <div className="mb-4">
            <SqlResultPanel sql={sqlText} rows={sqlRows} isLoading={llmLoading} error={sqlError} />
          </div>
          <div
            ref={gridRef}
            className={`grid gap-4 ${useMultiColumnLayout ? "grid-cols-12 auto-rows-auto" : "grid-cols-1"}`}
            onClick={() => setSelectedId(null)}
          >
            {resolvedVisuals.map((visual) => (
              <VisualCard
                key={visual.id}
                visual={visual}
                onRemove={removeVisual}
                onRename={renameVisual}
                onResize={resizeVisual}
                onDragStart={handleDragStart}
                onDrop={handleDrop}
                onSelect={setSelectedId}
                isSelected={selectedId === visual.id}
                gridWidth={gridWidth}
              />
            ))}
          </div>
          {visuals.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <p className="text-sm">{t("dashboard.emptyTitle")}</p>
              <p className="text-xs mt-1">{t("dashboard.emptySubtitle")}</p>
            </div>
          )}
        </div>

        {/* Data Panel */}
        {!isMobile && (
          <>
            {desktopDataPanelOpen ? (
              <DataPanel onClose={() => setDesktopDataPanelOpen(false)} className="w-80 shrink-0" />
            ) : (
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => setDesktopDataPanelOpen(true)}
                  className="inline-flex h-40 w-11 flex-col items-center justify-center gap-2 rounded-l-xl rounded-r-md border border-r-0 border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  title={t("data.openPanel")}
                >
                  <PanelRightOpen className="h-4 w-4 text-primary" />
                  <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-semibold tracking-wide">
                    {t("data.title")}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* LLM Prompt Bar */}
      <LLMPromptBar onSubmit={handleLLMPrompt} isLoading={llmLoading} />

      <Sheet open={mobileDataPanelOpen} onOpenChange={setMobileDataPanelOpen}>
        <SheetContent side="right" className="w-[92vw] border-l border-border bg-card p-0 sm:max-w-none">
          <DataPanel onClose={() => setMobileDataPanelOpen(false)} className="h-full w-full border-l-0" />
        </SheetContent>
      </Sheet>

      <AlertDialog open={limitDialogOpen} onOpenChange={setLimitDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("sql.limitDialogTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("sql.limitDialogDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>{t("sql.limitDialogClose")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function isLimitError(message: string) {
  const normalized = message.toLowerCase();
  return normalized.includes("429")
    || normalized.includes("quota")
    || normalized.includes("daily")
    || normalized.includes("ip limit")
    || normalized.includes("limit reached");
}

function resolveVisualLayouts(visuals: Visual[]): Visual[] {
  const maxColumns = 12;
  let currentRow = 0;
  let rowCursor = 1;

  return visuals.map((visual) => {
    const rawLayout = visual.layout ?? { colStart: 1, colSpan: 6, height: 320 };
    const colSpan = clamp(rawLayout.colSpan, 3, maxColumns);
    const requestedStart = clamp(rawLayout.colStart ?? rowCursor, 1, maxColumns - colSpan + 1);

    let colStart = requestedStart;
    if (colStart < rowCursor) {
      currentRow += 1;
      rowCursor = 1;
      colStart = clamp(rawLayout.colStart ?? 1, 1, maxColumns - colSpan + 1);
    }

    if (colStart + colSpan - 1 > maxColumns) {
      currentRow += 1;
      rowCursor = 1;
      colStart = clamp(rawLayout.colStart ?? 1, 1, maxColumns - colSpan + 1);
    }

    if (colStart < rowCursor) {
      colStart = rowCursor;
    }

    rowCursor = colStart + colSpan;
    if (rowCursor > maxColumns) {
      currentRow += 1;
      rowCursor = 1;
    }

    void currentRow;

    return {
      ...visual,
      layout: {
        ...rawLayout,
        colStart,
        colSpan,
      },
    };
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
