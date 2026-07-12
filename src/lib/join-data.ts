import type { JoinAggregation, JoinConfig } from "@/lib/visuals";

function toNumericValue(value: unknown): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function aggregateValues(values: number[], aggregation: JoinAggregation): number {
  if (aggregation === "count") return values.length;
  if (!values.length) return 0;
  if (aggregation === "sum") return values.reduce((sum, value) => sum + value, 0);
  if (aggregation === "avg") return values.reduce((sum, value) => sum + value, 0) / values.length;
  if (aggregation === "max") return Math.max(...values);
  if (aggregation === "min") return Math.min(...values);
  return 0;
}

export function buildJoinedRows(
  leftRows: Record<string, unknown>[],
  rightRows: Record<string, unknown>[],
  config: JoinConfig
): Record<string, unknown>[] {
  const rightByKey = new Map<string, Record<string, unknown>[]>();

  for (const rightRow of rightRows) {
    const key = String(rightRow[config.rightKey] ?? "");
    if (!rightByKey.has(key)) {
      rightByKey.set(key, []);
    }
    rightByKey.get(key)?.push(rightRow);
  }

  const groupedValues = new Map<string, number[]>();

  for (const leftRow of leftRows) {
    const joinKey = String(leftRow[config.leftKey] ?? "");
    const xValue = String(leftRow[config.xCol] ?? "N/A");
    const matchingRightRows = rightByKey.get(joinKey) ?? [];

    if (!groupedValues.has(xValue)) {
      groupedValues.set(xValue, []);
    }

    const bucket = groupedValues.get(xValue);
    if (!bucket) continue;

    if (config.agg === "count") {
      for (const _ of matchingRightRows) {
        bucket.push(1);
      }
      continue;
    }

    for (const rightRow of matchingRightRows) {
      bucket.push(toNumericValue(rightRow[config.yCol]));
    }
  }

  return Array.from(groupedValues.entries())
    .map(([x, values]) => ({ x, y: aggregateValues(values, config.agg) }))
    .sort((left, right) => Number(right.y ?? 0) - Number(left.y ?? 0))
    .slice(0, 200);
}
