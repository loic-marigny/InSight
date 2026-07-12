import { describe, expect, it } from "vitest";
import { parseCsvText } from "@/lib/csv-import";

describe("csv import", () => {
  it("parses semicolon-delimited CSV text", () => {
    const csv = "Code Poste;Nom du Poste\nG.CAI;MARQUISE\nFEIGN;LE QUESNOY";
    const parsed = parseCsvText(csv);

    expect(parsed.headers).toEqual(["Code Poste", "Nom du Poste"]);
    expect(parsed.rows).toEqual([
      { "Code Poste": "G.CAI", "Nom du Poste": "MARQUISE" },
      { "Code Poste": "FEIGN", "Nom du Poste": "LE QUESNOY" },
    ]);
  });

  it("supports quoted delimiters", () => {
    const csv = 'Code Poste;Adresse\nG.CAI;"Chemin; de Fruges"';
    const parsed = parseCsvText(csv);

    expect(parsed.rows[0]).toEqual({
      "Code Poste": "G.CAI",
      Adresse: "Chemin; de Fruges",
    });
  });
});
