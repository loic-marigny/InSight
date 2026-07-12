import { PROJECT_CONTEXT } from "../../common/llm/project-context";
import {
  buildSqlPrompt,
  enforceSqlRowLimit,
  extractSql,
  sanitizeSql,
  isSafeReadOnlyQuery,
  rewriteSqlForKnownColumns,
  type SqlSchemaTable,
} from "../../common/llm/sql-generation";

interface GenerateSqlRequest {
  prompt: string;
  schema: SqlSchemaTable[];
}

interface GenerateSqlResponse {
  sql: string;
  raw: string;
  isValid: boolean;
  rows?: Record<string, unknown>[];
  meta?: Record<string, unknown>;
}

interface QuotaState {
  date: string;
  total: number;
  byIp: Record<string, number>;
}

interface QuotaConsumeResult {
  allowed: boolean;
  reason?: "daily_limit_reached" | "ip_limit_reached";
  date: string;
  total: number;
  totalLimit: number;
  ip: string;
  ipCount: number;
  ipLimit: number;
  remaining: number;
}

export interface Env {
  AI: Ai;
  QUOTA_LIMITER: DurableObjectNamespace;
  DB?: D1Database;
  AI_MODEL?: string;
  DAILY_LLM_REQUEST_LIMIT?: string;
  DAILY_IP_LLM_REQUEST_LIMIT?: string;
  ALLOWED_ORIGINS?: string;
}

const DEFAULT_MODEL = "@cf/openai/gpt-oss-20b";
const DEFAULT_DAILY_LLM_REQUEST_LIMIT = 30;
const DEFAULT_DAILY_IP_LLM_REQUEST_LIMIT = 8;
const INTERNAL_ORIGIN = "https://internal-quota";
const DEFAULT_ALLOWED_ORIGINS = new Set([
  "http://localhost:8080",
  "http://127.0.0.1:8080",
]);

function getAllowedOrigins(env?: Env): Set<string> {
  const configuredOrigins = env?.ALLOWED_ORIGINS
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (!configuredOrigins?.length) {
    return DEFAULT_ALLOWED_ORIGINS;
  }

  return new Set(configuredOrigins);
}

function isOriginAllowed(request: Request, env?: Env): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  return getAllowedOrigins(env).has(origin);
}

function buildCorsHeaders(request?: Request, env?: Env): Record<string, string> {
  const requestedOrigin = request?.headers.get("Origin");
  const originAllowed = request && requestedOrigin ? isOriginAllowed(request, env) : false;
  const requestedHeaders = request?.headers.get("Access-Control-Request-Headers");

  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": requestedHeaders || "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin, Access-Control-Request-Headers, Access-Control-Request-Method",
  };

  if (originAllowed && requestedOrigin) {
    headers["Access-Control-Allow-Origin"] = requestedOrigin;
  }

  return headers;
}

function json(data: unknown, request?: Request, env?: Env, init?: ResponseInit): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...buildCorsHeaders(request, env),
      ...(init?.headers ?? {}),
    },
  });
}

function empty(request?: Request, env?: Env, init?: ResponseInit): Response {
  return new Response(null, {
    ...init,
    headers: {
      ...buildCorsHeaders(request, env),
      ...(init?.headers ?? {}),
    },
  });
}

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseNonNegativeInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

function getQuotaLimits(env: Env) {
  return {
    totalLimit: parsePositiveInteger(env.DAILY_LLM_REQUEST_LIMIT, DEFAULT_DAILY_LLM_REQUEST_LIMIT),
    ipLimit: parseNonNegativeInteger(env.DAILY_IP_LLM_REQUEST_LIMIT, DEFAULT_DAILY_IP_LLM_REQUEST_LIMIT),
  };
}

function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function getClientIp(request: Request): string {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("x-forwarded-for") || "unknown";
}

function collectTextParts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];

  const record = value as Record<string, unknown>;
  const parts: string[] = [];

  if (typeof record.text === "string") parts.push(record.text);
  if (typeof record.output_text === "string") parts.push(record.output_text);

  if (Array.isArray(record.content)) {
    for (const item of record.content) {
      parts.push(...collectTextParts(item));
    }
  }

  if (Array.isArray(record.choices)) {
    for (const item of record.choices) {
      parts.push(...collectTextParts(item));
    }
  }

  if (Array.isArray(record.output)) {
    for (const item of record.output) {
      parts.push(...collectTextParts(item));
    }
  }

  if ("response" in record) {
    parts.push(...collectTextParts(record.response));
  }

  return parts.map((part) => part.trim()).filter(Boolean);
}

