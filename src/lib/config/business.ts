// Centralised business configuration — single source of truth.
// Values marked PLACEHOLDER are development-only and MUST be replaced with
// client-confirmed details before launch (see CLIENT_REQUIREMENTS.md).
// Optional contact details may be set via environment variables; the final
// published values live here so they are not leaked via client bundles as
// "secrets" — they are public contact details only when confirmed.

const envNumber = import.meta.env?.PUBLIC_WHATSAPP_NUMBER as string | undefined;
const envPhone = import.meta.env?.PUBLIC_PHONE as string | undefined;
const envEmail = import.meta.env?.PUBLIC_EMAIL as string | undefined;
const envInstagramUrl = import.meta.env?.PUBLIC_INSTAGRAM_URL as string | undefined;
const envFacebookUrl = import.meta.env?.PUBLIC_FACEBOOK_URL as string | undefined;

const DEFAULT_WHATSAPP_NUMBER = '919581400986';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/globaltax734';
const DEFAULT_FACEBOOK_URL = 'https://www.facebook.com/globaltaxconsultanthyderabad';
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
    whatsappNumber: normalizedWhatsappNumber, // digits only, e.g. 919581400986 — overridable via PUBLIC_WHATSAPP_NUMBER
    whatsappDisplay: formatWhatsAppDisplay(normalizedWhatsappNumber),
    email: envEmail ?? '[Business email — placeholder]',
    address: '[Office address — placeholder]',
    hours: '[Operating hours — placeholder]',
  },
  location: {
    label: 'Global Tax Consultant Office',
    city: 'Hyderabad',
    region: 'Telangana',
    country: 'India',
    latitude: 17.4562012,
    longitude: 78.407314,
    coordinatesDisplay: '17.4562012, 78.407314',
    mapEmbedUrl: 'https://maps.google.com/maps?q=17.4562012,78.407314&z=17&output=embed',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=17.4562012,78.407314',
  },
  social: {
    // Public social profile URLs — overridable via PUBLIC_INSTAGRAM_URL / PUBLIC_FACEBOOK_URL.
    // Unconfigured/placeholder URLs remain visible as previews in dev and are hidden automatically in production.
    instagramUrl: envInstagramUrl?.trim() || DEFAULT_INSTAGRAM_URL,
    facebookUrl: envFacebookUrl?.trim() || DEFAULT_FACEBOOK_URL,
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

export type SocialPlatform = 'instagram' | 'facebook' | 'whatsapp';

export interface SocialLinkItem {
  id: SocialPlatform;
  label: string;
  href: string;
  configured: boolean;
}

export function isValidSocialUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || isPlaceholder(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSocialLinks(isProd: boolean = Boolean(import.meta.env?.PROD)): SocialLinkItem[] {
  const waUrl = whatsappReady() ? buildWhatsAppUrl() : '';
  const entries: Array<{ id: SocialPlatform; label: string; url: string }> = [
    { id: 'instagram', label: 'Instagram', url: businessConfig.social.instagramUrl },
    { id: 'facebook', label: 'Facebook', url: businessConfig.social.facebookUrl },
    { id: 'whatsapp', label: 'WhatsApp', url: waUrl },
  ];

  return entries
    .map((entry) => {
      const configured = isValidSocialUrl(entry.url);
      return {
        id: entry.id,
        label: entry.label,
        href: configured ? entry.url.trim() : '',
        configured,
      };
    })
    .filter((entry) => !isProd || entry.configured);
}
