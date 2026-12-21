export const siteSeo = {
  defaultTitle: 'Business Registration, Licences & Tax Consultant in Hyderabad | Global Tax Consultant',
  titleTemplate: '%s | Global Tax Consultant',
  description:
    'Business registration & licensing in Hyderabad with 24-hour* priority for FSSAI food licence, labour licence, GST & MSME, plus ITR & TDS filing, Pvt Ltd, LLP, IEC, trademark, DSC & ISO.',
  ogImage: '/og-cover.jpg',
  locale: 'en_IN',
} as const;

export const heroContent = {
  eyebrow: 'Licences • Business Registration • Tax • Compliance',
  seoHeadline: 'Need a Business Licence or Registration?',
  rotatingQuestions: [
    'Need a Food Licence?',
    'Starting a New Business?',
    'Need GST Registration?',
    'Opening a New Shop?',
    'Looking for MSME Registration?',
    'Want to Register a Company?',
    'Need to Protect Your Brand?',
    'Planning to Import or Export?',
  ] as const,
  rotatingTaglines: [
    'Launch your restaurant, cloud kitchen, or food brand faster with 24-hour priority FSSAI licensing, spotless documentation, and zero compliance delays.',
    'Turn your venture into a compliant, bank-ready enterprise with tailored entity structuring, core registrations, and dedicated local tax guidance.',
    'Unlock seamless B2B invoicing, input tax credits, and marketplace onboarding with 24-hour priority GSTIN filing and ongoing return support.',
    'Open your retail store or commercial outlet smoothly with 24-hour priority Labour Licence, GHMC Trade Licence, and premises compliance.',
    'Unlock MSME loans, government tenders, and 50% trademark fee rebates faster with 24-hour priority Udyam registration and accurate NIC mapping.',
    'Incorporate your Private Limited, LLP, or OPC smoothly with complete SPICe+ filings, DSC tokens, PAN, TAN, and investor-ready compliance.',
    'Secure exclusive legal rights over your brand name and logo through thorough IP India searches, class mapping, and trademark filings.',
    'Expand into global markets confidently with rapid DGFT Import Export Code registration, AD code guidance, and Class 3 DSC setup.',
  ] as const,
  headlineTailLead: "We've Got You",
  headlineAccent: 'Covered.',
  priorityDuration: '24 HOURS*',
  priorityTagline: 'Priority Processing Available',
  priorityServices: [
    { label: 'Food Licence', href: '/services/food-licence' },
    { label: 'Labour Licence', href: '/services/labour-licence' },
    { label: 'GST Registration', href: '/services/gst-registration' },
    { label: 'MSME Registration', href: '/services/msme-registration' },
  ] as const,
  priorityFootnote: '*Subject to complete documents & government portal availability.',
  primaryCta: { label: 'Book a Consultation', href: '/contact' },
  secondaryCta: { label: 'Explore Services', href: '#services-explorer' },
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
    title: 'Register your company, LLP or MSME',
    subtitle: 'Private Limited, LLP, Company Setup & 24-Hour* MSME (Udyam)',
    copy: 'Choose the right entity structure for your storefront, startup or office — backed by SPICe+/FiLLiP MCA filings, PAN/TAN and 24-hour* priority Udyam recognition.',
    focusLabel: 'Storefront & Office Registration',
    links: [
      { label: 'Private Limited Company', href: '/services/private-limited-company-registration' },
      { label: 'LLP Registration', href: '/services/llp-registration' },
      { label: 'MSME (Udyam)', href: '/services/msme-registration' },
    ],
  },
  {
    id: 'gst-taxation',
    num: '02',
    kicker: '02 — GST, ITR & TDS Compliance',
    title: 'Priority GST registration & tax filing',
    subtitle: '24-Hour* GSTIN Filing, Monthly GST, ITR & TDS Returns',
    copy: 'Fast-track GST registration paired with accurate monthly GSTR-1/3B, annual Income Tax Returns (ITR) and quarterly TDS filings — keeping input credit and deadlines aligned.',
    focusLabel: 'GST Symbol, Invoices & Calculator',
    links: [
      { label: 'GST Registration', href: '/services/gst-registration' },
      { label: 'GST, ITR & TDS Filing', href: '/services/income-tax-returns' },
    ],
  },
  {
    id: 'licences',
    num: '03',
    kicker: '03 — Licences & Permits',
    title: 'Operate lawfully across every premises',
    subtitle: '24-Hour* Food (FSSAI) & Labour Licence + GHMC Trade Licence',
    copy: 'Whether you run a restaurant, cloud kitchen, retail shop or office in Hyderabad, we prepare FSSAI, Shops & Establishments Labour and Trade Licence filings properly.',
    focusLabel: 'Licence Papers, Permits & Approval Stamp',
    links: [
      { label: 'Food Licence (FSSAI)', href: '/services/food-licence' },
      { label: 'Labour Licence', href: '/services/labour-licence' },
      { label: 'Trade Licence', href: '/services/trade-licence' },
    ],
  },
  {
    id: 'trademark',
    num: '04',
    kicker: '04 — Trademark & ISO Certification',
    title: 'Protect your brand & certify quality',
    subtitle: 'Trademark Search, IP Filing, ™ / ® & ISO Certification',
    copy: 'Secure exclusive legal protection for your brand name and logo with IP India filings, and qualify for enterprise and GeM tenders with ISO 9001 / 22000 certification.',
    focusLabel: 'Trademark ™ / ® Emblem & Seal',
    links: [
      { label: 'Trademark Registration', href: '/services/trademark-registration' },
      { label: 'ISO Certification', href: '/services/iso-certification' },
    ],
  },
  {
    id: 'import-export',
    num: '05',
    kicker: '05 — Import Export Code (IEC) & DSC',
    title: 'Unlock cross-border trade & digital signing',
    subtitle: 'DGFT IEC Registration & Class 3 DSC USB Tokens',
    copy: 'Obtain your 10-digit Importer Exporter Code via DGFT, equip directors with Class 3 Digital Signature Certificates, and ship products or invoice global clients confidently.',
    focusLabel: 'Global Trade, Cargo & Shipping',
    links: [
      { label: 'Import Export Code (IEC)', href: '/services/import-export-code' },
      { label: 'Digital Signature (DSC)', href: '/services/digital-signature-certificate' },
    ],
  },
  {
    id: 'food-hospitality',
    num: '06',
    kicker: '06 — Food & Retail Readiness',
    title: 'Launch food & retail outlets without delays',
    subtitle: 'FSSAI Food Licence, Trade Licence & GST Alignment',
    copy: 'Complete the mandatory compliance stack required for restaurants, cloud kitchens and delivery-platform onboarding — starting with 24-hour* priority FSSAI and GST filings.',
    focusLabel: 'Food Business & Premises Compliance',
    links: [
      { label: 'Food Licence (FSSAI)', href: '/services/food-licence' },
      { label: 'Trade Licence', href: '/services/trade-licence' },
    ],
  },
  {
    id: 'website-digital',
    num: '07',
    kicker: '07 — Website & Digital Presence',
    title: 'Launch a website that converts visitors',
    subtitle: 'Responsive Web UI, Mobile Experience & WhatsApp Enquiries',
    copy: 'Establish digital credibility with a fast, mobile-first business website engineered to explain your services clearly and convert visitors into direct WhatsApp enquiries.',
    focusLabel: 'Laptop, Website UI & Mobile Screen',
    links: [
      { label: 'Website Designing', href: '/services/website-designing' },
      { label: 'Start an Enquiry', href: '#enquiry' },
    ],
  },
];

