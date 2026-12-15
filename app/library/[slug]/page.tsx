import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES, getArticle } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/library/${article.slug}` },
    openGraph: { type: "article", title: article.title, description: article.summary },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const updated = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${article.updated}T00:00:00Z`)
  );

  return (
    <article className="container-page max-w-3xl py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/library" className="link">
          Health library
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{article.category}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{article.title}</h1>
      <p className="mt-4 text-lg text-slate-700">{article.summary}</p>
      <p className="mt-3 text-sm text-slate-600">
        Last updated <time dateTime={article.updated}>{updated}</time>.{" "}
        {article.reviewedBy ? `Reviewed by ${article.reviewedBy}.` : "Clinical review pending."}
      </p>

      <div className="prose-page">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((p) => <p key={p}>{p}</p>)}
            {section.bullets ? (
              <ul>
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section>
          <h2>Sources</h2>
          <p>This article summarises information from:</p>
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
      </div>

      <aside className="mt-8 rounded-2xl border-2 border-teal-700 bg-teal-50 p-5">
        <p>
          This article is general information, not personal medical advice. If you have symptoms, you
          can use the free symptom checker, and in an emergency contact your local emergency service.
        </p>
        <Link href="/checkup" className="btn-primary mt-4">
          Start Free Health Checkup
        </Link>
      </aside>
    </article>
  );
}
