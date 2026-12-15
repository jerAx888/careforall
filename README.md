# CareForAll

**Free Health Guidance for Everyone.** A free, no-sign-up web app that gives
AI-assisted preliminary health guidance, with a rule-based emergency check that
runs before any AI is used.

Stack: Next.js (App Router), React, TypeScript, Tailwind CSS 4. No database.
Three runtime dependencies (`next`, `react`, `react-dom`).

## 1. Quick start

Requires Node.js 22.18 or newer.

```bash
npm install
cp .env.example .env.local     # then fill in the AI settings (section 3)
npm run dev                    # http://localhost:3000
npm test                       # unit tests (no network, no API key needed)
npm run typecheck
npm run build && npm start     # production build
```

Without an AI key the site runs, the emergency check works, and the checker
shows "The AI service has not been set up on this site yet" instead of a
result. It never shows sample or made-up guidance.

## 2. Project structure

```
app/
  page.tsx                 Homepage
  checkup/                 Symptom checker
  results/                 Assessment results (report lives in the browser tab only)
  library/, library/[slug] Health library and articles
  about, how-it-works, privacy, terms, disclaimer, contact, sources
  api/assess/route.ts      POST: validate -> safety triage -> rate limit -> AI -> validate
  api/health/route.ts      GET: health check for uptime monitors
  sitemap.ts, robots.ts, manifest.ts, opengraph-image.tsx, icon.svg
components/
  CheckupWizard.tsx        The 5-step guided checkup
  ResultsView.tsx          Report, print, save a copy, read aloud
  EmergencyScreen.tsx      Shown the moment an emergency sign is reported
  Header, Footer, Logo, PageShell, LibraryBrowser
lib/
  catalog.ts               Warning signs, symptoms, follow-up questions (all checker wording)
  triage.ts                Rule-based safety layer (no AI)
  validate.ts              Request validation + AI output validation and safety filters
  prompt.ts                Medical guidance system prompt
  ai.ts                    Provider client (Anthropic or any OpenAI-compatible API)
  rateLimit.ts             In-memory rate limiter
  articles.ts              Health library content and sources
  site.ts, resultStore.ts, types.ts
tests/                     Unit tests (Node's built-in test runner)
```

## 3. Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `AI_PROVIDER` | yes | `anthropic` or `openai-compatible` |
| `AI_API_KEY` | yes | Your provider key. Server-side only. |
| `AI_MODEL` | yes | Exact model name from your provider's documentation |
| `AI_BASE_URL` | no | Override the API address (needed for most OpenAI-compatible providers other than OpenAI) |
| `AI_TIMEOUT_MS` | no | Default 25000 |
| `AI_JSON_MODE` | no | Set `false` if your provider rejects `response_format` |
| `RATE_LIMIT_PER_MINUTE` | no | Per visitor, default 5 |
| `RATE_LIMIT_PER_DAY` | no | Per visitor, default 30 |
| `DAILY_ASSESSMENT_BUDGET` | no | Whole site per day, default 2000 |
| `NEXT_PUBLIC_SITE_URL` | yes for launch | Public address, no trailing slash |
| `NEXT_PUBLIC_CONTACT_EMAIL` | recommended | Shown on the Contact page |
| `NEXT_PUBLIC_OPERATOR_NAME` | recommended | Shown on About, Privacy |
| `NEXT_PUBLIC_AI_PROVIDER_NAME` | recommended | Named in the privacy policy |

Only `NEXT_PUBLIC_*` values reach the browser. The AI key is read in
`lib/ai.ts`, which is imported only by the API route.

### AI provider configuration

- **Anthropic:** `AI_PROVIDER=anthropic`, `AI_API_KEY=<key>`, `AI_MODEL=<model id>`.
- **OpenAI or compatible (many providers offer this format, some with free
  tiers):** `AI_PROVIDER=openai-compatible`, `AI_API_KEY=<key>`,
  `AI_MODEL=<model id>`, and `AI_BASE_URL=<provider's /v1 address>`.

Choose a capable model. Check your provider's data-retention terms and name
the provider in `NEXT_PUBLIC_AI_PROVIDER_NAME` so the privacy policy is
accurate. Set a spending cap in the provider's dashboard as well as
`DAILY_ASSESSMENT_BUDGET`.

## 4. How safety works

1. **First screen:** twelve emergency warning signs. Ticking one stops the
   checkup at once and shows the emergency screen. No AI, no home remedies.
2. **Follow-up answers:** options marked as warning signs (for example crushing
   chest pain, blue lips, worst headache of life, thoughts of self-harm) stop
   the checkup the moment they are selected.
3. **Free text:** scanned for emergency phrases when the user continues.
4. **Server:** `/api/assess` re-runs the same rules before any AI call. An
   emergency is answered without the AI and before rate limiting.
5. **Higher-risk groups** (babies, young children, pregnancy, 65+, weakened
   immune system, heart/lung/kidney disease, diabetes) set a minimum urgency of
   "urgent" that the AI cannot lower.
6. **AI output** must match the schema exactly. Replies that claim a diagnosis,
   falsely reassure, or put doses or prescription changes in the summary are
   rejected (one retry, then an error). Self-care items containing doses or
   prescription changes are removed. The disclaimer is always the fixed text.
7. Rules only raise urgency. There is no score and nothing rules illness out.

