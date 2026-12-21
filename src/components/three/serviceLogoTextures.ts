import * as THREE from 'three';

export type ServiceLogoKey =
  | 'private-limited-company-registration'
  | 'llp-registration'
  | 'msme-registration'
  | 'gst-registration'
  | 'income-tax-returns'
  | 'food-licence'
  | 'labour-licence'
  | 'trade-licence'
  | 'trademark-registration'
  | 'iso-certification'
  | 'import-export-code'
  | 'digital-signature-certificate'
  | 'swiggy-zomato-onboarding'
  | 'website-designing';

export type LogoPresentation = 'rounded-white' | 'transparent-radial';

export interface ServiceLogoSpec {
  key: ServiceLogoKey;
  src: string;
  label: string;
  presentation: LogoPresentation;
  /** World-unit billboard width & height (tuned for balanced legibility inside orbital rings) */
  width: number;
  height: number;
  /** Clip inner rectangular artwork corners when source has a solid non-white background */
  innerRounded?: boolean;
  /** Padding fraction inside the panel (default 0.11) */
  paddingFrac?: number;
}

export const SERVICE_LOGO_SPECS: Record<ServiceLogoKey, ServiceLogoSpec> = {
  'private-limited-company-registration': {
    key: 'private-limited-company-registration',
    src: '/images/services/private-limited-company-registration.webp',
    label: 'Company & Pvt Ltd Registration (MCA)',
    presentation: 'rounded-white',
    width: 0.5,
    height: 0.36,
    innerRounded: true,
    paddingFrac: 0.08,
  },
  'llp-registration': {
    key: 'llp-registration',
    src: '/images/services/llp-registration.webp',
    label: 'LLP Registration',
    presentation: 'rounded-white',
    width: 0.52,
    height: 0.32,
    innerRounded: true,
    paddingFrac: 0.08,
  },
  'msme-registration': {
    key: 'msme-registration',
    src: '/images/services/msme-registration.webp',
    label: 'MSME (Udyam Registration)',
    presentation: 'rounded-white',
    width: 0.58,
    height: 0.24,
    innerRounded: true,
    paddingFrac: 0.08,
  },
  'gst-registration': {
    key: 'gst-registration',
    src: '/images/services/gst-registration.webp',
    label: 'GST Registration',
    presentation: 'rounded-white',
    width: 0.5,
    height: 0.39,
    paddingFrac: 0.1,
  },
  'income-tax-returns': {
    key: 'income-tax-returns',
    src: '/images/services/income-tax-returns.webp',
    label: 'GST, ITR & TDS Filing',
    presentation: 'rounded-white',
    width: 0.44,
    height: 0.44,
    paddingFrac: 0.1,
  },
  'food-licence': {
    key: 'food-licence',
    src: '/images/services/food-licence.webp',
    label: 'Food Licence (FSSAI)',
    presentation: 'rounded-white',
    width: 0.46,
    height: 0.27,
    paddingFrac: 0.11,
  },
  'labour-licence': {
    key: 'labour-licence',
    src: '/images/services/labour-licence.webp',
    label: 'Labour Licence (Telangana)',
    presentation: 'rounded-white',
    width: 0.44,
    height: 0.44,
    paddingFrac: 0.09,
  },
  'trade-licence': {
    key: 'trade-licence',
    src: '/images/services/trade-licence.webp',
    label: 'Trade Licence (GHMC)',
    presentation: 'rounded-white',
    width: 0.46,
    height: 0.29,
    paddingFrac: 0.09,
  },
  'trademark-registration': {
    key: 'trademark-registration',
    src: '/images/services/trademark-registration.webp',
    label: 'Trademark Registration',
    presentation: 'rounded-white',
    width: 0.44,
    height: 0.44,
    innerRounded: true,
    paddingFrac: 0.08,
  },
  'iso-certification': {
    key: 'iso-certification',
    src: '/images/services/iso-certification.webp',
    label: 'ISO Certification',
    presentation: 'rounded-white',
    width: 0.48,
    height: 0.42,
    paddingFrac: 0.1,
  },
  'import-export-code': {
    key: 'import-export-code',
    src: '/images/services/import-export-code.webp',
    label: 'Import Export Code (IEC)',
    presentation: 'rounded-white',
    width: 0.58,
    height: 0.24,
    paddingFrac: 0.09,
  },
  'digital-signature-certificate': {
    key: 'digital-signature-certificate',
    src: '/images/services/digital-signature-certificate.webp',
    label: 'Digital Signature Certificate (DSC)',
    presentation: 'rounded-white',
    width: 0.44,
    height: 0.44,
    innerRounded: true,
    paddingFrac: 0.08,
  },
  'swiggy-zomato-onboarding': {
    key: 'swiggy-zomato-onboarding',
    src: '/images/services/swiggy-zomato-onboarding.webp',
    label: 'Swiggy & Zomato Onboarding',
    presentation: 'rounded-white',
    width: 0.4,
    height: 0.4,
    innerRounded: true,
    paddingFrac: 0.08,
  },
  'website-designing': {
    key: 'website-designing',
    src: '/images/services/website-designing.webp',
    label: 'Website Designing',
    presentation: 'rounded-white',
    width: 0.42,
    height: 0.42,
    innerRounded: true,
    paddingFrac: 0.08,
  },
};

