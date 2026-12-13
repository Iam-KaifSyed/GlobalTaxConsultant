export const siteSeo = {
  defaultTitle: 'Global Tax Consultant — Build. Comply. Grow. | Tax, Registrations & Licences in India',
  titleTemplate: '%s | Global Tax Consultant',
  description:
    'Professional assistance with income tax returns, GST registration, company & firm registration, FSSAI food licence, trade licence, trademark, IEC and digital launches in India.',
  ogImage: '/og-cover.jpg',
  locale: 'en_IN',
} as const;

export const heroContent = {
  eyebrow: 'Advisory • Incorporation • Compliance • Digital',
  headlinePrefix: 'BUILD.',
  headlineAccentWords: ['COMPLY.', 'REGISTER.', 'PROTECT.', 'EXPAND.'] as const,
  headlineSuffix: 'GROW.',
  headlineLines: ['BUILD.', 'COMPLY.', 'GROW.'] as const,
  supportingLead: 'Your Business Journey.',
  supportingAccent: 'Simplified.',
  subcopy:
    'Income tax filings, entity incorporation, statutory licences, brand protection and digital launches — architected under one dedicated desk.',
  primaryCta: { label: 'Book a Consultation', href: '/contact' },
  secondaryCta: { label: 'Explore Services', href: '#services-explorer' },
  trustPoints: [
    'Confirmed advisory services',
    'Govt. fees shown separately',
    'PAN / Aadhaar never collected here',
    'Clear updates at every stage',
  ],
} as const;

export interface JourneyChapter {
  id: string;
  num: string;
  kicker: string;
  title: string;
  subtitle: string;
  copy: string;
  focusLabel: string;
  links: { label: string; href: string }[];
}

export const narrativeChapters: JourneyChapter[] = [
  {
    id: 'creation',
    num: '01',
    kicker: '01 — Business Creation',
    title: 'Every empire starts with a clear foundation',
    subtitle: 'From idea to structured reality',
    copy: 'Before filing a single form, you need clarity on structure, tax thresholds and mandatory permits. We map your business blueprint into one coherent sequence.',
    focusLabel: 'Architectural Foundation',
    links: [
      { label: 'Explore Stage Planner', href: '#readiness' },
      { label: 'Book Consultation', href: '#enquiry' },
    ],
  },
  {
    id: 'registration',
    num: '02',
    kicker: '02 — Company & Firm Registration',
    title: 'Incorporate with legal precision',
    subtitle: 'Proprietorship, Partnership, LLP or Private Limited',
    copy: 'Choose the entity structure that fits your liability, banking and investor goals — backed by proper deeds, MCA filings, PAN/TAN and Udyam recognition.',
    focusLabel: 'Corporate Charter & Towers',
    links: [
      { label: 'Company Registration', href: '/services/company-registration' },
      { label: 'Firm Registration', href: '/services/firm-registration' },
      { label: 'MSME / Udyam', href: '/services/msme-registration' },
    ],
  },
  {
    id: 'taxation',
    num: '03',
    kicker: '03 — Taxation & Financial Compliance',
    title: 'Returns & GST engineered without friction',
    subtitle: 'Accurate preparation, timely statutory alignment',
    copy: 'Individual and business Income Tax Returns alongside GST registration — structured so deductions, input credits and compliance calendars stay clean.',
    focusLabel: 'Financial Ledger & Growth',
    links: [
      { label: 'Income Tax Returns', href: '/services/income-tax-returns' },
      { label: 'GST Registration', href: '/services/gst-registration' },
    ],
  },
  {
    id: 'licences',
    num: '04',
    kicker: '04 — Licences & Permits',
    title: 'Operate lawfully across every premises',
    subtitle: 'Food safety, municipal trade & labour readiness',
    copy: 'Whether you run a cloud kitchen, clinic, retail store or office, we prepare FSSAI, municipal Trade Licence and Shops & Establishments applications properly.',
    focusLabel: 'Metallic Compliance Shield',
    links: [
      { label: 'FSSAI Food Licence', href: '/services/food-licence' },
      { label: 'Trade Licence', href: '/services/trade-licence' },
      { label: 'Labour Licence', href: '/services/labour-licence' },
    ],
  },
  {
    id: 'expansion',
    num: '05',
    kicker: '05 — International Business Expansion',
    title: 'Protect your brand. Cross borders.',
    subtitle: 'Intellectual property & DGFT trade codes',
    copy: 'Secure your name and logo with Trademark filing and unlock cross-border imports and exports with an official Importer Exporter Code (IEC).',
    focusLabel: 'Global Trade Meridians',
    links: [
      { label: 'Trademark Registration', href: '/services/trademark-registration' },
      { label: 'Import Export Code', href: '/services/import-export-code' },
    ],
  },
  {
    id: 'digital',
    num: '06',
    kicker: '06 — Digital Commerce & Website Development',
    title: 'Launch your digital storefront with confidence',
    subtitle: 'Delivery marketplaces & high-converting web presence',
    copy: 'Get compliant and live on Swiggy & Zomato, or launch a fast, mobile-first business website engineered to convert visitors into direct WhatsApp enquiries.',
    focusLabel: 'Digital Storefront & Devices',
    links: [
      { label: 'Swiggy & Zomato Onboarding', href: '/services/swiggy-zomato-onboarding' },
      { label: 'Website Designing', href: '/services/website-designing' },
    ],
  },
  {
    id: 'consultation',
    num: '07',
    kicker: '07 — Expert Consultation',
    title: 'One dedicated desk. Zero guesswork.',
    subtitle: 'Eligibility, documents & clear fee split upfront',
    copy: 'Tell us what you are building in two minutes. We confirm exact eligibility, document checklists and separate government vs professional charges before you begin.',
    focusLabel: 'Unified Business Empire',
    links: [
      { label: 'Start an Enquiry', href: '#enquiry' },
      { label: 'Read FAQs', href: '/faqs' },
    ],
  },
];