export const audiences = [
  {
    tag: 'SHOPS & HOSPITALITY',
    title: 'Food & retail businesses',
    copy: '24-hour* priority FSSAI food licence, labour licence, GHMC trade licence and GST setup for kitchens and shops.',
    href: '/services/food-licence',
    cta: 'Get food or trade licence',
  },
  {
    tag: 'FOUNDERS',
    title: 'Startups & new businesses',
    copy: 'Private Limited, LLP, Company setup, 24-hour* MSME (Udyam) and GST registration — structured from day one.',
    href: '/services/private-limited-company-registration',
    cta: 'Register your company',
  },
  {
    tag: 'INDEPENDENTS',
    title: 'Freelancers & professionals',
    copy: '24-hour* GST registration, ITR & TDS filing, MSME recognition and Class 3 DSC for consultants and creators.',
    href: '/services/gst-registration',
    cta: 'Check GST eligibility',
  },
  {
    tag: 'INDIVIDUALS & GROWING BRANDS',
    title: 'Taxpayers & scaling brands',
    copy: 'Accurate GST, ITR & TDS returns alongside Trademark, Import Export Code (IEC) and ISO certification.',
    href: '/services/income-tax-returns',
    cta: 'Plan your filings',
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
    copy: 'We review your documents, flag gaps and prioritise 24-hour* eligible applications immediately.',
  },
  {
    num: '03',
    title: 'Preparation & submission',
    copy: 'Your licence, registration or tax return is filed with the authority — with your approval at each step.',
  },
  {
    num: '04',
    title: 'Updates & next steps',
    copy: 'You receive ARN/acknowledgements, certificates and a clear note on renewals and ongoing compliance.',
  },
] as const;

export const whyChooseUs = [
  {
    title: 'One desk for licences & tax',
    copy: 'Food, labour, trade, GST, MSME, company incorporation and tax filings handled by the same desk.',
  },
  {
    title: '24-hour* priority filing track',
    copy: 'Dedicated fast-track preparation for Food Licence, Labour Licence, GST Registration and MSME.',
  },
  {
    title: 'Charges agreed upfront',
    copy: 'Before work begins, we agree the scope, documents needed and the single total charge with you.',
  },
  {
    title: 'Renewals & deadlines noted',
    copy: 'Licence renewal dates and tax return deadlines are flagged at handover, so nothing quietly lapses.',
  },
] as const;

export const journeys = [
  {
    title: 'Opening a shop or food business?',
    copy: 'FSSAI food licence, labour licence, trade licence and GST — in the right order.',
    links: [
      { label: 'Food Licence (FSSAI)', href: '/services/food-licence' },
      { label: 'Labour Licence', href: '/services/labour-licence' },
      { label: 'Trade Licence', href: '/services/trade-licence' },
      { label: 'GST Registration', href: '/services/gst-registration' },
    ],
  },
  {
    title: 'Starting a new company?',
    copy: 'Choose Pvt Ltd, LLP or standard structure, then add MSME and GST recognition.',
    links: [
      { label: 'Private Limited Company', href: '/services/private-limited-company-registration' },
      { label: 'LLP Registration', href: '/services/llp-registration' },
      { label: 'Company Registration', href: '/services/company-registration' },
      { label: 'MSME (Udyam)', href: '/services/msme-registration' },
    ],
  },
  {
    title: 'Expanding or certifying?',
    copy: 'Protect your brand, obtain ISO certification and unlock global trade.',
    links: [
      { label: 'Trademark Registration', href: '/services/trademark-registration' },
      { label: 'ISO Certification', href: '/services/iso-certification' },
      { label: 'Import Export Code', href: '/services/import-export-code' },
    ],
  },
] as const;
