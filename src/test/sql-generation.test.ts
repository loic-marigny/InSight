import { describe, expect, it } from "vitest";
import {
  extractSql,
  sanitizeSql,
  isSafeReadOnlyQuery,
  rewriteSqlForKnownColumns,
} from "../../common/llm/sql-generation";

describe("sql generation helpers", () => {
  it("extracts SQL from fenced output", () => {
    const raw = '```sql\nselect * from assets;\n```';
    expect(extractSql(raw)).toBe("select * from assets");
  });

  it("sanitizes SQL prefixes and markers", () => {
    const raw = "SQL: select * from assets <|im_end|>";
    expect(sanitizeSql(raw)).toBe("select * from assets");
  });

  it("extracts the final SQL statement from verbose model output", () => {
    const raw = `SELECT query that returns all assets where asset_type = 'PRESS'. We need to use the tables and columns provided.

SELECT * FROM assets WHERE asset_type = 'PRESS' LIMIT 200;

Yes. That is the answer. No explanation. Just the SQL. So final answer: SELECT a.* FROM assets a WHERE a.asset_type = 'PRESS' LIMIT 200;assistantfinalSELECT a.* FROM assets a WHERE a.asset_type = 'PRESS' LIMIT 200;`;

    expect(extractSql(raw)).toBe("SELECT a.* FROM assets a WHERE a.asset_type = 'PRESS' LIMIT 200");
  });

  it("rejects non read-only queries", () => {
    expect(isSafeReadOnlyQuery("delete from assets")).toBe(false);
    expect(isSafeReadOnlyQuery("select * from assets")).toBe(true);
  });

  it("keeps valid SQL unchanged when no heuristic rewrite is applied", () => {
    const schema = [
      { name: "locations", columns: [{ name: "location_id", type: "INT" }] },
      {
        name: "assets",
        columns: [
          { name: "asset_id", type: "INT" },
          { name: "location_id", type: "INT" },
        ],
      },
    ];

    const sql = "select a.asset_id from locations l join assets a on l.location_id = a.location_id";
    expect(rewriteSqlForKnownColumns(sql, schema)).toBe(sql);
  });
});
