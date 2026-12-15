import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "How It Works",
  description: "How the CareForAll symptom checker works, step by step, and how it keeps you safe.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <PageShell
      title="How it works"
      intro="The checkup takes a few minutes. You can go back and change any answer."
    >
      <ol>
        <li>
          <strong>Safety check.</strong> We first ask about signs of an emergency. If you report one,
          the checkup stops and tells you to get emergency care.
        </li>
        <li>
          <strong>About you.</strong> We ask for an age range. Sex, pregnancy, existing conditions
          and medication are optional and help make the guidance more relevant.
        </li>
        <li>
          <strong>Your symptoms.</strong> Choose from a list and, if you like, describe them in your
          own words.
        </li>
        <li>
          <strong>A few questions.</strong> You only see questions that relate to the symptoms you
          chose. You can skip any of them.
        </li>
        <li>
          <strong>Your guidance.</strong> You receive a report with a summary, possible explanations,
          safe self-care steps, warning signs, and how soon to seek care.
        </li>
      </ol>

      <h2>How we keep it safe</h2>
      <ul>
        <li>
          Emergency warning signs are checked by fixed rules written into the site, not by AI. This
          happens in your browser and again on our server before any AI is used.
        </li>
        <li>
          Extra caution is applied for babies and children, pregnancy, adults aged 65 or older,
          weakened immune systems, and existing conditions.
        </li>
        <li>The rules can only make the advice more cautious. They never tell you that you are fine.</li>
        <li>
          The AI is instructed not to diagnose, not to give medicine doses, and not to tell you to
          start, stop or change prescribed medicine. Its answer is checked before it is shown, and
          answers that fail the check are not shown.
        </li>
        <li>There are no health scores. A number cannot rule out a serious illness.</li>
      </ul>

      <h2>What the AI can get wrong</h2>
      <p>
        AI can make mistakes. It cannot examine you, run tests, or know your full history. Treat the
        report as general information to help you decide what to do next, and see a health
        professional if you are worried, even if the report sounds reassuring.
      </p>

      <h2>Your report</h2>
      <p>
        You can print the report or save a copy to your device. CareForAll does not keep it. See the{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>

      <p>
        <Link href="/checkup">Start Free Health Checkup</Link>
      </p>
    </PageShell>
  );
}
