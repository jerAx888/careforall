// AI provider client. Server-side only: it reads the API key from the
// environment and must never be imported from a client component.
//
// Two wire formats are supported, which covers most providers:
//   - "anthropic"          Anthropic Messages API
//   - "openai-compatible"  any endpoint that implements /chat/completions

import type { Assessment, Guidance, TriageResult } from "./types.ts";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt.ts";
import { applyUrgencyFloor, extractJson, parseGuidance } from "./validate.ts";

export interface AiConfig {
  provider: "anthropic" | "openai-compatible";
  apiKey: string;
  model: string;
  baseUrl: string;
  timeoutMs: number;
  jsonMode: boolean;
}

export type AiErrorCode = "timeout" | "provider_unavailable" | "provider_busy" | "invalid_output";

export class AiError extends Error {
  code: AiErrorCode;
  constructor(code: AiErrorCode, message: string) {
    super(message);
    this.name = "AiError";
    this.code = code;
  }
}

type Env = Record<string, string | undefined>;

/** Returns null when the AI integration has not been configured. */
export function readAiConfig(env: Env): AiConfig | null {
  const apiKey = env.AI_API_KEY?.trim();
  const model = env.AI_MODEL?.trim();
  if (!apiKey || !model) return null;

  const provider = env.AI_PROVIDER?.trim() === "anthropic" ? "anthropic" : "openai-compatible";
  const defaultBase =
    provider === "anthropic" ? "https://api.anthropic.com/v1" : "https://api.openai.com/v1";
  const timeout = Number(env.AI_TIMEOUT_MS);

  return {
    provider,
    apiKey,
    model,
    baseUrl: (env.AI_BASE_URL?.trim() || defaultBase).replace(/\/+$/, ""),
    timeoutMs: Number.isFinite(timeout) && timeout >= 1000 ? timeout : 25_000,
    jsonMode: env.AI_JSON_MODE?.trim() !== "false",
  };
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

async function callProvider(
  config: AiConfig,
  userMessage: string,
  fetchImpl: FetchLike
): Promise<string> {
  let url: string;
  let headers: Record<string, string>;
  let body: unknown;

  if (config.provider === "anthropic") {
    url = `${config.baseUrl}/messages`;
    headers = {
      "content-type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01",
    };
    body = {
      model: config.model,
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    };
  } else {
    url = `${config.baseUrl}/chat/completions`;
    headers = {
      "content-type": "application/json",
      authorization: `Bearer ${config.apiKey}`,
    };
    body = {
      model: config.model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      ...(config.jsonMode ? { response_format: { type: "json_object" } } : {}),
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new AiError("timeout", "The AI provider did not answer in time.");
    }
    // Do not include the underlying error: it can echo request details.
    throw new AiError("provider_unavailable", "Could not reach the AI provider.");
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 429) {
    throw new AiError("provider_busy", "The AI provider's usage limit has been reached.");
  }
  if (!response.ok) {
    throw new AiError("provider_unavailable", `The AI provider returned status ${response.status}.`);
  }

  let data: any;
  try {
    data = await response.json();
  } catch {
    throw new AiError("invalid_output", "The AI provider returned a reply that is not JSON.");
  }

  const text =
    config.provider === "anthropic"
      ? Array.isArray(data?.content)
        ? data.content
            .filter((part: any) => part?.type === "text" && typeof part.text === "string")
            .map((part: any) => part.text)
            .join("")
        : ""
      : data?.choices?.[0]?.message?.content;

  if (typeof text !== "string" || text.trim() === "") {
    throw new AiError("invalid_output", "The AI provider returned an empty reply.");
  }
  return text;
}

/**
 * Ask the provider for guidance and return it only if it passes validation.
 * One retry is made when the reply is malformed or fails a safety check.
 * Callers must run triage first: this function is never used for emergencies.
 */
export async function generateGuidance(
  assessment: Assessment,
  triage: TriageResult,
  config: AiConfig,
  fetchImpl: FetchLike = fetch
): Promise<Guidance> {
  const userMessage = buildUserMessage(assessment, triage);
  let lastError: AiError = new AiError("invalid_output", "No reply.");

  for (let attempt = 0; attempt < 2; attempt++) {
    let raw: string;
    try {
      raw = await callProvider(config, userMessage, fetchImpl);
    } catch (error) {
      if (error instanceof AiError && error.code === "invalid_output") {
        lastError = error;
        continue;
      }
      throw error;
    }

    let parsed: unknown;
    try {
      parsed = extractJson(raw);
    } catch {
      lastError = new AiError("invalid_output", "The AI reply was not valid JSON.");
      continue;
    }

    const result = parseGuidance(parsed);
    if (!result.ok) {
      lastError = new AiError("invalid_output", result.error);
      continue;
    }
    return applyUrgencyFloor(result.value, triage.level === "urgent" ? "urgent" : "routine");
  }

  throw lastError;
}
