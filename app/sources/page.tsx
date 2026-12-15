import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { ARTICLES } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Health Information Sources",
  description: "The public health sources behind CareForAll's health library.",
  alternates: { canonical: "/sources" },
};

export default function SourcesPage() {
  return (
    <PageShell
      title="Health information sources"
      intro="Library articles are short summaries written for CareForAll. Each one links to the public sources it is based on."
    >
      <h2>Where the information comes from</h2>
      <p>We prefer sources that are public, non-commercial and regularly reviewed:</p>
      <ul>
        <li>World Health Organization (WHO)</li>
        <li>MedlinePlus, from the United States National Library of Medicine</li>
        <li>The National Health Service (NHS) of the United Kingdom</li>
        <li>National health agencies and academic medical institutions</li>
      </ul>
      <p>
        CareForAll is independent. These organisations have not reviewed or endorsed this site.
      </p>

      <h2>How articles are kept honest</h2>
      <ul>
        <li>Every article shows the date it was last updated.</li>
        <li>
          Every article says whether a health professional has reviewed it. Articles marked
          "Clinical review pending" have not yet been checked by a clinician.
        </li>
        <li>Articles do not make claims that their sources do not support.</li>
      </ul>

      <h2>Sources by article</h2>
      {ARTICLES.map((article) => (
        <section key={article.slug}>
          <h3>
            <Link href={`/library/${article.slug}`}>{article.title}</Link>
          </h3>
          <ul>
            {article.sources.map((source) => (
              <li key={source.url}>
                {source.publisher}:{" "}
                <a href={source.url} rel="noopener noreferrer">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2>About the symptom checker</h2>
      <p>
        The symptom checker's guidance is written by an AI system, not copied from these sources.
        See <Link href="/how-it-works">how it works</Link> and the{" "}
        <Link href="/disclaimer">medical disclaimer</Link>.
      </p>
    </PageShell>
  );
}
