# DESIGN.md — Global Financial Intelligence

> Production design and engineering contract for Claude Code, AGY and Codex. Working brand: Global Tax Consultant. Brand, domain, contact details, credentials, prices and service catalogue require client approval.

## 01 — Mission and agent operating rules
Act as a senior creative director, WebGL engineer, accessibility specialist, conversion strategist and Astro architect. Build an original, premium Indian tax and business consultancy website. Target a high-end digital studio quality bar, not a generic AI landing page. The primary outcome is qualified consultations, not animation engagement.

Before coding, inspect the repository, package manifest, lockfile, existing routes, git status and deployment configuration. Preserve working code and uncommitted user changes. Use the existing package manager and compatible stable dependency versions; do not blindly upgrade. Produce a concise implementation plan and maintain a task checklist. Implement in small verifiable phases. Do not commit, push, deploy, provision paid services or overwrite unrelated files without permission. Never expose secrets. Do not claim completion without running checks. If a dependency or asset is unavailable, implement a functional fallback and report it.

## 02 — Brand and visual language
Concept: Global Financial Intelligence. Emotional progression: uncertainty → clarity → confidence → action. Visual metaphor: a precision-engineered financial world brought into order. The experience must feel like a trusted professional firm, not a cryptocurrency exchange, gaming site or government portal.

### Design tokens
| Token | Value |
|---|---|
| Midnight | #081426 |
| Deep navy | #10243B |
| Ivory | #F7F5EF |
| Paper | #FFFFFF |
| Champagne | #C9A66B |
| Dark gold text | #79551F |
| Ink | #152338 |
| Muted light text | #A9B8C9 |
| Muted dark text | #536477 |
| Light border | #DDE3E9 |
| Dark border | #26394E |
| Focus | #2563EB |

Use gold as a restrained accent, never as low-contrast body copy. Validate contrast in actual combinations. Typography: locally hosted licensed Manrope or equivalent for headings, Inter or equivalent for body; optional editorial serif for one or two accent phrases only. Use system fallbacks. Hero desktop 64–88px via clamp, mobile 38–48px; H2 36–56px desktop, 28–36px mobile; body 16–18px; line height 1.55–1.7. Use 4/8px spacing rhythm, 12-column desktop grid, max content width 1320px, gutters 24–64px, mobile 20px. Section spacing 88–144px desktop, 56–80px mobile. Radius 8–20px, restrained shadows, precise borders. Avoid ubiquitous rounded pills, gradients, generic bento grids, glassmorphism everywhere, fake dashboards, stock handshake photos and excessive glow. Design each section around its content.

## 03 — Signature 3D art direction
Create a genuine interactive WebGL scene using Three.js + React Three Fiber + Drei. Build original procedural geometry where practical. Do not require paid assets or external runtime model URLs. If importing assets, document source, licence, attribution and optimisation. Never copy a competitor's distinctive design or logo.

### Hero: The Global Compliance Atlas
A dark cinematic studio containing a floating navy metallic globe, fine latitude/longitude lines, simplified geographically accurate continents from licensed data if available, restrained champagne connection arcs, a thin orbital ring, and three small abstract document/shield forms. If accurate geography is unavailable use an abstract wire globe rather than invented country outlines. Soft key light, rim light and restrained ambient lighting; physically plausible roughness and metalness. No noisy particle storm, excessive bloom or heavy reflections. Camera approximately 35–45° FOV, frame globe to the right on desktop. Globe occupies 45–52% of desktop hero; text stays in accessible HTML on the left. On mobile place a compact visual below copy or use a static poster. Do not put meaningful text inside canvas.

### Scroll storyboard
- 0–20%: globe slowly rotates; arcs illuminate subtly; hero headline and CTA appear immediately without waiting for WebGL.
- 20–45%: within a bounded optional sticky visual region, camera eases toward an orbiting document representing tax filing; document layers separate gently.
- 45–70%: document motif transitions into stacked registration forms and an abstract business building; reveal relevant HTML content alongside it.
- 70–100%: forms align into a shield/check motif, representing organised compliance, not a guarantee of approval. Release sticky region naturally.

Use a single reusable canvas for the main narrative if practical; never mount multiple continuous heavy canvases across the homepage. Keep the scroll story optional and confined to a short region, not the entire site. All content must remain visible in normal document flow. Use GSAP ScrollTrigger with cleanup, scoped contexts and matchMedia; interpolate camera/object transforms without React state updates per frame. Pointer parallax is subtle and disabled on touch. Never hijack scroll or trap keyboard focus. Respect reduced motion; provide pause for persistent animation. Pause offscreen and on hidden tabs. Dispose geometry/materials/textures on unmount. Handle WebGL context loss and render a static poster when unavailable. Use CSS 3D transforms for lightweight service accents only.

