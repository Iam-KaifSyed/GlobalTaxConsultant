export type ServiceCategory =
  | 'Licences & Permits'
  | 'Taxation & Compliance'
  | 'Business Registration'
  | 'Trade, Brand & Certifications'
  | 'Digital Business Solutions';

export interface Service {
  slug: string;
  title: string;
  shortTitle: string;
  category: ServiceCategory;
  priority24h?: boolean;
  priorityLabel?: string;
  tagline: string;
  description: string;
  keywords: { primary: string; supporting: string[] };
  localContext: string;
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
  { title: 'Updates & next steps', detail: 'We keep you updated and explain any follow-up compliance.' },
];

export const services: Service[] = [
  {
    slug: 'food-licence',
    title: 'Food Licence (FSSAI)',
    shortTitle: 'Food Licence (FSSAI)',
    category: 'Licences & Permits',
    priority24h: true,
    priorityLabel: '24 HOURS* PRIORITY',
    tagline: '24-hour* priority filing for your food business.',
    description:
      'Basic, State and Central FSSAI licensing with 24-hour* priority application preparation for restaurants, cloud kitchens, manufacturers and packers.',
    whatIsIt:
      'The Food Safety and Standards Authority of India (FSSAI) licences every food business. The licence type depends on scale, turnover and nature of operations.',
    keywords: {
      primary: 'FSSAI Food Licence in Hyderabad',
      supporting: ['Food Licence', 'FSSAI Registration', 'Food Business Licence', 'Food Safety Licence'],
    },
    localContext:
      'Every food business in Hyderabad and Telangana — restaurants in Banjara Hills, cloud kitchens in Kukatpally, bakeries in Tolichowki, dairies and distributors — needs an FSSAI licence before operating. We offer 24-hour* priority application preparation once documents are complete, assess whether you need a Basic, State or Central licence, prepare layout documents, and track inspection queries to completion.',
    whoNeedsIt: [
      'Restaurants, cafes, bakeries and cloud kitchens',
      'Food manufacturers, packers and distributors',
      'Home-based food businesses and tiffin services',
      'E-commerce food sellers and delivery-app partners',
    ],
    documents: [
      'Identity and address proof of proprietor/partner',
      'Business address proof and NOC from owner',
      'Layout plan / equipment list (as applicable)',
      'Water testing report and medical certificates (as applicable)',
      'Menu / product list',
    ],
    process: baseProcess('FSSAI licensing'),
    feesNote: 'FSSAI fees are prescribed by licence type and duration (1-5 years). Professional charges are separate.',
    timelineNote:
      'Priority filing is initiated within 24 hours* of receiving complete documents. Final authority issuance varies by licence category and any inspection queries.',
    faqs: [
      {
        q: 'Basic vs State vs Central licence?',
        a: 'Basic suits small turnover businesses; State covers most intra-state operators; Central is for large, import/export or multi-state operations. We assess your category.',
      },
      {
        q: 'Do cloud kitchens need a licence?',
        a: 'Yes — every food business operator, including cloud kitchens and home producers above thresholds, needs FSSAI licensing.',
      },
      {
        q: 'How does 24-hour* priority processing work?',
        a: 'Once your KYC, premises proof and food category details are complete, we prioritise eligibility checks and portal submission within 24 hours* so you receive your application reference without delay.',
      },
    ],
    related: ['trade-licence', 'labour-licence', 'gst-registration'],
    officialLink: { label: 'FSSAI Portal', href: 'https://foscos.fssai.gov.in' },
    icon: 'UtensilsCrossed',
  },
  {
    slug: 'labour-licence',
    title: 'Labour Licence (Shops & Establishment)',
    shortTitle: 'Labour Licence',
    category: 'Licences & Permits',
    priority24h: true,
    priorityLabel: '24 HOURS* PRIORITY',
    tagline: '24-hour* priority Shops & Establishments and labour filings.',
    description:
      'Priority Shops and Establishments registration, labour licence and related Telangana state compliance filings for employers and contractors.',
    whatIsIt:
      'The Shops and Establishments Act governs working conditions, wages and leave for employees in shops and commercial establishments. Labour licences apply to contractors engaging defined numbers of workers.',
    keywords: {
      primary: 'Labour Licence in Hyderabad',
      supporting: ['Shops and Establishments Registration', 'Labour Licence Consultant', 'Shop Act Registration Telangana'],
    },
    localContext:
      'Employers in Hyderabad and Telangana generally register under the Telangana Shops and Establishments Act once they hire staff, and contractors engaging workers need labour licences from the Labour Department. With 24-hour* priority preparation, we file the establishment registration promptly, advise on notices and renewals, and map where PF, ESI and other statutory duties begin.',
    whoNeedsIt: [
      'Retail shops, offices, clinics and restaurants hiring staff',
      'Contractors engaging contract labour',
      'Startups and commercial establishments formalising employee compliance',
    ],
    documents: [
      'Establishment address proof & rental agreement / NOC',
      'Identity proof of proprietor/employer',
      'Employee details (as applicable by state)',
      'Contractor details for contract labour licence',
    ],
    process: baseProcess('labour/Shops Act registration'),
    feesNote: 'Government fees are state-specific. We quote professional charges upfront by state.',
    timelineNote:
      'Priority filing is completed within 24 hours* once employer and premises documents are verified. Authority issuance timelines depend on department verification.',
    faqs: [
      {
        q: 'Is Shops Act registration mandatory?',
        a: 'In most states, yes for commercial establishments employing staff or operating commercial premises. Validity and renewal cycles differ by state.',
      },
      {
        q: 'Does this replace PF/ESI?',
        a: 'No — PF and ESI are separate central obligations based on employee count and wages.',
      },
    ],
    related: ['trade-licence', 'food-licence', 'company-registration'],
    icon: 'HardHat',
  },
  {
    slug: 'trade-licence',
    title: 'Trade Licence',
    shortTitle: 'Trade Licence',
    category: 'Licences & Permits',
    tagline: 'Municipal trade licence for your shop or office.',
    description:
      'Trade licence applications through GHMC / municipal corporation / gram panchayat, including renewal and amendment support.',
    whatIsIt:
      'A trade licence is a municipal permission to run a specific trade or business from a premises within local limits. It is often required for current bank accounts and local inspections.',
    keywords: {
      primary: 'Trade Licence in Hyderabad',
      supporting: ['Business Licence Consultant', 'Shop Licence', 'GHMC Trade Licence', 'Municipal Licence'],
    },
    localContext:
      'Hyderabad shops, clinics, salons, restaurants and commercial units obtain a trade licence from the Greater Hyderabad Municipal Corporation (GHMC) or the relevant municipal body. We prepare the application against your premises documents, handle ownership and NOC requirements, and follow amendments and renewals.',
    whoNeedsIt: [
      'Shops, offices and clinics opening new premises',
      'Restaurants, salons, gyms, studios and service centres',
      'Businesses renewing or amending an existing GHMC licence',
    ],
    documents: [
      'Identity proof of applicant',
      'Address proof of premises (utility bill / property tax receipt)',
      'Rent agreement / ownership proof and NOC',
      'Business registration proof (GST / Udyam / incorporation)',
    ],
    process: baseProcess('trade licence'),
    feesNote: 'Municipal fees vary by city, square footage and trade category and are paid at actuals.',
    timelineNote: 'Processing time depends on the local municipal body. We follow up until issuance or query resolution.',
    faqs: [
      {
        q: 'Is a trade licence the same as GST registration?',
        a: 'No. Trade licence is a local municipal permission; GST is a central/state tax registration. Many businesses need both.',
      },
      {
        q: 'Is it needed for a home-based business?',
        a: 'Often yes if customers visit or commercial signage is used. Rules vary by municipality — we check your locality.',
      },
    ],
    related: ['food-licence', 'labour-licence', 'gst-registration'],
    icon: 'Store',
  },
  {
    slug: 'gst-registration',
    title: 'GST Registration',
    shortTitle: 'GST Registration',
    category: 'Taxation & Compliance',
    priority24h: true,
    priorityLabel: '24 HOURS* PRIORITY',
    tagline: '24-hour* priority GSTIN filing — done right first time.',
    description:
      'Priority new GST registration, amendments and ongoing GST compliance support for businesses, traders and service providers in Hyderabad.',
    whatIsIt:
      'Goods and Services Tax (GST) registration is mandatory above prescribed turnover thresholds and for interstate or e-commerce businesses. A valid GSTIN lets you collect tax, claim input credit and trade across states.',
    keywords: {
      primary: 'GST Registration in Hyderabad',
      supporting: ['GST Consultant', 'GSTIN Application', 'GST Registration Online', 'Tax Consultant'],
    },
    localContext:
      'For Hyderabad businesses, GST registration is essential for taxable sales, interstate trade, B2B contracts and e-commerce marketplaces. We assist traders in Begum Bazaar, retailers in Ameerpet, manufacturers around Jeedimetla and service providers in HITEC City with 24-hour* priority GSTIN application filing, Aadhaar authentication guidance and amendments across Telangana.',
    whoNeedsIt: [
      'Businesses crossing the GST turnover threshold',
      'Interstate sellers and e-commerce sellers',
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
      'Government fee is nil for standard GST registration. Our professional charge covers priority application preparation, ARN tracking and GSTIN communication.',
    timelineNote:
      'We prepare and submit your GST application within 24 hours* of receiving verified documents. GSTIN approval rests with the GST department subject to Aadhaar/premises verification.',
    faqs: [
      {
        q: 'Is GST registration mandatory for small businesses?',
        a: 'It depends on turnover and nature of business. We assess your case against current thresholds before advising you to register.',
      },
      {
        q: 'Can I register voluntarily below the threshold?',
        a: 'Yes, voluntary registration is permitted and helps with input credit and B2B buyer confidence, though it brings regular return filing obligations.',
      },
      {
        q: 'Do you handle GST returns after registration?',
        a: 'Yes — see our GST, ITR & TDS Filing service for GSTR-1, GSTR-3B and annual return support.',
      },
    ],
    related: ['income-tax-returns', 'msme-registration', 'trade-licence'],
    officialLink: { label: 'GST Portal', href: 'https://www.gst.gov.in' },
    icon: 'Receipt',
  },
  {
    slug: 'income-tax-returns',
    title: 'GST, ITR & TDS Filing',
    shortTitle: 'GST, ITR & TDS Filing',
    category: 'Taxation & Compliance',
    tagline: 'Monthly GST, annual ITR and TDS returns filed accurately.',
    description:
      'End-to-end tax filing support — GSTR-1 & GSTR-3B returns, individual & business Income Tax Returns (ITR), and quarterly TDS compliance in Hyderabad.',
    whatIsIt:
      'Regular GST return filing, annual Income Tax Returns (ITR) and quarterly TDS returns keep your business penalty-free, protect input tax credit, enable tax refunds and maintain a clean financial record for loans and tenders.',
    keywords: {
      primary: 'GST, ITR & TDS Filing in Hyderabad',
      supporting: ['Income Tax Consultant', 'GST Return Filing', 'ITR Filing', 'TDS Return Filing', 'Tax Consultancy Services'],
    },
    localContext:
      'We manage ongoing GST, ITR and TDS compliance for salaried professionals, freelancers and business owners across Hyderabad and Telangana — from Begumpet and Kukatpally to Gachibowli and Secunderabad. Whether you need monthly GSTR-1/3B reconciliation, ITR preparation for salary, rent or capital gains, or quarterly 24Q/26Q TDS filings, our tax desk keeps every deadline on track.',
    whoNeedsIt: [
      'GST-registered businesses filing monthly or quarterly returns (GSTR-1, GSTR-3B)',
      'Salaried individuals, freelancers and professionals filing annual ITR',
      'Companies, firms and employers deducting and filing quarterly TDS returns',
      'Businesses reconciling AIS, Form 26AS and GSTR-2B input tax credit',
    ],
    documents: [
      'PAN card & Aadhaar (for e-verification)',
      'Form 16 / salary slips & bank interest certificates',
      'Sales & purchase invoices for GST & TDS reconciliation',
      'Investment proofs (80C, 80D, etc.) and capital gains / rent statements',
      'TDS challans and deductee details (for TDS returns)',
    ],
    process: baseProcess('GST, ITR & TDS filing'),
    feesNote:
      'Professional charges vary by return type, transaction volume and filing frequency. Statutory tax, late fee or interest, if any, is payable directly to the department.',
    timelineNote:
      'Timelines follow statutory GST, TDS and Income Tax due dates. Share data early each cycle to avoid late fees and interest.',
    faqs: [
      {
        q: 'Can you handle monthly GST returns along with annual ITR?',
        a: 'Yes — we offer integrated retainers covering monthly/quarterly GST returns, quarterly TDS filings and annual ITR preparation so your books stay consistent.',
      },
      {
        q: 'Can you file a revised or belated ITR?',
        a: 'Yes, within the permitted statutory window under current tax law. Late fees may apply — we confirm the exact position for your case.',
      },
      {
        q: 'Do you help with nil GST returns and GSTR-2B reconciliation?',
        a: 'Yes, we handle both nil and regular GST filings and flag input tax credit mismatches against GSTR-2B before submission.',
      },
    ],
    related: ['gst-registration', 'company-registration', 'digital-signature-certificate'],
    officialLink: { label: 'Income Tax e-Filing Portal', href: 'https://www.incometax.gov.in' },
    icon: 'FileText',
  },
  {
    slug: 'msme-registration',
    title: 'MSME (Udyam Registration)',
    shortTitle: 'MSME (Udyam)',
    category: 'Business Registration',
    priority24h: true,
    priorityLabel: '24 HOURS* PRIORITY',
    tagline: '24-hour* priority Udyam registration for MSME benefits.',
    description:
      'Priority Udyam registration for micro, small and medium enterprises in Hyderabad, including NIC code mapping and eligibility checks.',
    whatIsIt:
      'Udyam Registration is the official government recognition for MSMEs. It enables priority-sector lending access, delayed-payment protection, trademark fee rebates, tender benefits and subsidy eligibility.',
    keywords: {
      primary: 'MSME / Udyam Registration in Hyderabad',
      supporting: ['Udyam Registration', 'MSME Certificate', 'Business Registration Services'],
    },
    localContext:
      'Udyam registration helps Hyderabad micro, small and medium enterprises access collateral-free lending schemes, MSME tenders and government fee rebates (such as 50% off trademark filing fees). With 24-hour* priority processing, we verify your NIC activity codes, link PAN and Aadhaar cleanly, and deliver your Udyam certificate promptly.',
    whoNeedsIt: [
      'Manufacturing units and service enterprises',
      'Startups, shops and traders seeking MSME recognition',
      'Businesses applying for loans, subsidies or government tenders',
    ],
    documents: [
      'Aadhaar of the proprietor/authorised signatory',
      'PAN of the business / proprietor',
      'Bank account details',
      'Details of business activity and investment/turnover',
    ],
    process: baseProcess('MSME / Udyam registration'),
    feesNote: 'Udyam registration itself has zero government fee. Professional charges cover priority verification, NIC classification and filing assistance.',
    timelineNote: 'Priority applications are submitted within 24 hours* of verification and typically issued quickly subject to Udyam portal e-verification.',
    faqs: [
      {
        q: 'Is Udyam registration paid on the government portal?',
        a: 'No — the official government portal issues it free of cost. Our fee covers professional verification, NIC code selection and assisted filing.',
      },
      {
        q: 'Can a GST-registered proprietor or Pvt Ltd apply?',
        a: 'Yes, proprietorships, partnerships, LLPs and Private Limited companies can register on Udyam with PAN and Aadhaar linkage.',
      },
    ],
    related: ['gst-registration', 'company-registration', 'trademark-registration'],
    officialLink: { label: 'Udyam Registration Portal', href: 'https://udyamregistration.gov.in' },
    icon: 'Award',
  },
  {
    slug: 'company-registration',
    title: 'Company Registration',
    shortTitle: 'Company Registration',
    category: 'Business Registration',
    tagline: 'Choose and register the right business structure in Hyderabad.',
    description:
      'Complete business entity setup — Proprietorship, Partnership Firm, OPC, Private Limited or LLP advisory, registration and first-year compliance guidance.',
    whatIsIt:
      'Company Registration establishes your formal legal business identity — whether as a Proprietorship, Partnership Firm, One Person Company (OPC), Private Limited Company or LLP — enabling business bank accounts, contracts, GST and credibility.',
    keywords: {
      primary: 'Company Registration in Hyderabad',
      supporting: ['Business Registration Services', 'Firm Registration', 'OPC Registration', 'MCA Filing'],
    },
    localContext:
      'Founders, family businesses and local ventures across Hyderabad — from HITEC City and Madhapur to Begumpet, Koti and LB Nagar — rely on structured entity setup before signing leases or raising funds. We compare Proprietorship, Partnership, OPC, LLP and Private Limited options objectively, draft deeds or MOA/AOA, and handle MCA or Registrar filings end to end.',
    whoNeedsIt: [
      'New founders choosing between Proprietorship, Partnership, OPC, LLP or Pvt Ltd',
      'Family businesses formalising ownership and bank-ready paperwork',
      'Vendors bidding for corporate or government contracts requiring a registered entity',
    ],
    documents: [
      'PAN, Aadhaar and address proof of founders/partners',
      'Registered office address proof and landlord NOC',
      'Proposed business name options and activity summary',
      'DSC and DIN documents (for MCA entities)',
    ],
    process: baseProcess('company & entity registration'),
    feesNote:
      'Government fees and Telangana stamp duty depend on entity type and capital. We share a transparent breakup before starting.',
    timelineNote: 'Processing depends on entity structure, name approval and MCA/Registrar timelines.',
    faqs: [
      {
        q: 'Which business structure should I choose?',
        a: 'Proprietorships/Partnerships suit lean local operations; LLPs suit service firms needing limited liability; Private Limited suits startups planning equity funding. We compare all options during consultation.',
      },
      {
        q: 'Do you also handle dedicated Private Limited and LLP registrations?',
        a: 'Yes — see our dedicated Private Limited Company Registration and LLP Registration guides for step-by-step details.',
      },
    ],
    related: ['private-limited-company-registration', 'llp-registration', 'msme-registration'],
    officialLink: { label: 'MCA Portal', href: 'https://www.mca.gov.in' },
    icon: 'Building2',
  },
  {
    slug: 'private-limited-company-registration',
    title: 'Private Limited Company Registration',
    shortTitle: 'Pvt Ltd Registration',
    category: 'Business Registration',
    tagline: 'Incorporate your Private Limited Company under MCA rules.',
    description:
      'End-to-end Private Limited Company incorporation — RUN/SPICe+ name reservation, DSC, DIN, MOA/AOA, PAN/TAN and post-incorporation setup.',
    whatIsIt:
      'A Private Limited Company is a separate legal corporate entity under the Companies Act, 2013 offering limited liability protection for shareholders, perpetual succession and investor-ready equity structure.',
    keywords: {
      primary: 'Private Limited Company Registration in Hyderabad',
      supporting: ['Pvt Ltd Registration', 'Startup Incorporation Hyderabad', 'SPICe+ Filing', 'MCA Registration'],
    },
    localContext:
      'Tech startups, SaaS ventures and scaling businesses across HITEC City, Gachibowli, Jubilee Hills and Madhapur choose Private Limited incorporation for VC funding, ESOPs and enterprise credibility. We manage Class 3 DSC, DIN allotment, SPICe+ Part A/B, MOA/AOA drafting, Certificate of Incorporation, PAN/TAN and INC-20A commencement guidance.',
    whoNeedsIt: [
      'Startups planning angel, seed or venture capital fundraising',
      'Founders seeking strict limited liability and separate legal identity',
      'Growing agencies and B2B vendors onboarding enterprise clients',
      'Businesses issuing ESOPs to attract leadership talent',
    ],
    documents: [
      'PAN and Aadhaar / Passport of all proposed directors & shareholders',
      'Recent bank statement or utility bill (within 2 months) as address proof',
      'Passport-size photographs and email/mobile for DSC e-KYC',
      'Registered office utility bill, rent agreement and landlord NOC',
    ],
    process: [
      { title: 'Name check & DSC', detail: 'Check name availability on MCA and issue Class 3 DSCs for directors.' },
      { title: 'SPICe+ Part A & B', detail: 'Reserve unique company name and draft e-MOA and e-AOA.' },
      { title: 'Incorporation filing', detail: 'Submit SPICe+, AGILE-PRO (EPFO/ESIC/GST optional) and PAN/TAN.' },
      { title: 'Certificate & bank setup', detail: 'Receive Certificate of Incorporation, CIN, PAN/TAN and INC-20A checklist.' },
    ],
    feesNote:
      'MCA filing fees and Telangana stamp duty vary with authorised share capital and number of directors. We share a clear quote upfront.',
    timelineNote:
      'Typically completed in 7–12 working days once DSC e-KYC and name reservation are approved by the Central Registration Centre (CRC), subject to MCA processing.',
    faqs: [
      {
        q: 'How many directors and shareholders are required for a Pvt Ltd company?',
        a: 'A minimum of 2 directors and 2 shareholders (they can be the same two individuals), with at least one director resident in India.',
      },
      {
        q: 'Can I use a residential address as the registered office initially?',
        a: 'Yes, residential premises can be used with a utility bill and signed NOC from the property owner.',
      },
    ],
    related: ['company-registration', 'digital-signature-certificate', 'gst-registration'],
    officialLink: { label: 'MCA Portal', href: 'https://www.mca.gov.in' },
    icon: 'Briefcase',
  },
  {
    slug: 'llp-registration',
    title: 'LLP Registration',
    shortTitle: 'LLP Registration',
    category: 'Business Registration',
    tagline: 'Limited liability with flexible partnership compliance.',
    description:
      'Limited Liability Partnership (LLP) incorporation via MCA FiLLiP — name approval, DPIN, LLP agreement drafting and PAN/TAN setup.',
    whatIsIt:
      'A Limited Liability Partnership (LLP) combines the operational flexibility of a partnership with the separate legal status and limited liability protection of a company, governed by the LLP Act, 2008.',
    keywords: {
      primary: 'LLP Registration in Hyderabad',
      supporting: ['Limited Liability Partnership', 'FiLLiP Filing', 'LLP Agreement', 'Partner Registration'],
    },
    localContext:
      'Consultancies, architectural studios, IT agencies, healthcare practices and trading partnerships across Hyderabad prefer LLPs for lower annual compliance and zero dividend distribution complexity. We handle RUN-LLP name reservation, Class 3 DSCs, DPINs, FiLLiP incorporation and Form 3 LLP Agreement filing with Telangana stamp duty guidance.',
    whoNeedsIt: [
      'Service agencies, consultants, architects and professionals',
      'Co-founders wanting limited liability without heavy board formalities',
      'Existing partnership firms converting to a limited liability structure',
    ],
    documents: [
      'PAN and Aadhaar of all designated partners',
      'Address proof (bank statement / utility bill within 2 months)',
      'Passport-size photographs and contact details for DSC KYC',
      'Registered office proof (electricity bill, rent agreement & NOC)',
      'Agreed capital contribution ratio and profit-sharing terms',
    ],
    process: [
      { title: 'DSC & Name Reservation', detail: 'Obtain Class 3 DSCs for partners and reserve your LLP name via RUN-LLP.' },
      { title: 'FiLLiP Incorporation', detail: 'File the unified incorporation and DPIN form with MCA.' },
      { title: 'Certificate of Incorporation', detail: 'Receive LLPIN, Certificate of Incorporation, PAN and TAN.' },
      { title: 'LLP Agreement (Form 3)', detail: 'Draft and file the notarised/stamped LLP Agreement within 30 days.' },
    ],
    feesNote:
      'MCA government fees depend on capital contribution; stamp duty on the LLP Agreement follows Telangana stamp schedules. Quoted transparently upfront.',
    timelineNote:
      'Typically completed within 7–10 working days after DSC KYC and name approval, subject to MCA processing.',
    faqs: [
      {
        q: 'LLP vs Private Limited — which is better?',
        a: 'Choose LLP for professional services, lower annual compliance and no external equity funding plans. Choose Private Limited if you plan to raise VC/angel investment or issue ESOPs.',
      },
      {
        q: 'Is audit mandatory for an LLP?',
        a: 'Statutory audit for an LLP is required only if annual turnover exceeds ₹40 lakh or total partner contribution exceeds ₹25 lakh.',
      },
    ],
    related: ['company-registration', 'private-limited-company-registration', 'digital-signature-certificate'],
    officialLink: { label: 'MCA Portal', href: 'https://www.mca.gov.in' },
    icon: 'Users',
  },
  {
    slug: 'import-export-code',
    title: 'Import Export Code (IEC)',
    shortTitle: 'Import Export Code',
    category: 'Trade, Brand & Certifications',
    tagline: 'Start trading globally with a DGFT IEC.',
    description:
      'IEC application via DGFT, including PAN/IEC updates, AD code guidance and basic export-import compliance orientation.',
    whatIsIt:
      'An Importer Exporter Code (IEC) is a 10-digit identifier issued by DGFT, mandatory for importers and exporters (with limited exceptions).',
    keywords: {
      primary: 'Import Export Code in Hyderabad',
      supporting: ['IEC Registration', 'DGFT Consultant', 'Export Import Licence'],
    },
    localContext:
      'Exporters and importers based in Hyderabad apply for the Importer Exporter Code through DGFT — required for customs clearance, FIRA documentation and freight forwarders. We prepare the DGFT application with your entity and bank details, help with AD code linkage, and keep annual updating on your compliance calendar.',
    whoNeedsIt: [
      'Manufacturers exporting products',
      'Traders importing goods for resale',
      'E-commerce sellers shipping internationally',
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
        a: 'IEC requires annual electronic updating with DGFT between April and June even though the code itself is permanent.',
      },
    ],
    related: ['trademark-registration', 'iso-certification', 'gst-registration'],
    officialLink: { label: 'DGFT Portal', href: 'https://www.dgft.gov.in' },
    icon: 'Globe2',
  },
  {
    slug: 'trademark-registration',
    title: 'Trademark Registration',
    shortTitle: 'Trademark Filing',
    category: 'Trade, Brand & Certifications',
    tagline: 'Protect your brand name and logo legally.',
    description:
      'Trademark search, application drafting, examination reply support and registration certificates for brands.',
    whatIsIt:
      'A trademark legally protects brand names, logos and slogans — preventing others from using confusingly similar marks and building a licensable asset.',
    keywords: {
      primary: 'Trademark Registration in Hyderabad',
      supporting: ['Brand Registration', 'Trademark Consultant', 'Logo Registration', 'IP India Filing'],
    },
    localContext:
      'Hyderabad brands — F&B concepts, D2C labels, clinics, IT services and retail chains — file trademarks to protect their name and logo before a market competitor copies it. We run a search on the IP India registry, select the correct classes for what you actually sell, draft applications with honest use dates, and answer examination objections.',
    whoNeedsIt: [
      'Startups and D2C brands launching products',
      'Restaurants, clinics and service brands',
      'Sellers on marketplaces needing brand registry',
    ],
    documents: [
      'Brand name / logo artwork',
      'Applicant PAN and address proof',
      'User date of mark (if already in use)',
      'MSME/Udyam certificate for 50% government fee rebate (if applicable)',
    ],
    process: [
      { title: 'Trademark search', detail: 'We check identical/similar marks on the IP India database.' },
      { title: 'Classification & drafting', detail: 'Correct class selection and specification of goods/services.' },
      { title: 'Filing & examination', detail: 'Application filed; examination report objections handled with your input.' },
      { title: 'Registration', detail: 'Certificate issued subject to Registrar approval; opposition window guidance.' },
    ],
    feesNote:
      'Government fees vary by applicant type (MSME/startup 50% rebates apply). Professional charges cover search, drafting and replies.',
    timelineNote:
      'Filing acknowledgement is immediate so you can use ™; full ® registration typically takes 12-18 months if unopposed.',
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
    related: ['msme-registration', 'company-registration', 'import-export-code'],
    officialLink: { label: 'IP India - Trademarks', href: 'https://ipindia.gov.in' },
    icon: 'ShieldCheck',
  },
  {
    slug: 'digital-signature-certificate',
    title: 'Digital Signature Certificate (DSC)',
    shortTitle: 'DSC Application & Token',
    category: 'Trade, Brand & Certifications',
    tagline: 'USB token & Class 3 DSC support.',
    description:
      'DSC application support for Class 3 tokens — used for registration, taxation, statutory filings and e-tendering.',
    keywords: {
      primary: 'Digital Signature Certificate in Hyderabad',
      supporting: ['DSC Application', 'Class 3 DSC', 'USB Token DSC', 'E-Tendering DSC'],
    },
    localContext:
      'Directors, tendering applicants and taxpayers across Hyderabad need a Digital Signature Certificate for MCA filings, e-tendering portals and Income Tax e-filing. We help you choose the right class and issuing Certifying Authority, submit the application with your identity and address proof, and supply the USB token with activation steps.',
    whatIsIt:
      'A Digital Signature Certificate (DSC) is a legally recognised electronic credential issued by a licensed Certifying Authority (CA) under the Information Technology Act, 2000, usually stored on a FIPS-compliant cryptographic USB security token. It authenticates your identity online and makes electronic filings, returns and bids tamper-evident. Global Tax Consultant provides DSC application preparation, KYC coordination and USB token setup assistance — we are a private consultancy and not a licensed Certifying Authority.',
    whoNeedsIt: [
      'Founders, directors and designated partners incorporating a Company or LLP on the MCA portal',
      'Taxpayers, companies and professionals filing audited Income Tax Returns, Tax Audit reports and GST forms',
      'Businesses submitting statutory ROC annual returns, EPFO/PF filings, DGFT/IEC and IP India forms',
      'Contractors, suppliers and agencies participating in government or PSU e-tendering portals (GeM, CPPP)',
    ],
    documents: [
      'PAN card of the applicant',
      'Aadhaar / valid ID & address proof',
      'Email & mobile for OTP & video e-KYC',
      'GST / firm proof (for organisation DSC)',
      'Passport-size photograph (as required by the Certifying Authority)',
    ],
    process: [
      {
        title: 'Requirement & class confirmation',
        detail: 'We confirm whether you need an Individual or Organisation Class 3 DSC (Signing only or Signing + Encryption for e-tendering) and preferred validity (1-3 years).',
      },
      {
        title: 'Application & KYC preparation',
        detail: 'We prepare your DSC application for a CCA-licensed Certifying Authority and verify document readiness — never upload documents on this website.',
      },
      {
        title: 'e-KYC & video verification',
        detail: 'You complete OTP authentication and a brief video verification directly with the Certifying Authority.',
      },
      {
        title: 'USB token download & portal setup',
        detail: 'Once the Certifying Authority approves issuance, we guide you on downloading the certificate to your USB security token and configuring portal drivers.',
      },
    ],
    feesNote:
      'Certifying Authority (CA) issuance fees, cryptographic USB token hardware charges (if a new token is needed) and our professional assistance charges depend on DSC class, validity (1-3 years) and applicant type. All charges are quoted separately before starting.',
    timelineNote:
      'Once e-KYC and video verification are completed accurately, licensed Certifying Authorities typically process applications promptly; final approval and issuance rest solely with the Certifying Authority.',
    faqs: [
      {
        q: 'Is Global Tax Consultant a licensed Certifying Authority?',
        a: 'No. Global Tax Consultant is a private consultancy providing DSC application preparation, KYC guidance and USB token setup support. Digital Signature Certificates are issued exclusively by Certifying Authorities licensed by the Controller of Certifying Authorities (CCA), India.',
      },
      {
        q: 'Which DSC do I need — Signing only or Signing + Encryption?',
        a: 'Business registration (MCA), Income Tax, GST and EPFO filings typically require a Class 3 Signing DSC. Government and PSU e-tendering portals usually require a Class 3 Combo (Signing + Encryption) DSC. We confirm the exact requirement for your portal before filing.',
      },
      {
        q: 'Can I reuse an existing USB security token?',
        a: 'If your existing FIPS-compliant USB cryptographic token is functional and supported by the Certifying Authority utility, a new or renewed DSC can often be downloaded onto it without purchasing new hardware.',
      },
      {
        q: 'What are the typical uses of a DSC?',
        a: 'A DSC is used across business registration (Company/LLP incorporation on MCA), taxation (ITR e-verification, Tax Audit and GST), statutory filings (ROC annual returns, EPFO, DGFT/IEC, trademark) and e-tendering (GeM, CPPP and state procurement portals).',
      },
    ],
    related: ['private-limited-company-registration', 'llp-registration', 'income-tax-returns'],
    officialLink: { label: 'Controller of Certifying Authorities (CCA)', href: 'https://cca.gov.in' },
    icon: 'Usb',
  },
  {
    slug: 'iso-certification',
    title: 'ISO Certification',
    shortTitle: 'ISO Certification',
    category: 'Trade, Brand & Certifications',
    tagline: 'ISO 9001, 22000 & 14001 readiness and certification support.',
    description:
      'End-to-end documentation, gap review and accredited body coordination for ISO 9001 (Quality), ISO 22000 (Food Safety), ISO 14001 & ISO 45001.',
    whatIsIt:
      'ISO Certification demonstrates that your organisation follows internationally recognised quality, food safety, environmental or workplace safety management standards — frequently required for GeM tenders, B2B vendor empanelment and exports.',
    keywords: {
      primary: 'ISO Certification in Hyderabad',
      supporting: ['ISO 9001 Certification', 'ISO 22000 Food Safety', 'ISO Consultant Hyderabad', 'IAF ISO Certificate'],
    },
    localContext:
      'Manufacturers in Jeedimetla and Balanagar, food processors across Hyderabad, clinics and IT firms in HITEC City pursue ISO 9001, ISO 22000 or ISO 27001 to qualify for corporate RFPs, GeM procurement and export buyers. We identify the right standard and accreditation (IAF vs non-IAF), prepare SOP documentation, and coordinate with accredited certification bodies.',
    whoNeedsIt: [
      'Businesses bidding for government, PSU and GeM tenders',
      'Manufacturers, suppliers and B2B service firms needing vendor credibility',
      'Food businesses and exporters seeking ISO 22000 / HACCP alignment',
      'IT, SaaS and healthcare organisations standardising processes',
    ],
    documents: [
      'Business registration proof (Company/LLP/Udyam/GST)',
      'Scope of business activities and premises address',
      'Letterhead / invoice sample and organisation chart',
      'Existing process notes or quality records (if available)',
    ],
    process: [
      { title: 'Standard & scope selection', detail: 'Confirm the exact ISO standard (e.g., 9001, 22000, 14001, 45001) and accreditation type needed for your buyers or tenders.' },
      { title: 'Documentation & SOP preparation', detail: 'Prepare quality manual, SOP templates and compliance records tailored to your operations.' },
      { title: 'Accredited body coordination', detail: 'Coordinate audit review with an independent accredited certification body.' },
      { title: 'Certification & surveillance notes', detail: 'Receive your ISO certificate and annual surveillance calendar.' },
    ],
    feesNote:
      'Certification body fees depend on the ISO standard, IAF/non-IAF accreditation and team size. We provide a complete transparent quote before starting.',
    timelineNote:
      'Documentation and coordination typically complete within 5–10 working days depending on standard and audit scope; certificate issuance rests with the accredited certification body.',
    faqs: [
      {
        q: 'What is the difference between IAF and non-IAF ISO certificates?',
        a: 'IAF-accredited ISO certificates are recognised internationally and preferred for government tenders, GeM and enterprise vendor onboarding. We explain which fits your requirement before applying.',
      },
      {
        q: 'Which ISO standard is most common for small businesses?',
        a: 'ISO 9001:2015 (Quality Management System) is the most widely requested across industries; food businesses often pair it with ISO 22000.',
      },
    ],
    related: ['msme-registration', 'import-export-code', 'trademark-registration'],
    officialLink: { label: 'Quality Council of India (QCI)', href: 'https://qcin.org' },
    icon: 'BadgeCheck',
  },
  {
    slug: 'website-designing',
    title: 'Website Designing',
    shortTitle: 'Website Designing',
    category: 'Digital Business Solutions',
    tagline: 'A credible website that brings enquiries.',
    description:
      'Design and development of fast, mobile-first business websites — portfolios, service sites and landing pages with enquiry integrations.',
    whatIsIt:
      'A professional website builds trust, explains services clearly and turns visitors into calls and WhatsApp enquiries.',
    keywords: {
      primary: 'Website Designing in Hyderabad',
      supporting: ['Business Website Design', 'Web Design Consultant', 'Small Business Website'],
    },
    localContext:
      'A Hyderabad small business or professional practice does not need a heavy website — it needs a fast, mobile-first one that explains the service, lists pricing honestly, and turns visitors into calls and WhatsApp messages. We plan the pages, build with accessible structure and basic SEO, then hand over with training notes.',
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
      { title: 'Build', detail: 'Fast, accessible, mobile-first website.' },
      { title: 'Launch & handover', detail: 'Deployment, basic SEO and training notes.' },
    ],
    feesNote: 'Quoted per project based on pages and features. Domain/hosting charged at actuals.',
    timelineNote: 'A standard business site typically ships in 2-4 weeks depending on content readiness.',
    faqs: [
      {
        q: 'Do you provide content writing?',
        a: 'We can structure and polish your content; full copywriting is quoted separately if needed.',
      },
      {
        q: 'Can the site collect enquiries?',
        a: 'Yes — WhatsApp click-to-chat, call buttons and enquiry forms (with a configured backend) are supported.',
      },
    ],
    related: ['trademark-registration', 'msme-registration'],
    icon: 'MonitorSmartphone',
  },
];

export const categories: ServiceCategory[] = [
  'Licences & Permits',
  'Taxation & Compliance',
  'Business Registration',
  'Trade, Brand & Certifications',
  'Digital Business Solutions',
];

export const priority24hServices = services.filter((s) => s.priority24h);

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const servicesByCategory = (cat: ServiceCategory) =>
  services.filter((s) => s.category === cat);

/** Resolve the deduplicated WebP asset path for a service slug */
export function getServiceImagePath(slug: string): string {
  const imageSlug = slug === 'company-registration' ? 'private-limited-company-registration' : slug;
  return `/images/services/${imageSlug}.webp`;
}
