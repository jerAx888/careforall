"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import { CONTRACT_ADDRESS, NAV, X_URL } from "@/lib/site";

export default function Header() {
  return (
    <header className="border-b border-mint-200 bg-white print:hidden">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/" aria-label="CareForAll home" className="rounded-lg">
            <Logo />
          </Link>
          {CONTRACT_ADDRESS ? <CopyAddress address={CONTRACT_ADDRESS} /> : null}
          {X_URL ? (
            <a
              href={X_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on X"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Follow
            </a>
          ) : null}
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


/** Shows "CA: 4NoL...BLNK" with a button that copies the full address. */
function CopyAddress({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  const short = address.length > 12 ? `${address.slice(0, 4)}...${address.slice(-4)}` : address;

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      // Older browsers: copy through a temporary text box.
      const box = document.createElement("textarea");
      box.value = address;
      box.setAttribute("readonly", "");
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      box.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={address}
      aria-label={`Copy CA ${address}`}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-mint-200 bg-mint-50 px-3 py-1 text-sm font-semibold text-slate-800 hover:border-teal-600"
    >
      <span>
        CA: <span className="font-mono">{short}</span>
      </span>
      <span className="rounded-full bg-teal-700 px-2 py-0.5 text-xs text-white" aria-live="polite">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