These rules are conservative first-line checks, not a certified triage system.
See the launch checklist.

## 5. Privacy and security notes

- No accounts, no database, no cookies set by the app, no analytics, no
  third-party scripts or fonts (enforced by the Content-Security-Policy).
- Answers and the report are kept in `sessionStorage` (one tab, cleared on
  close or "Start a new checkup"). Nothing is written to server storage.
- The server logs event codes only (for example `[assess] timeout`), never
  request bodies. Your host may still log IP addresses and URLs; the privacy
  policy says so.
- Rate limiting uses a salted hash of the IP held in memory.
- Free text is cleaned, length-capped, passed to the model as JSON data in the
  user message, and the model's output is validated and rendered as plain text.
- Security headers are set in `next.config.ts`. The CSP allows inline scripts
  because Next.js needs them unless you adopt nonces.
- **Limit of the built-in rate limiter:** it is per server instance. On
  serverless hosting, add the host's firewall/rate limiting (for example
  Vercel Firewall rules on `/api/assess`) before a public launch.

## 6. Testing results

Run on 15 December 2026 in the build environment, which had no access to the
npm registry. That limits what could be run:

| Check | Result |
| --- | --- |
| `npm test`: 57 unit tests (triage, validation, AI client, prompt, rate limiter) | **Passed** |
| API route exercised directly, 16 checks (bad JSON, wrong content type, cross-site origin, unknown ids, oversized body, emergency bypasses AI, self-harm, no key, success, urgency floor, invalid AI output, outage, provider limit, rate limit, logs carry no health data) | **Passed**, using a stand-in for Next's response helper and a stand-in AI provider |
| Browser journey in headless Chromium, 14 checks (start checkup, emergency interrupt, crisis screen, validation messages, multiple symptoms, free text, adaptive questions, back/forward, AI outage and retry, six-section report, dose removal, save copy, print view, restart, keyboard use, library search, 360px mobile with no horizontal overflow, no console errors) | **Passed**, using the real components bundled with esbuild and the real stylesheet compiled with Tailwind 4.3.3, with stand-ins for `next/link` and `next/navigation` |
| Type-check of all source files | Passed against stand-in type definitions for React and Next |
| `npm install`, `next build`, `next start` | **Not run** (no registry access) |
| A real AI provider call | **Not run** (no API key) |
| Deployment | **Not done** |
| Skip link, security headers as served, sitemap/robots/OG image output | **Not verified** (they need the Next.js server) |
| Screen-reader testing with real assistive technology | **Not done** |
| Source links in the health library | **Not re-checked** against the live pages |

So: run `npm install && npm run build && npm test` yourself first. If the
build reports anything, it is most likely a version difference in Next.js or
Tailwind.

## 7. Deployment (Vercel)

1. Push this folder to a Git repository.
2. In Vercel: **Add New > Project**, import the repository. The framework is
   detected as Next.js; keep the default build settings.
3. Under **Settings > Environment Variables**, add the variables from section 3
   for Production (and Preview if wanted).
4. Deploy. Visit `/api/health`; it should return `"status":"ok"` and
   `"aiConfigured":true`.
5. **Domain:** Settings > Domains > add your domain and follow the DNS
   instructions. Then set `NEXT_PUBLIC_SITE_URL` to `https://your-domain` and
   redeploy so canonical URLs, sitemap and sharing tags use it.
6. Add a rate-limit rule for `POST /api/assess` in the Vercel Firewall.

Any Node host works too: `npm run build && npm start` behind HTTPS.

**Monitoring:** point an uptime monitor at `/api/health`. For error
monitoring, use a tool that lets you turn off request-body capture and IP
storage, and keep health data out of it.

## 8. Launch checklist

- [ ] `npm install`, `npm run build`, `npm test` all succeed
- [ ] AI variables set; a real checkup returns guidance; try several cases
- [ ] **A clinician reviews** `lib/catalog.ts`, `lib/triage.ts`, `lib/prompt.ts`
      and every article in `lib/articles.ts`; set `reviewedBy` on reviewed articles
- [ ] Open every source link in the library and confirm it is live and matches
- [ ] **A lawyer reviews** the Privacy, Terms and Disclaimer pages for your
      country, including rules on health information and AI health tools
- [ ] `NEXT_PUBLIC_OPERATOR_NAME`, `NEXT_PUBLIC_CONTACT_EMAIL`,
      `NEXT_PUBLIC_AI_PROVIDER_NAME`, `NEXT_PUBLIC_SITE_URL` set
- [ ] Provider spending cap and `DAILY_ASSESSMENT_BUDGET` set
- [ ] Host-level rate limiting on `/api/assess`
- [ ] Replace `public/logo.svg` and `app/icon.svg` with your final logo
      (the included mark is a placeholder drawn for this build)
- [ ] Test with a screen reader and on real phones
- [ ] Uptime monitor on `/api/health`

## 9. Remaining external dependencies

- An AI provider account and key (the only paid or metered part).
- A host (Vercel or any Node host) and, optionally, a domain.
- Human review: clinical and legal, as listed above.

## 10. Adding a language

All checker wording is in `lib/catalog.ts`, emergency wording in
`components/EmergencyScreen.tsx`, and articles in `lib/articles.ts`. Page text
is in each page file. The emergency phrase rules in `lib/triage.ts` are
English-only and must be written per language before a translated checker is
safe to offer.
