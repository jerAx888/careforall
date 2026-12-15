// Holds the latest result for the results page. Kept in memory and mirrored
// to sessionStorage (this tab only, cleared when the tab closes) so a page
// refresh does not lose the report. Nothing is sent anywhere from here.

import type { Assessment, AssessResponse } from "./types.ts";
import { STORAGE } from "./site.ts";

export interface StoredResult {
  response: Extract<AssessResponse, { kind: "guidance" }>;
  assessment: Assessment;
  createdAt: string;
}

let memory: StoredResult | null = null;

export function saveResult(result: StoredResult): void {
  memory = result;
  try {
    sessionStorage.setItem(STORAGE.result, JSON.stringify(result));
  } catch {
    // Storage can be unavailable (private mode, quota). Memory still works.
  }
}

export function loadResult(): StoredResult | null {
  if (memory) return memory;
  try {
    const raw = sessionStorage.getItem(STORAGE.result);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredResult;
    if (parsed?.response?.kind === "guidance" && parsed.assessment) {
      memory = parsed;
      return parsed;
    }
  } catch {
    // Ignore unreadable storage.
  }
  return null;
}

export function clearAll(): void {
  memory = null;
  try {
    sessionStorage.removeItem(STORAGE.result);
    sessionStorage.removeItem(STORAGE.draft);
  } catch {
    // Nothing to clear.
  }
}