### Secondary visual motifs
Tax: layered paper and calculator-inspired geometry. GST: connected invoice nodes. Registration: architectural blocks and certificate. Food licensing: abstract storefront and checklist. Compliance: shield and organised files. Use a consistent material palette and lighting; prefer pre-rendered optimised stills or SVG/CSS for service pages, not separate full WebGL scenes. No official seals or government logos without authorisation.

## 04 — Homepage composition
1. Header: brand wordmark, Services mega menu, How It Works, About, Contact, consultation CTA. Transparent on hero, solid on scroll; keyboard accessible dropdowns and mobile drawer. No invented phone number.
2. Hero: eyebrow “Tax • Registration • Compliance”; headline “Build your business. Leave the paperwork to us.” Supporting copy: “Professional assistance with income tax filing, business registrations and ongoing compliance.” Primary CTA “Book a consultation”; secondary “Explore services”. Use approved wording before launch. Keep first screen readable and actionable even without JS.
3. Trust strip: only verified credentials, affiliations or factual service attributes. If none supplied, use neutral process principles: clear requirements, guided documentation, transparent communication. No fabricated counters, stars, reviews, partner logos or claims of government approval.
4. Service discovery: editorial split layout with category tabs or accessible links, a search/filter only if useful, and distinct service illustrations. Categories: Taxation & Compliance, Business Registration, Licences & Permits, Business Expansion, Digital Business Solutions. Include concise descriptions and links to dedicated pages. Show only client-confirmed offerings in production.
5. Scroll narrative: signature 3D sequence described above; adjacent HTML copy explains Prepare → Submit → Follow up. Make no guaranteed processing time or outcome claims.
6. Audience section: salaried individuals, freelancers, startups, small businesses and food businesses, subject to client confirmation. Explain relevant needs rather than inventing customer stories.
7. Process: consultation, requirements review, preparation/submission assistance, updates. Use numbered typography and an accessible ordered list.
8. Why choose us: factual differentiators only. Replace unsupported claims with approved content or omit.
9. Business journeys: contextual links for food businesses, new firms and existing businesses; resources are deferred until approved.
10. FAQ: accessible accordion; answer common process questions with qualified wording. Avoid hard-coded deadlines, fees or eligibility unless verified and dated.
11. Conversion section: ivory or navy split layout, short enquiry form and optional WhatsApp/call actions using confirmed details. Footer with service navigation, business information, privacy, terms and disclaimer.

## 05 — Information architecture
Use separate indexable routes, not one giant SPA. Production scope: 21 routes including the 404 and thank-you utility routes.

| Category | Confirmed service | Route |
|---|---|---|
| Taxation & Compliance | Income Tax Returns | /services/income-tax-returns |
| Taxation & Compliance | GST Registration | /services/gst-registration |
| Business Registration | Firm Registration | /services/firm-registration |
| Business Registration | Company Registration | /services/company-registration |
| Business Registration | MSME / Udyam Registration | /services/msme-registration |
| Licences & Permits | Food Licence (FSSAI) | /services/food-licence |
| Licences & Permits | Trade Licence | /services/trade-licence |
| Licences & Permits | Labour Licence | /services/labour-licence |
| Business Expansion | Trademark Registration | /services/trademark-registration |
| Business Expansion | Import Export Code (IEC) | /services/import-export-code |
| Digital Business Solutions | Swiggy & Zomato Onboarding | /services/swiggy-zomato-onboarding |
| Digital Business Solutions | Website Designing | /services/website-designing |

Supporting routes: `/`, `/services`, `/about`, `/contact`, `/faqs`, `/privacy`, `/terms`, `/thank-you`, `/404`. Thank-you and 404 are not indexable. Include independent consultancy disclaimer in footer and terms. Blog and admin are deferred unless explicitly agreed. No extra service pages until confirmed. Labour and trade licence requirements vary by jurisdiction and activity; clarify the actual services with client. Swiggy/Zomato onboarding is independent assistance, not a partnership or guaranteed acceptance. Food licence category depends on eligibility; MSME registration assistance must distinguish professional charges from official fees. Website designing portfolio must be approved and attributable to client. 

Use typed service data or Astro content collections with validation, unique slug, title, description, category, eligibility summary, requirements, process, FAQ, related services, review date and publication status. No thin duplicate SEO pages.

### Service page template
Breadcrumbs; specific H1 and clear summary; service CTA; what the service is; who may need it; indicative documents checklist (not an upload form); process; fees and timelines only if approved, with government/professional charges distinguished; FAQs; related services; final consultation CTA. Link to official Indian government resources where appropriate and verify current rules before publishing. Never imply that the site itself is an official filing portal.

