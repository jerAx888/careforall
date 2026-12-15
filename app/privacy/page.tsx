import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What CareForAll does with the information you enter, in plain language.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const provider = SITE.aiProviderName
    ? SITE.aiProviderName
    : "an external AI provider (the operator of this site has not yet named the provider here)";

  return (
    <PageShell
      title="Privacy policy"
      intro="The short version: no account, no stored health answers, no advertising trackers. The details are below, including what we cannot promise."
    >
      <h2>What we do not collect</h2>
      <ul>
        <li>No name, email address, phone number or home address.</li>
        <li>No account, login or password.</li>
        <li>No advertising cookies and no third-party advertising or analytics trackers.</li>
      </ul>

      <h2>What happens to your checkup answers</h2>
      <ol>
        <li>
          <strong>In your browser.</strong> While you fill in the checkup, your answers are kept in
          this browser tab's temporary storage, so you can go back, retry after an error, and view
          your report. This is removed when you close the tab or choose "Start a new checkup".
        </li>
        <li>
          <strong>On our server.</strong> When you ask for guidance, your answers are sent over an
          encrypted connection to our server. The server checks them and runs the safety rules. It
          does not save them to a database or file, and it does not write them to its logs.
        </li>
        <li>
          <strong>At the AI provider.</strong> To write your guidance, the server sends your answers
          to {provider}. This includes anything you type in the free-text boxes, so please do not
          type your name or contact details there. The provider processes the answers under its own
          terms and may keep them for a limited time, for example to detect abuse. We do not send
          your name, your IP address or any account details, because we do not have them.
        </li>
        <li>
          <strong>Your report.</strong> The report is shown in your browser and kept only in the
          tab. If you print it or save a copy, that copy is on your own device and under your
          control.
        </li>
      </ol>

      <h2>What we cannot promise</h2>
      <p>
        We do not promise complete anonymity. Like every website, this one is delivered by hosting
        and network companies that handle technical information such as your IP address, the time
        of your visit, and your browser type, and they may keep short-term logs of it. That
        technical information is not linked by us to your checkup answers.
      </p>

      <h2>Limiting misuse</h2>
      <p>
        To keep the service free and available, we limit how many checkups one connection can
        request. For this the server briefly holds a scrambled (hashed) form of your IP address in
        its memory. It is not written to disk and disappears when the server restarts.
      </p>

      <h2>Children</h2>
      <p>
        A parent or carer can use the checkup for a child. We do not knowingly collect personal
        information from anyone.
      </p>

      <h2>Changes and questions</h2>
      <p>
        If this policy changes, this page will be updated.{" "}
        {SITE.operatorName ? `This site is operated by ${SITE.operatorName}. ` : ""}
        For questions, see the <Link href="/contact">contact page</Link>.
      </p>
    </PageShell>
  );
}
