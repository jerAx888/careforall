"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { AgeRange, ApiError, Assessment, AssessResponse, TriageResult } from "@/lib/types";
import type { FlagOption, Question } from "@/lib/catalog";
import {
  AGE_RANGES,
  CONDITIONS,
  NONE,
  PREGNANCY,
  QUESTIONS,
  RED_FLAGS,
  SEXES,
  SYMPTOMS,
  labelOf,
  questionsFor,
} from "@/lib/catalog";
import { triage } from "@/lib/triage";
import { saveResult } from "@/lib/resultStore";
import { STORAGE } from "@/lib/site";
import EmergencyScreen from "./EmergencyScreen";

type Draft = Omit<Assessment, "ageRange"> & { ageRange: AgeRange | "" };
type Step = "safety" | "basics" | "symptoms" | "followups" | "review";

const STEPS: { id: Step; label: string }[] = [
  { id: "safety", label: "Safety check" },
  { id: "basics", label: "About you" },
  { id: "symptoms", label: "Symptoms" },
  { id: "followups", label: "A few questions" },
  { id: "review", label: "Review" },
];

const EMPTY: Draft = {
  ageRange: "",
  sex: "unspecified",
  pregnancy: "na",
  conditions: [],
  conditionsOther: "",
  medications: "",
  redFlags: [],
  symptoms: [],
  description: "",
  answers: {},
};

const PREGNANCY_AGES = ["12-17", "18-39", "40-64"];

function toAssessment(draft: Draft): Assessment {
  // Before an age is chosen the age-based rules simply do not apply.
  return { ...draft, ageRange: draft.ageRange || "18-39" };
}