## 06 — Interaction and motion system
Use motion to explain hierarchy. Micro-interactions 150–220ms, section reveals 350–650ms, scene transitions 700–1100ms. Prefer transform and opacity. Buttons have hover, active, focus and disabled states. Links remain links; buttons perform actions. No custom cursor, mandatory preloader, autoplay audio, forced horizontal scroll or delayed navigation. Smooth scrolling optional and disabled for reduced motion; preserve anchor navigation and browser history. Keep menus, dialogs and forms usable without animation. Avoid scroll-based text opacity that hides content if scripts fail.

## 07 — Engineering architecture
Prefer Astro static HTML and React islands only where needed. Use existing Astro/React/TypeScript/Tailwind versions when compatible. Lazy load R3F scene after initial content and poster; use client:visible or an appropriate deferred strategy. Use GSAP only for meaningful motion. Cloudflare deployment must follow the existing adapter/runtime and verified compatibility; do not assume Pages or Workers migration is required. Use server routes for enquiry submission if supported, otherwise a separately configured Worker. D1 for minimal enquiry records if approved. R2 only for approved public media in this phase. No client-side database credentials.

Suggested structure (adapt to repo):
```
src/components/layout/
src/components/ui/
src/components/sections/
src/components/three/
src/components/forms/
src/content/services/
src/content/resources/
src/lib/
src/pages/services/
src/pages/api/
src/styles/
public/media/
```
Centralise brand/contact configuration and tokens. Reuse service templates. Use strict TypeScript, semantic HTML and clear component boundaries. Avoid monolithic files and redundant libraries. Provide `.env.example` with names only; exclude real env files and local credentials from git.

## 08 — Enquiry and security
Phase 1 is a lead-generation site, not a tax filing portal. Collect only name, preferred contact method, phone/email as appropriate, selected service and optional short message. Explicitly instruct users not to enter PAN, Aadhaar, bank details, passwords or tax documents. Do not include uploads, customer login, payments or application tracking without a separately approved scope and security design. Validate on server and client; use Turnstile verified server-side, rate limits, request size limits, parameterised queries, safe output encoding and generic error messages. Avoid logging PII. Apply appropriate CSRF/origin protections. Use least-privilege bindings, HTTPS and appropriate security headers including a tested CSP. Provide accessible success/error states and prevent duplicate submission. Show success only after confirmed persistence/delivery. Never silently drop enquiries. If backend not configured, clearly mark form unavailable in preview; no fake success. Confirm privacy notice, consent wording, retention and deletion process with client; assess applicable Indian data protection obligations before launch. Analytics must never include form values or identifiers.

## 09 — Performance and accessibility budgets
Target WCAG 2.2 AA, keyboard navigation, skip link, visible focus, semantic landmarks, descriptive labels, error associations, accessible dialogs and 44px comfortable touch targets. Canvas is decorative and hidden from assistive technology; equivalent meaning in HTML. Respect reduced motion and provide static fallback. Test 320, 375, 768, 1024, 1440 and 1920px widths; no horizontal overflow.

Target mobile LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 under representative conditions; Lighthouse mobile performance ≥90 as an aspiration, not a guarantee. Initial compressed JS excluding deferred 3D target ≤150KB; deferred scene assets target ≤1MB total where feasible; poster ≤150KB. Record actual budgets and explain deviations. Use AVIF/WebP, responsive images, explicit dimensions, local subset fonts and minimal preload. Limit DPR to roughly 1–1.5 on desktop and 1 on low-tier devices; use adaptive quality, modest geometry, compressed textures, no real-time shadows/postprocessing on low tier, and a 30fps or static fallback where necessary. Prefer demand rendering when idle. Never make 3D a prerequisite for navigation or conversion. Test real low/mid-range Android if available, otherwise disclose emulation limitations.

## 10 — SEO, content and measurement
Unique titles/descriptions, canonical URLs, sitemap, robots, Open Graph, proper headings and internal links. Use truthful Organization/ProfessionalService, BreadcrumbList and relevant Service structured data; do not fabricate reviews or ratings. Local SEO only after confirming location and service areas. Keep staging noindex. Use approved contact details consistently. Configure GA4 and Ads conversion events only when IDs supplied; track consultation submission after confirmed success, phone and WhatsApp clicks separately; avoid duplicate conversions and PII. Respect applicable consent requirements. No ranking or tax refund guarantees. No false CA/CS credentials, affiliations or legal expertise claims.

