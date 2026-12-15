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
      <div className="rounded-2xl border-2 border-red-700 bg-red-50 p-5 text-red-950">
        <p className="font-semibold">
          Please do not use this page for medical questions or emergencies. Messages are not read by
          medical staff and may not be seen quickly. In an emergency, contact your local emergency
          service.
        </p>
      </div>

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
