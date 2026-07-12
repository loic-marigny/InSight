import { normalizeName } from "@/lib/column-categories";
import { datasetCatalog, type DatasetDefinition } from "@/lib/dataset-catalog";

export interface HeaderMatch {
  sourceName: string;
  normalizedSourceName: string;
  matchedColumn: string | null;
}

export interface DatasetDetection {
  dataset: DatasetDefinition | null;
  matchCount: number;
}

export function matchHeadersToDataset(headers: string[], dataset: DatasetDefinition): HeaderMatch[] {
  const columnMap = new Map(
    dataset.columns.flatMap((column) => [
      [normalizeName(column.sourceName), column.normalizedName],
      [normalizeName(column.normalizedName), column.normalizedName],
    ])
  );

  return headers.map((header) => {
    const normalizedSourceName = normalizeName(header);
    return {
      sourceName: header,
      normalizedSourceName,
      matchedColumn: columnMap.get(normalizedSourceName) ?? null,
    };
  });
}

export function normalizeCellValue(value: string, type: string): string | number | boolean | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const upperType = type.toUpperCase();
  if (upperType === "BOOLEAN") {
    if (trimmed === "1" || /^true$/i.test(trimmed)) return true;
    if (trimmed === "0" || /^false$/i.test(trimmed)) return false;
  }

  if (upperType === "INT") {
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : trimmed;
  }

  return trimmed;
}

export function normalizeRow(
  row: Record<string, string>,
  dataset: DatasetDefinition
): Record<string, string | number | boolean | null> {
  const normalizedRow: Record<string, string | number | boolean | null> = {};
  const headerMatches = matchHeadersToDataset(Object.keys(row), dataset);
  const headerMap = new Map(headerMatches.map((item) => [item.sourceName, item.matchedColumn]));

  for (const column of dataset.columns) {
    const sourceHeader = Object.keys(row).find((header) => headerMap.get(header) === column.normalizedName);
    const rawValue = sourceHeader ? row[sourceHeader] ?? "" : "";
    normalizedRow[column.normalizedName] = normalizeCellValue(rawValue, column.type);
  }

  return normalizedRow;
}

export function getKnownDatasetByFileName(fileName: string): DatasetDefinition | undefined {
  return datasetCatalog.find((dataset) => dataset.fileName.toLowerCase() === fileName.toLowerCase());
}

export function detectDatasetFromHeaders(headers: string[]): DatasetDetection {
  let bestMatch: DatasetDefinition | null = null;
  let bestScore = -1;

  for (const dataset of datasetCatalog) {
    const score = matchHeadersToDataset(headers, dataset).filter((match) => match.matchedColumn).length;
    if (score > bestScore) {
      bestMatch = dataset;
      bestScore = score;
    }
  }

  return {
    dataset: bestScore > 0 ? bestMatch : null,
    matchCount: Math.max(bestScore, 0),
  };
}
