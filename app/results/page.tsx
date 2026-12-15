import type { Metadata } from "next";
import ResultsView from "@/components/ResultsView";

export const metadata: Metadata = {
  title: "Your Health Guidance",
  description: "Your CareForAll health guidance report.",
  robots: { index: false, follow: false },
};

export default function ResultsPage() {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      <ResultsView />
    </div>
  );
}
