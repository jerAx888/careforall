import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About CareForAll",
  description: "Why CareForAll exists and what it can and cannot do.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PageShell title="About CareForAll" intro={SITE.tagline}>
      <h2>Our mission</h2>
      <p>
        CareForAll exists to make basic health information and preliminary health guidance available
        to everyone, including people who cannot afford a doctor or who live far from care.
      </p>

      <h2>What we promise</h2>
      <ul>
        <li>Free for everyone who uses it. No subscription, no premium version, no credit card.</li>
        <li>No account, registration or login.</li>
        <li>We ask only for information that helps the guidance, and never for your name or contact details.</li>
        <li>No advertising and no advertising trackers.</li>
        <li>Guidance that does not assume which country you live in.</li>
      </ul>

      <h2>What CareForAll is not</h2>
      <ul>
        <li>It is not a doctor and does not diagnose.</li>
        <li>It is not an emergency service.</li>
        <li>It does not prescribe medicine or tell you to change medicine you have been prescribed.</li>
      </ul>

      <h2>How the guidance is made</h2>
      <p>
        A fixed set of safety rules checks your answers first for signs of an emergency. Only when
        none are found does an AI system write your guidance, and its answer is checked again before
        you see it. <Link href="/how-it-works">How it works</Link> explains each step.
      </p>

      <h2>Who runs this site</h2>
      <p>
        {SITE.operatorName
          ? `This site is operated by ${SITE.operatorName}.`
          : "The operator of this site has not yet added their details here."}{" "}
        See the <Link href="/contact">contact page</Link> for how to reach us.
      </p>
    </PageShell>
  );
}
