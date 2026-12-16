export type ServiceCategory =
  | 'Taxation & Compliance'
  | 'Business Registration & Licences'
  | 'Digital Signature Certificate (DSC)'
  | 'Business Expansion'
  | 'Digital Business Solutions';

export interface Service {
  slug: string;
  title: string;
  shortTitle: string;
  category: ServiceCategory;
  tagline: string;
  description: string;
  keywords?: string[];
  whatIsIt: string;
  whoNeedsIt: string[];
  documents: string[];
  process: { title: string; detail: string }[];
  feesNote: string;
  timelineNote: string;
  faqs: { q: string; a: string }[];
  related: string[];
  officialLink?: { label: string; href: string };
  icon: string;
}

const baseProcess = (serviceLabel: string) => [
  { title: 'Consultation', detail: `Discuss your requirements for ${serviceLabel} and confirm eligibility.` },
  { title: 'Documents review', detail: 'We review the documents you provide and flag anything missing.' },
  { title: 'Preparation & filing support', detail: 'Application prepared and submitted with your approval.' },
  { title: 'Updates & next steps', detail: 'We keep you updated and explain any follow‑up compliance.' },
];

export const services: Service[] = [
  {
    slug: 'income-tax-returns',
    title: 'Income Tax Returns',
    shortTitle: 'Income Tax Filing',
    category: 'Taxation & Compliance',
    tagline: 'File your return accurately and on time.',
    description:
      'Preparation and filing assistance for individual and business income tax returns, including income heads, deductions and e‑verification guidance.',
    whatIsIt:
      'An Income Tax Return (ITR) reports your income to the Income Tax Department for a financial year. Filing helps you claim refunds, carry forward eligible losses and keep a clean compliance record for loans and visas.',
    whoNeedsIt: [
      'Salaried individuals with salary, interest or capital gains income',
      'Freelancers and professionals with business or professional income',
      'Individuals with foreign income, assets or high‑value transactions',
      'Anyone required to file under the Income‑tax Act thresholds',
    ],
    documents: [
      'PAN card',
      'Aadhaar (for e‑verification)',
      'Form 16 / salary slips',
      'Bank statements and interest certificates',
      'Investment proofs (80C, 80D, etc.) if claiming deductions',
      'Capital gains statements, rent receipts, loan statements — as applicable',
    ],
    process: baseProcess('income tax return filing'),
    feesNote:
      'Professional charges vary by return complexity. Government/e‑filing fees, if any, are charged separately at actuals.',
    timelineNote:
      'Timelines depend on the statutory due date and document readiness. File early to avoid late fees and interest.',
    faqs: [
      {
        q: 'Can you file a revised or belated return?',
        a: 'Yes, within the permitted window under the current law. Late fees may apply — we will confirm the exact position for your case.',
      },
      {
        q: 'Do I need to e‑verify after filing?',
        a: 'Yes. E‑verification within the prescribed time is required for the return to be treated as filed. We guide you through the process.',
      },
      {
        q: 'Will I get a refund? How long does it take?',
        a: 'Refunds depend on tax paid in excess of liability. Processing time is set by the department and cannot be guaranteed, but accurate filing reduces queries.',
      },
    ],
    related: ['gst-registration'],
    officialLink: { label: 'Income Tax e‑Filing Portal', href: 'https://www.incometax.gov.in' },
    icon: 'FileText',
  },
  {
    slug: 'gst-registration',
    title: 'GST Registration',
    shortTitle: 'GST Registration',
    category: 'Taxation & Compliance',
    tagline: 'Register for GST the right way, first time.',
    description:
      'New GST registration, amendments and ongoing GST return support for businesses, traders and service providers.',
    whatIsIt:
      'Goods and Services Tax (GST) registration is mandatory above prescribed turnover thresholds and for certain categories of businesses. A valid GSTIN lets you collect tax, claim input credit and trade across states.',
    whoNeedsIt: [
      'Businesses crossing the GST turnover threshold',
      'Interstate sellers and e‑commerce sellers',
      'Service providers and consultants above the threshold',
      'Businesses that want to claim input tax credit',
    ],
    documents: [
      'PAN of business / proprietor',
      'Aadhaar of proprietor / authorised signatory',
      'Address proof (electricity bill / NOC / rent agreement)',
      'Bank statement or cancelled cheque',
      'Photograph',
      'Digital signature (for companies/LLPs)',
    ],
    process: baseProcess('GST registration'),
    feesNote:
      'Government fee is minimal/nil for most registrations. Our professional charge covers application, follow‑up and GSTIN communication.',
    timelineNote:
      'The department typically processes applications within working days, subject to verification. Registration cannot be guaranteed — approval rests with the authorities.',
    faqs: [
      {
        q: 'Is GST registration mandatory for small businesses?',
        a: 'It depends on turnover and nature of business. We assess your case against current thresholds before advising you to register.',
      },
      {
        q: 'Can I register voluntarily below the threshold?',
        a: 'Yes, voluntary registration is permitted and may help with input credit and buyer confidence, but it brings regular filing obligations.',
      },
      {
        q: 'Do you handle GST returns after registration?',
        a: 'Yes — GSTR‑1, GSTR‑3B and annual filing support can be arranged as a retainer.',
      },
    ],
    related: ['income-tax-returns', 'trade-licence'],
    officialLink: { label: 'GST Portal', href: 'https://www.gst.gov.in' },
    icon: 'Receipt',
  },
  {
    slug: 'company-registration',
    title: 'Company Registration',
    shortTitle: 'Company Incorporation',
    category: 'Business Registration & Licences',
    tagline: 'Incorporate a Private Limited Company or LLP professionally.',
    description:
      'End‑to‑end incorporation support — name reservation, DIN, PAN/TAN, MOA/AOA and first‑year compliance guidance.',
    whatIsIt:
      'Incorporation creates a separate legal entity with limited liability, perpetual succession and stronger credibility with investors, banks and customers.',
    whoNeedsIt: [
      'Startups planning to raise investment',
      'Founders wanting limited liability protection',
      'Businesses bidding for contracts requiring a company',
      'Professionals forming an LLP',
    ],
    documents: [
      'DSC and DIN documents for directors/partners',
      'PAN, Aadhaar and address proof',
      'Registered office address proof and NOC',
      'Proposed company name options and business object',
    ],
    process: baseProcess('company incorporation'),
    feesNote:
      'MCA government fees depend on authorised capital and company type. Stamp duty (state‑specific) is extra. We share a breakup before starting.',
    timelineNote: 'MCA processing is typically completed within working days once filings are accepted; timelines are not guaranteed.',
    faqs: [
      {
        q: 'Private Limited vs LLP?',
        a: 'Private Limited suits equity funding and ESOPs; LLP is simpler with lower compliance. We explain trade‑offs for your goals.',
      },
      {
        q: 'What is authorised capital?',
        a: 'The maximum share capital stated in the MOA. Fees scale with it, so structure it sensibly — it can be increased later.',
      },
    ],
    related: ['firm-registration', 'digital-signature-certificate', 'trademark-registration'],
    officialLink: { label: 'MCA Portal', href: 'https://www.mca.gov.in' },
    icon: 'Building2',
  },
  {
    slug: 'firm-registration',
    title: 'Firm Registration',
    shortTitle: 'Firm Registration',
    category: 'Business Registration & Licences',
    tagline: 'Start a partnership or proprietorship with proper paperwork.',
    description:
      'Proprietorship and partnership firm registration, partnership deed drafting and registration under the Indian Partnership Act.',
    whatIsIt:
      'A firm can operate as a sole proprietorship or a partnership. Partnership registration with the Registrar of Firms gives legal recognition, protects partners’ rights and is often required by banks.',
    whoNeedsIt: [
      'Two or more partners starting a business together',
      'Family businesses formalising ownership and profit sharing',
      'Sole proprietors needing a formal business identity',
    ],
    documents: [
      'PAN and Aadhaar of all partners',
      'Address proof of business place',
      'Photographs of partners',
      'Agreed profit‑sharing ratio and deed terms',
    ],
    process: baseProcess('firm registration'),
    feesNote: 'Registrar charges are state‑specific and paid at actuals, separate from professional charges.',
    timelineNote: 'Depends on state Registrar processing and deed readiness.',
    faqs: [
      {
        q: 'Is partnership registration mandatory?',
        a: 'Registration is optional under law, but unregistered firms face restrictions in enforcing rights. Most banks and counterparties prefer registered firms.',
      },
      {
        q: 'Partnership vs LLP — which should I choose?',
        a: 'An LLP offers separate legal personality and limited liability. We compare both for your situation before you decide.',
      },
    ],
    related: ['company-registration', 'msme-registration', 'trade-licence'],
    icon: 'Users',
  },
  {
    slug: 'msme-registration',
    title: 'MSME / Udyam Registration',
    shortTitle: 'Udyam (MSME) Registration',
    category: 'Business Registration & Licences',
    tagline: 'Unlock MSME benefits with Udyam registration.',
    description:
      'Udyam registration for micro, small and medium enterprises, including eligibility checks and benefit guidance.',
    whatIsIt:
      'Udyam Registration is the official recognition for MSMEs. It enables priority‑sector lending access, delayed‑payment protection, tender benefits and scheme eligibility.',
    whoNeedsIt: [
      'Manufacturing units and service enterprises',
      'Startups and traders seeking MSME recognition',
      'Businesses applying for loans or government tenders',
    ],
    documents: [
      'Aadhaar of the proprietor/authorised person',
      'PAN of the business',
      'Bank account details',
      'Details of enterprise activity and investment',
    ],
    process: baseProcess('Udyam registration'),
    feesNote: 'Udyam registration itself is government‑free. Professional charges cover verification and filing assistance.',
    timelineNote: 'Usually issued quickly after successful e‑verification, subject to portal processing.',
    faqs: [
      {
        q: 'Is Udyam registration paid?',
        a: 'No — the government portal issues it free of cost. Beware of unofficial paid sites.',
      },
      {
        q: 'Can a proprietor register a GST‑registered business?',
        a: 'Yes, with PAN and Aadhaar linkage, Udyam registration can be linked to existing registrations.',
      },
    ],
    related: ['company-registration', 'gst-registration'],
    officialLink: { label: 'Udyam Registration Portal', href: 'https://udyamregistration.gov.in' },
    icon: 'Award',
  },
  {
    slug: 'food-licence',
    title: 'Food Licence (FSSAI)',
    shortTitle: 'FSSAI Food Licence',
    category: 'Business Registration & Licences',
    tagline: 'Get your food business licensed and compliant.',
    description:
      'Basic, State and Central FSSAI licensing, including advisor‑graded guidance for restaurants, cloud kitchens, manufacturers and packers.',
    whatIsIt:
      'The Food Safety and Standards Authority of India (FSSAI) licences every food business. The licence type depends on scale, turnover and nature of operations.',
    whoNeedsIt: [
      'Restaurants, cafes, bakeries and cloud kitchens',
      'Food manufacturers, packers and distributors',
      'Home‑based food businesses and tiffin services',
      'E‑commerce food sellers',
    ],
    documents: [
      'Identity and address proof of proprietor/partner',
      'Business address proof and NOC from owner',
      'Layout plan / equipment list (as applicable)',
      'Water testing report and medical certificates (as applicable)',
      'Menu / product list',
    ],
    process: baseProcess('FSSAI licensing'),
    feesNote: 'FSSAI fees are prescribed by licence type and duration (1–5 years). Professional charges are separate.',
    timelineNote: 'Processing varies by licence category and authority queries. We track and respond to observations.',
    faqs: [
      {
        q: 'Basic vs State vs Central licence?',
        a: 'Basic suits small turnover businesses; State covers most intra‑state operators; Central is for large, import/export or multi‑state operations. We assess your category.',
      },
      {
        q: 'Do cloud kitchens need a licence?',
        a: 'Yes — every food business operator, including cloud kitchens and home producers above thresholds, needs FSSAI licensing.',
      },
    ],
    related: ['trade-licence', 'swiggy-zomato-onboarding'],
    officialLink: { label: 'FSSAI Portal', href: 'https://foscos.fssai.gov.in' },
    icon: 'UtensilsCrossed',
  },
  {
    slug: 'trade-licence',
    title: 'Trade Licence',
    shortTitle: 'Trade Licence',
    category: 'Business Registration & Licences',
    tagline: 'Municipal trade licence for your shop or office.',
    description:
      'Trade licence applications through your municipal corporation / gram panchayat, including renewal and amendment support.',
    whatIsIt:
      'A trade licence is a municipal permission to run a specific trade or business from a premises within local limits. It is often required for bank accounts andhood‑level checks.',
    whoNeedsIt: [
      'Shops, offices and clinics opening new premises',
      'Salons, gyms, studios and service centres',
      'Businesses renewing or amending an existing licence',
    ],
    documents: [
      'Identity proof of applicant',
      'Address proof of premises (utility bill / tax receipt)',
      'Rent agreement / ownership proof and NOC',
      'Business registration proof (GST / Udyam / incorporation)',
    ],
    process: baseProcess('trade licence'),
    feesNote: 'Municipal fees vary by city and trade category and are paid at actuals.',
    timelineNote: 'Processing time depends on the local body. We follow up until issuance or query resolution.',
    faqs: [
      {
        q: 'Is a trade licence the same as GST registration?',
        a: 'No. Trade licence is a local municipal permission; GST is a central/state tax registration. Many businesses need both.',
      },
      {
        q: 'Is it needed for a home‑based business?',
        a: 'Often yes if customers visit or signage is used. Rules vary by municipality — we check your locality.',
      },
    ],
    related: ['food-licence', 'firm-registration'],
    icon: 'Store',
  },
  {
    slug: 'labour-licence',
    title: 'Labour Licence',
    shortTitle: 'Labour Licence & Shops Act',
    category: 'Business Registration & Licences',
    tagline: 'Shops & Establishments and labour registrations handled.',
    description:
      'Shops and Establishments registration, labour licence and related state compliance filings for employers.',
    whatIsIt:
      'The Shops and Establishments Act governs working conditions, wages and leave for employees in shops and commercial establishments. Labour licences apply to contractors engaging defined numbers of workers.',
    whoNeedsIt: [
      'Retail shops, offices, clinics and restaurants hiring staff',
      'Contractors engaging contract labour',
      'Startups formalising employee compliance',
    ],
    documents: [
      'Establishment address proof',
      'Identity proof of proprietor/employer',
      'Employee details (as applicable by state)',
      'Contractor licence details for contract labour',
    ],
    process: baseProcess('labour/Shops Act registration'),
    feesNote: 'Government fees are state‑specific. We quote professional charges upfront by state.',
    timelineNote: 'Most registrations complete within working days; labour licences may involve inspection in some states.',
    faqs: [
      {
        q: 'Is Shops Act registration mandatory?',
        a: 'In most states, yes for commercial establishments employing staff. Validity and renewal cycles differ by state.',
      },
      {
        q: 'Does this replace PF/ESI?',
        a: 'No — PF and ESI are separate central obligations based on employee count and wages.',
      },
    ],
    related: ['trade-licence', 'company-registration'],
    icon: 'HardHat',
  },
  {
    slug: 'trademark-registration',
    title: 'Trademark Registration',
    shortTitle: 'Trademark Filing',
    category: 'Business Expansion',
    tagline: 'Protect your brand name and logo legally.',
    description:
      'Trademark search, application drafting, examination reply support and registration certificates for brands.',
    whatIsIt:
      'A trademark legally protects brand names, logos and slogans — preventing others from using confusingly similar marks and building a licensable asset.',
    whoNeedsIt: [
      'Startups and D2C brands launching products',
      'Restaurants, clinics and service brands',
      'Sellers on marketplaces needing brand registry',
    ],
    documents: [
      'Brand name / logo artwork',
      'Applicant PAN and address proof',
      'User date of mark (if already in use)',
      'MSME/Udyam certificate for fee rebate (if applicable)',
    ],
    process: [
      { title: 'Trademark search', detail: 'We check identical/similar marks on the IP India database.' },
      { title: 'Classification & drafting', detail: 'Correct class selection and specification of goods/services.' },
      { title: 'Filing & examination', detail: 'Application filed; examination report objections handled with your input.' },
      { title: 'Registration', detail: 'Certificate issued subject to Registrar approval; opposition window guidance.' },
    ],
    feesNote:
      'Government fees vary by applicant type (MSME/startup rebates apply). Professional charges cover search, drafting and replies.',
    timelineNote:
      'Registration typically takes 12–18 months if unopposed; the ® symbol can be used only after registration. ™ may be used while pending.',
    faqs: [
      {
        q: 'What classes do I need?',
        a: 'Depends on your goods/services. Choosing too narrow a class leaves gaps; we recommend coverage based on current and planned use.',
      },
      {
        q: 'What if my application is objected to?',
        a: 'We draft a reply with evidence of distinctiveness/use. Hearings may rarely be required.',
      },
    ],
    related: ['company-registration', 'import-export-code'],
    officialLink: { label: 'IP India — Trademarks', href: 'https://ipindia.gov.in' },
    icon: 'ShieldCheck',
  },
  {
    slug: 'import-export-code',
    title: 'Import Export Code (IEC)',
    shortTitle: 'Import Export Code',
    category: 'Business Expansion',
    tagline: 'Start trading globally with an IEC.',
    description:
      'IEC application via DGFT, including PAN/IEC updates, AD code guidance and basic export‑import compliance orientation.',
    whatIsIt:
      'An Importer Exporter Code (IEC) is a 10‑digit identifier issued by DGFT, mandatory for importers and exporters (with limited exceptions).',
    whoNeedsIt: [
      'Manufacturers exporting products',
      'Traders importing goods for resale',
      'E‑commerce sellers shipping internationally',
      'Service exporters needing IEC for FIRA/invoicing',
    ],
    documents: [
      'PAN of firm/company',
      'Address proof of business',
      'Bank certificate / cancelled cheque',
      'Digital signature / authorised signatory details',
    ],
    process: baseProcess('IEC application'),
    feesNote: 'DGFT charges a prescribed fee per application, paid at actuals.',
    timelineNote: 'DGFT usually issues IEC within working days of a complete application.',
    faqs: [
      {
        q: 'Is IEC needed for service exports?',
        a: 'Banks/FIRA processes often require IEC for receiving export proceeds. We confirm based on your invoicing setup.',
      },
      {
        q: 'Does IEC need annual renewal?',
        a: 'IEC requires annual electronic updating with DGFT even though the code itself is permanent.',
      },
    ],
    related: ['trademark-registration', 'gst-registration', 'digital-signature-certificate'],
    officialLink: { label: 'DGFT Portal', href: 'https://www.dgft.gov.in' },
    icon: 'Globe2',
  },
  {
    slug: 'swiggy-zomato-onboarding',
    title: 'Swiggy & Zomato Onboarding',
    shortTitle: 'Food Delivery Onboarding',
    category: 'Digital Business Solutions',
    tagline: 'Get listed on Swiggy and Zomato correctly.',
    description:
      'Partner onboarding support for restaurants and cloud kitchens — documentation, menu setup guidance and listing readiness.',
    whatIsIt:
      'Swiggy and Zomato require valid FSSAI, GST (where applicable), trade licence and bank details before a food outlet can go live on their platforms.',
    whoNeedsIt: [
      'Restaurants launching delivery',
      'Cloud kitchens and home chefs scaling up',
      'Cafes and bakeries adding online channels',
    ],
    documents: [
      'FSSAI licence',
      'GSTIN (if applicable)',
      'Trade licence / Shops Act registration',
      'PAN and bank details',
      'Menu with pricing and photos',
    ],
    process: [
      { title: 'Readiness check', detail: 'We verify licences and documents platforms require.' },
      { title: 'Application', detail: 'Partner application prepared and submitted.' },
      { title: 'Menu & listing setup', detail: 'Guidance on menu structure, taxes and packaging details.' },
      { title: 'Go‑live support', detail: 'Coordinate queries until your outlet is live (platform approval applies).' },
    ],
    feesNote: 'Platform commissions are charged by Swiggy/Zomato directly. Our charge covers readiness and application support.',
    timelineNote: 'Listing timelines are set by the platforms and depend on verification queues.',
    faqs: [
      {
        q: 'Can you guarantee listing?',
        a: 'No — approval rests with the platforms. We ensure a complete, compliant application to maximise success.',
      },
      {
        q: 'No FSSAI yet — can we start?',
        a: 'Platforms require FSSAI. We can help you obtain it first.',
      },
    ],
    related: ['food-licence', 'website-designing'],
    icon: 'Bike',
  },
  {
    slug: 'website-designing',
    title: 'Website Designing',
    shortTitle: 'Website Design',
    category: 'Digital Business Solutions',
    tagline: 'A credible website that brings enquiries.',
    description:
      'Design and development of fast, mobile‑first business websites — portfolios, service sites and landing pages with enquiry integrations.',
    whatIsIt:
      'A professional website builds trust, explains services clearly and turns visitors into calls and WhatsApp enquiries.',
    whoNeedsIt: [
      'Professionals and consultants needing an online presence',
      'Local businesses wanting enquiries beyond social media',
      'Startups launching a product or service',
    ],
    documents: [
      'Business details, services and photos',
      'Logo and brand preferences (if available)',
      'Preferred contact channels (phone/WhatsApp/email)',
    ],
    process: [
      { title: 'Discovery', detail: 'Goals, audience and pages planned.' },
      { title: 'Design', detail: 'Visual direction aligned to your brand.' },
      { title: 'Build', detail: 'Fast, accessible, mobile‑first website.' },
      { title: 'Launch & handover', detail: 'Deployment, basic SEO and training notes.' },
    ],
    feesNote: 'Quoted per project based on pages and features. Domain/hosting charged at actuals.',
    timelineNote: 'A standard business site typically ships in 2–4 weeks depending on content readiness.',
    faqs: [
      {
        q: 'Do you provide content writing?',
        a: 'We can structure and polish your content; full copywriting is quoted separately if needed.',
      },
      {
        q: 'Can the site collect enquiries?',
        a: 'Yes — WhatsApp click‑to‑chat, call buttons and enquiry forms (with a configured backend) are supported.',
      },
    ],
    related: ['swiggy-zomato-onboarding'],
    icon: 'MonitorSmartphone',
  },
  {
    slug: 'digital-signature-certificate',
    title: 'Digital Signature Certificate (DSC)',
    shortTitle: 'DSC Application & Token',
    category: 'Digital Signature Certificate (DSC)',
    tagline: 'USB token & Class 3 DSC support.',
    description:
      'DSC application support for Class 3 tokens — used for registration, taxation, statutory filings and e‑tendering.',
    keywords: [
      'dsc',
      'digital signature',
      'usb token',
      'e-tendering',
      'etendering',
      'e-tender',
      'class 3',
      'mca',
      'roc',
      'itr',
      'gst',
      'dgft',
      'epfo',
      'signing',
      'encryption',
      'certifying authority',
    ],
    whatIsIt:
      'A Digital Signature Certificate (DSC) is a legally recognised electronic credential issued by a licensed Certifying Authority (CA) under the Information Technology Act, 2000, usually stored on a FIPS‑compliant cryptographic USB security token. It authenticates your identity online and makes electronic filings, returns and bids tamper‑evident. Global Tax Consultant provides DSC application preparation, KYC coordination and USB token setup assistance — we are a private consultancy and not a licensed Certifying Authority.',
    whoNeedsIt: [
      'Founders, directors and designated partners incorporating a Company or LLP on the MCA portal',
      'Taxpayers, companies and professionals filing audited Income Tax Returns, Tax Audit reports and GST forms',
      'Businesses submitting statutory ROC annual returns, EPFO/PF filings, DGFT/IEC and IP India forms',
      'Contractors, suppliers and agencies participating in government or PSU e‑tendering portals (GeM, CPPP)',
    ],
    documents: [
      'PAN card of the applicant',
      'Aadhaar / valid ID & address proof',
      'Email & mobile for OTP & video e‑KYC',
      'GST / firm proof (for organisation DSC)',
      'Passport‑size photograph (as required by the Certifying Authority)',
    ],
    process: [
      {
        title: 'Requirement & class confirmation',
        detail: 'We confirm whether you need an Individual or Organisation Class 3 DSC (Signing only or Signing + Encryption for e‑tendering) and preferred validity (1–3 years).',
      },
      {
        title: 'Application & KYC preparation',
        detail: 'We prepare your DSC application for a CCA‑licensed Certifying Authority and verify document readiness — never upload documents on this website.',
      },
      {
        title: 'e‑KYC & video verification',
        detail: 'You complete OTP authentication and a brief video verification directly with the Certifying Authority.',
      },
      {
        title: 'USB token download & portal setup',
        detail: 'Once the Certifying Authority approves issuance, we guide you on downloading the certificate to your USB security token and configuring portal drivers.',
      },
    ],
    feesNote:
      'Certifying Authority (CA) issuance fees, cryptographic USB token hardware charges (if a new token is needed) and our professional assistance charges depend on DSC class, validity (1–3 years) and applicant type. All charges are quoted separately before starting.',
    timelineNote:
      'Once e‑KYC and video verification are completed accurately, licensed Certifying Authorities typically process applications promptly; final approval and issuance rest solely with the Certifying Authority.',
    faqs: [
      {
        q: 'Is Global Tax Consultant a licensed Certifying Authority?',
        a: 'No. Global Tax Consultant is a private consultancy providing DSC application preparation, KYC guidance and USB token setup support. Digital Signature Certificates are issued exclusively by Certifying Authorities licensed by the Controller of Certifying Authorities (CCA), India.',
      },
      {
        q: 'Which DSC do I need — Signing only or Signing + Encryption?',
        a: 'Business registration (MCA), Income Tax, GST and EPFO filings typically require a Class 3 Signing DSC. Government and PSU e‑tendering portals usually require a Class 3 Combo (Signing + Encryption) DSC. We confirm the exact requirement for your portal before filing.',
      },
      {
        q: 'Can I reuse an existing USB security token?',
        a: 'If your existing FIPS‑compliant USB cryptographic token is functional and supported by the Certifying Authority’s utility, a new or renewed DSC can often be downloaded onto it without purchasing new hardware.',
      },
      {
        q: 'What are the typical uses of a DSC?',
        a: 'A DSC is used across business registration (Company/LLP incorporation on MCA), taxation (ITR e‑verification, Tax Audit and GST), statutory filings (ROC annual returns, EPFO, DGFT/IEC, trademark) and e‑tendering (GeM, CPPP and state procurement portals).',
      },
    ],
    related: ['company-registration', 'gst-registration', 'income-tax-returns', 'import-export-code'],
    officialLink: { label: 'Controller of Certifying Authorities (CCA)', href: 'https://cca.gov.in' },
    icon: 'Usb',
  },
];

export const categories: ServiceCategory[] = [
  'Taxation & Compliance',
  'Business Registration & Licences',
  'Digital Signature Certificate (DSC)',
  'Business Expansion',
  'Digital Business Solutions',
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const servicesByCategory = (cat: ServiceCategory) =>
  services.filter((s) => s.category === cat);
