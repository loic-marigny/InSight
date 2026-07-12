export type ColumnCategory = "numeric" | "binary" | "categorical" | "text";

type ColumnRef = { name: string; type?: string };

const categoryMap: Record<string, Record<string, ColumnCategory>> = {
  locations: {
    location_id: "numeric",
    parent_location_id: "numeric",
    name: "text",
    type: "categorical",
    status: "categorical",
  },
  assets: {
    asset_id: "numeric",
    location_id: "numeric",
    asset_code: "categorical",
    name: "text",
    asset_type: "categorical",
    manufacturer: "categorical",
    model: "text",
    serial_number: "text",
    installation_date: "text",
    status: "categorical",
    criticality: "categorical",
    parent_asset_id: "numeric",
    commissioning_date: "text",
    expected_lifetime_years: "numeric",
    created_at: "text",
    updated_at: "text",
  },
  locationspec: {
    locationspec_id: "numeric",
    location_id: "numeric",
    spec_name: "categorical",
    spec_value: "text",
    unit: "categorical",
    data_type: "categorical",
    updated_at: "text",
  },
  assetspec: {
    assetspec_id: "numeric",
    asset_id: "numeric",
    spec_name: "categorical",
    spec_value: "text",
    unit: "categorical",
    data_type: "categorical",
    updated_at: "text",
  },
  workorders: {
    workorder_id: "numeric",
    asset_id: "numeric",
    workorder_code: "categorical",
    workorder_type: "categorical",
    priority: "categorical",
    status: "categorical",
    opened_at: "text",
    scheduled_start: "text",
    started_at: "text",
    completed_at: "text",
    downtime_hours: "numeric",
    labor_hours: "numeric",
    failure_category: "categorical",
    description: "text",
    technician_team: "categorical",
    cost_eur: "numeric",
    created_at: "text",
    updated_at: "text",
  },
};

export function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function getTypeCategory(type?: string): ColumnCategory | null {
  if (!type) return null;
  const t = type.toLowerCase();
  if (t.includes("bool")) return "binary";
  if (t.includes("int") || t.includes("numeric") || t.includes("decimal") || t.includes("double") || t.includes("real") || t.includes("float")) {
    return "numeric";
  }
  return null;
}

export function getColumnCategory(
  tableName: string,
  columnName: string,
  dataType?: string
): ColumnCategory {
  const typeCategory = getTypeCategory(dataType);
  if (typeCategory) return typeCategory;

  const tableKey = normalizeName(tableName);
  const columnKey = normalizeName(columnName);
  const tableMap = categoryMap[tableKey];
  if (tableMap && tableMap[columnKey]) return tableMap[columnKey];

  return "categorical";
}

export function isNumericCategory(category: ColumnCategory): boolean {
  return category === "numeric" || category === "binary";
}

export function isCategoricalCategory(category: ColumnCategory): boolean {
  return category === "categorical" || category === "text";
}

export function resolveFieldName(
  dataKeys: string[],
  desiredField?: string
): string | null {
  if (!dataKeys.length) return null;
  if (!desiredField) return dataKeys[0] ?? null;
  if (dataKeys.includes(desiredField)) return desiredField;
  const desiredNorm = normalizeName(desiredField);
  const match = dataKeys.find((key) => normalizeName(key) === desiredNorm);
  return match ?? dataKeys[0] ?? null;
}

export function pickDefaultField(
  tableName: string,
  columns: ColumnRef[],
  categories: ColumnCategory[],
  predicate: (category: ColumnCategory) => boolean
): string | null {
  const idx = categories.findIndex(predicate);
  if (idx >= 0) return columns[idx]?.name ?? null;
  return columns[0]?.name ?? null;
}
