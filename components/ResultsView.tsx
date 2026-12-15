"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Urgency } from "@/lib/types";
import type { StoredResult } from "@/lib/resultStore";
import { clearAll, loadResult } from "@/lib/resultStore";
import { AGE_RANGES, SYMPTOMS, labelOf } from "@/lib/catalog";
import EmergencyScreen from "./EmergencyScreen";

const URGENCY: Record<Urgency, { title: string; text: string; style: string }> = {
  emergency: {
    title: "Get emergency care now",
    text: "Your answers suggest this could be serious. Contact your local emergency service or go to the nearest emergency department now.",
    style: "border-red-700 bg-red-50 text-red-950",
  },
  urgent: {
    title: "See a health professional soon",
    text: "Your answers suggest you should be assessed by a doctor, nurse, or health worker promptly, ideally within 24 hours. If you get worse while waiting, seek emergency care.",
    style: "border-amber-600 bg-amber-50 text-amber-950",
  },
  routine: {
    title: "Self-care may be reasonable for now",
    text: "Nothing in your answers triggered an urgent warning, but this is not a diagnosis. Watch for the warning signs below and see a health professional if you are worried or not improving.",
    style: "border-teal-700 bg-teal-50 text-teal-950",
  },
};

function reportText(result: StoredResult, when: string): string {
  const g = result.response.guidance;
  const list = (items: string[]) => items.map((item) => `  - ${item}`).join("\n");
  return [
    "CareForAll - Health guidance report",
    `Created: ${when}`,
    "",
    `NEXT STEP: ${URGENCY[g.urgency].title}`,
    URGENCY[g.urgency].text,
    "",
    "YOUR HEALTH SUMMARY",
    g.summary,
    "",
    "POSSIBLE EXPLANATIONS (not a diagnosis)",
    list(g.possible_explanations),
    "",
    "WHAT YOU CAN DO NOW",
    g.self_care.length > 0 ? list(g.self_care) : "  - Seek medical care. Do not rely on home care.",
    "",
    "WHEN TO SEEK MEDICAL ATTENTION",
    list(g.warning_signs),
    "",
    "RECOMMENDED NEXT STEPS",
    g.recommended_care,
    ...(result.response.safetyNotes.length > 0
      ? ["", "WHY PROMPT CARE IS SUGGESTED", list(result.response.safetyNotes)]
      : []),
    "",
    "IMPORTANT MEDICAL DISCLAIMER",
    g.disclaimer,
    "",
  ].join("\n");
}

export default function ResultsView() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState<StoredResult | null>(null);
  const [canSpeak, setCanSpeak] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setResult(loadResult());
    setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window);
    setReady(true);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (!ready) {
    return (
      <div className="card" aria-busy="true">
        <p>Loading your report…</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="card">
        <h1 className="text-2xl font-bold sm:text-3xl">No report to show</h1>
        <p className="mt-3 text-slate-700">
          Reports are kept only in the browser tab where the checkup was done, and are removed when
          that tab is closed. Start a new checkup to get guidance.
        </p>
        <Link href="/checkup" className="btn-primary mt-5">
          Start Free Health Checkup
        </Link>
      </div>
    );
  }

  const g = result.response.guidance;
  const urgency = URGENCY[g.urgency];
  const when = new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "short" }).format(
    new Date(result.createdAt)
  );
  const text = reportText(result, when);

  function saveCopy() {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "careforall-health-report.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function toggleSpeech() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  }

  function restart() {
    if (canSpeak) window.speechSynthesis.cancel();
    clearAll();
    router.push("/checkup");
  }

  return (
    <article className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">Your health guidance</h1>
        <p className="mt-2 text-slate-600">
          Created {when} for: {labelOf(AGE_RANGES, result.assessment.ageRange)}
          {result.assessment.symptoms.length > 0
            ? `; ${result.assessment.symptoms.map((id) => labelOf(SYMPTOMS, id)).join(", ")}`
            : ""}
        </p>
      </header>

      {g.urgency === "emergency" ? (
        <EmergencyScreen reasons={result.response.safetyNotes} crisis={false} />
      ) : (
        <section className={`rounded-2xl border-4 p-5 sm:p-6 ${urgency.style}`} aria-labelledby="next-step">
          <h2 id="next-step" className="text-xl font-bold sm:text-2xl">
            {urgency.title}
          </h2>
          <p className="mt-2 text-lg">{urgency.text}</p>
          {result.response.safetyNotes.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1 pl-6">
              {result.response.safetyNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}
        </section>
      )}

      <Section number={1} title="Your Health Summary">
        <p>{g.summary}</p>
      </Section>

      <Section number={2} title="Possible Explanations">
        <p className="mb-3 text-slate-600">
          These are possibilities, not a diagnosis. Only an examination by a health professional can
          tell what is causing your symptoms.
        </p>
        <List items={g.possible_explanations} />
      </Section>

      <Section number={3} title="What You Can Do Now">
        {g.self_care.length > 0 ? (
          <List items={g.self_care} />
        ) : (
          <p>Please seek medical care. Home care is not a substitute in this situation.</p>
        )}
      </Section>

      <Section number={4} title="When to Seek Medical Attention">
        <p className="mb-3 text-slate-600">Get medical help quickly if you notice any of these:</p>
        <List items={g.warning_signs} />
      </Section>

      <Section number={5} title="Recommended Next Steps">
        <p>{g.recommended_care}</p>
      </Section>

      <Section number={6} title="Important Medical Disclaimer">
        <p>{g.disclaimer}</p>
      </Section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          Print report
        </button>
        <button type="button" className="btn-secondary" onClick={saveCopy}>
          Save a copy to this device
        </button>
        {canSpeak ? (
          <button type="button" className="btn-secondary" onClick={toggleSpeech} aria-pressed={speaking}>
            {speaking ? "Stop reading" : "Read aloud"}
          </button>
        ) : null}
        <button type="button" className="btn-quiet" onClick={restart}>
          Start a new checkup
        </button>
      </div>
      <p className="text-sm text-slate-600 print:hidden">
        This report is kept only in this browser tab. CareForAll does not store it. Starting a new
        checkup or closing the tab removes it.
      </p>
    </article>
  );
}

function Section({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section className="card" aria-labelledby={`section-${number}`}>
      <h2 id={`section-${number}`} className="mb-3 text-xl font-bold sm:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
