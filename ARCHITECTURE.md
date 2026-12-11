# ARCHITECTURE.md — Global Tax Consultant Website

## Overview
Production Astro website for Global Tax Consultant (globaltaxconsultant.in). Premium Indian tax and business consultancy brand. Clean-slate static build: 12 confirmed services, one reusable 3D "Global Compliance Atlas" canvas, WhatsApp-first lead generation. No admin, CMS, auth, payments, database, file uploads, or paid third-party services.

## Tech Stack
- **Framework**: Astro 5 (static output, islands architecture)
- **3D**: React Three Fiber 9 + Drei 10 + Three.js 0.174 (single hero canvas, lazily loaded)
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` plugin; `@theme` tokens in `src/styles/global.css`
- **TypeScript**: strict mode
- **Build**: `astro build` → static HTML + minimal JS (21 pages)
- **Deployment**: static hosting (any); set `PUBLIC_*` env vars at deploy time

## Directory Structure
```
src/
  components/
    layout/        Header (.astro), Footer, MobileContactBar
    ui/            FaqAccordion (details/summary)
    sections/      Narrative.tsx, ServicesExplorer.tsx, ServiceIcon.astro
    three/         HeroCanvas.tsx, AtlasGlobe.tsx
    forms/         EnquiryForm.astro (WhatsApp handoff, no fake success)
  layouts/         BaseLayout.astro (SEO, OG, JSON-LD, analytics, skip link)
  lib/
    config/        tokens.ts, business.ts, content.ts
    services.ts    Typed array of 12 services (single source of truth)
    tier.ts        Adaptive 3D rendering tiers (ULTRA→FALLBACK)
  pages/
    index.astro
    services/
      index.astro            Catalogue grouped by category
      [slug].astro           Dynamic template → 12 service pages via getStaticPaths
    about.astro contact.astro faqs.astro privacy.astro terms.astro thank-you.astro 404.astro
  styles/          global.css (Tailwind v4 @theme)
public/
  poster-globe.svg   Static hero poster (immediate + FALLBACK tier)
  og-cover.svg       Open Graph image
  favicon.svg robots.txt
```
Note: the old Astro content-collection folder approach was dropped; service data lives in the typed `src/lib/services.ts` array and `[slug].astro` generates pages. `tailwind.config.mjs` (v3-era) is unused under Tailwind v4 and may be deleted.

## Routes (21)
| Route | Purpose |
|---|---|
| `/` | Homepage: hero, services explorer, narrative, audiences, process, why-us, journeys, FAQ + enquiry, final CTA |
| `/services` | Catalogue grouped by 5 categories |
| `/services/<slug>` ×12 | income-tax-returns, gst-registration, firm-registration, company-registration, msme-registration, food-licence, trade-licence, labour-licence, trademark-registration, import-export-code, swiggy-zomato-onboarding, website-designing |
| `/about` `/contact` `/faqs` `/privacy` `/terms` `/thank-you` (noindex) `/404` (noindex) | Supporting pages |

## 3D: Global Compliance Atlas (single canvas)
- One `HeroCanvas` instance on the homepage (desktop absolute-right, mobile block — a single component instance; never two WebGL contexts).
- `AtlasGlobe`: procedural navy sphere, graticule lines, India-centric champagne arcs, orbital torus rings, points, floating document boxes; octahedron + Sparkles only on ULTRA.
- **Adaptive tiers** (`src/lib/tier.ts`): ULTRA/HIGH/MEDIUM/LOW/FALLBACK detected from capabilities (deviceMemory, hardwareConcurrency, saveData, effectiveType, WebGL probe, touch/coarse pointer, screen size, prefers-reduced-motion) — never viewport width alone. DPR caps 1.5/1.25/1/1; sphere segments and points/arcs scale down per tier.
- FPS watchdog: sustained <22fps over 3s downgrades one tier (down to FALLBACK = poster only).
- Rendering pauses off-screen (IntersectionObserver) and when the tab is hidden. Scene deferred via `requestIdleCallback`; the static poster paints first and the canvas fades over it. Hero CTAs work with zero WebGL.
- Canvas is `aria-hidden`; all meaning is in HTML text.

## Lead Generation — WhatsApp first, no fake success
- Primary channel: `wa.me` click-to-chat links built in `src/lib/config/business.ts` (`buildWhatsAppUrl`). Number from `PUBLIC_WHATSAPP_NUMBER` (digits only, international format).
- `EnquiryForm.astro` collects only: name, phone, selected service, optional message, consent. Explicit warning: never enter PAN/Aadhaar/bank details/passwords/documents. No uploads, login, payments, or application tracking.
- `businessConfig.enquiry.formEnabled = false` until a delivery channel is configured. While disabled, submit validates input, blocks duplicates (localStorage, 60s), then opens WhatsApp with the message prefilled ("Nothing has been sent yet" — success only happens when the user taps Send in WhatsApp). It never claims a submission succeeded.
- The WhatsApp number is injected at build time via `define:vars` from the same config used for all `wa.me` links — no `window.__GTC_*__` globals.
- Sticky mobile contact bar (Call + WhatsApp) rendered only when a real phone/number is configured.
- No Twilio/SendGrid/form backend in Phase 1. Analytics events (`contact_click`, `enquiry_handoff`) never include form values.

## SEO
- Unique titles/descriptions per route (`BaseLayout` + `titleTemplate`), canonicals, OG/Twitter, `robots.txt`, `@astrojs/sitemap` sitemap (thank-you/404 excluded).
- Structured data: ProfessionalService (home), BreadcrumbList + Service (service pages), FAQPage (FAQ/service pages). ContactPoint only when WhatsApp is configured. No fabricated reviews/ratings/credentials.
- GA4 (`PUBLIC_GA_MEASUREMENT_ID`) and Ads (`PUBLIC_GOOGLE_ADS_ID`) load only when IDs are supplied.

## Security & Privacy
- Static site: no server routes, no database, no secrets in bundles. Only `PUBLIC_*` vars (public contact details / analytics IDs) are exposed.
- Form collects the minimum; sensitive-document prohibition stated in form, privacy page, and service pages.
- Privacy/terms pages are plain-language drafts pending client confirmation of final wording (CLIENT_REQUIREMENTS.md).

## Performance & Accessibility
- Poster-first hero; 3D chunk (~238KB gzip) lazy-loads after idle and never blocks LCP/navigation.
- WCAG 2.2 AA aimed: skip link, 2px `#2563EB` focus-visible, semantic landmarks, details/summary FAQ, 44px touch targets, `prefers-reduced-motion` CSS + poster fallback, responsive testing at 320/375/768/1024/1440/1920.

## Business Config (single source of truth)
`src/lib/config/business.ts` holds domain, tagline, contact placeholders, WhatsApp template, enquiry settings, and analytics IDs. Placeholder values (`[Business phone — placeholder]` etc.) are development-only and must be replaced with client-confirmed details before launch — see CLIENT_REQUIREMENTS.md. Never publish placeholders as facts; never invent CA/CS credentials, testimonials, pricing, or outcome/timeline/refund guarantees.

## Budget
INR 10,000 total; INR 5,000 advance received, INR 5,000 balance. No paid assets/subscriptions without approval.

## Definition of Done
- Bespoke, coherent, credible site; 3D enhances rather than obstructs; first CTA works without WebGL.
- Every route has substantive, truthful content; no placeholder detail published as fact; no fake functionality.
- Production build succeeds; performance/accessibility measured and limitations disclosed.
- No git commit/push without explicit permission.
