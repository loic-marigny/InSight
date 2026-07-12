import { describe, expect, it } from "vitest";
import { buildJoinedRows } from "@/lib/join-data";

describe("join data", () => {
  const leftRows = [
    { location_id: 1, name: "Line A" },
    { location_id: 2, name: "Line B" },
  ];

  const rightRows = [
    { asset_id: 10, location_id: 1, cost_eur: 100, downtime_hours: 3 },
    { asset_id: 11, location_id: 1, cost_eur: 200, downtime_hours: 5 },
    { asset_id: 12, location_id: 2, cost_eur: 50, downtime_hours: 1 },
  ];

  it("aggregates joined rows with sum", () => {
    const rows = buildJoinedRows(leftRows, rightRows, {
      leftTable: "locations",
      rightTable: "assets",
      leftKey: "location_id",
      rightKey: "location_id",
      xCol: "name",
      yCol: "cost_eur",
      agg: "sum",
      leftColumns: ["location_id", "name"],
      rightColumns: ["location_id", "cost_eur"],
    });

    expect(rows).toEqual([
      { x: "Line A", y: 300 },
      { x: "Line B", y: 50 },
    ]);
  });

  it("aggregates joined rows with count", () => {
    const rows = buildJoinedRows(leftRows, rightRows, {
      leftTable: "locations",
      rightTable: "assets",
      leftKey: "location_id",
      rightKey: "location_id",
      xCol: "name",
      yCol: "asset_id",
      agg: "count",
      leftColumns: ["location_id", "name"],
      rightColumns: ["location_id", "asset_id"],
    });

    expect(rows).toEqual([
      { x: "Line A", y: 2 },
      { x: "Line B", y: 1 },
    ]);
  });
});
