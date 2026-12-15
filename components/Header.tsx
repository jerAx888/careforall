import Link from "next/link";
import Logo from "./Logo";
import CopyAddress from "./CopyAddress";
import { CONTRACT_ADDRESS, NAV } from "@/lib/site";

export default function Header() {
  return (
    <header className="border-b border-mint-200 bg-white print:hidden">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/" aria-label="CareForAll home" className="rounded-lg">
            <Logo />
          </Link>
          {CONTRACT_ADDRESS ? <CopyAddress address={CONTRACT_ADDRESS} /> : null}
        </div>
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
