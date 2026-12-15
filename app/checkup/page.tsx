import type { Metadata } from "next";
import CheckupWizard from "@/components/CheckupWizard";

export const metadata: Metadata = {
  title: "Free Symptom Checker",
  description:
    "Answer a few simple questions about how you feel and get free AI-assisted health guidance. No sign-up.",
  alternates: { canonical: "/checkup" },
};

export default function CheckupPage() {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      <p className="mb-4 text-lg font-semibold text-teal-800">How are you feeling today?</p>
      <CheckupWizard />
    </div>
  );
}
