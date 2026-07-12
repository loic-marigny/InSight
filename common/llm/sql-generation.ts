export interface SqlSchemaColumn {
  name: string;
  type: string;
}

export interface SqlSchemaTable {
  name: string;
  columns: SqlSchemaColumn[];
}

export interface GenerateSqlResult {
  sql: string;
  raw: string;
  isValid: boolean;
}

const MAX_SQL_ROWS = 200;

export function buildSchemaHint(schema: SqlSchemaTable[]): string {
  if (!schema.length) return "No schema available.";
  return schema.map((table) => `${table.name}(${table.columns.map((col) => col.name).join(", ")})`).join("\n");
}

export function buildSqlPrompt(projectContext: string, userPrompt: string, schema: SqlSchemaTable[]): string {
  return [
    "You are a SQL generator. Return ONLY a single SELECT query (or a WITH ... SELECT).",
    "No explanations, no markdown, no code fences.",
    "Only use the tables and columns provided.",
    "Always limit results to 200 rows unless the user asks for fewer.",
    "If you output anything other than SQL, the response is invalid.",
    "",
    "Project context:",
    projectContext.trim(),
    "",
    "Schema (live):",
    buildSchemaHint(schema),
    "",
    "User request:",
    userPrompt,
    "SQL:",
  ].join("\n");
}

function isLikelySqlStatement(candidate: string): boolean {
  const normalized = candidate.trim().replace(/;$/, "").trim().toLowerCase();
  if (!/^(select|with)\b/.test(normalized)) return false;
  if (!/\bfrom\b/.test(normalized)) return false;
  if (/\bselect\s+query\b/.test(normalized)) return false;
  if (/\b(we need|user request|final answer|the answer|explanation|so we can|that is the answer)\b/.test(normalized)) {
    return false;
  }
  return true;
}

export function extractSql(text: string): string {
  const fenced = text.match(/```(?:sql)?\s*([\s\S]*?)```/i);
  const raw = (fenced ? fenced[1] : text)
    .replace(/assistantfinal/gi, "\n")
    .trim();

  const lineCandidates: string[] = [];
  const lines = raw.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const current = lines[index]?.trim() ?? "";
    if (!/^(?:sql:\s*)?(?:select\s+(?!query\b)|with\b)/i.test(current)) continue;

    const candidateLines = [current.replace(/^sql:\s*/i, "")];
    let endIndex = index;

    while (endIndex + 1 < lines.length) {
      const nextLine = lines[endIndex + 1]?.trim() ?? "";
      if (!nextLine) break;
      candidateLines.push(nextLine);
      endIndex += 1;
      if (/[;)]\s*$/.test(nextLine)) break;
    }

    const candidate = candidateLines.join(" ").trim();
    if (isLikelySqlStatement(candidate)) {
      lineCandidates.push(candidate);
    }
    index = endIndex;
  }

  const preferredCandidate = lineCandidates.at(-1);
  if (preferredCandidate) {
    return preferredCandidate.replace(/;$/, "").trim();
  }

  const match = raw.match(/\b(select|with)\b[\s\S]*$/i);
  if (!match) return raw;
  const candidate = match[0];
  const first = candidate.split(";")[0] || candidate;
  return first.trim();
}

export function sanitizeSql(sql: string): string {
  let cleaned = sql.replace(/\uFEFF/g, "").trim();
  cleaned = cleaned.replace(/^sql\s*:\s*/i, "");
  cleaned = cleaned.replace(/<\|im_end\|>/gi, "");
  cleaned = cleaned.replace(/assistantfinal/gi, "");
  const match = cleaned.match(/\b(select|with)\b[\s\S]*$/i);
  if (match) cleaned = match[0];
  return cleaned.trim();
}

export function isSafeReadOnlyQuery(sql: string): boolean {
  const cleaned = sql.trim().replace(/;$/, "").trim();
  if (!/^\s*(select|with)\b/i.test(cleaned)) return false;
  if (cleaned.includes(";")) return false;
  if (/--|\/\*/.test(cleaned)) return false;
  return !/\b(insert|update|delete|drop|alter|truncate|grant|revoke|create|pragma|attach|detach|vacuum|reindex|analyze)\b/i.test(cleaned);
}

export function rewriteSqlForKnownColumns(sql: string, schema: SqlSchemaTable[]): string {
  void schema;
  return sql;
}

export function enforceSqlRowLimit(sql: string, maxRows = MAX_SQL_ROWS): string {
  const cleaned = sql.trim().replace(/;$/, "").trim();
  const limitMatch = cleaned.match(/\blimit\s+(\d+)(\s+offset\s+\d+)?\s*$/i);

  if (!limitMatch) {
    return `${cleaned} LIMIT ${maxRows}`;
  }

  const currentLimit = Number(limitMatch[1]);
  if (!Number.isFinite(currentLimit) || currentLimit <= maxRows) {
    return cleaned;
  }

  const offsetClause = limitMatch[2] ?? "";
  return cleaned.replace(/\blimit\s+\d+(\s+offset\s+\d+)?\s*$/i, `LIMIT ${maxRows}${offsetClause}`);
}
