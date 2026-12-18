# Decisions

Append-only. Newest at the bottom. Each entry: date, decision, why, rejected alternatives, commits.

## D1 · 2026-10-03 · Ambassador donation pages are static pages under `public/<slug>/`

The first one is `doe.social/loucas-por-tennis`: logos, the Fortini project text, four photos with a lightbox, and one button per payment link. The slug is reserved in `src/pages.ts` so `/admin` can't create a page it would shadow.

- **Why:** the first page needed hand-tuned copy, photo crops and logos; a static file in `public/` is served before the Worker with no new code.
- **Rejected:** rendering it from the Worker (no second page yet to justify a template).
- **Commits:** 95adb1b, 5b79fe6, 242d1dd, ae99cf6.

## D2 · 2026-10-03 · A campaign's progress view lives at `/<slug>/painel`

- **Why:** "painel" is the everyday pt-BR word for a dashboard; it sits with the existing `/dados` and `/demo` sub-paths.
- **Rejected:** `/ao-vivo` (implies the event TV), `/insights` (implies analytics), `/resultados` (implies the campaign ended), `/stats`.

## D3 · 2026-10-03 · Monthly campaigns count active monthly donors

The panel shows "N doadores mensais · R$ X/mês" from subscriptions that are still active, so a cancellation lowers it.

