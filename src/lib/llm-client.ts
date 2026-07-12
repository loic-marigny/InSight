import { appEnv } from "@/lib/env";
import type { Table } from "@/lib/schema";

export async function generateSqlFromPrompt(
  prompt: string,
  schema: Table[]
): Promise<{ sql: string; raw: string; isValid: boolean; rows?: Record<string, unknown>[] }> {
  if (!appEnv.apiBaseUrl) {
    throw new Error("Cloudflare API backend is not configured.");
  }

  const response = await fetch(`${appEnv.apiBaseUrl}/api/llm/sql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, schema }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error: ${response.status} ${text}`);
  }

  const payload = (await response.json()) as {
    sql?: string;
    raw?: string;
    isValid?: boolean;
    rows?: Record<string, unknown>[];
  };

  return {
    sql: payload.sql ?? "",
    raw: payload.raw ?? "",
    isValid: Boolean(payload.isValid),
    rows: Array.isArray(payload.rows) ? payload.rows : [],
  };
}
