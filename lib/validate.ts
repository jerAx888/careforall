// Validation for everything that crosses a trust boundary: the request from
// the browser and the reply from the AI provider. Hand-written (no runtime
// dependency) so the same code runs in Next.js and in the Node test runner.

import type { Assessment, Guidance, Urgency } from "./types.ts";
import { AGE_RANGES, CONDITIONS, QUESTIONS, RED_FLAGS, SYMPTOMS } from "./catalog.ts";

export const LIMITS = {
  description: 1000,
  shortText: 300,
  aiString: 700,
  aiSummary: 1200,
  aiList: 8,
  bodyBytes: 20_000,
};

export const DISCLAIMER =
  "This is general health information produced with the help of AI. It is not a diagnosis and it is not a substitute for an assessment by a qualified health professional. If you feel very unwell, your symptoms get worse, or you are worried, seek medical care. In an emergency, contact your local emergency service immediately.";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const ids = (list: { id: string }[]) => new Set(list.map((x) => x.id));
const AGE_IDS = ids(AGE_RANGES);
const CONDITION_IDS = ids(CONDITIONS);
const RED_FLAG_IDS = ids(RED_FLAGS);
const SYMPTOM_IDS = ids(SYMPTOMS);
const QUESTION_OPTIONS = new Map(QUESTIONS.map((q) => [q.id, ids(q.options)]));

