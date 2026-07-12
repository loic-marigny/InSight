import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
DEMO_DATA_DIR = ROOT / "public" / "demo-data"
OUTPUT_FILE = ROOT / "worker" / "d1" / "seed.sql"

TABLES = [
    "locations",
    "locationspec",
    "assets",
    "assetspec",
    "workorders",
]


def sql_literal(value):
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "1" if value else "0"
    if isinstance(value, (int, float)):
        return str(value)
    text = str(value).replace("'", "''")
    return f"'{text}'"


def build_insert_statement(table_name, rows):
    if not rows:
        return ""

    columns = list(rows[0].keys())
    values_sql = []
    for row in rows:
        values = ", ".join(sql_literal(row.get(column)) for column in columns)
        values_sql.append(f"({values})")

    columns_sql = ", ".join(columns)
    return "\n".join(
        [
            f"INSERT INTO {table_name} ({columns_sql})",
            "VALUES",
            ",\n".join(values_sql) + ";",
        ]
    )


def main():
    statements = [
        "PRAGMA foreign_keys = OFF;",
        "DELETE FROM workorders;",
        "DELETE FROM assetspec;",
        "DELETE FROM locationspec;",
        "DELETE FROM assets;",
        "DELETE FROM locations;",
    ]

    for table_name in TABLES:
        input_path = DEMO_DATA_DIR / f"{table_name}.json"
        rows = json.loads(input_path.read_text(encoding="utf-8"))
        statements.append(build_insert_statement(table_name, rows))

    statements.append("PRAGMA foreign_keys = ON;")
    OUTPUT_FILE.write_text("\n\n".join(filter(None, statements)) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
