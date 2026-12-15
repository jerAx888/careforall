import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to contact CareForAll.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PageShell title="Contact">
   

      <h2>Feedback and questions about the site</h2>
      {SITE.contactEmail ? (
        <p>
          Email us at <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. We welcome
          reports of errors in health information, accessibility problems, and privacy questions.
        </p>
      ) : (
        <p>
          A contact address has not been set up for this site yet. The site operator can add one in
          the site settings.
        </p>
      )}

      <h2>Please do not send health details</h2>
      <p>
        Email is not a private channel for health information. If you write to us, do not include
        details about your health.
      </p>
    </PageShell>
  );
}
