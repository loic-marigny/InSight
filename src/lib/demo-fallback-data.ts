export const fallbackLocationRows = [
  { location_id: 1, parent_location_id: null, name: "North Plant", type: "Plant", status: "ACTIVE" },
  { location_id: 2, parent_location_id: 1, name: "Substation A", type: "Substation", status: "ACTIVE" },
  { location_id: 3, parent_location_id: 1, name: "Warehouse A", type: "Warehouse", status: "MAINTENANCE" },
];

export const fallbackAssetRows = [
  {
    asset_id: 10,
    location_id: 2,
    asset_code: "PMP-001",
    name: "Cooling Pump 1",
    asset_type: "Pump",
    manufacturer: "Grundfos",
    model: "CR-32",
    serial_number: "SN-001",
    installation_date: "2019-03-10",
    status: "RUNNING",
    criticality: "HIGH",
    parent_asset_id: null,
    commissioning_date: "2019-04-01",
    expected_lifetime_years: 15,
    created_at: "2019-03-10T08:00:00Z",
    updated_at: "2026-01-10T08:00:00Z",
  },
  {
    asset_id: 11,
    location_id: 2,
    asset_code: "TRF-002",
    name: "Main Transformer",
    asset_type: "Transformer",
    manufacturer: "ABB",
    model: "TX-500",
    serial_number: "SN-002",
    installation_date: "2015-09-14",
    status: "RUNNING",
    criticality: "CRITICAL",
    parent_asset_id: null,
    commissioning_date: "2015-10-01",
    expected_lifetime_years: 30,
    created_at: "2015-09-14T08:00:00Z",
    updated_at: "2026-02-18T08:00:00Z",
  },
];

export const fallbackLocationSpecRows = [
  {
    locationspec_id: 100,
    location_id: 2,
    spec_name: "voltage_level_kv",
    spec_value: "225",
    unit: "kV",
    data_type: "number",
    updated_at: "2026-01-05T10:00:00Z",
  },
  {
    locationspec_id: 101,
    location_id: 2,
    spec_name: "region",
    spec_value: "North",
    unit: "",
    data_type: "string",
    updated_at: "2026-01-05T10:00:00Z",
  },
];

export const fallbackAssetSpecRows = [
  {
    assetspec_id: 200,
    asset_id: 11,
    spec_name: "power_rating_mva",
    spec_value: "90",
    unit: "MVA",
    data_type: "number",
    updated_at: "2026-01-05T10:00:00Z",
  },
  {
    assetspec_id: 201,
    asset_id: 10,
    spec_name: "flow_rate_m3h",
    spec_value: "180",
    unit: "m3/h",
    data_type: "number",
    updated_at: "2026-01-05T10:00:00Z",
  },
];

export const fallbackWorkOrderRows = [
  {
    workorder_id: 300,
    asset_id: 10,
    workorder_code: "WO-300",
    workorder_type: "Preventive",
    priority: "MEDIUM",
    status: "OPEN",
    opened_at: "2026-06-01T08:00:00Z",
    scheduled_start: "2026-06-03T08:00:00Z",
    started_at: null,
    completed_at: null,
    downtime_hours: 0,
    labor_hours: 4,
    failure_category: "Inspection",
    description: "Quarterly inspection",
    technician_team: "Team A",
    cost_eur: 420,
    created_at: "2026-06-01T08:00:00Z",
    updated_at: "2026-06-01T08:00:00Z",
  },
];

export function getFallbackRows(tableName: string): Record<string, unknown>[] {
  switch (tableName) {
    case "locations":
      return fallbackLocationRows;
    case "assets":
      return fallbackAssetRows;
    case "locationspec":
      return fallbackLocationSpecRows;
    case "assetspec":
      return fallbackAssetSpecRows;
    case "workorders":
      return fallbackWorkOrderRows;
    default:
      return [];
  }
}
