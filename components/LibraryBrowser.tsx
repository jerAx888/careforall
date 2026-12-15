"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

interface Item {
  slug: string;
  title: string;
  category: string;
  summary: string;
  searchText: string;
}

export default function LibraryBrowser({ items, categories }: { items: Item[]; categories: string[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter(
      (item) =>
        (!category || item.category === category) && words.every((word) => item.searchText.includes(word))
    );
  }, [items, query, category]);

  return (
    <div>
      <form role="search" className="card grid gap-4 sm:grid-cols-[1fr_16rem]" onSubmit={(e) => e.preventDefault()}>
        <label className="block font-semibold" htmlFor="library-search">
          Search health information
          <input
            id="library-search"
            type="search"
            className="field font-normal"
            placeholder="For example: fever, sleep, burns"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="block font-semibold" htmlFor="library-category">
          Category
          <select
            id="library-category"
            className="field font-normal"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </form>

      <p className="mt-6 text-slate-700" role="status">
        {results.length === 1 ? "1 article" : `${results.length} articles`}
      </p>

      {results.length === 0 ? (
        <div className="card mt-4">
          <h2 className="text-xl font-bold">No articles match your search</h2>
          <p className="mt-2 text-slate-700">
            Try a different word or choose "All categories". If you have symptoms, the symptom
            checker may help.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
            >
              Clear search
            </button>
            <Link href="/checkup" className="btn-primary">
              Start Free Health Checkup
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {results.map((item) => (
            <li key={item.slug}>
              <Link href={`/library/${item.slug}`} className="card block h-full transition-colors hover:border-teal-600">
                <p className="text-sm font-semibold text-teal-800">{item.category}</p>
                <h2 className="mt-1 text-xl font-bold">{item.title}</h2>
                <p className="mt-2 text-slate-700">{item.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
