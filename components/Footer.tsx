import Link from "next/link";
import Logo from "./Logo";
import { FOOTER_LINKS, SITE, X_URL } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-mint-200 bg-white print:hidden">
      <div className="container-page grid gap-8 py-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-slate-700">{SITE.tagline}</p>
          <p className="mt-3 max-w-md text-sm text-slate-600">
            CareForAll gives general health information. It does not diagnose, and it is not a
            substitute for a health professional. In an emergency, contact your local emergency
            service.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link inline-block py-1">
                  {item.label}
                </Link>
              </li>
            ))}
            {X_URL ? (
              <li>
                <a href={X_URL} target="_blank" rel="noopener noreferrer" className="link inline-block py-1">
                  X
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
