"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Something went wrong</h1>
      <p className="mt-4 text-lg text-slate-700">
        This page could not be shown. You can try again. If you need urgent medical help, do not
        wait for this website: contact your local emergency service.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={() => reset()}>
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}