export interface LogoTextureEntry {
  texture: THREE.CanvasTexture;
  loaded: boolean;
}

export interface ServiceLogoTexturePool {
  get: (key: ServiceLogoKey) => LogoTextureEntry;
  isLoaded: (key: ServiceLogoKey) => boolean;
  dispose: () => void;
}

/** Draw an approved logo image onto an optimised offscreen canvas preserving original colours */
function renderLogoToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  spec: ServiceLogoSpec,
  maxDim: number,
) {
  const aspect = spec.width / Math.max(0.01, spec.height);
  const cw = aspect >= 1 ? maxDim : Math.max(64, Math.round(maxDim * aspect));
  const ch = aspect >= 1 ? Math.max(64, Math.round(maxDim / aspect)) : maxDim;
  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, cw, ch);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgW = img.naturalWidth || cw;
  const imgH = img.naturalHeight || ch;

  if (spec.presentation === 'transparent-radial') {
    const scale = Math.min(cw / imgW, ch / imgH);
    const dw = imgW * scale;
    const dh = imgH * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    ctx.drawImage(img, dx, dy, dw, dh);

    // Smooth radial edge fade matching the site's dark-illustrated service cards
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const r = Math.min(cw, ch) * 0.5;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.68, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.85, 'rgba(0, 0, 0, 0.78)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
    return;
  }

  // Rounded-white panel: fit logo cleanly with breathing room; round inner corners if source has solid backdrop
  const padFrac = spec.paddingFrac ?? 0.1;
  const padX = cw * padFrac;
  const padY = ch * padFrac;
  const availW = Math.max(16, cw - padX * 2);
  const availH = Math.max(16, ch - padY * 2);
  const scale = Math.min(availW / imgW, availH / imgH);
  const dw = imgW * scale;
  const dh = imgH * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;

  ctx.save();
  if (spec.innerRounded) {
    const rad = Math.min(dw, dh) * 0.12;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(dx, dy, dw, dh, rad);
    } else {
      ctx.moveTo(dx + rad, dy);
      ctx.arcTo(dx + dw, dy, dx + dw, dy + dh, rad);
      ctx.arcTo(dx + dw, dy + dh, dx, dy + dh, rad);
      ctx.arcTo(dx, dy + dh, dx, dy, rad);
      ctx.arcTo(dx, dy, dx + dw, dy, rad);
      ctx.closePath();
    }
    ctx.clip();
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

/**
 * Lazily loads, downscales, and caches the 14 approved service logo textures once for all 7 stages.
 * Reuses shared textures across stages (e.g. food-licence & trade-licence in Stage 03 and Stage 06).
 */
export function createServiceLogoTexturePool(
  res: 'hd' | 'sd',
  maxAnisotropy: number,
  onAnyLoaded?: (key: ServiceLogoKey) => void,
): ServiceLogoTexturePool {
  const maxDim = res === 'hd' ? 512 : 256;
  const aniso = Math.min(maxAnisotropy, res === 'hd' ? 4 : 2);
  const entries = new Map<ServiceLogoKey, LogoTextureEntry>();
  let disposed = false;

  (Object.keys(SERVICE_LOGO_SPECS) as ServiceLogoKey[]).forEach((key) => {
    const spec = SERVICE_LOGO_SPECS[key];
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = aniso;

    const entry: LogoTextureEntry = { texture: tex, loaded: false };
    entries.set(key, entry);

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      renderLogoToCanvas(canvas, img, spec, maxDim);
      tex.needsUpdate = true;
      entry.loaded = true;
      onAnyLoaded?.(key);
    };
    img.src = spec.src;
  });

  return {
    get: (key) => entries.get(key)!,
    isLoaded: (key) => Boolean(entries.get(key)?.loaded),
    dispose: () => {
      disposed = true;
      entries.forEach((entry) => entry.texture.dispose());
      entries.clear();
    },
  };
}