- **Why:** counting first payments only would never reflect cancellations or renewals, and the panel would overstate the campaign.
- **Needs:** Subscriptions read on the restricted Stripe key (Checkout Sessions are listed with `expand[]=data.subscription`).
- **Rejected:** first payments only (works with today's key but drifts from reality); also total collected including renewals (would need Invoices read; can be added later).

## D4 · 2026-10-03 · Monthly goals are in R$ per month

- **Why:** same money-based goal as event pages, so the goal bar works the same way.
- **Rejected:** goal as a number of donors; no goal.

## D5 · 2026-10-03 · The ambassador-page skill lives in this repo

At `.claude/skills/ambassador-page/`, versioned with the image scripts (Vision background removal, shadow lift) and the page it copies from.

- **Rejected:** a personal skill in `~/.claude/skills/` (not shared, drifts from the repo).

## D6 · 2026-10-03 · One campaign model and one panel for events and ambassadors

No ambassador-specific panel. The existing live page grows to handle several payment links per campaign and monthly donations, and ambassadors use the same feature. Aim: something that could serve other nonprofits, not a Fortini one-off.

- **Why:** avoid two panels drifting apart; a campaign is a campaign whatever brings the donors in.
- **Rejected:** a separate ambassador panel; per-ambassador config hard-coded in `src/`.

## D7 · 2026-10-03 · A campaign is either one-time or monthly, never both

- **Why:** keeps the panel to one headline figure and one goal unit; no mixed campaign is needed yet.
- **Rejected for now:** mixed campaigns showing "R$ X arrecadados · R$ Y/mês".

## D8 · 2026-10-03 · Admin creates the Stripe product and payment links

Goal: a campaign is set up end to end in `/admin`, with no trip to the Stripe dashboard. Needs a second restricted key with write access to Products, Prices and Payment Links only, used only by `/admin`; public pages keep the read-only key.

- **Why:** the target is a product other nonprofits could use; pasting links made in Stripe doesn't scale.
- **Rejected:** pasting payment links; pasting a product ID (both still need the Stripe dashboard).
- **Pending:** confirm the write key (changes "doe.social never writes to Stripe").

## D9 · 2026-10-03 · Loucas por Tennis goal: R$ 1.000/mês

## D10 · 2026-10-03 · Panels are never indexed; access control is still open

Every Worker-rendered page sends `X-Robots-Tag: noindex, nofollow, noarchive` plus a matching meta tag, and `robots.txt` blocks AI crawlers from them. Whether panels need a password (or a secret link) is undecided.

- **Rejected:** fully public, indexable panels.

## D11 · 2026-10-03 · The admin write key is a separate secret, `STRIPE_ADMIN_KEY`

Resolves D8's pending point. A new restricted key with write on Products, Prices and Payment Links, stored as the Worker secret `STRIPE_ADMIN_KEY`, read only by the `/admin` handlers. The read-only `STRIPE_API_KEY` (now with Subscriptions read) stays the only key public pages use.

- **Why:** a leak or bug in a public panel can't create or change anything in Stripe.
- **Rejected:** adding write permissions to the existing read-only key.

## D12 · 2026-10-03 · Loucas por Tennis campaign live; no "Outro valor" or suggested amount yet

Deployed as version 6da65d4e; the `loucas-por-tennis` campaign is in production KV (4 links, monthly, R$ 1.000/mês). The page subtitle no longer repeats "transformar vidas".

- **Rejected for now:** an "Outro valor" button (Payment Links can't take a custom amount on recurring prices; the workaround is an R$ 10/mês link with adjustable quantity, to revisit once admin creates links); a "mais escolhido" badge (no donors yet, so it would be false).

## D13 · 2026-10-03 · Ambassador page layout: A/B pending between two external suggestions

Local picker at `public/_prototypes/loucas-ab/` (ignored on deploy via `.assetsignore`):
- **A · Convite**: an "Um convite das …" line, the main photo first, a cause-led headline, transparency before the buttons, R$ 50/100/200/400 with "sugerido" on R$ 50, a one-time exit, a trust line, a footer with the CNPJ, and a sticky "Doar todo mês" bar on phones.
- **B · Causa**: the current page tightened. The name is visible next to the logos, the subtitle is about the cause, the transparency text is shorter, photos sit in a swipe strip on phones, and buttons read "Doar R$ 50/mês". Nothing new is added.

The skill took the points both agree on (copy rules, agreement-safe name fields, WhatsApp card, attribution, checkout check). The layout itself waits on the user's pick.

## D14 · 2026-10-03 · Ambassador pages follow variant A ("Convite"), adjusted

`public/loucas-por-tennis/` is now A, with three changes from the user: the headline is just "Ajude a transformar vidas"; the main photo is the tennis class on the court in Belo Horizonte; and the "Por que doar para a Fortini?" text says what the money really pays for (incentive laws and grants pay the workshops and the team; monthly gifts pay the office: energy, internet, maintenance). The amounts are R$ 50/100/200/400 with "sugerido" on R$ 50. The page's facts were checked against `fortini-astro/src/data/fortini.json`. The A/B stays at `public/_prototypes/loucas-ab/` ("No ar", the original A, B) for further comparison, excluded from deploys by `.assetsignore`.

- **Rejected:** B ("Causa"). It's leaner, but the invitation from someone you know and the photo up front carry more weight on a link shared over WhatsApp.

## D15 · 2026-10-03 · Recurring donations are card only

The page says "Cartão de crédito". The four Loucas links currently offer card, boleto and Apple Pay (Apple Pay counts as card); restricting them to card is a live Stripe change waiting on the user's OK.

## D16 · 2026-10-03 · Hotfix: the live subtitle leads with the cause

Deployed as version 7f15b6cc, commit a9974f9 (not pushed). Before the A page ships, the live page's subtitle "Com uma doação mensal, você ajuda a manter a Fortini Social de portas abertas" became "Há 10 anos, a Fortini leva educação integral, esporte e cultura a crianças e adolescentes de escolas públicas da Grande BH." It has no numbers, because the paragraph below already says "mais de mil… 6 municípios".

- **Why:** "portas abertas" pitched the institution's survival rather than the cause.
- **"Finalista do Prêmio Melhores ONGs 2025" stays:** Fortini passed the first phase and competed in the second, final one.

## D17 · 2026-10-03 · Panels stay on a public link, hidden from bots

Anyone with `doe.social/<slug>/painel` can open it; no password or secret link. Search engines and AI crawlers stay out through what D10 already shipped: `X-Robots-Tag: noindex, nofollow, noarchive` plus the meta tag on every Worker page, `Disallow: /*/painel` and `/*/dados` for all agents, and a site-wide `Disallow: /` for the AI crawlers in `robots.txt`. Checked in production: `/loucas-por-tennis/painel` sends the header.

- **Why:** ambassadors share the panel themselves; a password adds friction and protects numbers that aren't sensitive.
- **Rejected:** password per campaign; secret link per campaign (for now).
- **Later:** a dynamic OG image for each panel that shows the current total, so a shared link previews progress. Not started.

## D18 · 2026-10-03 · "Finalista do Prêmio Melhores ONGs 2025" links to the MG first-phase result

The trust line now links to https://premiomelhores.org/resultado-minas-gerais, the only public proof found. It lists "Fortini Investimento Social" among the MG organizations "que seguem para a segunda fase"; per D16, the second phase is the final one. The page itself never says "finalista".

## D19 · 2026-10-03 · Campaign progress is for ambassadors, not donors

The ambassador page shows no donor count or progress toward the monthly goal; that lives on `/<slug>/painel`, which the ambassadors follow (D17). The critique suggested a live "N doadores mensais · R$ X de R$ 1.000/mês" line near the amounts.

- **Rejected:** a live progress line on the donation page; a "Acompanhe a meta" link to the panel.

## D20 · 2026-10-03 · The phone "Doar todo mês" bar waits for the lead

From the critique: at 360×640 the bar covered the H1, asking for a monthly gift before the page said what for. It now starts hidden and shows once the lead sits fully above it, still hiding while the amounts are on screen. Its button is capped at the text column (it spanned 780px over a 536px column at 820px).

- **Rejected:** smaller thumbnails to fit the lead in the first 640px. With the bar gone, the H1 already fits.
- **Note on D15:** its text still says the card-only switch was waiting on the user's OK; it was done. The 4 links are `card` only with `submit_type: donate` (checked in Stripe live, 2026-10-03).

## D21 · 2026-10-03 · One-time gifts on an ambassador page use the campaign's own link

"Prefere doar uma vez?" now goes to a one-time payment link on the Loucas product instead of `fortini.org.br/doe?ref=loucas-por-tennis`, so the gift stays attributed to the ambassador in Stripe. Price `price_1UMavDGOg3j34iS8uJoeDqA6`: one-time, donor-chosen amount, minimum and preset R$ 50. Link `plink_1UMavHGOg3j34iS88Cm8sAlV` (https://donate.stripe.com/cNi14n4ZRgaLbwi8BZe7m0M): Stripe's default payment methods (Pix, card, boleto, Apple Pay), `submit_type: donate`, name and phone required, `metadata` `ambassador=loucas-por-tennis`, `cadence=one-time`. The copy is "Quer fazer uma doação única? Clique aqui e escolha o valor" (the user's wording); "qualquer valor" stopped being true with the minimum, and the minimum shows on the checkout.

- **Why:** the fortini.org.br page only carried `?ref=`, which Stripe doesn't record on the payment.
- **D7 still holds:** the link isn't in the campaign's `paymentLinkIds`, so the monthly panel doesn't count one-time gifts.
- **Rejected:** a separate one-time product (the user wanted it on the same product); card only (that rule is for recurring links).
- **Product renamed** from "Doação mensal" to "Doação para a Fortini Social": Stripe shows the product name on every checkout, and the one-time one said "Doação mensal". Monthly checkouts still say "por mês". Rejected: "Doação · Loucas por Tennis" (reads as a gift to the ambassador, not to Fortini).

## D22 · 2026-10-03 · Open: Astro migration and link tracking (findings, nothing decided)

Parked by the user, to revisit. Nothing changed in code because of this.

**Astro.** The project is about 2,400 lines (`src/views/live.ts` alone is 955), and its only runtime dependency is `uqr`. Leaning: no migration now. When a second ambassador page arrives, use Astro for the static pages only, built into `public/`, and have them import `fortini-astro/src/data/fortini.json` instead of copying facts by hand. The Worker keeps the panels, `/admin` and Stripe. If `src/index.ts` grows, a router such as Hono fits the Worker better than Astro.

**Link tracking without Dub** (the doc "Link tracking without Dub", https://claude.ai/code/artifact/2da8f7ab-d935-43a7-aa2e-e87f2385b8d5). Everything it adds is Worker work: page-view logging, a `/d/<slug>` redirect that passes a click id to Stripe, reading Checkout Sessions, QR codes from `uqr`, and a funnel view in `/admin` backed by D1. Astro doesn't help any of it. Findings that touch ambassador pages:

- **Static pages skip the Worker** (D1), so the doc's view logging misses them. To count their views, use `run_worker_first` for those paths in `wrangler.jsonc`, or a beacon.
- **`/d/` is only needed where we don't control the click:** QR codes and printed links. An ambassador page can add `client_reference_id` to the Stripe link itself, with a few lines of JS, e.g. `loucas-por-tennis_whatsapp`, taken from the inbound `src`/`utm_source`, with `_direct` when there's none. It's stored on the Checkout Session, which the Worker already reads ([Stripe: Track a payment link](https://docs.stripe.com/payment-links/url-parameters)).
- **UTMs on Stripe links do nothing for us.** Stripe only forwards them to the post-payment redirect URL, and our links use the hosted confirmation. Each amount already has its own link, so they add nothing there either. The 5 Stripe links on the Loucas page still carry them; the other 7 outbound links' UTMs are fine.
- **WhatsApp strips the referrer,** so each channel needs its own tagged link (`?src=whatsapp`, `?src=insta`).

**Open questions:**
- Replace the Stripe-link UTMs with `client_reference_id` now, or wait for the tracking plan?
- Is city-level location acceptable under LGPD, or only state?
- Short links on `doe.social/d/…`, or a separate short domain?
- Which Dub plan is Fortini paying for today?

## D23 · 2026-10-03 · Tooling direction: Vite+ for checks, Hono later; no framework migration

Research findings, with the user's go-ahead to try Vite+. Nothing is installed yet.

- **No framework migration.** The code already follows web standards: `fetch`/`Request`/`Response`, `crypto.subtle`, `Intl`. TypeScript is strict with `noUncheckedIndexedAccess`. 8 Vitest tests pass and `tsc` is clean. Rejected: Effect (a new programming model for about 750 lines of logic), Octane (beta, and there's no React here), a full-stack Astro or Next migration (it would rewrite the working panel).
- **Gaps to fix, in order:**
  1. No linter or formatter, and no CI.
  2. About 400 lines of the panel's browser JS sit inside a template string (`src/views/live.ts`, from line 534), with no type checking or linting.
  3. HTML is built from template strings with manual escaping; `notice` in `views/admin.ts` is injected raw, so every caller must escape.
  4. The router in `index.ts` is hand-rolled.
- **Linting, formatting and tests: Vite+ (`vite-plus` 1.0.0), not Biome.** It bundles `vitest` 5.0.1 (the repo's version), Oxlint with type-aware rules on TS 7 (`oxlint-tsgolint`; the repo is on TypeScript 7), and Oxfmt. Cloudflare owns VoidZero since June 2026, and Astro since January 2026. Risks: 1.0 is from 2026-09-28; `oxfmt` is pre-1.0; the docs don't cover a "checks only" setup where wrangler still builds the Worker.
  - **Trial, blocked until 2026-10-05 05:37 UTC** by `minimumReleaseAge` (7 days) in `pnpm-workspace.yaml`. Steps: `pnpm add -D vite-plus`, then `vp test`, `vp lint` (type-aware) and `vp fmt --check`; confirm `wrangler dev` and `wrangler deploy --dry-run` are unaffected. Fallback: `oxlint` + `oxfmt` directly, then Biome.
- **Then:** move the panel's JS into `public/js/live.js` with `// @ts-check`; add CI running `tsc` + tests + lint; then Hono 4.13 with `hono/jsx` (escaping by default), one route at a time, `/admin` first.
- **Not now:** Cloudflare's `@cloudflare/vitest-plugin` 1.3.6 (tests inside the Workers runtime) requires Vitest `^4.1`; the repo is on 5. The in-memory fakes are enough for now.

## D24 · 2026-10-03 · Vite+ adopted for the checks; browser code is TypeScript

**The trial passed, so the user's go-ahead stands and Vite+ is in.** The user asked to bypass the 7-day quarantine for it. `pnpm-workspace.yaml` exempts only `vite-plus` and `@voidzero-dev/vite-plus-*` (the core and its platform binaries, all published 2026-09-28) via `minimumReleaseAgeExclude`; the rest stays under quarantine. Remove the exemption after 2026-10-05.

- **Results:** `vp test` runs the same 8 tests on Vitest 5.0.1. `wrangler deploy --dry-run` builds the Worker unchanged (97 KiB) and ignores `vite.config.ts`.
  - **Format:** `useTabs` and `printWidth` 120, chosen as the width that rewraps the fewest lines (183 at 120 vs 347 at 100). JSON uses 2 spaces, as pnpm writes `package.json`, and `.jsonc` has no trailing commas. `public/`, Markdown and generated types are left alone.
- **Type-aware lint found 9 issues; all fixed.**
  - A real bug: admin form fields went through `String(data.get(...))`, so a file posted in their place became "[object File]". `field()` in `src/index.ts` now takes only strings.
  - The others: `URLSearchParams` stringified implicitly, and a test spread an untyped JWK.
- **Browser code is TypeScript.**
  - **Where:** `src/client/` has its own `tsconfig.json` (DOM types) and compiles with the TS 7 already installed (`tsc -p src/client`) into `public/js/`, which is gitignored. Wrangler runs that compile through `build.command` before `dev` and `deploy`. No new dependency and no bundler.
  - **Moved so far:** the ambassador page's inline script, now `src/client/ambassador.ts`, shared by every ambassador page and loaded as an ES module. It throws if a markup hook is missing.
  - **Next:** the panel's script in `src/views/live.ts`.
  - **Rejected:** bundling with esbuild or Vite now. One file with no imports doesn't need it, and Vite+ can take over the build later.
- **Next steps** are written up in `README.md`: the panel script, CI, Hono, Astro.

## D25 · 2026-10-03 · Types come from checks: Valibot at the edges, no assertions

The user flagged `as X` and similar practices. External data used to be typed by assertion and never checked: Stripe (`stripeGet<T>` returned `response.json()` as `T`), Dub (`as T`), Cloudflare Access certs and JWTs (`as { keys }`, `JSON.parse`), page configs (`kv.get<PageConfig>`) and the cached summary. The tests used `as unknown as Env`, `{} as ExecutionContext` and `!`.

- **Validation:** Valibot 1.5.0 (user's choice).
  - **Stripe** responses keep only the fields the code uses. A `status` Stripe adds later stays a plain string, so it can't break the whole list.
  - **Dub** links are checked.
  - **Access:** only RSA keys are kept from the certs (other key types are skipped, not fatal), and the JWT header and claims are checked.
  - **KV:** a config that fails the schema is logged (`page_invalid`) and treated as missing.
  - **Cache:** the cached summary is re-checked.
  - **Types:** `PageConfig` and `Summary` are now derived from their schemas.
  - **Checked:** the 3 production KV configs pass the schema.
  - **Cost:** the Worker grows from 31 to 35 KiB gzipped.
- **Narrow bindings:** `src/bindings.ts` (`PageStore`, `AssetStore`, `Bindings`, `Background`). `handle()` is exported for tests, and the default export only adapts `Env` to it. `test/fakes.ts` fakes those interfaces exactly.
  - **New test:** a Stripe response missing `payment_status` returns 502 "unavailable" instead of a wrong total.
- **Stricter compiler flags:** `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`.
- **Lint rules** (Oxlint, type-aware), all errors: `consistent-type-assertions` (never; `as const` allowed), `no-non-null-assertion`, `no-explicit-any`, and `no-unsafe-assignment`/`-return`/`-member-access`/`-argument`/`-call`.
- **Also fixed:** an admin notice escaped only `<` (now `escapeHtml`); `querySelectorAll<HTMLAnchorElement>` in the browser code became an `instanceof` filter; `listPages` no longer hand-writes a type predicate.
- **Rejected:** installing the community "typescript-expert" skill (skills.sh). It's generic, mostly about monorepos and bundlers, and partly outdated (it says Biome has no type-aware linting); its useful parts are the flags and rules above. Zod 4, for its bigger bundle. Hand-written guards, because types and checks drift apart.
- **Not covered yet:** the panel's browser script inside `src/views/live.ts`. It's still JavaScript in a string (README next step 1).

## D26 · 2026-10-03 · Modern ECMAScript pass: `using` in tests; the rest waits on runtimes

Audited the code against the modern-ECMAScript patterns (ES2023–ES2026).

- **Adopted: `using` for test cleanup.** Every test used `try { … } finally { vi.unstubAllGlobals(); vi.restoreAllMocks() }`. `test/fakes.ts` now has disposable helpers (`stubNetwork`, `silenceLogs`, and `stubStripe` in the campaigns test), so a test writes `using _network = stubNetwork(…)` and cleanup can't be forgotten.
  - **Why it works:** Vite+ compiles `using` for Node 22 (checked with a throwaway test), and Node 22 has `Symbol.dispose`.
  - **Types:** `tsconfig.json` adds the `esnext.disposable` lib (types only).
  - **Why not Vitest's own disposal:** its spies are disposable at runtime, but `@vitest/spy` 5.0.1 doesn't declare it in its types, so `silenceLogs()` wraps one.
- **Kept on purpose:**
  - **`.sort()` in `stripe.ts`, `pages.ts`, `index.ts`:** each sorts an array it just built (`filter`/`flat`/`push`), so nothing shared is mutated. `toSorted()` would only add a copy.
  - **`reduce` sum in `summarize`:** integer cents, so `Math.sumPrecise` (ES2026) adds nothing.
  - **`atob`/`charCodeAt` in `access.ts` and `btoa(String.fromCharCode(…))` in the tests:** the replacements are `Uint8Array.fromBase64(…, { alphabet: "base64url" })` and `toBase64()`. Node 22.18, which runs the tests, doesn't have them (it checks `undefined`). Revisit when tests run in workerd (`@cloudflare/vitest-plugin`) or on Node with V8 ≥ 14.
  - **`new Promise` in `loadConfetti`:** a real executor wiring `onload`/`onerror`, not resolver hoisting, so `Promise.withResolvers()` doesn't apply.
- **For README next step 1 (the panel's script to TypeScript):** `nextColour()` shuffles with `[...PALETTE].sort(() => Math.random() - 0.5)`. That's a biased shuffle (a random comparator isn't a valid sort), so it should become Fisher–Yates. Use nothing newer than ES2022 in the panel's browser code until we know which TV browsers it runs on; `toSorted`, Set methods and iterator helpers need recent engines.

## D27 · 2026-10-03 · Answers from the open-questions round

- **Cancelling:** a monthly donor cancels by asking Fortini, by e-mail (contato@fortini.org.br) or the site's contact form. "cancele quando quiser" on the page now links to a `mailto:` with the subject filled in.
- **No receipt promise:** the page never mentioned receipts, so the question about Stripe's receipt e-mails goes away with the thank-you message (parked).
- **Copy:**
  - "Sua doação mensal paga" became "ajuda a pagar".
  - "10 anos" left the trust line (the logo and the lead already say it).
  - Separators are written `&nbsp;·` so a wrapped line never starts with "·". The trust line still wraps on desktop (about 600px of text in a 544px column); that was a wrong claim in the critique.
- **Thumbnails:** exported at 480² as `img/<name>-thumb.webp`. The three went from 487 KB to 144 KB. The 1000² files stay for the A/B prototypes. The skill's export rule changed so the next page doesn't repeat it.
- **Stripe links:** `client_reference_id` replaces UTMs.
  - **How:** `src/client/ambassador.ts` adds `client_reference_id=<slug>_<source>` to every `donate.stripe.com` link, where `<source>` is the visit's `?src=`/`?utm_source=`, else the referrer, else `direct`.
  - **Checked:** in the browser, `whatsapp`, `instagram-stories` and `direct` all come out right, and Stripe serves the link with the parameter.
  - **Skill:** it was teaching UTMs on Stripe links; that's fixed.
- **Tracking without Dub (D22):**
  - City-level location is fine.
  - Fortini is on **Dub Pro ($30/mo)**, which counts clicks but doesn't tie them to donations; that needs Business ($90/mo).
  - A redirect route is only needed where we don't control the click: QR codes and printed links. Ambassador pages tag the Stripe link themselves. Name it `/<slug>/qr` rather than `/d/<slug>`, so it sits beside `/<slug>/painel` and `/<slug>/dados`.
- **Stripe key permissions:**
  - **Subscriptions read:** the user added it to `STRIPE_API_KEY`. It will be proven by the first real monthly donor.
  - **Charges read:** possibly added. Subtracting refunds stays pending until that's confirmed.
- **Panel browser target:** the TVs at events are usually LG (webOS) or Samsung (Tizen), whose browsers vary by model year. That isn't something to ask for. When the panel's script moves to TypeScript, compile it with `target: "es2020"` and use no browser APIs newer than the ones it already uses (`structuredClone`, `??=`), which have already worked at events.
- **Wrangler:** 4.136.3 → 4.141.0, the newest version past the 7-day quarantine; types regenerated.
- **`/admin` creating Stripe products and links (D8/D11):** the plan is in `docs/plans/admin-creates-stripe-links.md`, for a later session.
- **Subtitle and "Por que doar" (user's call):**
  - **Subtitle:** shortened to one sentence: "Há 10 anos, a Fortini leva educação integral, esporte e cultura a crianças e adolescentes de escolas públicas." The meta and `og:description` use the same text.
  - **"Por que doar":** now opens with the reach and says the region once, next to the cities: "Hoje são mais de mil crianças e adolescentes, em 6 cidades da Grande BH."
  - **New ending:** "…ajuda a pagar essas despesas, como energia, internet e manutenção: a estrutura por trás de todo esse trabalho." It replaces "para que cada oficina continue acontecendo", which implied the workshops depend on the gift.
  - **Line breaks:** "Grande&nbsp;BH" uses a non-breaking space, so the name never splits across lines.
- **For this release (user's call):**
  - **All four amounts use the same filled button,** with no "sugerido" badge. No amount is singled out until there's data to pick one.
  - **"cancele quando quiser" is plain text again.** The `mailto:` link came out: the page is for winning donors, not for showing the way out. Donors still cancel by asking Fortini (e-mail or contact form).

## D28 · 2026-10-06 · A campaign setup module behind /admin, as a pure refactor first

The architecture review of 2026-10-03 (candidate 01) found `handleAdmin` mixing HTTP with the campaign lifecycle, and `dub.ts` shallow while the short link rules sat in `index.ts`. The plan is in `docs/plans/campaign-setup-module.md`.

- **Decided:** a new `src/campaign-setup.ts` for create, edit and delete. It takes raw form strings and returns typed outcomes; `views/admin.ts` turns them into Portuguese text. `dub.ts` is deepened in place into the short link module. Tests keep the `fetch` stubs. Behavior doesn't change, and create gets tests before any code moves.
- **Why:** lifecycle rules in one module, tested without forging an Access JWT. D8 (admin creates Stripe links) gets a place to go. Escaping happens once, in the view.
- **Rejected:** shipping it together with D8 (a refactor and a behavior change in one diff); the module returning Portuguese notes (copy in domain code, tests asserting sentences); injecting Stripe/Dub ports now (revisit with D8); keeping the short link rules private to campaign setup, or in a new file over `dub.ts`; the names `campaigns.ts` and `admin.ts`.
- **Commits:** `feat: add natal donation page with per-nucleo links and qr codes`.

## D29 · 2026-12-12 · Karatê 2027: its own product, three monthly links and a page at /karate-2027

The karatê project ends 2026 with no funding for 2027. The money raised here pays the karatê teachers, not the office (unlike the ambassador pages, D14).

- **Stripe (live, created from the CLI with the user's OK):** product `prod_VnQ8ELHzcveKkt` "Fortini – Karatê", with the user's description. Three monthly BRL prices:
  - R$ 9,90: `price_1UlpIPGOg3j34iS8f7cMJLoP`, link `plink_1UlpIQGOg3j34iS8Q0WRVDKh` (https://donate.stripe.com/6oUcN5gIzbUvfMy7xVe7m0O)
  - R$ 19,90: `price_1UlpIRGOg3j34iS8yEqNVaro`, link `plink_1UlpITGOg3j34iS8KiCiHxpd` (https://donate.stripe.com/14A14n4ZR8Ij7g2f0ne7m0P)
  - R$ 29,90: `price_1UlpIUGOg3j34iS8Vf8cx2Uq`, link `plink_1UlpIVGOg3j34iS8VDDfD4hy` (https://donate.stripe.com/dRmeVdcsj2jV7g28BZe7m0Q)
- **Link settings:** copied from the Loucas monthly links: card only (D15), `submit_type: donate`, name and phone required; Stripe always asks for the e-mail on a monthly payment. They add:
  - **Student field:** optional text field `nomedoaluno`, labeled "Nome do aluno com quem você tem vínculo". The wording avoids matching "ligado/ligada" to the donor's gender.
  - **Thank-you message:** "Obrigado por fazer parte! Graças a você, o tatame continua em 2027." then "Fortini Investimento Social" on its own line.
  - **Metadata:** `campaign=karate-2027` and `cadence=monthly` on the product, prices and links, and `campaign=karate-2027` in `subscription_data`.
- **Phone label:** Stripe's own field, so the label is fixed ("Telefone"), not "WhatsApp" (user's call). A text field labeled WhatsApp would have skipped the number check and wouldn't save the number on the customer.
- **Page:** `public/karate-2027/`, built from the ambassador template with the same script hooks. It has the Fortini logo only and "Karatê da Fortini Social" as the invitation line. The three amounts sit in one row, with "por mês" under each amount, so "R$ 29,90" fits at 360px. There's no one-time link and no "Por que doar" office text. "Sobre o projeto" takes its facts from fortini-astro's `karate.json`.
- **Photos:** one, from the user: `OFICINA_Karatê_Sarzedo-158.jpg` (Sarzedo). The main photo and `og.webp` cut about 20% off the left, mostly empty wall (user's call): crop `1094 82 4378 2918` for the 1200×800 main photo (50 KB) and `1094 82 4378 2298` for `og.webp` (1200×630, 34 KB). The lightbox keeps the uncropped photo (1600px, 81 KB); the original is 1.3 MB. With one photo the thumbnail row is gone, and the lightbox hides its arrows and counter (`body:not(:has(.more))`). No karate photo exists in fortini-astro, and the site's taekwondo photos are out (user's call).
- **Rejected:** one link with all three amounts (a Stripe link for a monthly payment carries one price); the product name "Doação para a Fortini Social" (the user named it); changing the Slack/monday pipeline now (follow-up; Karatê gifts arrive there as ordinary donations, and the student name doesn't reach monday).
- **No panel for now (user's call):** no KV campaign and no goal, so `/karate-2027/painel` doesn't exist. Add a campaign later if the user wants to track progress.
- **Commits:** `feat: add karate-2027 donation page`.

## D30 · 2026-12-12 · Deploys move from Wrangler to cf

The user asked to deploy with `cf`, Cloudflare's new CLI (1.0.0-rc.7), instead of Wrangler. `cf migrate wrangler.jsonc` wrote `cloudflare.config.ts` (Worker, route, settings, the 3 secrets, the KV store with the same ID, assets) and `wrangler.config.ts` (the `src/client` build step and the `public` directory), and added `cf` as a dev dependency.

- **Build with Wrangler, deploy with cf:** `pnpm run deploy` is `cf-wrangler build && cf deploy --prebuilt`.
  - **Why not `cf build`:** `cf build` and plain `cf deploy` detect a framework before they look for a Cloudflare build tool. With `vite-plus` in `package.json`, `cf` treats the repo as a Vite+ app and runs `vp build`, which fails (`vite.config.ts` only configures the checks, D23). Nothing in the config overrides it (checked in the docs and in the `cf` source).
  - **The workaround:** `cf-wrangler` is the program inside Wrangler that `cf` itself calls when there's no framework. It builds `.cloudflare/output/v1/`, and `--prebuilt` deploys that output without detecting anything. Both are documented flows.
  - **Local dev:** `pnpm dev` is `cf-wrangler dev`.
- **wrangler.jsonc stays** for the Wrangler commands that still read it (`wrangler kv`, `wrangler secret`, `wrangler types`), with a note at the top to change it and `cloudflare.config.ts` together. Its comments moved into the new config files.
- **The migration ran with `--force`** because of untracked files unrelated to the build (`.codex/`, `DESIGN.md`, `.impeccable/`).
- **Checked:** `cf deploy --prebuilt --dry-run` showed the same bindings as before, 72 asset files, and nothing to create. `pnpm check` passes. `pnpm dev` serves the pages and `/admin` answers 403. `/<slug>` redirects to `/<slug>/` (307), as production already did.
- **Rejected:** adopting `@cloudflare/vite-plugin` so `vp build` builds the Worker (a bigger change that also touches the test setup; it goes against D23 keeping Vite+ to the checks); deleting `wrangler.jsonc` now (the ambassador skill's `wrangler kv key put` reads it); staying on Wrangler (the user's call).
- **Commits:** `build: migrate deploys from wrangler to cf`.

## D31 · 2026-12-12 · One-amount pages with a QR code: /karate-2027/1 to /3

The user asked for subpages with a single amount and a QR code: `/karate-2027/1` is R$ 9,90, `/2` is R$ 19,90 and `/3` is R$ 29,90, in the main page's order.

- **Same page, one button:** each subpage is the main page with one amount button and a QR code. The value appears once, on the button (user's call: it was in the heading, the button and the QR caption). The heading is "Sua doação mensal", and the QR caption is "Para doar pelo celular, aponte a câmera para o código." An "Ou aponte…" caption only made sense right under the button, not under the photo. The QR's screen-reader label is "QR code para doar", also without the value. **QR placement:** on phones and tablets the QR sits under the button, exactly as wide as it, with the caption underneath (user's call). On desktop, `ambassador.ts` moves it under the photo in the right column (16rem, caption beside it), the same way it moves the gallery. Under the button, it left an empty right column and a tall left one (user's call: "dead area"); now the page fits one 1400×970 screen. The script only does this when a `.qr` is on the page, so other pages don't change. Without JavaScript the QR stays under the button.
- **QR target:** the amount's Stripe link with `client_reference_id=karate-2027_qr`, so a scan opens checkout directly and is counted apart from page visits. These are the same codes as the PNG/SVG files made for the user earlier. The button still gets `karate-2027_<source>` from `ambassador.ts`.
- **Generated, not hand-copied:** `scripts/single-amount-pages.mjs <slug>` builds `public/<slug>/<n>/index.html` from the main page. It fails if the expected markup isn't there exactly once, makes `img/` paths absolute, adds `og:url` and a canonical link to the main page, and the subpage CSS. The QR is inline SVG from `uqr`, like the panel's. **Edit the main page, then rerun the script.**
- **Routing:** static files are served before the Worker, so `/karate-2027/1/` doesn't reach the KV lookup; `/karate-2027/1` redirects to the trailing slash like every static page.
- **Rejected:** copying the pages by hand (they'd drift from the main page); a QR pointing to the subpage itself (one more step before checkout); query strings like `?valor=1` (the page is static and the user asked for paths).
- **Commits:** `feat: add single-amount karate-2027 pages with qr codes`.

## D32 · 2026-12-18 · Natal 2026: one page, a link and a QR code per núcleo, attributed by Stripe link

Ana (Fortini) asked for a Christmas pilot with families, starting 2026-12-18 at 19h: one donation page, monthly R$ 9,90 / 19,90 / 29,90, one trackable link and QR code per núcleo, and no generic URL shortener, so families trust the link. Five núcleos at first, then two more the same day. The karatê links cover every school in their city.

- **Stripe (live, created from the CLI with the user's OK):** product `prod_Vpk8vro5VRUemY` "Doação para a Fortini Social" (same donor-facing name as the ambassador product, separate for reporting), with a Natal description and the Fortini image. Three monthly BRL prices: `price_1Uo4duGOg3j34iS817jRHO0N` (R$ 9,90), `price_1Uo4dvGOg3j34iS8gtSDQJbF` (R$ 19,90), `price_1Uo4dwGOg3j34iS8OGtMfolL` (R$ 29,90).
- **24 payment links, three per núcleo:** `geral` (the main page), `sarzedo-tenis`, `sarzedo-karate`, `mario-campos-karate`, `contagem-sandra-rocha`, `contagem-padre-camargos`, `contagem-judo` and `betim-taekwondo`. Each has `metadata.nucleo` and `metadata.campaign=natal-2026`, copied to `subscription_data.metadata`, so every subscription carries its núcleo. Settings copied from the karatê links (D29): card only, name and phone required, the optional "Nome do aluno com quem você tem vínculo" field, and a Natal thank-you message. The link codes are in `scripts/natal-pages.mjs`.
  - **`submit_type: donate`:** links created without it get a `buy.stripe.com` URL. Setting it moves the same link to `donate.stripe.com`, which reads better to families and is what `ambassador.ts` tags with `client_reference_id`.
  - **Count by núcleo:** `stripe subscriptions search --live --query "metadata['campaign']:'natal-2026'"`, grouped by `metadata.nucleo`.
- **Pages:** `public/natal/index.html` (the `geral` links) is the main page, built from the karatê page. `scripts/natal-pages.mjs` builds `public/natal/<núcleo>/index.html` from it, with that núcleo's links and photo, and writes a QR code per núcleo page to `public/natal/qr/<núcleo>.{svg,png}`. The QR points to the núcleo page with a trailing slash, not to checkout, because there are three amounts to choose from. **Edit the main page, then rerun the script.**
- **Copy:** Ana's campaign text and her WhatsApp art ("Um presente que dura o ano todo", "Faça parte dessa rede"). Facts from `fortini.json`.
- **Photos:** a real photo from each núcleo (user's call), from the "Registro de Fotos e Vídeos" shared drive, cropped as in the ambassador skill (hero 1200×800, `og` 1200×630, full 1600px). The main page uses the Sandra Rocha percussão photo. Padre Camargos runs judô in the photo found (E.E. Padre Camargos, April 2026). Betim's is the whole Petrovale group at night, so faces are small. Ana validates them all.
- **Rejected:** three links plus `client_reference_id` per núcleo (the reference lives only on the Checkout Session, so counting needs a script; with one link set per núcleo, each subscription carries it); query strings like `?src=sarzedo-tenis` (paths read better on print); QR codes straight to checkout (three amounts); Ana's art as the main image (the user preferred a real photo).
- **Commits:** `feat: add natal donation page with per-nucleo links and qr codes`.
