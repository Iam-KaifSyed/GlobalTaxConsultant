export const siteSeo = {
  defaultTitle: 'Global Tax Consultant — Build. Comply. Grow. | Tax, Registrations & Licences in India',
  titleTemplate: '%s | Global Tax Consultant',
  description:
    'Professional assistance with income tax returns, GST registration, company & firm registration, Digital Signature Certificate (DSC), FSSAI food licence, trade licence, trademark, IEC and digital launches in India.',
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
    id: 'registration',
    num: '01',
    kicker: '01 — Business Registration',
    title: 'Register your shop, office or company',
    subtitle: 'Proprietorship, Partnership, LLP, Private Limited & MSME',
    copy: 'Choose the entity structure that fits your storefront, office or startup — backed by proper deeds, MCA filings, PAN/TAN and Udyam recognition.',
    focusLabel: 'Storefront & Office Registration',
    links: [
      { label: 'Company Registration', href: '/services/company-registration' },
      { label: 'Firm Registration', href: '/services/firm-registration' },
      { label: 'MSME / Udyam', href: '/services/msme-registration' },
    ],
  },
  {
    id: 'gst-taxation',
    num: '02',
    kicker: '02 — GST & Tax Compliance',
    title: 'GST registration & returns without friction',
    subtitle: 'GSTIN, tax invoices, ITR & input tax credit',
    copy: 'New GST registration, monthly returns and Income Tax filings structured cleanly — keeping tax invoices, deductions and statutory deadlines aligned.',
    focusLabel: 'GST Symbol, Invoices & Calculator',
    links: [
      { label: 'GST Registration', href: '/services/gst-registration' },
      { label: 'Income Tax Returns', href: '/services/income-tax-returns' },
    ],
  },
  {
    id: 'licences',
    num: '03',
    kicker: '03 — Licences & Permits',
    title: 'Operate lawfully across every premises',
    subtitle: 'FSSAI food safety, municipal trade & labour permits',
    copy: 'Whether you run a cloud kitchen, clinic, retail shop or office, we prepare FSSAI, municipal Trade Licence and Shops & Establishments applications properly.',
    focusLabel: 'Licence Papers, Permits & Approval Stamp',
    links: [
      { label: 'FSSAI Food Licence', href: '/services/food-licence' },
      { label: 'Trade Licence', href: '/services/trade-licence' },
      { label: 'Labour Licence', href: '/services/labour-licence' },
    ],
  },
  {
    id: 'trademark',
    num: '04',
    kicker: '04 — Trademark & Brand Protection',
    title: 'Protect your brand name and logo',
    subtitle: 'Trademark search, IP filing & ™ / ® brand rights',
    copy: 'Secure exclusive legal protection for your brand name, logo and tagline with IP India database checks, accurate class selection and registration filings.',
    focusLabel: 'Trademark ™ / ® Emblem & Seal',
    links: [
      { label: 'Trademark Registration', href: '/services/trademark-registration' },
      { label: 'Explore Stage Planner', href: '#readiness' },
    ],
  },
  {
    id: 'import-export',
    num: '05',
    kicker: '05 — Import Export Code (IEC)',
    title: 'Unlock cross-border imports and exports',
    subtitle: 'DGFT IEC registration & global trade readiness',
    copy: 'Obtain your 10-digit Importer Exporter Code via DGFT, align AD code banking and ship products or invoice international clients with confidence.',
    focusLabel: 'Global Trade, Cargo & Shipping',
    links: [
      { label: 'Import Export Code', href: '/services/import-export-code' },
      { label: 'Book Consultation', href: '#enquiry' },
    ],
  },
  {
    id: 'swiggy-zomato',
    num: '06',
    kicker: '06 — Swiggy & Zomato Onboarding',
    title: 'Go live on food delivery apps fast',
    subtitle: 'Partner onboarding for restaurants & cloud kitchens',
    copy: 'Verify FSSAI, GST and municipal permits, structure your digital menu and pricing, and complete Swiggy & Zomato partner onboarding without listing delays.',
    focusLabel: 'Swiggy & Zomato Partner Onboarding',
    links: [
      { label: 'Swiggy & Zomato Onboarding', href: '/services/swiggy-zomato-onboarding' },
      { label: 'FSSAI Food Licence', href: '/services/food-licence' },
    ],
  },
  {
    id: 'website-digital',
    num: '07',
    kicker: '07 — Website & Digital Presence',
    title: 'Launch a website that converts visitors',
    subtitle: 'Responsive web UI, mobile experience & WhatsApp enquiries',
    copy: 'Establish digital credibility with a fast, mobile-first business website and online storefront engineered to convert visitors into direct WhatsApp enquiries.',
    focusLabel: 'Laptop, Website UI & Mobile Screen',
    links: [
      { label: 'Website Designing', href: '/services/website-designing' },
      { label: 'Start an Enquiry', href: '#enquiry' },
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
