// Centralised business configuration — single source of truth.
// Values marked PLACEHOLDER are development-only and MUST be replaced with
// client-confirmed details before launch (see CLIENT_REQUIREMENTS.md).
// Optional contact details may be set via environment variables; the final
// published values live here so they are not leaked via client bundles as
// "secrets" — they are public contact details only when confirmed.

const envNumber = import.meta.env?.PUBLIC_WHATSAPP_NUMBER as string | undefined;
const envPhone = import.meta.env?.PUBLIC_PHONE as string | undefined;
const envEmail = import.meta.env?.PUBLIC_EMAIL as string | undefined;

const DEFAULT_WHATSAPP_NUMBER = '916309657252';
const resolvedWhatsappDigits =
  (envNumber && envNumber.trim().replace(/\D/g, '')) || DEFAULT_WHATSAPP_NUMBER;
const normalizedWhatsappNumber =
  resolvedWhatsappDigits.length === 10 ? `91${resolvedWhatsappDigits}` : resolvedWhatsappDigits;

function formatWhatsAppDisplay(digits: string): string {
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export const isPlaceholder = (v: string) => v.startsWith('[');

export const businessConfig = {
  domain: 'globaltaxconsultant.in',
  siteUrl: 'https://globaltaxconsultant.in',
  displayName: 'Global Tax Consultant',
  tagline: 'Start. Comply. Grow.',
  legalName: 'Global Tax Consultant',
  contact: {
    phoneDisplay: envPhone ?? '[Business phone — placeholder]',
    phoneHref: envPhone ? `tel:${envPhone.replace(/[^+\d]/g, '')}` : '#',
    whatsappNumber: normalizedWhatsappNumber, // digits only, e.g. 916309657252 — overridable via PUBLIC_WHATSAPP_NUMBER
    whatsappDisplay: formatWhatsAppDisplay(normalizedWhatsappNumber),
    email: envEmail ?? '[Business email — placeholder]',
    address: '[Office address — placeholder]',
    hours: '[Operating hours — placeholder]',
  },
  services: {
    whatsappTemplate:
      'Hello Global Tax Consultant, I would like to enquire about {service}. Please share the next steps.',
  },
  enquiry: {
    // Form stays disabled until a real delivery channel is configured.
    // When disabled, the UI hands off to wa.me with the enquiry prefilled —
    // never fake a submission.
    formEnabled: false,
    deliveryMethod: 'whatsapp' as 'whatsapp' | 'phone' | 'email' | 'none',
    privacyNotice:
      'Your details are used only to arrange your consultation. Please do not share PAN, Aadhaar, bank details, passwords or tax documents through this form.',
    consentRequired: true,
  },
  analytics: {
    gaId: import.meta.env?.PUBLIC_GA_MEASUREMENT_ID as string | undefined,
    adsId: import.meta.env?.PUBLIC_GOOGLE_ADS_ID as string | undefined,
  },
} as const;

export function buildWhatsAppUrl(serviceName?: string, extra?: string): string {
  const number = businessConfig.contact.whatsappNumber;
  const message =
    (serviceName
      ? businessConfig.services.whatsappTemplate.replace('{service}', serviceName)
      : 'Hello Global Tax Consultant, I would like to enquire about your services.') +
    (extra ? `\n\n${extra}` : '');
  const base = number ? `https://wa.me/${number}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function whatsappReady(): boolean {
  return businessConfig.contact.whatsappNumber.replace(/\D/g, '').length >= 10;
}
