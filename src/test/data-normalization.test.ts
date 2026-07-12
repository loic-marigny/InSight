import { describe, expect, it } from "vitest";
import {
  getKnownDatasetByFileName,
  matchHeadersToDataset,
  normalizeCellValue,
  normalizeRow,
} from "@/lib/data-normalization";

describe("data normalization", () => {
  it("finds a dataset from its file name", () => {
    expect(getKnownDatasetByFileName("locations.csv")?.key).toBe("locations");
  });

  it("matches source headers to normalized columns", () => {
    const dataset = getKnownDatasetByFileName("assetspec.csv");
    expect(dataset).toBeDefined();
    const matches = matchHeadersToDataset(["asset_id", "spec_value"], dataset!);
    expect(matches[0]?.matchedColumn).toBe("asset_id");
    expect(matches[1]?.matchedColumn).toBe("spec_value");
  });

  it("normalizes primitive values", () => {
    expect(normalizeCellValue("1", "BOOLEAN")).toBe(true);
    expect(normalizeCellValue("0", "BOOLEAN")).toBe(false);
    expect(normalizeCellValue("45", "INT")).toBe(45);
    expect(normalizeCellValue(" Bordeaux ", "TEXT")).toBe("Bordeaux");
  });

  it("normalizes a row against the dataset catalog", () => {
    const dataset = getKnownDatasetByFileName("locationspec.csv");
    expect(dataset).toBeDefined();

    const row = {
      location_id: "12",
      spec_name: "voltage_level_kv",
      spec_value: "225",
      unit: "kV",
      data_type: "number",
      updated_at: "2026-07-12T10:30:00Z",
    };

    expect(normalizeRow(row, dataset!)).toEqual({
      locationspec_id: null,
      location_id: 12,
      spec_name: "voltage_level_kv",
      spec_value: "225",
      unit: "kV",
      data_type: "number",
      updated_at: "2026-07-12T10:30:00Z",
    });
  });
});
