export const SITE = {
  name: "CareForAll",
  title: "CareForAll | Free AI Health Checkup and Health Guidance",
  tagline: "Free Health Guidance for Everyone.",
  description:
    "Get free AI-assisted health guidance with CareForAll. Check symptoms, understand possible causes, and learn when to seek medical attention. No sign-up required.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** Who runs this deployment. Shown on the legal pages. */
  operatorName: process.env.NEXT_PUBLIC_OPERATOR_NAME || "",
  /** Public name of the AI provider, shown in the privacy policy. */
  aiProviderName: process.env.NEXT_PUBLIC_AI_PROVIDER_NAME || "",
};

// ---------------------------------------------------------------------------
// EDIT HERE: your X link and the address shown next to the logo.
// Change the text between the quotes. Leave the quotes empty ("") to hide one.
// ---------------------------------------------------------------------------
export const X_URL = "https://x.com/Cevastiian";
export const CONTRACT_ADDRESS = "4NoLBZvvK29n2Jv9d911SuHXUFvQPGZKkhcwkNZYBLNK";

export const NAV = [
  { href: "/checkup", label: "Symptom checker" },
  { href: "/library", label: "Health library" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
];

export const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of use" },
  { href: "/disclaimer", label: "Medical disclaimer" },
  { href: "/contact", label: "Contact" },
  { href: "/sources", label: "Health information sources" },
];

/** Session-only browser storage keys. Cleared when the tab is closed. */
export const STORAGE = {
  draft: "careforall.draft",
  result: "careforall.result",
};