export const audiences = [
  {
    tag: 'INDIVIDUALS',
    title: 'Salaried individuals',
    copy: 'Income tax filing with salary, interest, rent and capital gains — plus refund follow-up guidance.',
    href: '/services/income-tax-returns',
    cta: 'File your return',
  },
  {
    tag: 'INDEPENDENTS',
    title: 'Freelancers & professionals',
    copy: 'Returns, GST registration and advance-tax planning for consultants, designers, doctors and creators.',
    href: '/services/gst-registration',
    cta: 'Check GST eligibility',
  },
  {
    tag: 'FOUNDERS',
    title: 'Startups & new businesses',
    copy: 'Company/firm registration, MSME, GST and first-year compliance — structured from day one.',
    href: '/services/company-registration',
    cta: 'Register your business',
  },
  {
    tag: 'HOSPITALITY',
    title: 'Food businesses',
    copy: 'FSSAI licensing, trade licence and Swiggy/Zomato onboarding for restaurants and cloud kitchens.',
    href: '/services/food-licence',
    cta: 'Licence your kitchen',
  },
] as const;

export const processSteps = [
  {
    num: '01',
    title: 'Consultation',
    copy: 'Tell us what you need. We confirm eligibility, documents and exact charges before anything begins.',
  },
  {
    num: '02',
    title: 'Requirements review',
    copy: 'We review your documents, flag gaps and prepare your application with care.',
  },
  {
    num: '03',
    title: 'Preparation & submission',
    copy: 'Your application or return is filed with the authority — with your approval at each step.',
  },
  {
    num: '04',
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
    title: 'Plain-language advice',
    copy: 'Eligibility, timelines and obligations explained without jargon.',
  },
] as const;

export const journeys = [
  {
    title: 'Opening a food business?',
    copy: 'FSSAI licence, trade licence and delivery-platform onboarding — in the right order.',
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
