import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: "/" },
};

const TRUST = ["100% Free", "No Sign-Up", "Privacy First", "Available 24/7"];

const STEPS = [
  { title: "Tell us how you feel", text: "Choose your symptoms from a simple list, or describe them in your own words." },
  { title: "Answer a few simple questions", text: "We only ask questions that matter for the symptoms you chose." },
  { title: "Receive preliminary health guidance", text: "Get a clear report with possible explanations and safe self-care steps." },
  { title: "Learn when and where to seek medical care", text: "See the warning signs to watch for and how soon to get help." },
];

const FEATURES = [
  { title: "AI symptom assessment", text: "A guided checkup that explains what your symptoms may mean, in plain words." },
  { title: "Health education", text: "A library of short articles based on trusted public health sources." },
  { title: "General wellness guidance", text: "Practical advice on food, activity, sleep and everyday health." },
  { title: "Medical warning signs", text: "A safety check runs first, so emergencies are flagged before anything else." },
  { title: "Accessible language", text: "Short sentences, large text, and support for screen readers and keyboards." },
  { title: "Worldwide availability", text: "No account, no payment, and guidance that does not assume your country." },
];

const FAQ = [
  {
    q: "Is CareForAll really free?",
    a: "Yes. There is no charge, no subscription, no premium version and no credit card. If the service reaches its usage limit, it pauses for a while instead of charging anyone.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. There is no sign-up and no login. We never ask for your name, email, phone number or address.",
  },
  {
    q: "Can CareForAll diagnose me?",
    a: "No. It gives general information about what your symptoms may mean and when to get care. Only a health professional who can examine you can diagnose you.",
  },
  {
    q: "What happens to my answers?",
    a: "Your answers are sent securely to our server and to an AI service to write your guidance. CareForAll does not save them. Your report stays in your browser tab until you close it. The privacy policy explains this in full.",
  },
  {
    q: "What if it is an emergency?",
    a: "Do not use this website. Contact your local emergency service or go to the nearest emergency department straight away.",
  },
  {
    q: "Can I use it for my child or a family member?",
    a: "Yes. Answer the questions for the person who is unwell. The checkup takes extra care with babies, children, pregnancy and older adults.",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "en",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="bg-gradient-to-b from-white to-mint-50">
        <div className="container-page grid items-center gap-10 py-12 sm:py-20 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="font-semibold text-teal-800">{SITE.tagline}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
              Your Health Matters. Care Should Be Accessible to Everyone.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-700">
              Get free AI-assisted health guidance whenever you need it. No sign-up, no subscription,
              and no barriers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/checkup" className="btn-primary text-lg">
                Start Free Health Checkup
              </Link>
              <Link href="/library" className="btn-secondary">
                Explore Health Information
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2" aria-label="What to expect">
              {TRUST.map((item) => (
                <li key={item} className="flex items-center gap-2 font-semibold text-slate-800">
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="10" fill="#0f766e" />
                    <path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card" aria-hidden="true">
            <p className="text-sm font-semibold text-teal-800">Step 1 of 5</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">How are you feeling today?</p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {["Headache", "Fever", "Cough", "Sore throat", "Fatigue", "Back pain"].map((s) => (
                <span key={s} className="rounded-xl border-2 border-slate-200 px-3 py-2">
                  {s}
                </span>
              ))}
            </div>
            <p className="mt-4 rounded-xl bg-mint-100 p-3 text-sm text-slate-700">
              A few questions, then a clear report: what it may be, what you can do, and when to get
              care.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page" aria-labelledby="emergency-note">
        <div className="rounded-2xl border-2 border-red-700 bg-red-50 p-5 text-red-950">
          <h2 id="emergency-note" className="text-lg font-bold text-red-900">
            CareForAll is not an emergency service
          </h2>
          <p className="mt-1">
            For severe chest pain, serious trouble breathing, signs of a stroke, severe bleeding,
            unconsciousness, a seizure, or thoughts of harming yourself, contact your local emergency
            service or go to the nearest emergency department now. Do not wait for a website.
          </p>
        </div>
      </section>

      <section className="container-page py-14" aria-labelledby="how">
        <h2 id="how" className="text-3xl font-bold">
          How It Works
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="card">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 font-bold text-white" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-3 text-lg font-bold">{step.title}.</h3>
              <p className="mt-1 text-slate-700">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white py-14" aria-labelledby="features">
        <div className="container-page">
          <h2 id="features" className="text-3xl font-bold">
            Features
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="rounded-2xl border border-mint-200 bg-mint-50 p-5">
                <h3 className="text-lg font-bold">{feature.title}</h3>
                <p className="mt-1 text-slate-700">{feature.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-14" aria-labelledby="why">
        <div className="max-w-3xl">
          <h2 id="why" className="text-3xl font-bold">
            Why CareForAll Exists
          </h2>
          <p className="mt-4 text-lg text-slate-700">
            Access to basic health information should not depend on how much money someone has. Many
            people cannot afford a doctor's visit, live far from a clinic, or simply do not know
            whether a symptom is worth worrying about.
          </p>
          <p className="mt-4 text-lg text-slate-700">
            CareForAll does not replace health professionals. It helps people understand their
            symptoms, look after themselves safely, and recognise when they need to get care.
          </p>
          <Link href="/about" className="link mt-4 inline-block">
            Read more about CareForAll
          </Link>
        </div>
      </section>

      <section className="bg-white py-14" aria-labelledby="faq">
        <div className="container-page max-w-3xl">
          <h2 id="faq" className="text-3xl font-bold">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((item) => (
              <details key={item.q} className="rounded-2xl border border-mint-200 bg-mint-50 p-5">
                <summary className="cursor-pointer text-lg font-semibold">{item.q}</summary>
                <p className="mt-3 text-slate-700">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 text-center">
        <h2 className="text-3xl font-bold">How are you feeling today?</h2>
        <p className="mx-auto mt-3 max-w-xl text-lg text-slate-700">
          The checkup takes a few minutes. No account is needed.
        </p>
        <Link href="/checkup" className="btn-primary mt-6 text-lg">
          Start Free Health Checkup
        </Link>
      </section>
    </>
  );
}
