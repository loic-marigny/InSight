export interface Relationship {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
}

export const relationships: Relationship[] = [
  { fromTable: "locations", fromColumn: "location_id", toTable: "assets", toColumn: "location_id" },
  { fromTable: "locations", fromColumn: "location_id", toTable: "locationspec", toColumn: "location_id" },
  { fromTable: "assets", fromColumn: "asset_id", toTable: "assetspec", toColumn: "asset_id" },
  { fromTable: "assets", fromColumn: "asset_id", toTable: "workorders", toColumn: "asset_id" },
];
