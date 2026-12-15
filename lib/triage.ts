// Deterministic safety layer. It runs in the browser while the user answers
// and again on the server BEFORE any AI call. It is rule-based on purpose:
// an emergency must never depend on a language model being available or right.
//
// Rules here only ever raise urgency. There is no score and no rule that
// declares a person "safe".

import type { Assessment, TriageResult } from "./types.ts";
import { QUESTIONS, RED_FLAGS, questionsFor } from "./catalog.ts";

interface TextRule {
  pattern: RegExp;
  reason: string;
  crisis?: boolean;
}

// Phrases in the free-text description that stop the assessment.
const TEXT_RULES: TextRule[] = [
  {
    pattern:
      /\b(can'?t|cannot|can not|unable to|struggling to|hard to|difficult to) (breathe|breath|catch (my|his|her|their) breath)\b|\b(gasping|choking|suffocating)\b/,
    reason: "You described serious difficulty breathing.",
  },
  {
    pattern: /\b(blue|grey|gray) (lips|face|fingers)\b|\blips (are|is|turning|turned|look) (blue|grey|gray)\b/,
    reason: "You described blue or grey lips, a sign of low oxygen.",
  },
  {
    pattern:
      /\b(crushing|squeezing|severe|intense|terrible|unbearable) (chest )?(pain|pressure|tightness) (in|on) (my|the|his|her) chest\b|\b(crushing|squeezing|severe|intense|terrible|unbearable) chest (pain|pressure|tightness)\b|\bheart attack\b/,
    reason: "You described severe chest pain.",
  },
  {
    pattern:
      /\bstroke\b|\b(face|mouth) (is |was )?(drooping|droopy|dropped|sagging)\b|\bslurr(ed|ing) (speech|words)\b|\b(can'?t|cannot|unable to) (speak|talk|move (my|his|her) (arm|leg|face))\b/,
    reason: "You described possible signs of a stroke.",
  },
  {
    pattern:
      /\b(unconscious|unresponsive|passed out|collapsed|won'?t wake|not waking|can'?t wake|cannot wake)\b/,
    reason: "You described someone who is unconscious or cannot be woken.",
  },
  {
    pattern: /\b(seizure|seizures|convulsion|convulsions|convulsing|fitting)\b/,
    reason: "You described a seizure.",
  },
  {
    pattern:
      /\b(bleeding (heavily|a lot|badly|won'?t stop|will not stop|profusely)|heavy bleeding|severe bleeding|lot of blood|(coughing|vomiting|throwing) up blood|vomit(ed|ing)? blood)\b/,
    reason: "You described serious bleeding.",
  },
  {
    pattern:
      /\b(anaphyla\w*|throat (is |was )?(closing|swelling|swollen|tight)|(tongue|lips|face) (is |are |was )?(swelling|swollen))\b/,
    reason: "You described possible signs of a severe allergic reaction.",
  },
  {
    pattern: /\b(overdose|overdosed|poison(ed|ing)?|swallowed (bleach|chemicals?|batter(y|ies)))\b/,
    reason: "You described a possible poisoning or overdose.",
  },
  {
    pattern: /\b(worst headache|thunderclap)\b|\bsudden(ly)? (severe )?confus(ed|ion)\b/,
    reason: "You described a sudden severe headache or confusion.",
  },
  {
    pattern:
      /\b(suicid\w*|kill (myself|himself|herself|themselves)|end (my|his|her) life|ending (my|it all)|want to die|wants to die|better off dead|self[- ]?harm\w*|hurt(ing)? myself|harm(ing)? myself)\b/,
    reason: "Your safety matters most right now.",
    crisis: true,
  },
];

const NEGATION = /\b(no|not|never|without|denies|deny|don'?t have|doesn'?t have|didn'?t have|haven'?t had|hasn'?t had)\s+(?:\w+\s+){0,2}$/;

/**
 * Scan free text for emergency phrases. A phrase directly preceded by a
 * negation ("no chest pain") is skipped. Self-harm phrases are never skipped.
 */
export function scanText(text: string): { reasons: string[]; crisis: boolean } {
  const lower = text.toLowerCase().replace(/[‘’]/g, "'");
  const reasons: string[] = [];
  let crisis = false;
  for (const rule of TEXT_RULES) {
    const match = rule.pattern.exec(lower);
    if (!match) continue;
    if (!rule.crisis) {
      const before = lower.slice(Math.max(0, match.index - 40), match.index);
      if (NEGATION.test(before)) continue;
    }
    reasons.push(rule.reason);
    if (rule.crisis) crisis = true;
  }
  return { reasons, crisis };
}

function has(list: string[], ...ids: string[]): boolean {
  return ids.some((id) => list.includes(id));
}

/** Groups for whom ordinary symptoms deserve prompt professional assessment. */
function riskGroupReasons(a: Assessment): string[] {
  const s = a.symptoms;
  const reasons: string[] = [];

  if (a.ageRange === "under1" && has(s, "fever", "vomiting", "diarrhea", "breathing", "rash", "cough")) {
    reasons.push("Babies under 1 year can become unwell quickly and should be assessed promptly.");
  }
  if (a.ageRange === "1-4" && has(s, "breathing", "fever", "vomiting", "diarrhea")) {
    reasons.push("Young children with these symptoms should be assessed promptly.");
  }
  if (
    a.pregnancy === "yes" &&
    has(s, "abdominal", "headache", "fever", "vomiting", "dizziness", "chest", "breathing")
  ) {
    reasons.push("These symptoms during pregnancy should be assessed promptly.");
  }
  if (a.ageRange === "65plus" && has(s, "chest", "breathing", "dizziness", "fever", "abdominal")) {
    reasons.push("For adults aged 65 or older, these symptoms should be assessed promptly.");
  }
  if (has(a.conditions, "immune") && has(s, "fever", "cough", "breathing", "rash")) {
    reasons.push(
      "With a weakened immune system, signs of infection should be assessed promptly."
    );
  }
  if (has(a.conditions, "heart", "lung") && has(s, "chest", "breathing")) {
    reasons.push(
      "With a heart or lung condition, chest or breathing symptoms should be assessed promptly."
    );
  }
  if (has(a.conditions, "diabetes") && has(s, "vomiting", "diarrhea", "fever")) {
    reasons.push("With diabetes, vomiting, diarrhea or fever should be assessed promptly.");
  }
  if (has(a.conditions, "kidney") && has(s, "vomiting", "diarrhea")) {
    reasons.push("With kidney disease, vomiting or diarrhea should be assessed promptly.");
  }
  if (has(s, "chest") && has([a.ageRange], "40-64", "65plus")) {
    reasons.push("Chest discomfort in adults aged 40 or older should be assessed promptly.");
  }
  if (has(s, "chest") && has([a.ageRange], "under1", "1-4", "5-11")) {
    reasons.push("Chest discomfort in a child should be assessed promptly.");
  }
  return reasons;
}

export function triage(a: Assessment): TriageResult {
  const emergency: string[] = [];
  const urgent: string[] = [];
  let crisis = false;

  // 1. Warning signs ticked on the first screen.
  for (const flag of RED_FLAGS) {
    if (a.redFlags.includes(flag.id)) {
      emergency.push(flag.reason ?? flag.label);
      if (flag.crisis) crisis = true;
    }
  }

  // 2. Flagged answers to follow-up questions. Only questions that actually
  //    apply to this person are read, so a stale or forged answer to a
  //    question that was never asked cannot change the outcome.
  const applicable = new Set(questionsFor(a.symptoms, a.ageRange).map((q) => q.id));
  for (const q of QUESTIONS) {
    if (!applicable.has(q.id)) continue;
    const chosen = a.answers[q.id] ?? [];
    for (const option of q.options) {
      if (!option.flag || !chosen.includes(option.id)) continue;
      const reason = option.reason ?? option.label;
      if (option.flag === "emergency") {
        emergency.push(reason);
        if (option.crisis) crisis = true;
      } else {
        urgent.push(reason);
      }
    }
  }

  // 3. Free text, including the optional fields.
  const text = [a.description, a.conditionsOther, a.medications].join(" . ");
  const scanned = scanText(text);
  emergency.push(...scanned.reasons);
  if (scanned.crisis) crisis = true;

  // 4. Higher-risk groups.
  urgent.push(...riskGroupReasons(a));

  const unique = (list: string[]) => Array.from(new Set(list));
  if (emergency.length > 0) {
    return { level: "emergency", reasons: unique(emergency), crisis };
  }
  if (urgent.length > 0) {
    return { level: "urgent", reasons: unique(urgent), crisis: false };
  }
  return { level: "none", reasons: [], crisis: false };
}
