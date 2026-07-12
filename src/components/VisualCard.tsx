import { useEffect, useMemo, useState } from "react";
import { X, GripHorizontal, Pencil, Check } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useTableData } from "@/hooks/use-table-data";
import { buildJoinedRows } from "@/lib/join-data";
import { resolveFieldName, normalizeName } from "@/lib/column-categories";
import type { Visual } from "@/lib/visuals";
import { useI18n } from "@/lib/i18n";

const CHART_COLORS = [
  "hsl(185, 70%, 50%)",
  "hsl(280, 60%, 60%)",
  "hsl(140, 60%, 50%)",
  "hsl(35, 90%, 60%)",
  "hsl(350, 70%, 60%)",
];
const MULTI_COLUMN_MIN_WIDTH = 1100;

interface VisualCardProps {
  visual: Visual;
  onRemove: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDragStart?: (id: string) => void;
  onDrop?: (id: string) => void;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onResize?: (id: string, layout: NonNullable<Visual["layout"]>) => void;
  gridWidth?: number;
}

type ResizeDirection =
  | "horizontal-right"
  | "horizontal-left"
  | "vertical-bottom"
  | "vertical-top"
  | "corner-bottom-right"
  | "corner-bottom-left"
  | "corner-top-right"
  | "corner-top-left";

