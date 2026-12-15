// Shared types. This file contains types only so it can be imported with
// `import type` from modules that are executed directly by Node in tests.

export type AgeRange =
  | "under1"
  | "1-4"
  | "5-11"
  | "12-17"
  | "18-39"
  | "40-64"
  | "65plus";

export type Sex = "female" | "male" | "unspecified";
export type Pregnancy = "yes" | "no" | "unsure" | "na";
export type Urgency = "emergency" | "urgent" | "routine";

/** Everything the user tells us. No name, email, phone or address. */
export interface Assessment {
  ageRange: AgeRange;
  sex: Sex;
  pregnancy: Pregnancy;
  /** ids from CONDITIONS */
  conditions: string[];
  conditionsOther: string;
  medications: string;
  /** ids from RED_FLAGS ticked on the first screen */
  redFlags: string[];
  /** ids from SYMPTOMS */
  symptoms: string[];
  description: string;
  /** question id -> selected option ids */
  answers: Record<string, string[]>;
}

export interface TriageResult {
  level: "emergency" | "urgent" | "none";
  /** Plain-language reasons, safe to show to the user. */
  reasons: string[];
  /** True when the emergency relates to self-harm, so the UI can respond with care. */
  crisis: boolean;
}

/** The structured object the AI must return. */
export interface Guidance {
  summary: string;
  possible_explanations: string[];
  self_care: string[];
  warning_signs: string[];
  recommended_care: string;
  urgency: Urgency;
  disclaimer: string;
}

export type AssessResponse =
  | { kind: "emergency"; reasons: string[]; crisis: boolean }
  | {
      kind: "guidance";
      guidance: Guidance;
      /** Reasons the safety layer raised the urgency, if it did. */
      safetyNotes: string[];
    };

export interface ApiError {
  error: { code: string; message: string };
}