## 11 — Build sequence and verification
Phase A: inspect repo; implement tokens, layout, navigation, accessible static homepage and service data. Phase B: build procedural hero and bounded scroll narrative, static fallback and quality controls. Phase C: implement service templates, contact workflow and approved content. Phase D: integrate configured backend, metadata and analytics; verify privacy and security. Phase E: run typecheck, lint if configured, production build and browser tests. Test mobile navigation, all links, keyboard flow, reduced motion, WebGL disabled, slow network, form validation and backend failure. Capture desktop/mobile screenshots and review visual hierarchy, alignment, readability and clipping. Use Playwright if available; do not claim tests you cannot run. Report changed files, commands, results, unresolved issues, placeholders and deployment instructions. No production deployment without approval.

## 12 — Definition of done
The site feels bespoke, coherent and credible; genuine 3D enhances rather than obstructs the experience; the first CTA works without WebGL; every published route has substantive approved content; navigation and forms work; no invented business details or fake functionality; no exposed secrets; production build succeeds; performance and accessibility are measured and limitations disclosed. The design is not complete merely because the hero looks impressive.

## 13 — Client decisions pending
Final logo and display name (working domain globaltaxconsultant.in); twelve services confirmed, exact subtypes and scope pending; qualifications and business details; approved contact channels, content, pricing and turnaround; target audience and location; enquiry delivery/retention; analytics IDs; deployment ownership; whether CMS/admin is separately included. Use clearly labelled development placeholders, never publish them as facts. Phase 1 excludes customer accounts, sensitive document collection, payments and tracking. Treat those as separately quoted work.


## 14 — Responsive implementation matrix
| Viewport / capability | Layout | 3D behaviour |
|---|---|---|
| 320–479px | Single column, compact header, mobile contact bar if configured | Static poster by default on constrained devices; optional lightweight globe |
| 480–767px | Single column, two-column service links only if readable | Low geometry, DPR 1, no shadows, no sticky scroll |
| 768–1023px | Adaptive two-column sections, drawer navigation | Simplified globe, no heavy postprocessing |
| 1024–1439px | Split hero and full navigation if space allows | Full scene with bounded scroll sequence |
| 1440px+ | Max-width content, generous margins | Full scene with capped DPR and adaptive frame rate |

Capability overrides viewport: reduced motion, data saver where detectable, context failure or sustained slow rendering trigger static fallback. Test portrait/landscape, iOS Safari, Android Chrome, desktop Chrome/Edge/Firefox, Safari where available, keyboard and touch. No hover-only interactions. Mobile sticky actions must respect safe-area insets and not obscure content or form controls.

## 15 — Budget and multi-agent execution
Commercial agreement: INR 10,000, INR 5,000 advance received, INR 5,000 balance. Internal only; never expose on client website. Proposed scope, subject to agreement: 12 service pages from one template, one signature WebGL scene, minimal lead capture, basic SEO and deployment. No paid assets or new subscriptions without approval. Aim for 15–20 active hours as a planning target, not a promise. Cut optional motion before accessibility or functionality. No customer portal, uploads, payment gateway, blog CMS or custom admin unless agreed separately.

Claude: inspect repo, establish architecture, tokens, data model, layouts and functional routes; implement primary scene and lead capture in sequential phases. AGY: review actual browser screenshots, mobile layout and motion; produce actionable issues, then implement only assigned visual fixes. Codex: audit security, routing, accessibility, performance, tests and build; fix assigned issues after handoff. Never edit same files concurrently. Use one agent at a time or separate branches/worktrees with explicit ownership. Maintain TASKS.md and HANDOFF.md with phase, changed files, tests, screenshots, blockers and next owner. No deployment or commits without permission.

Suggested checkpoints: (1) static shell and all routes; (2) 3D hero and fallback; (3) service content and lead flow; (4) mobile/SEO/security QA; (5) client approval and launch. At each checkpoint stop for review if scope or architecture changes. If contact details or backend credentials are absent, mark as launch blockers, not invented data. Use a single canonical design spec; older versions are superseded.

## 16 — Lead journey and acceptance matrix
Visitor → homepage or service landing page → relevant service details → consultation CTA with service preselected → minimal form or confirmed WhatsApp/phone → verified delivery → thank-you. Food business journey links FSSAI, trade licence and onboarding; new business journey links firm/company, GST and MSME; expansion links IEC and trademark. These are discovery paths, not legal requirements or mandatory bundles.

Before launch verify all 12 routes return 200, canonical URLs match, 404 returns correct status, no dead CTA, no placeholder details, form failure and success paths, no duplicate submissions, no PII analytics, no public database access, no layout overflow at 320px, reduced-motion and no-WebGL fallback, and production build. Measure mobile performance with cold cache and throttling; record actual results rather than claiming targets achieved. Client signs off on brand, service descriptions, legal wording, contact details and delivery scope. Confirm final payment and launch arrangements with owner.