function renderChart(
  visual: Visual,
  data: Record<string, unknown>[],
  noDataLabel: string,
  unsupportedLabel: string
) {
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        {noDataLabel}
      </div>
    );
  }

  const keys = Object.keys(data[0]);
  const xField = resolveFieldName(keys, visual.config.xField) ?? keys[0];
  const yField = resolveFieldName(keys, visual.config.yField) ?? keys[1] ?? keys[0];
  const labelField = resolveFieldName(keys, visual.config.labelField) ?? keys[0];
  const valueField = resolveFieldName(keys, visual.config.valueField) ?? keys[1] ?? keys[0];
  const chartData = buildChartData(data, visual, xField, yField, labelField, valueField);

  switch (visual.type) {
    case "bar":
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 20%)" />
            <XAxis dataKey={xField} tick={{ fill: "hsl(215, 15%, 55%)", fontSize: 10 }} />
            <YAxis tick={{ fill: "hsl(215, 15%, 55%)", fontSize: 10 }} width={36} />
            <Tooltip contentStyle={{ background: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: 8, color: "hsl(210, 20%, 90%)" }} />
            <Bar dataKey={yField} fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    case "line":
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 20%)" />
            <XAxis dataKey={xField} tick={{ fill: "hsl(215, 15%, 55%)", fontSize: 10 }} />
            <YAxis tick={{ fill: "hsl(215, 15%, 55%)", fontSize: 10 }} width={36} />
            <Tooltip contentStyle={{ background: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: 8, color: "hsl(210, 20%, 90%)" }} />
            <Line type="monotone" dataKey={yField} stroke={CHART_COLORS[0]} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      );
    case "area":
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 20%)" />
            <XAxis dataKey={xField} tick={{ fill: "hsl(215, 15%, 55%)", fontSize: 10 }} />
            <YAxis tick={{ fill: "hsl(215, 15%, 55%)", fontSize: 10 }} width={36} />
            <Tooltip contentStyle={{ background: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: 8, color: "hsl(210, 20%, 90%)" }} />
            <Area type="monotone" dataKey={yField} stroke={CHART_COLORS[0]} fill={CHART_COLORS[0]} fillOpacity={0.15} />
          </AreaChart>
        </ResponsiveContainer>
      );
    case "pie":
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey={valueField}
              nameKey={labelField}
              cx="50%"
              cy="50%"
              outerRadius="70%"
              strokeWidth={2}
              stroke="hsl(220, 18%, 13%)"
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: 8, color: "hsl(210, 20%, 90%)" }} />
            <Legend wrapperStyle={{ fontSize: 10, color: "hsl(215, 15%, 55%)" }} />
          </PieChart>
        </ResponsiveContainer>
      );
    case "table":
      return (
        <div className="h-full overflow-auto p-2">
          <table className="w-full min-w-[28rem] text-[11px] font-mono sm:text-xs">
            <thead>
              <tr className="border-b border-border">
                {Object.keys(data[0]).map((key) => (
                  <th key={key} className="px-3 py-2 text-left font-semibold uppercase tracking-wider text-muted-foreground">
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b border-border/50 hover:bg-secondary/30">
                  {Object.values(row).map((val, j) => (
                    <td key={j} className="px-3 py-1.5 text-foreground">
                      {String(val)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          {unsupportedLabel}
        </div>
      );
  }
}

function buildChartData(
  rows: Record<string, unknown>[],
  visual: Visual,
  xField: string,
  yField: string,
  labelField: string,
  valueField: string
) {
  if (visual.type === "table" || visual.config.join) {
    return rows;
  }

  const aggregation = visual.config.aggregation;
  if (!aggregation) {
    return rows;
  }

  const categoryField = visual.type === "pie" ? labelField : xField;
  const metricField = visual.type === "pie" ? valueField : yField;
  const buckets = new Map<string, number[]>();

  for (const row of rows) {
    const rawCategory = row[categoryField];
    const category = String(rawCategory ?? "N/A");
    if (!buckets.has(category)) {
      buckets.set(category, []);
    }

    const values = buckets.get(category);
    if (!values) continue;

    if (aggregation === "count") {
      values.push(1);
      continue;
    }

    const numericValue = Number(row[metricField]);
    if (Number.isFinite(numericValue)) {
      values.push(numericValue);
    }
  }

  const aggregated = Array.from(buckets.entries()).map(([category, values]) => {
    const value = aggregateValues(values, aggregation);
    return visual.type === "pie"
      ? { [labelField]: category, [valueField]: value }
      : { [xField]: category, [yField]: value };
  });

  if (visual.type === "line" || visual.type === "area") {
    return aggregated;
  }

  return aggregated.sort(
    (left, right) => Number(right[visual.type === "pie" ? valueField : yField] ?? 0) - Number(left[visual.type === "pie" ? valueField : yField] ?? 0)
  );
}

function aggregateValues(values: number[], aggregation: "sum" | "avg" | "max" | "min" | "count") {
  if (aggregation === "count") {
    return values.length;
  }
  if (!values.length) {
    return 0;
  }
  if (aggregation === "sum") {
    return values.reduce((sum, value) => sum + value, 0);
  }
  if (aggregation === "avg") {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }
  if (aggregation === "max") {
    return Math.max(...values);
  }
  if (aggregation === "min") {
    return Math.min(...values);
  }
  return 0;
}

export function VisualCard({
  visual,
  onRemove,
  onRename,
  onDragStart,
  onDrop,
  isSelected,
  onSelect,
  onResize,
  gridWidth = 0,
}: VisualCardProps) {
  const { t } = useI18n();
  const joinConfig = visual.config.join;
  const layout = visual.layout ?? { colStart: 1, colSpan: 6, height: 320 };
  const useMultiColumnLayout = gridWidth >= MULTI_COLUMN_MIN_WIDTH;
  const effectiveColSpan = useMultiColumnLayout ? layout.colSpan : 1;
  const effectiveColStart = useMultiColumnLayout ? (layout.colStart ?? 1) : 1;

  const baseTableQuery = useTableData(visual.dataSource, { limit: 200, enabled: !joinConfig });
  const leftTableQuery = useTableData(joinConfig?.leftTable ?? "", { limit: 200, enabled: Boolean(joinConfig?.leftTable) });
  const rightTableQuery = useTableData(joinConfig?.rightTable ?? "", { limit: 200, enabled: Boolean(joinConfig?.rightTable) });

  const joinedRows = useMemo(() => {
    if (!joinConfig) return [];
    return buildJoinedRows(leftTableQuery.data ?? [], rightTableQuery.data ?? [], joinConfig);
  }, [joinConfig, leftTableQuery.data, rightTableQuery.data]);

  const isLoading = joinConfig
    ? leftTableQuery.isLoading || rightTableQuery.isLoading
    : baseTableQuery.isLoading;
  const isError = joinConfig
    ? leftTableQuery.isError || rightTableQuery.isError
    : baseTableQuery.isError;
  const error = joinConfig
    ? leftTableQuery.error ?? rightTableQuery.error
    : baseTableQuery.error;
  const rows = joinConfig ? joinedRows : (baseTableQuery.data ?? []);

  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(visual.title);

  useEffect(() => {
    setDraftTitle(visual.title);
  }, [visual.title]);

  const handleResizeStart = (
    event: React.PointerEvent<HTMLButtonElement>,
    direction: ResizeDirection
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const startX = event.clientX;
    const startY = event.clientY;
    const startColStart = layout.colStart ?? 1;
    const startColSpan = layout.colSpan;
    const startHeight = layout.height;
    const gap = 16;
    const columnUnit = gridWidth > 0 ? (gridWidth - gap * 11) / 12 : 0;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      const widthDeltaMultiplier =
        direction === "horizontal-left" || direction === "corner-bottom-left" || direction === "corner-top-left"
          ? -1
          : 1;
      const heightDeltaMultiplier =
        direction === "vertical-top" || direction === "corner-top-left" || direction === "corner-top-right"
          ? -1
          : 1;
      const resizesWidth = direction.includes("horizontal") || direction.includes("corner");
      const resizesHeight = direction.includes("vertical") || direction.includes("corner");
      const nextColSpan =
        !resizesWidth
          ? startColSpan
          : columnUnit > 0
            ? clamp(
                Math.round(startColSpan + (deltaX * widthDeltaMultiplier) / (columnUnit + gap)),
                3,
                12
              )
            : startColSpan;
      const rightEdge = startColStart + startColSpan - 1;
      const nextColStart =
        direction === "horizontal-left" || direction === "corner-bottom-left" || direction === "corner-top-left"
          ? clamp(rightEdge - nextColSpan + 1, 1, 12 - nextColSpan + 1)
          : startColStart;
      const nextHeight =
        !resizesHeight
          ? startHeight
          : clamp(
              Math.round((startHeight + deltaY * heightDeltaMultiplier) / 20) * 20,
              240,
              720
            );

      onResize?.(visual.id, {
        colStart: nextColStart,
        colSpan: nextColSpan,
        height: nextHeight,
      });
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const commitRename = () => {
    const next = draftTitle.trim() || visual.title;
    onRename(visual.id, next);
    setIsEditing(false);
  };

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-lg border bg-card ${
        isSelected ? "border-primary ring-2 ring-primary/30" : "border-border"
      }`}
      style={{
        height: `${useMultiColumnLayout ? layout.height : Math.max(layout.height, 280)}px`,
        gridColumn: `${effectiveColStart} / span ${effectiveColSpan}`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(visual.id);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onDrop?.(visual.id);
      }}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <button
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            onDragStart?.(visual.id);
            e.dataTransfer.effectAllowed = "move";
          }}
          className="hidden cursor-grab text-muted-foreground/40 hover:text-muted-foreground active:cursor-grabbing lg:block"
          title={t("visual.move")}
        >
          <GripHorizontal className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <input
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitRename();
                if (e.key === "Escape") {
                  setDraftTitle(visual.title);
                  setIsEditing(false);
                }
              }}
              className="w-full rounded bg-secondary/60 px-2 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
              autoFocus
            />
          ) : (
            <span className="flex-1 truncate text-xs font-semibold text-foreground">{visual.title}</span>
          )}
        </div>
        <span className="hidden rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline-flex">{visual.library}</span>
        {isEditing ? (
          <button onClick={commitRename} className="text-muted-foreground transition-all hover:text-foreground" title={t("visual.save")}>
            <Check className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="text-muted-foreground transition-all hover:text-foreground lg:opacity-0 lg:group-hover:opacity-100"
            title={t("visual.rename")}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={() => onRemove(visual.id)}
          className="text-muted-foreground transition-all hover:text-destructive lg:opacity-0 lg:group-hover:opacity-100"
          title={t("visual.remove")}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="min-h-[200px] flex-1 overflow-hidden p-2 sm:p-3">
        {isLoading ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {t("visual.loading")}
          </div>
        ) : isError ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-destructive">
            {error instanceof Error ? error.message : t("visual.loadError")}
          </div>
        ) : (
          renderChart(visual, rows, t("visual.noData"), t("visual.unsupported"))
        )}
      </div>
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "horizontal-left")}
        className="absolute left-0 top-10 z-10 hidden h-[calc(100%-56px)] w-3 cursor-ew-resize bg-transparent lg:block"
        aria-label="Resize width"
        title="Resize width"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "horizontal-right")}
        className="absolute right-0 top-10 z-10 hidden h-[calc(100%-56px)] w-3 cursor-ew-resize bg-transparent lg:block"
        aria-label="Resize width"
        title="Resize width"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "vertical-top")}
        className="absolute left-0 top-0 z-10 hidden h-3 w-full cursor-ns-resize bg-transparent lg:block"
        aria-label="Resize height"
        title="Resize height"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "vertical-bottom")}
        className="absolute bottom-0 left-0 z-10 hidden h-3 w-full cursor-ns-resize bg-transparent lg:block"
        aria-label="Resize height"
        title="Resize height"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "corner-top-left")}
        className="absolute left-0 top-0 z-20 hidden h-5 w-5 cursor-nwse-resize rounded-br bg-secondary/70 text-muted-foreground opacity-60 transition-opacity hover:opacity-100 lg:block"
        aria-label="Resize visual"
        title="Resize visual"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "corner-top-right")}
        className="absolute right-0 top-0 z-20 hidden h-5 w-5 cursor-nesw-resize rounded-bl bg-secondary/70 text-muted-foreground opacity-60 transition-opacity hover:opacity-100 lg:block"
        aria-label="Resize visual"
        title="Resize visual"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "corner-bottom-left")}
        className="absolute bottom-0 left-0 z-20 hidden h-5 w-5 cursor-nesw-resize rounded-tr bg-secondary/70 text-muted-foreground opacity-60 transition-opacity hover:opacity-100 lg:block"
        aria-label="Resize visual"
        title="Resize visual"
      />
      <button
        type="button"
        onPointerDown={(event) => handleResizeStart(event, "corner-bottom-right")}
        className="absolute bottom-0 right-0 z-20 hidden h-5 w-5 cursor-nwse-resize rounded-tl bg-secondary/70 text-muted-foreground opacity-60 transition-opacity hover:opacity-100 lg:block"
        aria-label="Resize visual"
        title="Resize visual"
      />
    </div>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
