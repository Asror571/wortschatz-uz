import crypto from "node:crypto";
import { z } from "zod";

export type LlmProvider = "openai" | "openrouter" | "custom";

export interface LlmJsonOptions<T extends z.ZodTypeAny> {
  schema: T;
  systemPrompt: string;
  userPrompt: string;
  imageDataUrl?: string;
  userKey?: string;
  cacheTtlMs?: number;
  timeoutMs?: number;
  temperature?: number;
  maxTokens?: number;
  rateLimitPerMinute?: number;
}

export interface LlmJsonResult<T> {
  data: T;
  cached: boolean;
  provider: LlmProvider;
  attempts: number;
}

export class LlmRateLimitError extends Error {
  constructor(message = "So‘rovlar limiti oshdi. Birozdan so‘ng qayta urinib ko‘ring.") {
    super(message);
    this.name = "LlmRateLimitError";
  }
}

export class LlmValidationError extends Error {
  constructor(message = "AI javobi kutilgan formatda emas.") {
    super(message);
    this.name = "LlmValidationError";
  }
}

export class LlmUnavailableError extends Error {
  constructor(message = "AI xizmati hozircha sozlanmagan.") {
    super(message);
    this.name = "LlmUnavailableError";
  }
}

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const rateWindows = new Map<string, number[]>();

export function resetLlmClientState() {
  responseCache.clear();
  rateWindows.clear();
}

export function checkRateLimit(userKey: string, maxPerMinute = 20): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const timestamps = (rateWindows.get(userKey) ?? []).filter(
    (t) => t > windowStart,
  );
  if (timestamps.length >= maxPerMinute) {
    rateWindows.set(userKey, timestamps);
    return false;
  }
  timestamps.push(now);
  rateWindows.set(userKey, timestamps);
  return true;
}

function buildCacheKey(parts: string[]): string {
  return crypto.createHash("sha256").update(parts.join("|")).digest("hex");
}

function resolveProviderConfig(): {
  provider: LlmProvider;
  endpoint: string;
  apiKey: string;
  model: string;
} | null {
  if (process.env.LUMMEO_LLM_ENDPOINT && process.env.LUMMEO_LLM_API_KEY) {
    return {
      provider: "custom",
      endpoint: process.env.LUMMEO_LLM_ENDPOINT,
      apiKey: process.env.LUMMEO_LLM_API_KEY,
      model: process.env.LUMMEO_LLM_MODEL ?? "gpt-4o-mini",
    };
  }
  if (process.env.OPENROUTER_API_KEY) {
    return {
      provider: "openrouter",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY,
      model: process.env.LUMMEO_LLM_MODEL ?? "openai/gpt-4o-mini",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      provider: "openai",
      endpoint: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.LUMMEO_LLM_MODEL ?? process.env.LUMMEO_GRADING_MODEL ?? "gpt-4o-mini",
    };
  }
  return null;
}

export type TransportFn = (
  endpoint: string,
  apiKey: string,
  payload: Record<string, unknown>,
  timeoutMs: number,
) => Promise<string>;

const defaultTransport: TransportFn = async (
  endpoint,
  apiKey,
  payload,
  timeoutMs,
) => {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    if (res.status === 429) {
      throw new LlmRateLimitError();
    }
    if (res.status >= 500) {
      throw new LlmUnavailableError(`LLM HTTP ${res.status}`);
    }
    throw new Error(`LLM HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Empty LLM content");
  }
  return content;
};

/**
 * Provider-agnostic JSON-schema LLM caller with:
 * - Per-user sliding-window rate limiting
 * - SHA-256 response caching
 * - Strict Zod schema validation
 * - Automatic 1x retry on malformed JSON or transient error
 */
export async function callLlmJson<T extends z.ZodTypeAny>(
  options: LlmJsonOptions<T>,
  transport: TransportFn = defaultTransport,
): Promise<LlmJsonResult<z.infer<T>>> {
  const userKey = options.userKey ?? "anon";
  const maxPerMin = options.rateLimitPerMinute ?? 20;
  const cacheTtlMs = options.cacheTtlMs ?? 5 * 60_000;
  const timeoutMs = options.timeoutMs ?? 15_000;

  const cacheKey = buildCacheKey([
    options.systemPrompt,
    options.userPrompt,
    options.imageDataUrl ? options.imageDataUrl.slice(0, 128) : "",
  ]);

  const hit = responseCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return {
      data: hit.value as z.infer<T>,
      cached: true,
      provider: "openai",
      attempts: 0,
    };
  }

  if (!checkRateLimit(userKey, maxPerMin)) {
    throw new LlmRateLimitError();
  }

  const config = resolveProviderConfig();
  if (!config && transport === defaultTransport) {
    throw new LlmUnavailableError();
  }

  const endpoint = config?.endpoint ?? "https://mock.llm.local/v1/chat/completions";
  const apiKey = config?.apiKey ?? "test-key";
  const model = config?.model ?? "gpt-4o-mini";
  const provider: LlmProvider = config?.provider ?? "custom";

  const userContent = options.imageDataUrl
    ? [
        { type: "text", text: options.userPrompt },
        { type: "image_url", image_url: { url: options.imageDataUrl } },
      ]
    : options.userPrompt;

  const payload = {
    model,
    temperature: options.temperature ?? 0.2,
    max_tokens: options.maxTokens ?? 550,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: options.systemPrompt },
      { role: "user", content: userContent },
    ],
  };

  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const rawText = await transport(endpoint, apiKey, payload, timeoutMs);
      const parsedJson: unknown = JSON.parse(rawText);
      const validated = options.schema.safeParse(parsedJson);
      if (!validated.success) {
        lastError = validated.error;
        continue;
      }
      responseCache.set(cacheKey, {
        value: validated.data,
        expiresAt: Date.now() + cacheTtlMs,
      });
      return {
        data: validated.data,
        cached: false,
        provider,
        attempts: attempt,
      };
    } catch (err) {
      if (err instanceof LlmRateLimitError || err instanceof LlmUnavailableError) {
        throw err;
      }
      lastError = err;
    }
  }

  throw new LlmValidationError(
    lastError instanceof Error ? lastError.message : "AI javobini tekshirib bo‘lmadi",
  );
}
