import Link from "next/link";
import Logo from "./Logo";
import { NAV } from "@/lib/site";

export default function Header() {
  return (
    <header className="border-b border-mint-200 bg-white print:hidden">
      <div className="bg-red-50 text-red-900">
        <p className="container-page py-2 text-sm">
          <strong>Not an emergency service.</strong> If you think this is an emergency, contact your
          local emergency service now.
        </p>
      </div>
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link href="/" aria-label="CareForAll home" className="rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-base">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-block py-2 font-medium text-slate-700 hover:text-teal-800 hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
