import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { DISCLAIMER } from "@/lib/validate";

export const metadata: Metadata = {
  title: "Medical Disclaimer",
  description: "CareForAll gives general health information. It is not a substitute for a health professional.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <PageShell title="Medical disclaimer" intro={DISCLAIMER}>
      <h2>Not a diagnosis</h2>
      <p>
        CareForAll cannot examine you, order tests, or see your medical history. The "possible
        explanations" in a report are possibilities only. They may be incomplete or wrong.
      </p>

      <h2>AI-generated content</h2>
      <p>
        Reports are written by an AI system and checked by automated safety rules. They are not
        reviewed by a doctor before you see them. AI can make mistakes, including leaving out
        something important.
      </p>

      <h2>Do not delay care</h2>
      <ul>
        <li>Never ignore professional medical advice or delay seeking it because of something you read here.</li>
        <li>If you feel very unwell, get worse, or are worried, seek medical care even if a report sounds reassuring.</li>
        <li>In an emergency, contact your local emergency service immediately.</li>
      </ul>

      <h2>Medicines</h2>
      <p>
        CareForAll does not prescribe and does not give doses. Do not start, stop or change a
        prescribed medicine because of this site. For any medicine, follow the label or ask a
        pharmacist or health professional.
      </p>

      <h2>Children, pregnancy and long-term conditions</h2>
      <p>
        Babies, children, pregnant women, older adults and people with long-term conditions or
        weakened immune systems can become seriously ill more quickly. For them, seek professional
        assessment early.
      </p>
    </PageShell>
  );
}
