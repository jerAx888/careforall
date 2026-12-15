import type { Metadata } from "next";
import LibraryBrowser from "@/components/LibraryBrowser";
import { ARTICLES, CATEGORIES } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Free Health Information Library",
  description:
    "Short, plain-language health articles based on trusted public sources: common conditions, mental wellbeing, nutrition, sleep, first aid and more.",
  alternates: { canonical: "/library" },
};

export default function LibraryPage() {
  const items = ARTICLES.map((article) => ({
    slug: article.slug,
    title: article.title,
    category: article.category,
    summary: article.summary,
    searchText: [
      article.title,
      article.category,
      article.summary,
      ...article.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.bullets ?? [])]),
    ]
      .join(" ")
      .toLowerCase(),
  }));

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-bold sm:text-4xl">Health information library</h1>
      <p className="mt-4 max-w-3xl text-lg text-slate-700">
        Short articles in plain language. Each one lists the public health sources it is based on.
        They are general information, not personal medical advice.
      </p>
      <div className="mt-8">
        <LibraryBrowser items={items} categories={CATEGORIES} />
      </div>
    </div>
  );
}