/** Remove control characters and markup-like characters, collapse whitespace, cap length. */
export function cleanText(input: unknown, max: number): string {
  if (typeof input !== "string") return "";
  return input
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\ufeff]/g, " ")
    .replace(/[<>{}`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function idList(input: unknown, allowed: Set<string>, max: number): string[] | null {
  if (input === undefined) return [];
  if (!Array.isArray(input) || input.length > max) return null;
  const out: string[] = [];
  for (const item of input) {
    if (typeof item !== "string" || !allowed.has(item)) return null;
    if (!out.includes(item)) out.push(item);
  }
  return out;
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Validate the request body. Unknown ids are rejected, free text is cleaned. */
export function parseAssessment(input: unknown): Result<Assessment> {
  if (!isRecord(input)) return { ok: false, error: "Body must be an object." };

  if (typeof input.ageRange !== "string" || !AGE_IDS.has(input.ageRange)) {
    return { ok: false, error: "Please choose an age range." };
  }
  const sex = input.sex ?? "unspecified";
  if (sex !== "female" && sex !== "male" && sex !== "unspecified") {
    return { ok: false, error: "Invalid value for sex." };
  }
  const pregnancy = input.pregnancy ?? "na";
  if (pregnancy !== "yes" && pregnancy !== "no" && pregnancy !== "unsure" && pregnancy !== "na") {
    return { ok: false, error: "Invalid value for pregnancy." };
  }

  const conditions = idList(input.conditions, CONDITION_IDS, CONDITION_IDS.size);
  const redFlags = idList(input.redFlags, RED_FLAG_IDS, RED_FLAG_IDS.size);
  const symptoms = idList(input.symptoms, SYMPTOM_IDS, SYMPTOM_IDS.size);
  if (!conditions || !redFlags || !symptoms) {
    return { ok: false, error: "One of the selections is not recognised." };
  }

  const description = cleanText(input.description, LIMITS.description);
  if (symptoms.length === 0 && description.length === 0 && redFlags.length === 0) {
    return { ok: false, error: "Please select at least one symptom or describe how you feel." };
  }

  const answers: Record<string, string[]> = {};
  if (input.answers !== undefined) {
    if (!isRecord(input.answers)) return { ok: false, error: "Invalid answers." };
    for (const [questionId, value] of Object.entries(input.answers)) {
      const allowed = QUESTION_OPTIONS.get(questionId);
      if (!allowed) return { ok: false, error: "Unknown question in answers." };
      const chosen = idList(value, allowed, allowed.size);
      if (!chosen) return { ok: false, error: "Unknown answer option." };
      answers[questionId] = chosen;
    }
  }

  return {
    ok: true,
    value: {
      ageRange: input.ageRange as Assessment["ageRange"],
      sex,
      // Pregnancy is only meaningful where it is possible.
      pregnancy: sex === "male" ? "na" : pregnancy,
      conditions,
      conditionsOther: cleanText(input.conditionsOther, LIMITS.shortText),
      medications: cleanText(input.medications, LIMITS.shortText),
      redFlags,
      symptoms,
      description,
      answers,
    },
  };
}

// ---------------------------------------------------------------------------
// AI output
// ---------------------------------------------------------------------------

const URGENCY_RANK: Record<Urgency, number> = { routine: 0, urgent: 1, emergency: 2 };

/** A dose-like amount: "500 mg", "2 tablets", "10ml". */
const DOSE = /\b\d+(\.\d+)?\s?(mg|mcg|µg|g|ml|iu|units?|tablets?|pills?|capsules?|drops?|puffs?|teaspoons?|tablespoons?)\b/i;
/** Advice to change prescribed treatment. */
const PRESCRIPTION_CHANGE =
  /\b(stop|start|double|increase|decrease|reduce|skip|halve|change)\b[^.]{0,40}\b(your|the|their)?\s?(prescri\w+|medication|medicine|dose|dosage|insulin|antibiotics?|blood thinner|warfarin|steroids?)\b/i;
/** Language that claims a diagnosis. */
const DIAGNOSIS_CLAIM =
  /\b(you (definitely|certainly|clearly) have|you have been diagnosed|i (can )?diagnose|my diagnosis|the diagnosis is|this is definitely|you are suffering from)\b/i;
/** False reassurance. */
const REASSURANCE =
  /\b(nothing to worry about|no need to see a doctor|you do not need (a doctor|medical care)|you don'?t need (a doctor|medical care)|definitely not serious|certainly not serious|it is not serious|it'?s not serious)\b/i;

function unsafe(text: string): boolean {
  return DOSE.test(text) || PRESCRIPTION_CHANGE.test(text);
}

function aiString(input: unknown, max: number): string | null {
  if (typeof input !== "string") return null;
  const cleaned = cleanText(input, max);
  return cleaned.length > 0 ? cleaned : null;
}

function aiList(input: unknown): string[] | null {
  if (!Array.isArray(input)) return null;
  const out: string[] = [];
  for (const item of input.slice(0, LIMITS.aiList)) {
    const s = aiString(item, LIMITS.aiString);
    if (s) out.push(s);
  }
  return out;
}

/** Pull the first JSON object out of a model reply, tolerating code fences. */
export function extractJson(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("No JSON object in reply.");
  return JSON.parse(raw.slice(start, end + 1));
}

/**
 * Validate the AI reply and make it safe to show:
 * - structure and types must match exactly, or the reply is rejected;
 * - a reply that claims a diagnosis or falsely reassures is rejected;
 * - items that contain doses or advice to change prescriptions are dropped;
 * - the disclaimer is always ours, never the model's.
 */
export function parseGuidance(input: unknown): Result<Guidance> {
  if (!isRecord(input)) return { ok: false, error: "Reply is not an object." };

  const summary = aiString(input.summary, LIMITS.aiSummary);
  const recommended = aiString(input.recommended_care, LIMITS.aiSummary);
  const explanations = aiList(input.possible_explanations);
  const selfCare = aiList(input.self_care);
  const warnings = aiList(input.warning_signs);
  const urgency = input.urgency;

  if (!summary || !recommended || !explanations || !selfCare || !warnings) {
    return { ok: false, error: "Reply is missing required fields." };
  }
  if (urgency !== "emergency" && urgency !== "urgent" && urgency !== "routine") {
    return { ok: false, error: "Reply has an invalid urgency." };
  }
  if (warnings.length === 0) {
    return { ok: false, error: "Reply has no warning signs." };
  }

  const everything = [summary, recommended, ...explanations, ...selfCare, ...warnings].join(" ");
  if (DIAGNOSIS_CLAIM.test(everything)) {
    return { ok: false, error: "Reply claims a diagnosis." };
  }
  if (REASSURANCE.test(everything)) {
    return { ok: false, error: "Reply contains false reassurance." };
  }
  if (unsafe(summary) || unsafe(recommended)) {
    return { ok: false, error: "Reply contains medication dosing or prescription advice." };
  }

  const safeSelfCare = selfCare.filter((item) => !unsafe(item));
  if (safeSelfCare.length < selfCare.length) {
    safeSelfCare.push(
      "For any medicine, follow the instructions on the label or ask a pharmacist or health worker. Do not exceed the stated dose."
    );
  }

  return {
    ok: true,
    value: {
      summary,
      possible_explanations: explanations.filter((item) => !unsafe(item)),
      // Home care is never offered as an alternative to emergency care.
      self_care: urgency === "emergency" ? [] : safeSelfCare,
      warning_signs: warnings.filter((item) => !unsafe(item)),
      recommended_care: recommended,
      urgency,
      disclaimer: DISCLAIMER,
    },
  };
}

/** The safety layer may raise the AI's urgency. It never lowers it. */
export function applyUrgencyFloor(guidance: Guidance, floor: Urgency): Guidance {
  if (URGENCY_RANK[guidance.urgency] >= URGENCY_RANK[floor]) return guidance;
  return { ...guidance, urgency: floor };
}
