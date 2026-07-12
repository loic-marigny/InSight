import { canonicalSchema } from "@/lib/dataset-catalog";
import { getFallbackRows } from "@/lib/demo-fallback-data";
import type { Table } from "@/lib/schema";

const baseUrl = import.meta.env.BASE_URL || "/";

export async function fetchSchema(): Promise<Table[]> {
  return canonicalSchema;
}

export async function fetchTableData(
  tableName: string,
  options?: { limit?: number; orderBy?: string; ascending?: boolean }
): Promise<Record<string, unknown>[]> {
  try {
    const response = await fetch(`${baseUrl}demo-data/${tableName}.json`);
    if (!response.ok) {
      throw new Error(`Demo data fetch failed for ${tableName}`);
    }

    let rows = (await response.json()) as Record<string, unknown>[];

    if (options?.orderBy) {
      const { orderBy, ascending = true } = options;
      rows = [...rows].sort((left, right) => {
        const a = left[orderBy];
        const b = right[orderBy];
        if (a === b) return 0;
        if (a == null) return ascending ? -1 : 1;
        if (b == null) return ascending ? 1 : -1;
        return (String(a) < String(b) ? -1 : 1) * (ascending ? 1 : -1);
      });
    }

    if (options?.limit) {
      rows = rows.slice(0, options.limit);
    }

    return rows;
  } catch {
    const fallbackRows = getFallbackRows(tableName);
    return options?.limit ? fallbackRows.slice(0, options.limit) : fallbackRows;
  }
}
