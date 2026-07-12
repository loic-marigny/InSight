import type { Table } from "@/lib/schema";

export interface DatasetColumnDefinition {
  sourceName: string;
  normalizedName: string;
  type: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  references?: { table: string; column: string };
}

export interface DatasetDefinition {
  key: string;
  fileName: string;
  columns: DatasetColumnDefinition[];
}

export const datasetCatalog: DatasetDefinition[] = [
  {
    key: "locations",
    fileName: "locations.csv",
    columns: [
      { sourceName: "location_id", normalizedName: "location_id", type: "INT", isPrimaryKey: true },
      {
        sourceName: "parent_location_id",
        normalizedName: "parent_location_id",
        type: "INT",
        isForeignKey: true,
        references: { table: "locations", column: "location_id" },
      },
      { sourceName: "name", normalizedName: "name", type: "TEXT" },
      { sourceName: "type", normalizedName: "type", type: "TEXT" },
      { sourceName: "status", normalizedName: "status", type: "TEXT" },
    ],
  },
  {
    key: "locationspec",
    fileName: "locationspec.csv",
    columns: [
      { sourceName: "locationspec_id", normalizedName: "locationspec_id", type: "INT", isPrimaryKey: true },
      {
        sourceName: "location_id",
        normalizedName: "location_id",
        type: "INT",
        isForeignKey: true,
        references: { table: "locations", column: "location_id" },
      },
      { sourceName: "spec_name", normalizedName: "spec_name", type: "TEXT" },
      { sourceName: "spec_value", normalizedName: "spec_value", type: "TEXT" },
      { sourceName: "unit", normalizedName: "unit", type: "TEXT" },
      { sourceName: "data_type", normalizedName: "data_type", type: "TEXT" },
      { sourceName: "updated_at", normalizedName: "updated_at", type: "TIMESTAMP" },
    ],
  },
  {
    key: "assets",
    fileName: "assets.csv",
    columns: [
      { sourceName: "asset_id", normalizedName: "asset_id", type: "INT", isPrimaryKey: true },
      {
        sourceName: "location_id",
        normalizedName: "location_id",
        type: "INT",
        isForeignKey: true,
        references: { table: "locations", column: "location_id" },
      },
      { sourceName: "asset_code", normalizedName: "asset_code", type: "TEXT" },
      { sourceName: "name", normalizedName: "name", type: "TEXT" },
      { sourceName: "asset_type", normalizedName: "asset_type", type: "TEXT" },
      { sourceName: "manufacturer", normalizedName: "manufacturer", type: "TEXT" },
      { sourceName: "model", normalizedName: "model", type: "TEXT" },
      { sourceName: "serial_number", normalizedName: "serial_number", type: "TEXT" },
      { sourceName: "installation_date", normalizedName: "installation_date", type: "DATE" },
      { sourceName: "status", normalizedName: "status", type: "TEXT" },
      { sourceName: "criticality", normalizedName: "criticality", type: "TEXT" },
      {
        sourceName: "parent_asset_id",
        normalizedName: "parent_asset_id",
        type: "INT",
        isForeignKey: true,
        references: { table: "assets", column: "asset_id" },
      },
      { sourceName: "commissioning_date", normalizedName: "commissioning_date", type: "DATE" },
      { sourceName: "expected_lifetime_years", normalizedName: "expected_lifetime_years", type: "INT" },
      { sourceName: "created_at", normalizedName: "created_at", type: "TIMESTAMP" },
      { sourceName: "updated_at", normalizedName: "updated_at", type: "TIMESTAMP" },
    ],
  },
  {
    key: "assetspec",
    fileName: "assetspec.csv",
    columns: [
      { sourceName: "assetspec_id", normalizedName: "assetspec_id", type: "INT", isPrimaryKey: true },
      {
        sourceName: "asset_id",
        normalizedName: "asset_id",
        type: "INT",
        isForeignKey: true,
        references: { table: "assets", column: "asset_id" },
      },
      { sourceName: "spec_name", normalizedName: "spec_name", type: "TEXT" },
      { sourceName: "spec_value", normalizedName: "spec_value", type: "TEXT" },
      { sourceName: "unit", normalizedName: "unit", type: "TEXT" },
      { sourceName: "data_type", normalizedName: "data_type", type: "TEXT" },
      { sourceName: "updated_at", normalizedName: "updated_at", type: "TIMESTAMP" },
    ],
  },
  {
    key: "workorders",
    fileName: "workorders.csv",
    columns: [
      { sourceName: "workorder_id", normalizedName: "workorder_id", type: "INT", isPrimaryKey: true },
      {
        sourceName: "asset_id",
        normalizedName: "asset_id",
        type: "INT",
        isForeignKey: true,
        references: { table: "assets", column: "asset_id" },
      },
      { sourceName: "workorder_code", normalizedName: "workorder_code", type: "TEXT" },
      { sourceName: "workorder_type", normalizedName: "workorder_type", type: "TEXT" },
      { sourceName: "priority", normalizedName: "priority", type: "TEXT" },
      { sourceName: "status", normalizedName: "status", type: "TEXT" },
      { sourceName: "opened_at", normalizedName: "opened_at", type: "TIMESTAMP" },
      { sourceName: "scheduled_start", normalizedName: "scheduled_start", type: "TIMESTAMP" },
      { sourceName: "started_at", normalizedName: "started_at", type: "TIMESTAMP" },
      { sourceName: "completed_at", normalizedName: "completed_at", type: "TIMESTAMP" },
      { sourceName: "downtime_hours", normalizedName: "downtime_hours", type: "NUMERIC" },
      { sourceName: "labor_hours", normalizedName: "labor_hours", type: "NUMERIC" },
      { sourceName: "failure_category", normalizedName: "failure_category", type: "TEXT" },
      { sourceName: "description", normalizedName: "description", type: "TEXT" },
      { sourceName: "technician_team", normalizedName: "technician_team", type: "TEXT" },
      { sourceName: "cost_eur", normalizedName: "cost_eur", type: "NUMERIC" },
      { sourceName: "created_at", normalizedName: "created_at", type: "TIMESTAMP" },
      { sourceName: "updated_at", normalizedName: "updated_at", type: "TIMESTAMP" },
    ],
  },
];

export const canonicalSchema: Table[] = datasetCatalog.map((dataset) => ({
  name: dataset.key,
  columns: dataset.columns.map((column) => ({
    name: column.normalizedName,
    type: column.type,
    isPrimaryKey: column.isPrimaryKey,
    isForeignKey: column.isForeignKey,
    references: column.references,
  })),
}));
