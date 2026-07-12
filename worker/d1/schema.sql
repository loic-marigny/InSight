PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS locations (
  location_id INTEGER PRIMARY KEY,
  parent_location_id INTEGER REFERENCES locations(location_id),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS locationspec (
  locationspec_id INTEGER PRIMARY KEY,
  location_id INTEGER NOT NULL REFERENCES locations(location_id),
  spec_name TEXT NOT NULL,
  spec_value TEXT,
  unit TEXT,
  data_type TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assets (
  asset_id INTEGER PRIMARY KEY,
  location_id INTEGER NOT NULL REFERENCES locations(location_id),
  asset_code TEXT NOT NULL,
  name TEXT NOT NULL,
  asset_type TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  model TEXT,
  serial_number TEXT,
  installation_date TEXT,
  status TEXT NOT NULL,
  criticality TEXT NOT NULL,
  parent_asset_id INTEGER REFERENCES assets(asset_id),
  commissioning_date TEXT,
  expected_lifetime_years INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assetspec (
  assetspec_id INTEGER PRIMARY KEY,
  asset_id INTEGER NOT NULL REFERENCES assets(asset_id),
  spec_name TEXT NOT NULL,
  spec_value TEXT,
  unit TEXT,
  data_type TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workorders (
  workorder_id INTEGER PRIMARY KEY,
  asset_id INTEGER NOT NULL REFERENCES assets(asset_id),
  workorder_code TEXT NOT NULL,
  workorder_type TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  opened_at TEXT NOT NULL,
  scheduled_start TEXT,
  started_at TEXT,
  completed_at TEXT,
  downtime_hours REAL,
  labor_hours REAL,
  failure_category TEXT NOT NULL,
  description TEXT NOT NULL,
  technician_team TEXT NOT NULL,
  cost_eur REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assets_location_id ON assets(location_id);
CREATE INDEX IF NOT EXISTS idx_assets_parent_asset_id ON assets(parent_asset_id);
CREATE INDEX IF NOT EXISTS idx_locations_parent_location_id ON locations(parent_location_id);
CREATE INDEX IF NOT EXISTS idx_locationspec_location_id ON locationspec(location_id);
CREATE INDEX IF NOT EXISTS idx_locationspec_spec_name ON locationspec(spec_name);
CREATE INDEX IF NOT EXISTS idx_assetspec_asset_id ON assetspec(asset_id);
CREATE INDEX IF NOT EXISTS idx_assetspec_spec_name ON assetspec(spec_name);
CREATE INDEX IF NOT EXISTS idx_workorders_asset_id ON workorders(asset_id);
CREATE INDEX IF NOT EXISTS idx_workorders_status ON workorders(status);
CREATE INDEX IF NOT EXISTS idx_workorders_priority ON workorders(priority);
CREATE INDEX IF NOT EXISTS idx_workorders_type ON workorders(workorder_type);
