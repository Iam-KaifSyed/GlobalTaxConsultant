# TASKS.md — Global Tax Consultant Website

Status key: ✅ done · 🔄 in progress · ⬜ pending · 🚧 blocked on client

## Phase A: Foundation & Static Shell — ✅
- [x] Repo audit; old experimental site backed up **outside** the project directory (timestamped) and removed; `.git` preserved
- [x] `src/lib/config/tokens.ts` brand tokens (midnight, royal navy, champagne gold, ivory, ink, muted text, borders, focus `#2563EB`; Manrope/Inter)
- [x] `.env.example` — PUBLIC variables only (`PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_PHONE`, `PUBLIC_EMAIL`, `PUBLIC_GA_MEASUREMENT_ID`, `PUBLIC_GOOGLE_ADS_ID`); no secrets
- [x] Core layout: `BaseLayout.astro`, `Header.astro` (mega-menu + mobile drawer), `Footer.astro`, `MobileContactBar.astro`, skip link
- [x] Homepage static shell with hero copy + CTAs (works without JS/WebGL)
- [x] Service data model: typed `src/lib/services.ts` — 12 services, 5 categories, official govt links, fee/timeline notes with no-guarantee disclaimers

## Phase B: 3D Global Compliance Atlas — ✅ (visual QA pending)
- [x] Single reusable `HeroCanvas` + `AtlasGlobe` (procedural globe, graticule, India arcs, orbital rings, floating documents)
- [x] Seven narrative chapters (`Narrative.tsx`, IntersectionObserver reveals) around one canvas
- [x] Adaptive tiers ULTRA→FALLBACK in `src/lib/tier.ts` (capability-based, FPS watchdog downgrade, pause offscreen/hidden)
- [x] Static poster `/poster-globe.svg` paints immediately; FALLBACK tier = poster only; `aria-hidden` canvas
- [x] Single canvas instance (mobile block / desktop absolute — one WebGL context)
- [ ] Visual QA in a real browser (screenshots, motion, reduced-motion, no-WebGL)

## Phase C: Service Pages & Supporting Pages — ✅
- [x] Dynamic route `src/pages/services/[slug].astro` + catalogue `src/pages/services/index.astro`
- [x] All 12 service pages: breadcrumbs, H1, what/who/documents (indicative, "never upload"), process, fees & timelines (no guarantees), official links, FAQs, related services, sticky enquiry aside
- [x] `/about`, `/contact`, `/faqs`, `/privacy`, `/terms` (plain-language drafts), `/thank-you`, `/404`

## Phase D: Lead Generation (WhatsApp-first) — ✅ (pending client number)
- [x] `wa.me` click-to-chat everywhere via `buildWhatsAppUrl` in `business.ts`
- [x] Enquiry form: name/phone/service/message/consent only; PAN/Aadhaar/bank/password warning; validation; 60s duplicate guard
- [x] `formEnabled: false` — handoff to WhatsApp with prefilled message; **never fake submission success**
- [x] WhatsApp number injected at build time via `define:vars` (no window globals)
- [x] `tel:` phone links + sticky mobile contact bar (rendered only when configured)
- [ ] 🚧 Client supplies real `PUBLIC_WHATSAPP_NUMBER` / phone / email (CLIENT_REQUIREMENTS.md) — then CTAs go live one-tap

## Phase E: SEO, Analytics, Security — ✅
- [x] Unique titles/descriptions, canonicals, OG/Twitter (`public/og-cover.svg`), `robots.txt`
- [x] `@astrojs/sitemap` (excludes /thank-you and /404)
- [x] Structured data: ProfessionalService, BreadcrumbList, Service, FAQPage — no fabricated reviews/ratings
- [x] GA4/Ads load only when client IDs supplied; events carry no PII
- [x] Static output: no server routes, DB, uploads, auth, payments, or secrets in bundles

## Phase F: Optimise, Test, QA — 🔄
- [x] Production build passes (21 pages)
- [x] Fixed: HardHat SVG path typo, "Acknowlegement" typo, duplicate hero canvas, `__GTC_WHATSAPP__` global, broken `/og-cover.jpg`, stale `.env.example`
- [ ] Run `npm run check` (astro check) and fix type errors
- [ ] Browser QA: 320/375/768/1024/1440/1920 no overflow; keyboard nav; reduced-motion; no-WebGL poster fallback; form validation/duplicate/handoff
- [ ] Lighthouse (LCP/INP/CLS, bundle budget) and screenshots
- [ ] Clean up: delete unused `tailwind.config.mjs` and any empty `src/content/` folder if present
- [ ] Update HANDOFF.md status at checkpoint

## 🚧 Client Blockers (CLIENT_REQUIREMENTS.md) — launch blocked until confirmed
- [ ] Logo, real phone/WhatsApp number, email, office address, operating hours
- [ ] Qualifications/affiliations (never invented), testimonials (only if genuine)
- [ ] Pricing & turnaround wording, final privacy/terms wording
- [ ] GA4/Ads IDs, domain & deployment ownership

## Constraints (standing orders)
- No git add/commit/push without explicit permission.
- No admin/CMS/auth/payments/D1/R2/paid third-party services. No Twilio/SendGrid.
- Placeholders stay clearly labelled; never publish placeholder details as facts.
- No fake form success. No invented credentials, testimonials, guarantees.
- Budget: INR 10,000 total (5,000 advance received / 5,000 balance).