/** Remove every selection that counts as an emergency sign, so the person can start that part again. */
function withoutEmergencySelections(draft: Draft): Draft {
  const answers: Record<string, string[]> = {};
  for (const [questionId, chosen] of Object.entries(draft.answers)) {
    const question = QUESTIONS.find((q) => q.id === questionId);
    answers[questionId] = chosen.filter(
      (id) => question?.options.find((o) => o.id === id)?.flag !== "emergency"
    );
  }
  return { ...draft, redFlags: [], answers };
}

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export default function CheckupWizard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [step, setStep] = useState<Step>("safety");
  const [qIndex, setQIndex] = useState(0);
  const [emergency, setEmergency] = useState<TriageResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Restore answers kept in this tab, for example after a failed request.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE.draft);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && typeof saved === "object" && saved.draft) {
          // Emergency selections are never carried over from an earlier visit to this page.
          setDraft(withoutEmergencySelections({ ...EMPTY, ...saved.draft }));
          if (STEPS.some((s) => s.id === saved.step)) setStep(saved.step);
          if (Number.isInteger(saved.qIndex) && saved.qIndex >= 0) setQIndex(saved.qIndex);
        }
      }
    } catch {
      // Start fresh if storage is unavailable or unreadable.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(STORAGE.draft, JSON.stringify({ draft, step, qIndex }));
    } catch {
      // Answers stay in memory for this visit.
    }
  }, [ready, draft, step, qIndex]);

  const questions = useMemo(
    () => (draft.ageRange ? questionsFor(draft.symptoms, draft.ageRange) : []),
    [draft.symptoms, draft.ageRange]
  );
  const currentIndex = Math.min(qIndex, Math.max(0, questions.length - 1));
  const question: Question | undefined = questions[currentIndex];

  // Move keyboard and screen-reader focus to the new heading on each screen.
  useEffect(() => {
    if (!ready) return;
    const target = emergency ? document.getElementById("emergency-title") : headingRef.current;
    target?.focus();
    window.scrollTo({ top: 0 });
  }, [ready, step, currentIndex, emergency]);

  /** Runs the safety rules. Returns true when the assessment must stop. */
  function stopIfEmergency(next: Draft): boolean {
    const result = triage(toAssessment(next));
    if (result.level === "emergency") {
      setEmergency(result);
      return true;
    }
    return false;
  }

  function go(next: Step) {
    setError("");
    setStep(next);
  }

  function update(patch: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...patch }));
  }

  function toggleRedFlag(id: string) {
    const next = { ...draft, redFlags: toggle(draft.redFlags, id) };
    setDraft(next);
    stopIfEmergency(next);
  }

  function answer(q: Question, optionId: string) {
    const current = draft.answers[q.id] ?? [];
    let chosen: string[];
    if (q.type === "single") {
      chosen = [optionId];
    } else if (optionId === NONE) {
      chosen = current.includes(NONE) ? [] : [NONE];
    } else {
      chosen = toggle(current.filter((x) => x !== NONE), optionId);
    }
    const next = { ...draft, answers: { ...draft.answers, [q.id]: chosen } };
    setDraft(next);
    stopIfEmergency(next);
  }

  const showPregnancy = draft.sex !== "male" && PREGNANCY_AGES.includes(draft.ageRange);

  function continueFromBasics() {
    if (!draft.ageRange) {
      setError("Please choose an age range so the guidance fits the person.");
      return;
    }
    const next = { ...draft, pregnancy: showPregnancy ? draft.pregnancy : ("na" as const) };
    setDraft(next);
    if (stopIfEmergency(next)) return;
    go("symptoms");
  }

  function continueFromSymptoms() {
    const described = draft.description.trim().length > 0;
    if (draft.symptoms.length === 0 && !described) {
      setError("Please select at least one symptom, or describe how you feel.");
      return;
    }
    if (draft.symptoms.length === 1 && draft.symptoms[0] === "other" && !described) {
      setError("Please describe what you are experiencing in the box below.");
      return;
    }
    if (stopIfEmergency(draft)) return;
    setQIndex(0);
    go("followups");
  }

  function nextQuestion() {
    if (currentIndex < questions.length - 1) setQIndex(currentIndex + 1);
    else go("review");
  }

  function previousQuestion() {
    if (currentIndex > 0) setQIndex(currentIndex - 1);
    else go("symptoms");
  }

  async function submit() {
    setError("");
    if (stopIfEmergency(draft)) return;
    setLoading(true);
    try {
      const assessment = toAssessment(draft);
      const response = await fetch("/api/assess", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(assessment),
      });
      const data = (await response.json().catch(() => null)) as AssessResponse | ApiError | null;

      if (!response.ok || !data || "error" in data) {
        const message = data && "error" in data ? data.error.message : "";
        setError(message || "Something went wrong. Your answers are still here. Please try again.");
        return;
      }
      if (data.kind === "emergency") {
        setEmergency({ level: "emergency", reasons: data.reasons, crisis: data.crisis });
        return;
      }
      saveResult({ response: data, assessment, createdAt: new Date().toISOString() });
      router.push("/results");
    } catch {
      setError(
        "We could not reach CareForAll. Check your connection and try again. Your answers are still here."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <div className="card" aria-busy="true">
        <p>Loading the checkup…</p>
      </div>
    );
  }

  if (emergency) {
    return (
      <EmergencyScreen
        reasons={emergency.reasons}
        crisis={emergency.crisis}
        onBack={() => {
          setDraft((d) => withoutEmergencySelections(d));
          setEmergency(null);
        }}
      />
    );
  }

  const stepNumber = STEPS.findIndex((s) => s.id === step);
  const within = step === "followups" && questions.length > 0 ? currentIndex / questions.length : 0;
  const percent = Math.round(((stepNumber + within) / STEPS.length) * 100);

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-semibold text-teal-800" aria-hidden="true">
          Step {stepNumber + 1} of {STEPS.length}: {STEPS[stepNumber].label}
        </p>
        <div
          role="progressbar"
          aria-label="Checkup progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`Step ${stepNumber + 1} of ${STEPS.length}: ${STEPS[stepNumber].label}`}
          className="mt-2 h-2 w-full overflow-hidden rounded-full bg-mint-200"
        >
          <div className="h-full rounded-full bg-teal-700 transition-all" style={{ width: `${Math.max(percent, 4)}%` }} />
        </div>
      </div>

      <div key={`${step}-${currentIndex}`} className="card fade-in">
        {step === "safety" && (
          <fieldset>
            <legend>
              <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
                First, a quick safety check
              </h1>
            </legend>
            <p className="mt-3 text-slate-700">
              Is any of this happening right now, to you or the person you are helping? Select any
              that apply.
            </p>
            <div className="mt-5 grid gap-3">
              {RED_FLAGS.map((flag) => (
                <label key={flag.id} className="option">
                  <input
                    type="checkbox"
                    checked={draft.redFlags.includes(flag.id)}
                    onChange={() => toggleRedFlag(flag.id)}
                  />
                  <span>{flag.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!stopIfEmergency(draft)) go("basics");
                }}
              >
                None of these apply: continue
              </button>
            </div>
          </fieldset>
        )}

        {step === "basics" && (
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
              About the person who is unwell
            </h1>
            <p className="mt-3 text-slate-700">
              We do not ask for a name, email, phone number or address. Only the age range is
              needed. Everything else is optional.
            </p>

            <Choices
              legend="Age range"
              name="age"
              options={AGE_RANGES}
              selected={draft.ageRange ? [draft.ageRange] : []}
              type="single"
              columns
              onSelect={(id) => update({ ageRange: id as AgeRange })}
            />

            <Choices
              legend="Sex (optional)"
              help="Some health problems are more likely depending on sex."
              name="sex"
              options={SEXES}
              selected={[draft.sex]}
              type="single"
              columns
              onSelect={(id) => update({ sex: id as Draft["sex"] })}
            />

            {showPregnancy && (
              <Choices
                legend="Pregnant? (optional)"
                name="pregnancy"
                options={PREGNANCY}
                selected={draft.pregnancy === "na" ? [] : [draft.pregnancy]}
                type="single"
                columns
                onSelect={(id) => update({ pregnancy: id as Draft["pregnancy"] })}
              />
            )}

            <Choices
              legend="Existing medical conditions (optional)"
              help="Select all that apply."
              name="conditions"
              options={CONDITIONS}
              selected={draft.conditions}
              type="multi"
              onSelect={(id) => update({ conditions: toggle(draft.conditions, id) })}
            />

            <label className="mt-6 block font-semibold" htmlFor="conditions-other">
              Any other conditions? (optional)
              <input
                id="conditions-other"
                className="field font-normal"
                type="text"
                maxLength={300}
                autoComplete="off"
                value={draft.conditionsOther}
                onChange={(e) => update({ conditionsOther: e.target.value })}
              />
            </label>

            <label className="mt-6 block font-semibold" htmlFor="medications">
              Current medication (optional)
              <input
                id="medications"
                className="field font-normal"
                type="text"
                maxLength={300}
                autoComplete="off"
                value={draft.medications}
                onChange={(e) => update({ medications: e.target.value })}
              />
            </label>

            <Controls error={error} onBack={() => go("safety")} onNext={continueFromBasics} />
          </div>
        )}

        {step === "symptoms" && (
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
              What symptoms are you experiencing?
            </h1>
            <Choices
              legend="Select all that apply"
              name="symptoms"
              options={SYMPTOMS}
              selected={draft.symptoms}
              type="multi"
              columns
              onSelect={(id) => update({ symptoms: toggle(draft.symptoms, id) })}
            />
            <label className="mt-6 block font-semibold" htmlFor="description">
              Describe what you are experiencing in your own words.
              <span className="block text-sm font-normal text-slate-600">
                Optional. Please do not include your name or contact details.
              </span>
              <textarea
                id="description"
                className="field font-normal"
                rows={4}
                maxLength={1000}
                value={draft.description}
                onChange={(e) => update({ description: e.target.value })}
              />
            </label>
            <p className="mt-1 text-sm text-slate-600" aria-live="polite">
              {draft.description.length} of 1000 characters
            </p>
            <Controls error={error} onBack={() => go("basics")} onNext={continueFromSymptoms} />
          </div>
        )}

        {step === "followups" && question && (
          <div>
            <p className="text-sm font-semibold text-slate-600">
              Question {currentIndex + 1} of {questions.length}
            </p>
            <fieldset className="mt-1">
              <legend>
                <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
                  {question.text}
                </h1>
              </legend>
              {question.help ? <p className="mt-2 text-slate-700">{question.help}</p> : null}
              <div className="mt-5 grid gap-3">
                {question.options.map((option: FlagOption) => (
                  <label key={option.id} className="option">
                    <input
                      type={question.type === "single" ? "radio" : "checkbox"}
                      name={question.id}
                      checked={(draft.answers[question.id] ?? []).includes(option.id)}
                      onChange={() => answer(question, option.id)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Controls
              error={error}
              onBack={previousQuestion}
              onNext={nextQuestion}
              nextLabel={(draft.answers[question.id] ?? []).length > 0 ? "Continue" : "Skip this question"}
            />
          </div>
        )}

        {step === "followups" && !question && (
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
              No more questions
            </h1>
            <Controls error={error} onBack={() => go("symptoms")} onNext={() => go("review")} />
          </div>
        )}

        {step === "review" && (
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold sm:text-3xl">
              Review your answers
            </h1>
            <p className="mt-3 text-slate-700">
              When you continue, these answers are sent securely to our server and to an AI service
              to write your guidance. They are not saved by CareForAll.{" "}
              <a className="link" href="/privacy">
                How your information is handled
              </a>
              .
            </p>

            <dl className="mt-5 divide-y divide-mint-200 rounded-xl border border-mint-200">
              <Row term="Age range" value={draft.ageRange ? labelOf(AGE_RANGES, draft.ageRange) : "Not given"} />
              <Row term="Sex" value={labelOf(SEXES, draft.sex)} />
              {showPregnancy && draft.pregnancy !== "na" ? (
                <Row term="Pregnant" value={labelOf(PREGNANCY, draft.pregnancy)} />
              ) : null}
              <Row
                term="Conditions"
                value={
                  [...draft.conditions.map((id) => labelOf(CONDITIONS, id)), draft.conditionsOther.trim()]
                    .filter(Boolean)
                    .join("; ") || "None given"
                }
              />
              <Row term="Medication" value={draft.medications.trim() || "None given"} />
              <Row
                term="Symptoms"
                value={draft.symptoms.map((id) => labelOf(SYMPTOMS, id)).join(", ") || "None selected"}
              />
              {draft.description.trim() ? <Row term="In your words" value={draft.description.trim()} /> : null}
              {questions.map((q) => {
                const chosen = draft.answers[q.id] ?? [];
                if (chosen.length === 0) return null;
                return (
                  <Row key={q.id} term={q.text} value={chosen.map((id) => labelOf(q.options, id)).join("; ")} />
                );
              })}
            </dl>

            {loading ? (
              <p role="status" className="mt-6 rounded-xl bg-teal-50 p-4 font-semibold text-teal-900">
                Writing your guidance. This can take up to half a minute. If you feel worse while
                waiting, do not wait: contact your local emergency service.
              </p>
            ) : null}

            {error ? (
              <div role="alert" className="mt-6 rounded-xl border-2 border-amber-600 bg-amber-50 p-4 text-amber-950">
                <p className="font-semibold">{error}</p>
                <p className="mt-2">
                  Your answers are still on this page. If your symptoms are severe or getting worse,
                  do not wait for this website: contact a health professional or your local emergency
                  service.
                </p>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn-secondary"
                disabled={loading}
                onClick={() => {
                  if (questions.length > 0) {
                    setQIndex(questions.length - 1);
                    go("followups");
                  } else {
                    go("symptoms");
                  }
                }}
              >
                Back
              </button>
              <button type="button" className="btn-primary" disabled={loading} onClick={submit}>
                {loading ? "Please wait…" : error ? "Try again" : "Get my health guidance"}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-sm text-slate-600">
        This checkup gives general information. It does not diagnose and does not replace a health
        professional.
      </p>
    </div>
  );
}

function Choices({
  legend,
  help,
  name,
  options,
  selected,
  type,
  columns,
  onSelect,
}: {
  legend: string;
  help?: string;
  name: string;
  options: { id: string; label: string }[];
  selected: string[];
  type: "single" | "multi";
  columns?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset className="mt-6">
      <legend className="font-semibold">{legend}</legend>
      {help ? <p className="text-sm text-slate-600">{help}</p> : null}
      <div className={`mt-3 grid gap-3 ${columns ? "sm:grid-cols-2" : ""}`}>
        {options.map((option) => (
          <label key={option.id} className="option">
            <input
              type={type === "single" ? "radio" : "checkbox"}
              name={name}
              checked={selected.includes(option.id)}
              onChange={() => onSelect(option.id)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Controls({
  error,
  onBack,
  onNext,
  nextLabel = "Continue",
}: {
  error: string;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="mt-6">
      {error ? (
        <p role="alert" className="mb-4 rounded-xl border-2 border-amber-600 bg-amber-50 p-3 font-semibold text-amber-950">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
    </div>
  );
}

function Row({ term, value }: { term: string; value: string }) {
  return (
    <div className="grid gap-1 p-3 sm:grid-cols-[14rem_1fr] sm:gap-4">
      <dt className="font-semibold text-slate-700">{term}</dt>
      <dd className="break-words">{value}</dd>
    </div>
  );
}