function extractRawModelText(result: unknown): string {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return String(result ?? "");

  const textParts = collectTextParts(result);
  if (textParts.length) {
    return textParts.join("\n");
  }

  try {
    return JSON.stringify(result, null, 2);
  } catch {
    return String(result);
  }
}

async function consumeLlmQuota(request: Request, env: Env): Promise<QuotaConsumeResult> {
  const { totalLimit, ipLimit } = getQuotaLimits(env);
  const ip = getClientIp(request);
  const date = getUtcDateKey();
  const stub = env.QUOTA_LIMITER.get(env.QUOTA_LIMITER.idFromName("llm-daily-quota"));
  const response = await stub.fetch(`${INTERNAL_ORIGIN}/consume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, ip, totalLimit, ipLimit }),
  });

  if (!response.ok) {
    throw new Error(`Quota worker failed with status ${response.status}`);
  }

  return (await response.json()) as QuotaConsumeResult;
}

async function readLlmQuota(env: Env): Promise<QuotaConsumeResult> {
  const { totalLimit, ipLimit } = getQuotaLimits(env);
  const stub = env.QUOTA_LIMITER.get(env.QUOTA_LIMITER.idFromName("llm-daily-quota"));
  const response = await stub.fetch(`${INTERNAL_ORIGIN}/status?date=${encodeURIComponent(getUtcDateKey())}&totalLimit=${totalLimit}&ipLimit=${ipLimit}`);
  if (!response.ok) {
    throw new Error(`Quota status failed with status ${response.status}`);
  }
  return (await response.json()) as QuotaConsumeResult;
}

async function handleGenerateSql(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as Partial<GenerateSqlRequest>;
  const prompt = body.prompt?.trim();
  const schema: SqlSchemaTable[] = Array.isArray(body.schema) ? body.schema : [];

  if (!prompt) {
    return json({ error: "Missing prompt." }, request, env, { status: 400 });
  }

  const quota = await consumeLlmQuota(request, env);
  if (!quota.allowed) {
    return json(
      {
        error: quota.reason === "ip_limit_reached"
          ? "Per-IP daily demo quota reached."
          : "Daily demo quota reached.",
        quota,
      },
      request,
      env,
      { status: 429 }
    );
  }

  const model = env.AI_MODEL || DEFAULT_MODEL;
  const fullPrompt = buildSqlPrompt(PROJECT_CONTEXT, prompt, schema);
  const result = await env.AI.run(model, {
    prompt: fullPrompt,
    max_tokens: 512,
    temperature: 0.1,
  });

  const raw = extractRawModelText(result);
  const sql = enforceSqlRowLimit(rewriteSqlForKnownColumns(sanitizeSql(extractSql(raw)), schema));
  const isValid = isSafeReadOnlyQuery(sql);
  const payload: GenerateSqlResponse = {
    sql,
    raw,
    isValid,
  };

  if (isValid && env.DB) {
    const resultSet = await env.DB.prepare(sql).run<Record<string, unknown>>();
    payload.rows = Array.isArray(resultSet.results) ? resultSet.results : [];
    payload.meta = resultSet.meta;
  }

  return json({ ...payload, quota }, request, env);
}

async function handleExecuteSql(request: Request, env: Env): Promise<Response> {
  return json(
    {
      error: "Direct SQL execution endpoint is disabled. Use POST /api/llm/sql instead.",
    },
    request,
    env,
    { status: 410 }
  );
}

export class LlmQuotaLimiter {
  constructor(private readonly state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/consume") {
      const body = (await request.json()) as {
        date?: string;
        ip?: string;
        totalLimit?: number;
        ipLimit?: number;
      };

      const date = body.date || getUtcDateKey();
      const ip = body.ip || "unknown";
      const totalLimit = body.totalLimit ?? DEFAULT_DAILY_LLM_REQUEST_LIMIT;
      const ipLimit = body.ipLimit ?? DEFAULT_DAILY_IP_LLM_REQUEST_LIMIT;
      const quota = await this.updateQuota(date, ip, totalLimit, ipLimit);
      return json(quota, request, undefined);
    }

    if (request.method === "GET" && url.pathname === "/status") {
      const date = url.searchParams.get("date") || getUtcDateKey();
      const totalLimit = parsePositiveInteger(url.searchParams.get("totalLimit") || undefined, DEFAULT_DAILY_LLM_REQUEST_LIMIT);
      const ipLimit = parseNonNegativeInteger(url.searchParams.get("ipLimit") || undefined, DEFAULT_DAILY_IP_LLM_REQUEST_LIMIT);
      const state = await this.readState(date);

      return json(
        {
          allowed: state.total < totalLimit,
          date,
          total: state.total,
          totalLimit,
          ip: "all",
          ipCount: 0,
          ipLimit,
          remaining: Math.max(totalLimit - state.total, 0),
        } satisfies QuotaConsumeResult,
        request,
        undefined
      );
    }

    return json({ error: "Not found." }, request, undefined, { status: 404 });
  }

  private async readState(date: string): Promise<QuotaState> {
    const stored = await this.state.storage.get<QuotaState>("quota");
    if (stored && stored.date === date) {
      return stored;
    }

    const resetState: QuotaState = {
      date,
      total: 0,
      byIp: {},
    };
    await this.state.storage.put("quota", resetState);
    return resetState;
  }

  private async updateQuota(
    date: string,
    ip: string,
    totalLimit: number,
    ipLimit: number
  ): Promise<QuotaConsumeResult> {
    const current = await this.readState(date);
    const currentIpCount = current.byIp[ip] ?? 0;

    if (current.total >= totalLimit) {
      return {
        allowed: false,
        reason: "daily_limit_reached",
        date,
        total: current.total,
        totalLimit,
        ip,
        ipCount: currentIpCount,
        ipLimit,
        remaining: 0,
      };
    }

    if (ipLimit > 0 && currentIpCount >= ipLimit) {
      return {
        allowed: false,
        reason: "ip_limit_reached",
        date,
        total: current.total,
        totalLimit,
        ip,
        ipCount: currentIpCount,
        ipLimit,
        remaining: Math.max(totalLimit - current.total, 0),
      };
    }

    const next: QuotaState = {
      date,
      total: current.total + 1,
      byIp: {
        ...current.byIp,
        [ip]: currentIpCount + 1,
      },
    };

    await this.state.storage.put("quota", next);

    return {
      allowed: true,
      date,
      total: next.total,
      totalLimit,
      ip,
      ipCount: next.byIp[ip] ?? 0,
      ipLimit,
      remaining: Math.max(totalLimit - next.total, 0),
    };
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      if (!isOriginAllowed(request, env)) {
        return json({ error: "Origin not allowed." }, request, env, { status: 403 });
      }
      return empty(request, env, { status: 200 });
    }

    if (request.headers.get("Origin") && !isOriginAllowed(request, env)) {
      return json({ error: "Origin not allowed." }, request, env, { status: 403 });
    }

    if (request.method === "GET" && url.pathname === "/api/health") {
      try {
        const quota = await readLlmQuota(env);
        const isHealthy = Boolean(env.DB);
        return json(
          {
            ok: isHealthy,
            provider: "cloudflare-workers-ai",
            d1Configured: Boolean(env.DB),
            quota,
          },
          request,
          env,
          { status: isHealthy ? 200 : 503 }
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown quota error";
        return json({ ok: false, provider: "cloudflare-workers-ai", d1Configured: Boolean(env.DB), quotaError: message }, request, env, { status: 503 });
      }
    }

    if (request.method === "POST" && url.pathname === "/api/llm/sql") {
      try {
        return await handleGenerateSql(request, env);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown worker error";
        return json({ error: message }, request, env, { status: 500 });
      }
    }

    if (request.method === "POST" && url.pathname === "/api/sql/query") {
      try {
        return await handleExecuteSql(request, env);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown D1 worker error";
        return json({ error: message }, request, env, { status: 500 });
      }
    }

    return json({ error: "Not found." }, request, env, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
