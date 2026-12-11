export const siteSeo = {
  defaultTitle: 'Global Tax Consultant — Income Tax, GST & Business Registrations in India',
  titleTemplate: '%s | Global Tax Consultant',
  description:
    'Professional assistance with income tax returns, GST registration, company & firm registration, FSSAI food licence, trade licence, trademark, IEC and more. Book a consultation.',
  ogImage: '/og-cover.svg',
  locale: 'en_IN',
} as const;

export const heroContent = {
  eyebrow: 'Tax • Registration • Compliance',
  headline: 'Build your business. Leave the paperwork to us.',
  subcopy:
    'Professional assistance with income tax filing, business registrations and ongoing compliance — explained clearly, handled end‑to‑end.',
  primaryCta: { label: 'Book a consultation', href: '/contact' },
  secondaryCta: { label: 'Explore services', href: '/services' },
  trustPoints: [
    'End‑to‑end filing support',
    'Clear fee breakup — no surprises',
    'Updates at every step',
    'PAN/Aadhaar never collected here',
  ],
} as const;

export const narrativeChapters = [
  {
    id: 'universe',
    kicker: '01 — Global Business Universe',
    title: 'A complex world of business rules',
    copy: 'Tax, registrations and licences shape every business — but the rules are scattered across dozens of portals. We bring them into one clear picture.',
  },
  {
    id: 'start',
    kicker: '02 — Start Your Business',
    title: 'Start with the right foundation',
    copy: 'Firm, company or LLP — choose the structure that fits your goals, liability and growth plans before you file a single form.',
  },
  {
    id: 'tax',
    kicker: '03 — Taxation & Compliance',
    title: 'Tax filings, handled accurately',
    copy: 'Income tax returns and GST registrations prepared carefully and filed on time, with deductions and credits claimed correctly.',
  },
  {
    id: 'licences',
    kicker: '04 — Licences & Permits',
    title: 'Licences that keep you lawful',
    copy: 'FSSAI food licences, trade licences and labour registrations — the right permits for your premises and operations.',
  },
  {
    id: 'expansion',
    kicker: '05 — Business Expansion',
    title: 'Grow beyond borders',
    copy: 'Protect your brand with a trademark and trade internationally with an Import Export Code — expansion, legally covered.',
  },
  {
    id: 'digital',
    kicker: '06 — Digital Business Solutions',
    title: 'Sell online with confidence',
    copy: 'Food‑delivery onboarding for Swiggy and Zomato, plus websites that turn visitors into enquiries.',
  },
  {
    id: 'consult',
    kicker: '07 — Expert Consultation',
    title: 'Talk to us before you file',
    copy: 'A short consultation clarifies eligibility, documents and costs — so there are no surprises later. Reach us on call or WhatsApp.',
  },
] as const;

export const audiences = [
  {
    title: 'Salaried individuals',
    copy: 'Income tax filing with salary, interest, rent and capital gains — plus refund follow‑up guidance.',
    href: '/services/income-tax-returns',
    cta: 'File your return',
  },
  {
    title: 'Freelancers & professionals',
    copy: 'Returns, GST registration and advance‑tax planning for consultants, designers, doctors and creators.',
    href: '/services/gst-registration',
    cta: 'Check GST eligibility',
  },
  {
    title: 'Startups & new businesses',
    copy: 'Company/firm registration, MSME, GST and first‑year compliance — structured from day one.',
    href: '/services/company-registration',
    cta: 'Register your business',
  },
  {
    title: 'Food businesses',
    copy: 'FSSAI licensing, trade licence and Swiggy/Zomato onboarding for restaurants and cloud kitchens.',
    href: '/services/food-licence',
    cta: 'Licence your kitchen',
  },
] as const;

export const processSteps = [
  {
    title: 'Consultation',
    copy: 'Tell us what you need. We confirm eligibility, documents and exact charges before anything begins.',
  },
  {
    title: 'Requirements review',
    copy: 'We review your documents, flag gaps and prepare your application with care.',
  },
  {
    title: 'Preparation & submission',
    copy: 'Your application or return is filed with the authority — with your approval at each step.',
  },
  {
    title: 'Updates & next steps',
    copy: 'You receive status updates, certificates and a clear note on renewals and ongoing compliance.',
  },
] as const;

export const whyChooseUs = [
  {
    title: 'One desk for everything',
    copy: 'Tax, registration and licences under one roof — no juggling multiple agents.',
  },
  {
    title: 'Transparent pricing',
    copy: 'Government fees and professional charges shown separately, before you commit.',
  },
  {
    title: 'No document risk here',
    copy: 'This website never asks for PAN, Aadhaar, bank details or tax documents.',
  },
  {
    title: 'Plain‑language advice',
    copy: 'Eligibility, timelines and obligations explained without jargon.',
  },
] as const;

export const journeys = [
  {
    title: 'Opening a food business?',
    copy: 'FSSAI licence, trade licence and delivery‑platform onboarding — in the right order.',
    links: [
      { label: 'Food Licence (FSSAI)', href: '/services/food-licence' },
      { label: 'Trade Licence', href: '/services/trade-licence' },
      { label: 'Swiggy & Zomato Onboarding', href: '/services/swiggy-zomato-onboarding' },
    ],
  },
  {
    title: 'Starting a new business?',
    copy: 'Choose your structure, register, then add GST and MSME recognition.',
    links: [
      { label: 'Firm Registration', href: '/services/firm-registration' },
      { label: 'Company Registration', href: '/services/company-registration' },
      { label: 'GST Registration', href: '/services/gst-registration' },
      { label: 'MSME / Udyam', href: '/services/msme-registration' },
    ],
  },
  {
    title: 'Expanding or going global?',
    copy: 'Protect your brand and open international trade channels.',
    links: [
      { label: 'Trademark Registration', href: '/services/trademark-registration' },
      { label: 'Import Export Code', href: '/services/import-export-code' },
    ],
  },
] as const;
