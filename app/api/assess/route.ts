import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import type { ApiError, AssessResponse } from "@/lib/types";
import { AiError, generateGuidance, readAiConfig } from "@/lib/ai";
import { RateLimiter, positiveInt } from "@/lib/rateLimit";
import { triage } from "@/lib/triage";
import { LIMITS, parseAssessment } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const perMinute = new RateLimiter(positiveInt(process.env.RATE_LIMIT_PER_MINUTE, 5), MINUTE);
const perDay = new RateLimiter(positiveInt(process.env.RATE_LIMIT_PER_DAY, 30), DAY);
const siteBudget = new RateLimiter(positiveInt(process.env.DAILY_ASSESSMENT_BUDGET, 2000), DAY, 1);

// Visitors are counted by a salted hash of their address. The salt is random
// per server process and never stored, so the hash cannot be traced back.
const salt = randomBytes(16).toString("hex");

function visitorKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(salt + address).digest("hex");
}

function fail(status: number, code: string, message: string, headers?: Record<string, string>) {
  const body: ApiError = { error: { code, message } };
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function ok(body: AssessResponse) {
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}

/** Log an event code only. Request bodies and health details are never logged. */
function logEvent(code: string) {
  console.error(`[assess] ${code}`);
}

export async function POST(request: Request) {
  // Only accept requests made by our own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (origin && host) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      return fail(403, "forbidden", "This request is not allowed.");
    }
    if (originHost !== host) return fail(403, "forbidden", "This request is not allowed.");
  }

  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return fail(415, "unsupported_media_type", "Send the assessment as JSON.");
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return fail(400, "invalid_request", "The request could not be read.");
  }
  if (raw.length > LIMITS.bodyBytes) {
    return fail(413, "too_large", "The assessment is too large. Please shorten your description.");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail(400, "invalid_json", "The request was not valid JSON.");
  }

  const parsed = parseAssessment(json);
  if (!parsed.ok) return fail(400, "invalid_request", parsed.error);
  const assessment = parsed.value;

  // Safety layer first. An emergency is answered here, without the AI and
  // before rate limiting, so emergency guidance can never be held back.
  const safety = triage(assessment);
  if (safety.level === "emergency") {
    return ok({ kind: "emergency", reasons: safety.reasons, crisis: safety.crisis });
  }

  const key = visitorKey(request);
  const minute = perMinute.check(key);
  if (!minute.allowed) {
    return fail(429, "rate_limited", "Too many requests. Please wait a moment and try again.", {
      "Retry-After": String(minute.retryAfterSeconds),
    });
  }
  const day = perDay.check(key);
  if (!day.allowed) {
    return fail(429, "rate_limited", "You have reached today's limit for free checkups. Please try again tomorrow.", {
      "Retry-After": String(day.retryAfterSeconds),
    });
  }

  const config = readAiConfig(process.env);
  if (!config) {
    logEvent("ai_not_configured");
    return fail(503, "ai_not_configured", "The AI service has not been set up on this site yet.");
  }

  if (!siteBudget.check("site").allowed) {
    logEvent("site_budget_reached");
    return fail(
      503,
      "capacity",
      "The free checkup has reached its usage limit for now and is temporarily unavailable. Please try again later."
    );
  }

  try {
    const guidance = await generateGuidance(assessment, safety, config);
    return ok({ kind: "guidance", guidance, safetyNotes: safety.reasons });
  } catch (error) {
    if (error instanceof AiError) {
      logEvent(error.code);
      if (error.code === "timeout") {
        return fail(504, "timeout", "The AI service took too long to answer. Please try again.");
      }
      if (error.code === "provider_busy") {
        return fail(
          503,
          "capacity",
          "The free checkup has reached its usage limit for now and is temporarily unavailable. Please try again later."
        );
      }
      if (error.code === "invalid_output") {
        return fail(
          502,
          "invalid_output",
          "The AI service gave an answer that did not pass our safety checks, so we are not showing it. Please try again."
        );
      }
      return fail(502, "provider_unavailable", "The AI service is unavailable right now. Please try again shortly.");
    }
    logEvent("unexpected_error");
    return fail(500, "server_error", "Something went wrong. Please try again.");
  }
}
