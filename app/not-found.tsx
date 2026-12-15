import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Page not found</h1>
      <p className="mt-4 text-lg text-slate-700">
        The page you were looking for does not exist or has moved.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          Go to the homepage
        </Link>
        <Link href="/checkup" className="btn-secondary">
          Start Free Health Checkup
        </Link>
      </div>
    </div>
  );
}
