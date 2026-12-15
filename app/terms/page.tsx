import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms for using CareForAll.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PageShell title="Terms of use" intro="By using CareForAll you agree to these terms.">
      <h2>1. What CareForAll provides</h2>
      <p>
        CareForAll provides general health information and AI-assisted preliminary guidance. It does
        not provide medical advice, diagnosis or treatment, and using it does not create a
        doctor-patient relationship. See the <Link href="/disclaimer">medical disclaimer</Link>.
      </p>

      <h2>2. Emergencies</h2>
      <p>
        CareForAll is not an emergency service. In an emergency, contact your local emergency service
        or go to the nearest emergency department.
      </p>

      <h2>3. Free to use</h2>
      <p>
        The service is free. There are no subscriptions, paid features or required donations. To
        keep it available for everyone, usage limits apply, and the service may be temporarily
        unavailable when those limits are reached.
      </p>

      <h2>4. Using the service fairly</h2>
      <ul>
        <li>Give honest answers, for yourself or for a person you are helping.</li>
        <li>Do not use automated tools to send large numbers of requests.</li>
        <li>Do not try to break, overload, or misuse the service, or to make it produce harmful content.</li>
        <li>Do not enter other people's personal details without a good reason to help them.</li>
      </ul>

      <h2>5. No guarantee</h2>
      <p>
        We work to make the information accurate and safe, but AI can be wrong and the service is
        provided "as is", without guarantees that it is complete, correct, or always available. You
        remain responsible for decisions about your health. To the extent the law allows, the
        operator is not liable for loss or harm arising from use of the service.
      </p>

      <h2>6. Content</h2>
      <p>
        Health library articles are original summaries with links to their sources. The linked
        sources belong to their publishers.
      </p>

      <h2>7. Privacy</h2>
      <p>
        The <Link href="/privacy">privacy policy</Link> explains how information is handled.
      </p>

      <h2>8. Changes</h2>
      <p>These terms may be updated. Continued use of the site means you accept the current terms.</p>
    </PageShell>
  );
}
