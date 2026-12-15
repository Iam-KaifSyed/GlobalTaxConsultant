import * as THREE from 'three';
import { DEFAULT_THEME_ID, THEMES, type SceneAccentTokens } from '../../lib/config/themes';

export interface EmpireTextures {
  facadeMap: THREE.CanvasTexture;
  facadeEmissive: THREE.CanvasTexture;
  facadeBump: THREE.CanvasTexture;
  facadeRoughness: THREE.CanvasTexture;
  metalBrushRoughness: THREE.CanvasTexture;
  woodGrainMap: THREE.CanvasTexture;
  darkWoodPlatformMap: THREE.CanvasTexture;
  woodCrateMap: THREE.CanvasTexture;
  containerCorrugationBump: THREE.CanvasTexture;
  certificateMap: THREE.CanvasTexture;
  regOfficeCertMap: THREE.CanvasTexture;
  certificateBump: THREE.CanvasTexture;
  paperFiberBump: THREE.CanvasTexture;
  taxLedgerMap: THREE.CanvasTexture;
  calcScreenMap: THREE.CanvasTexture;
  laptopScreenMap: THREE.CanvasTexture;
  laptopBrowserBarMap: THREE.CanvasTexture;
  typingUrlMap: THREE.CanvasTexture;
  phoneScreenMap: THREE.CanvasTexture;
  digitalCardMap: THREE.CanvasTexture;
  whatsappIconMap: THREE.CanvasTexture;
  html5IconMap: THREE.CanvasTexture;
  css3IconMap: THREE.CanvasTexture;
  jsIconMap: THREE.CanvasTexture;
  seoIconMap: THREE.CanvasTexture;
  analyticsIconMap: THREE.CanvasTexture;
  storefrontSignMap: THREE.CanvasTexture;
  gstInvoiceMap: THREE.CanvasTexture;
  licencePermitMap: THREE.CanvasTexture;
  tradeLicenceMap: THREE.CanvasTexture;
  labourLicenceMap: THREE.CanvasTexture;
  approvedStampMap: THREE.CanvasTexture;
  stampShadowMap: THREE.CanvasTexture;
  trademarkCertMap: THREE.CanvasTexture;
  cargoLabelMap: THREE.CanvasTexture;
  kraftCardboardMap: THREE.CanvasTexture;
  swiggyTileMap: THREE.CanvasTexture;
  zomatoTileMap: THREE.CanvasTexture;
  onboardingPhoneMap: THREE.CanvasTexture;
  plinthMap: THREE.CanvasTexture;
  updatePlinth: (accent: SceneAccentTokens) => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function createPaperGrainPattern(ctx: CanvasRenderingContext2D, alpha = 0.04): CanvasPattern | null {
  const tile = 128;
  const [gCan, gCtx] = makeCanvas(tile, tile);
  for (let i = 0; i < 140; i++) {
    const x = (i * 7919) % tile;
    const y = (i * 6271) % tile;
    const len = 1 + ((i * 17) % 3);
    gCtx.fillStyle = i % 2 === 0 ? `rgba(120, 98, 66, ${alpha})` : `rgba(255, 255, 255, ${alpha * 1.4})`;
    gCtx.fillRect(x, y, len, 1);
  }
  return ctx.createPattern(gCan, 'repeat');
}

function drawPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.04) {
  const pat = createPaperGrainPattern(ctx, alpha);
  if (!pat) return;
  ctx.save();
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawIvoryPaperBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: number,
  shadowSide: 'left' | 'none' = 'none',
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#FCF9F2');
  grad.addColorStop(0.55, '#FAF6EC');
  grad.addColorStop(1, '#F3EDE0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawPaperGrain(ctx, w, h, 0.055);

  // Soft perimeter edge shading for realistic cotton-paper thickness & depth
  const edgeGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, h * 0.72);
  edgeGlow.addColorStop(0, 'rgba(255, 255, 255, 0)');
  edgeGlow.addColorStop(1, 'rgba(135, 122, 98, 0.09)');
  ctx.fillStyle = edgeGlow;
  ctx.fillRect(0, 0, w, h);

  if (shadowSide === 'left') {
    // Soft ambient contact shadow cast by the overlapping calculator on the left
    const castGrad = ctx.createRadialGradient(w * 0.14, h * 0.58, w * 0.04, w * 0.18, h * 0.58, w * 0.44);
    castGrad.addColorStop(0, 'rgba(22, 32, 48, 0.16)');
    castGrad.addColorStop(0.55, 'rgba(22, 32, 48, 0.07)');
    castGrad.addColorStop(1, 'rgba(22, 32, 48, 0)');
    ctx.fillStyle = castGrad;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.strokeStyle = 'rgba(22, 84, 186, 0.16)';
  ctx.lineWidth = Math.max(1, 2 * s);
  ctx.strokeRect(16 * s, 16 * s, w - 32 * s, h - 32 * s);
}

function drawRedStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  radius: number,
  topText: string,
  bottomText: string,
  angleRad: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);

  const r = radius * s;
  // Subtle red ink wash inside stamp
  ctx.fillStyle = 'rgba(206, 36, 44, 0.06)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(204, 32, 40, 0.86)';
  ctx.lineWidth = 3.6 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(196, 28, 36, 0.9)';
  ctx.font = `700 ${Math.round((radius * 0.3) * s)}px monospace`;
  ctx.fillText(topText, 0, -4 * s);
  ctx.font = `700 ${Math.round((radius * 0.23) * s)}px monospace`;
  ctx.fillText(bottomText, 0, (radius * 0.34) * s);

  // Subtle paper-grain ink texture breakup for authentic rubber-stamp impression
  ctx.fillStyle = 'rgba(250, 246, 236, 0.35)';
  for (let i = 0; i < 18; i++) {
    const a = i * 1.73;
    const dist = ((i * 37) % 85) * 0.01 * r;
    ctx.fillRect(Math.cos(a) * dist, Math.sin(a) * dist, 2.2 * s, 1.6 * s);
  }
  ctx.restore();
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function hexToRgba(hex: string, alpha: number): string {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${alpha})`;
}

function drawPlinthCompass(
  pCtx: CanvasRenderingContext2D,
  size: number,
  s: number,
  accent: SceneAccentTokens,
) {
  // Honed dark basalt stone base with subtle radial grain
  const stoneGrad = pCtx.createRadialGradient(size * 0.5, size * 0.5, size * 0.05, size * 0.5, size * 0.5, size * 0.5);
  stoneGrad.addColorStop(0, '#12161E');
  stoneGrad.addColorStop(0.65, '#0B0E14');
  stoneGrad.addColorStop(1, '#07090D');
  pCtx.fillStyle = stoneGrad;
  pCtx.fillRect(0, 0, size, size);
  const cxp = size / 2;
  const cyp = size / 2;

  // Platform highlight concentric brass inlay rings (selective theme accent)
  pCtx.strokeStyle = hexToRgba(accent.ringPrimary, 0.34);
  pCtx.lineWidth = Math.max(1.2, 1.8 * s);
  [0.2, 0.31, 0.43, 0.47].forEach((rFrac) => {
    pCtx.beginPath();
    pCtx.arc(cxp, cyp, size * rFrac, 0, Math.PI * 2);
    pCtx.stroke();
  });

  // Subtle architectural stone paving seams
  pCtx.strokeStyle = 'rgba(165, 178, 196, 0.1)';
  pCtx.lineWidth = Math.max(1, 1.2 * s);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pCtx.beginPath();
    pCtx.moveTo(cxp + Math.cos(a) * size * 0.2, cyp + Math.sin(a) * size * 0.2);
    pCtx.lineTo(cxp + Math.cos(a) * size * 0.47, cyp + Math.sin(a) * size * 0.47);
    pCtx.stroke();
  }

  // Precision degree tick marks
  pCtx.strokeStyle = hexToRgba(accent.accentBright, 0.42);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const inner = i % 6 === 0 ? 0.39 : 0.415;
    pCtx.beginPath();
    pCtx.moveTo(cxp + Math.cos(a) * size * inner, cyp + Math.sin(a) * size * inner);
    pCtx.lineTo(cxp + Math.cos(a) * size * 0.43, cyp + Math.sin(a) * size * 0.43);
    pCtx.stroke();
  }
}

export function createEmpireTextures(
  res: 'hd' | 'sd' = 'hd',
  accent: SceneAccentTokens = THEMES[DEFAULT_THEME_ID].scene,
): EmpireTextures {
  const size = res === 'hd' ? 768 : 384;
  const s = size / 1024;
  const facadeSize = res === 'hd' ? 512 : 256;
  const facadeS = facadeSize / 1024;
  const anisoMain = res === 'hd' ? 4 : 2;

  // ---------------------------------------------------------------------------
  // 1. Architectural Curtain-Wall Glass Facade (Smoked Low-Iron Glass & Anodized Mullions)
  // ---------------------------------------------------------------------------
  const [fCan, fCtx] = makeCanvas(facadeSize, facadeSize);
  const [eCan, eCtx] = makeCanvas(facadeSize, facadeSize);
  const [bCan, bCtx] = makeCanvas(facadeSize, facadeSize);
  const [rCan, rCtx] = makeCanvas(facadeSize, facadeSize);

  fCtx.fillStyle = '#0B1018';
  fCtx.fillRect(0, 0, facadeSize, facadeSize);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, facadeSize, facadeSize);
  bCtx.fillStyle = '#DCDCDC';
  bCtx.fillRect(0, 0, facadeSize, facadeSize);
  rCtx.fillStyle = '#6E6E6E';
  rCtx.fillRect(0, 0, facadeSize, facadeSize);

  const cols = 8;
  const rows = 14;
  const cellW = facadeSize / cols;
  const cellH = facadeSize / rows;
  const mulX = cellW * 0.075;
  const mulY = cellH * 0.11;

  for (let r = 0; r < rows; r++) {
    const floorY = r * cellH;
    // Matte anodized architectural spandrel panel
    fCtx.fillStyle = '#121923';
    fCtx.fillRect(0, floorY, facadeSize, cellH * 0.23);
    if (r % 4 === 0) {
      fCtx.fillStyle = '#8F7A54';
      fCtx.fillRect(0, floorY + cellH * 0.06, facadeSize, Math.max(1, cellH * 0.045));
    }

    for (let c = 0; c < cols; c++) {
      const gx = c * cellW + mulX;
      const gy = floorY + cellH * 0.23 + mulY * 0.35;
      const gw = cellW - mulX * 2;
      const gh = cellH * 0.77 - mulY * 0.8;

      // Recessed glass plane in bump & glossy reflection in roughness
      bCtx.fillStyle = '#383838';
      bCtx.fillRect(gx, gy, gw, gh);
      rCtx.fillStyle = '#101010';
      rCtx.fillRect(gx, gy, gw, gh);

      // Deep smoked slate-charcoal architectural glass with subtle horizon sky reflection
      const glassGrad = fCtx.createLinearGradient(gx, gy, gx, gy + gh);
      glassGrad.addColorStop(0, '#1A2636');
      glassGrad.addColorStop(0.35, '#121C29');
      glassGrad.addColorStop(1, '#0A1019');
      fCtx.fillStyle = glassGrad;
      fCtx.fillRect(gx, gy, gw, gh);

      const hash = ((r * 37 + c * 19 + (r % 3) * 11) % 23) / 23;
      if (hash > 0.52) {
        const isWarm = hash > 0.74;
        const alpha = 0.18 + (hash - 0.52) * 0.75;

        const roomGrad = eCtx.createLinearGradient(gx, gy, gx, gy + gh);
        if (isWarm) {
          roomGrad.addColorStop(0, `rgba(255, 228, 182, ${alpha})`);
          roomGrad.addColorStop(0.55, `rgba(212, 168, 108, ${alpha * 0.55})`);
          roomGrad.addColorStop(1, `rgba(74, 56, 32, ${alpha * 0.22})`);
        } else {
          roomGrad.addColorStop(0, `rgba(214, 229, 246, ${alpha * 0.65})`);
          roomGrad.addColorStop(0.65, `rgba(136, 166, 204, ${alpha * 0.38})`);
          roomGrad.addColorStop(1, `rgba(40, 56, 78, ${alpha * 0.16})`);
        }
        eCtx.fillStyle = roomGrad;
        eCtx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);

        // Recessed linear office ceiling fixture + subtle Venetian blind occlusion
        eCtx.fillStyle = isWarm
          ? `rgba(255, 245, 224, ${Math.min(0.95, alpha * 1.1)})`
          : `rgba(232, 242, 252, ${Math.min(0.8, alpha * 0.85)})`;
        eCtx.fillRect(gx + gw * 0.15, gy + gh * 0.1, gw * 0.7, Math.max(1, gh * 0.12));

        // Subtle interior mullion/blind shadow band for architectural depth
        if (hash > 0.85) {
          eCtx.fillStyle = 'rgba(8, 12, 18, 0.45)';
          eCtx.fillRect(gx + 1, gy + 1, gw - 2, gh * 0.36);
        }

        fCtx.fillStyle = isWarm ? 'rgba(216, 180, 124, 0.38)' : 'rgba(154, 184, 218, 0.32)';
        fCtx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);
      }

      // Fine vertical glass-pane joint
      fCtx.fillStyle = 'rgba(10, 14, 22, 0.65)';
      fCtx.fillRect(gx + gw * 0.5, gy, Math.max(1, 1.4 * facadeS), gh);
    }
  }

  const facadeMap = new THREE.CanvasTexture(fCan);
  facadeMap.wrapS = THREE.RepeatWrapping;
  facadeMap.wrapT = THREE.RepeatWrapping;
  facadeMap.colorSpace = THREE.SRGBColorSpace;
  facadeMap.anisotropy = anisoMain;

  const facadeEmissive = new THREE.CanvasTexture(eCan);
  facadeEmissive.wrapS = THREE.RepeatWrapping;
  facadeEmissive.wrapT = THREE.RepeatWrapping;
  facadeEmissive.colorSpace = THREE.SRGBColorSpace;

  const facadeBump = new THREE.CanvasTexture(bCan);
  facadeBump.wrapS = THREE.RepeatWrapping;
  facadeBump.wrapT = THREE.RepeatWrapping;

  const facadeRoughness = new THREE.CanvasTexture(rCan);
  facadeRoughness.wrapS = THREE.RepeatWrapping;
  facadeRoughness.wrapT = THREE.RepeatWrapping;

  // ---------------------------------------------------------------------------
  // 1B. Brushed Anodized Metal Micro-Roughness Texture
  // ---------------------------------------------------------------------------
  const brushSize = 256;
  const [mbCan, mbCtx] = makeCanvas(brushSize, brushSize);
  mbCtx.fillStyle = '#4A4A4A';
  mbCtx.fillRect(0, 0, brushSize, brushSize);
  for (let y = 0; y < brushSize; y++) {
    const v = 56 + ((y * 73) % 34);
    mbCtx.fillStyle = `rgb(${v},${v},${v})`;
    mbCtx.fillRect(0, y, brushSize, 1);
  }
  const metalBrushRoughness = new THREE.CanvasTexture(mbCan);
  metalBrushRoughness.wrapS = THREE.RepeatWrapping;
  metalBrushRoughness.wrapT = THREE.RepeatWrapping;

  // ---------------------------------------------------------------------------
  // 1C. Natural Walnut Lacquer Wood Grain Texture (Executive Stamp Handle)
  // ---------------------------------------------------------------------------
  const [wdCan, wdCtx] = makeCanvas(256, 256);
  const wdGrad = wdCtx.createLinearGradient(0, 0, 256, 0);
  wdGrad.addColorStop(0, '#362116');
  wdGrad.addColorStop(0.5, '#4A2E1F');
  wdGrad.addColorStop(1, '#2B1910');
  wdCtx.fillStyle = wdGrad;
  wdCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) {
    const x = (i * 4.1) % 256;
    wdCtx.strokeStyle = i % 2 === 0 ? 'rgba(24, 12, 7, 0.35)' : 'rgba(110, 72, 48, 0.22)';
    wdCtx.lineWidth = 1 + (i % 3);
    wdCtx.beginPath();
    wdCtx.moveTo(x, 0);
    wdCtx.bezierCurveTo(x + 6, 85, x - 6, 170, x + 2, 256);
    wdCtx.stroke();
  }
  const woodGrainMap = new THREE.CanvasTexture(wdCan);
  woodGrainMap.wrapS = THREE.RepeatWrapping;
  woodGrainMap.wrapT = THREE.RepeatWrapping;
  woodGrainMap.colorSpace = THREE.SRGBColorSpace;

  // ---------------------------------------------------------------------------
  // 1C-2. Rich Dark Polished Hardwood Platform Texture (Stage 01 Plinth)
  // ---------------------------------------------------------------------------
  const [dwCan, dwCtx] = makeCanvas(512, 512);
  const dwGrad = dwCtx.createLinearGradient(0, 0, 512, 512);
  dwGrad.addColorStop(0, '#4A2B1A');
  dwGrad.addColorStop(0.5, '#3B2113');
  dwGrad.addColorStop(1, '#2D180D');
  dwCtx.fillStyle = dwGrad;
  dwCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 96; i++) {
    const y = (i * 5.4) % 512;
    dwCtx.strokeStyle = i % 3 === 0 ? 'rgba(28, 13, 6, 0.36)' : 'rgba(128, 82, 48, 0.2)';
    dwCtx.lineWidth = 1 + (i % 3);
    dwCtx.beginPath();
    dwCtx.moveTo(0, y);
    dwCtx.bezierCurveTo(170, y + 4, 340, y - 4, 512, y + 1);
    dwCtx.stroke();
  }
  const darkWoodPlatformMap = new THREE.CanvasTexture(dwCan);
  darkWoodPlatformMap.wrapS = THREE.RepeatWrapping;
  darkWoodPlatformMap.wrapT = THREE.RepeatWrapping;
  darkWoodPlatformMap.colorSpace = THREE.SRGBColorSpace;
  darkWoodPlatformMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 1D. Natural Timber / Birch Export Crate Texture (Stage 05)
  // ---------------------------------------------------------------------------
  const [wcCan, wcCtx] = makeCanvas(256, 256);
  wcCtx.fillStyle = '#B89A72';
  wcCtx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 4; p++) {
    const py = p * 64;
    wcCtx.fillStyle = p % 2 === 0 ? '#C0A37B' : '#B2946C';
    wcCtx.fillRect(0, py, 256, 62);
    wcCtx.fillStyle = 'rgba(62, 44, 24, 0.45)';
    wcCtx.fillRect(0, py + 62, 256, 2);
  }
  for (let i = 0; i < 90; i++) {
    const y = (i * 29) % 256;
    wcCtx.fillStyle = 'rgba(92, 66, 38, 0.14)';
    wcCtx.fillRect(0, y, 256, 1);
  }
  const woodCrateMap = new THREE.CanvasTexture(wcCan);
  woodCrateMap.colorSpace = THREE.SRGBColorSpace;

  // ---------------------------------------------------------------------------
  // 1E. Corrugated Shipping Container Bump Texture (Stage 05)
  // ---------------------------------------------------------------------------
  const [cb2Can, cb2Ctx] = makeCanvas(256, 128);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 2 * 12) * 0.5 + 0.5;
    const v = Math.round(45 + wave * 185);
    cb2Ctx.fillStyle = `rgb(${v},${v},${v})`;
    cb2Ctx.fillRect(x, 0, 1, 128);
  }
  const containerCorrugationBump = new THREE.CanvasTexture(cb2Can);
  containerCorrugationBump.wrapS = THREE.RepeatWrapping;
  containerCorrugationBump.wrapT = THREE.RepeatWrapping;

  // ---------------------------------------------------------------------------
  // 2. Illustrative Cotton-Paper Corporate Charter Certificate (Realistic Paper)
  // ---------------------------------------------------------------------------
  const certW = size;
  const certH = Math.round(size * 1.25);
  const [cCan, cCtx] = makeCanvas(certW, certH);
  const [cbCan, cbCtx] = makeCanvas(certW, certH);

  const paperGrad = cCtx.createLinearGradient(0, 0, certW, certH);
  paperGrad.addColorStop(0, '#F9F5EA');
  paperGrad.addColorStop(0.5, '#F5EFE0');
  paperGrad.addColorStop(1, '#EFE7D4');
  cCtx.fillStyle = paperGrad;
  cCtx.fillRect(0, 0, certW, certH);
  drawPaperGrain(cCtx, certW, certH, 0.045);

  cbCtx.fillStyle = '#808080';
  cbCtx.fillRect(0, 0, certW, certH);
  drawPaperGrain(cbCtx, certW, certH, 0.14);

  cCtx.save();
  cCtx.translate(certW * 0.5, certH * 0.52);
  cCtx.strokeStyle = 'rgba(182, 148, 90, 0.11)';
  cCtx.lineWidth = 2 * s;
  for (let r = 90; r <= 190; r += 26) {
    cCtx.beginPath();
    cCtx.arc(0, 0, r * s, 0, Math.PI * 2);
    cCtx.stroke();
  }
  cCtx.font = `700 ${Math.round(28 * s)}px Georgia, serif`;
  cCtx.fillStyle = 'rgba(182, 148, 90, 0.09)';
  cCtx.textAlign = 'center';
  cCtx.fillText('ILLUSTRATIVE EXHIBIT', 0, 10 * s);
  cCtx.restore();

  const m1 = 44 * s;
  const m2 = 60 * s;
  cCtx.strokeStyle = '#B8924E';
  cCtx.lineWidth = 4 * s;
  cCtx.strokeRect(m1, m1, certW - m1 * 2, certH - m1 * 2);

  cCtx.strokeStyle = '#132B4C';
  cCtx.lineWidth = 1.6 * s;
  cCtx.strokeRect(m2, m2, certW - m2 * 2, certH - m2 * 2);

  cbCtx.strokeStyle = '#D0D0D0';
  cbCtx.lineWidth = 4 * s;
  cbCtx.strokeRect(m1, m1, certW - m1 * 2, certH - m1 * 2);

  const corners = [
    [m1, m1],
    [certW - m1, m1],
    [m1, certH - m1],
    [certW - m1, certH - m1],
  ];
  for (const [cx, cy] of corners) {
    cCtx.fillStyle = '#F5EFE0';
    cCtx.beginPath();
    cCtx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.strokeStyle = '#B8924E';
    cCtx.lineWidth = 2.5 * s;
    cCtx.stroke();
    cCtx.fillStyle = '#132B4C';
    cCtx.beginPath();
    cCtx.arc(cx, cy, 6 * s, 0, Math.PI * 2);
    cCtx.fill();
  }

  cCtx.textAlign = 'center';
  cCtx.fillStyle = '#10243E';
  cCtx.font = `700 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  cCtx.fillText('GLOBAL TAX CONSULTANT  •  ADVISORY DESK', certW * 0.5, 138 * s);

  drawRoundRect(cCtx, certW * 0.24, 162 * s, certW * 0.52, 34 * s, 17 * s);
  cCtx.fillStyle = '#10243E';
  cCtx.fill();
  cCtx.fillStyle = '#E8CA8C';
  cCtx.font = `700 ${Math.round(14 * s)}px monospace`;
  cCtx.fillText('ILLUSTRATIVE SAMPLE  •  NON-GOVT', certW * 0.5, 184 * s);

  cCtx.fillStyle = '#0D1E36';
  cCtx.font = `700 ${Math.round(46 * s)}px Georgia, "Times New Roman", serif`;
  cCtx.fillText('Certificate of Charter', certW * 0.5, 266 * s);

  cCtx.strokeStyle = '#C9A66B';
  cCtx.lineWidth = 2 * s;
  cCtx.beginPath();
  cCtx.moveTo(certW * 0.18, 294 * s);
  cCtx.lineTo(certW * 0.82, 294 * s);
  cCtx.stroke();

  cCtx.fillStyle = '#334863';
  cCtx.font = `italic ${Math.round(22 * s)}px Georgia, serif`;
  cCtx.fillText('Illustrative Corporate Incorporation & Compliance Record', certW * 0.5, 342 * s);

  cCtx.fillStyle = '#132B4C';
  cCtx.font = `700 ${Math.round(30 * s)}px Georgia, serif`;
  cCtx.fillText('ACME VENTURES PRIVATE LIMITED', certW * 0.5, 405 * s);

  cCtx.fillStyle = '#4A5E78';
  cCtx.font = `400 ${Math.round(19 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  cCtx.fillText('Structured for Corporate Governance, Statutory Filings & Tax Readiness', certW * 0.5, 446 * s);

  const tableX = 112 * s;
  const tableY = 492 * s;
  const tableW = certW - 224 * s;
  const rowH = 56 * s;
  const rowsData: [string, string][] = [
    ['ENTITY STRUCTURE', 'Private Limited / LLP / Firm'],
    ['FILING SCOPE', 'MCA Charter • PAN/TAN • GST • Udyam'],
    ['REFERENCE CODE', 'GTC-ILLUS-2026-01 (SPECIMEN)'],
    ['PREPARATION STATUS', 'Structured & Document-Verified'],
  ];

  cCtx.strokeStyle = 'rgba(19, 43, 76, 0.22)';
  cCtx.lineWidth = 1.5 * s;
  cCtx.strokeRect(tableX, tableY, tableW, rowH * rowsData.length);

  rowsData.forEach(([k, v], i) => {
    const ry = tableY + i * rowH;
    if (i % 2 === 0) {
      cCtx.fillStyle = 'rgba(201, 166, 107, 0.08)';
      cCtx.fillRect(tableX, ry, tableW, rowH);
    }
    if (i > 0) {
      cCtx.beginPath();
      cCtx.moveTo(tableX, ry);
      cCtx.lineTo(tableX + tableW, ry);
      cCtx.stroke();
    }
    cCtx.textAlign = 'left';
    cCtx.fillStyle = '#79551F';
    cCtx.font = `700 ${Math.round(15 * s)}px monospace`;
    cCtx.fillText(k, tableX + 22 * s, ry + 34 * s);

    cCtx.textAlign = 'right';
    cCtx.fillStyle = '#10243E';
    cCtx.font = `600 ${Math.round(18 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    cCtx.fillText(v, tableX + tableW - 22 * s, ry + 34 * s);
  });

  cCtx.textAlign = 'left';
  cCtx.fillStyle = '#4B5E75';
  cCtx.font = `400 ${Math.round(16 * s)}px Georgia, serif`;
  const clauses = [
    'This specimen charter illustrates structured incorporation documentation prepared by an',
    'independent tax & compliance consultancy. Statutory approvals rest with respective authorities.',
  ];
  clauses.forEach((line, idx) => {
    cCtx.fillText(line, 112 * s, (770 + idx * 28) * s);
  });

  cCtx.strokeStyle = '#132B4C';
  cCtx.lineWidth = 2 * s;
  cCtx.beginPath();
  cCtx.moveTo(120 * s, 1050 * s);
  cCtx.lineTo(420 * s, 1050 * s);
  cCtx.stroke();

  cCtx.strokeStyle = '#1B3E6B';
  cCtx.lineWidth = 2.6 * s;
  cCtx.beginPath();
  cCtx.moveTo(150 * s, 1024 * s);
  cCtx.bezierCurveTo(190 * s, 976 * s, 215 * s, 1044 * s, 265 * s, 1004 * s);
  cCtx.bezierCurveTo(300 * s, 978 * s, 325 * s, 1034 * s, 390 * s, 1012 * s);
  cCtx.stroke();

  cCtx.fillStyle = '#132B4C';
  cCtx.font = `700 ${Math.round(16 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  cCtx.fillText('AUTHORIZED ADVISORY DESK', 120 * s, 1082 * s);
  cCtx.fillStyle = '#79551F';
  cCtx.font = `600 ${Math.round(14 * s)}px monospace`;
  cCtx.fillText('SPECIMEN • ILLUSTRATIVE ONLY', 120 * s, 1108 * s);

  const certificateMap = new THREE.CanvasTexture(cCan);
  certificateMap.colorSpace = THREE.SRGBColorSpace;
  certificateMap.anisotropy = anisoMain;

  const certificateBump = new THREE.CanvasTexture(cbCan);
  certificateBump.anisotropy = 2;

  // Clean repeating cotton-rag paper fiber bump texture (no charter border embossing)
  const pfSize = 256;
  const [pfCan, pfCtx] = makeCanvas(pfSize, pfSize);
  pfCtx.fillStyle = '#808080';
  pfCtx.fillRect(0, 0, pfSize, pfSize);
  for (let i = 0; i < 420; i++) {
    const x = (i * 5413) % pfSize;
    const y = (i * 3917) % pfSize;
    const len = 3 + (i % 7);
    const horizontal = i % 3 !== 0;
    pfCtx.fillStyle = i % 2 === 0 ? 'rgba(168, 168, 168, 0.24)' : 'rgba(92, 92, 92, 0.24)';
    pfCtx.fillRect(x, y, horizontal ? len : 1, horizontal ? 1 : len);
  }
  const paperFiberBump = new THREE.CanvasTexture(pfCan);
  paperFiberBump.wrapS = THREE.RepeatWrapping;
  paperFiberBump.wrapT = THREE.RepeatWrapping;
  paperFiberBump.repeat.set(3, 4);

  // ---------------------------------------------------------------------------
  // 3. Taxation & Financial Computation Ledger Paper Texture
  // ---------------------------------------------------------------------------
  const [lCan, lCtx] = makeCanvas(certW, certH);
  drawIvoryPaperBase(lCtx, certW, certH, s, 'left');

  // Soft drop shadow beneath blue header banner
  lCtx.fillStyle = 'rgba(18, 52, 114, 0.14)';
  lCtx.fillRect(58 * s, 64 * s, certW - 108 * s, 118 * s);

  const lHeadGrad = lCtx.createLinearGradient(54 * s, 56 * s, certW - 54 * s, 174 * s);
  lHeadGrad.addColorStop(0, '#144EB0');
  lHeadGrad.addColorStop(1, '#1E66D6');
  lCtx.fillStyle = lHeadGrad;
  lCtx.fillRect(54 * s, 56 * s, certW - 108 * s, 118 * s);
  lCtx.fillStyle = '#F47F16';
  lCtx.fillRect(54 * s, 168 * s, certW - 108 * s, 6 * s);

  lCtx.fillStyle = '#FFFFFF';
  lCtx.font = `700 ${Math.round(28 * s)}px Georgia, serif`;
  lCtx.fillText('TAX & GST COMPUTATION', 88 * s, 112 * s);
  lCtx.fillStyle = '#DCEAFF';
  lCtx.font = `600 ${Math.round(15 * s)}px monospace`;
  lCtx.fillText('ILLUSTRATIVE LEDGER • FY 2025-26', 88 * s, 148 * s);

  const ledgerRows: [string, string, boolean?][] = [
    ['Gross Business Receipts', '₹ 42,80,000'],
    ['Eligible Operating Deductions', '₹ 24,35,000'],
    ['Net Taxable Income', '₹ 18,45,000', true],
    ['GST Output Tax (18%)', '₹ 7,70,400'],
    ['Input Tax Credit (ITC)', '− ₹ 5,56,200'],
    ['Net Statutory Payable', '₹ 2,14,200', true],
  ];

  ledgerRows.forEach(([label, amt, highlight], idx) => {
    const y = 232 * s + idx * 105 * s;
    if (highlight) {
      lCtx.fillStyle = 'rgba(22, 84, 186, 0.09)';
      lCtx.fillRect(68 * s, y - 42 * s, certW - 136 * s, 72 * s);
    }
    lCtx.strokeStyle = 'rgba(22, 84, 186, 0.14)';
    lCtx.lineWidth = 1.5 * s;
    lCtx.beginPath();
    lCtx.moveTo(68 * s, y + 30 * s);
    lCtx.lineTo(certW - 68 * s, y + 30 * s);
    lCtx.stroke();

    lCtx.textAlign = 'left';
    lCtx.fillStyle = highlight ? '#123A7A' : '#2D3E56';
    lCtx.font = `${highlight ? 700 : 500} ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    lCtx.fillText(label, 84 * s, y + 4 * s);

    lCtx.textAlign = 'right';
    lCtx.fillStyle = highlight ? '#1450B3' : '#1E2E46';
    lCtx.font = `700 ${Math.round(22 * s)}px monospace`;
    lCtx.fillText(amt, certW - 84 * s, y + 4 * s);
  });

  const barVals = [0.42, 0.58, 0.74, 0.92, 1.0];
  const barColors = ['#7AAAEF', '#5892E3', '#3678D4', '#1A5EC2', '#F47F16'];
  barVals.forEach((v, idx) => {
    const bx = 92 * s + idx * 82 * s;
    const bh = 160 * s * v;
    lCtx.fillStyle = barColors[idx];
    drawRoundRect(lCtx, bx, 1140 * s - bh, 52 * s, bh, 6 * s);
    lCtx.fill();
  });
  lCtx.textAlign = 'left';
  lCtx.fillStyle = '#334C70';
  lCtx.font = `600 ${Math.round(16 * s)}px monospace`;
  lCtx.fillText('COMPLIANCE READINESS: 100%', 520 * s, 1020 * s);
  lCtx.fillText('ITR + GSTR-3B ALIGNED', 520 * s, 1054 * s);

  drawRedStamp(lCtx, certW * 0.77, certH * 0.84, s * 1.3, 62, 'TAX FILED', 'VERIFIED ✓', -0.15);

  const taxLedgerMap = new THREE.CanvasTexture(lCan);
  taxLedgerMap.colorSpace = THREE.SRGBColorSpace;
  taxLedgerMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 4. Financial Calculator LCD Display Texture (Realistic Backlit Green LCD)
  // ---------------------------------------------------------------------------
  const calcW = Math.round(512 * s);
  const calcH = Math.round(220 * s);
  const [csCan, csCtx] = makeCanvas(calcW, calcH);
  const lcdGrad = csCtx.createLinearGradient(0, 0, 0, calcH);
  lcdGrad.addColorStop(0, '#96C288');
  lcdGrad.addColorStop(0.55, '#7EAE71');
  lcdGrad.addColorStop(1, '#6C9B60');
  csCtx.fillStyle = lcdGrad;
  csCtx.fillRect(0, 0, calcW, calcH);

  // Subtle top/left inner bezel shadow for recessed LCD glass depth
  const lcdShadowTop = csCtx.createLinearGradient(0, 0, 0, 26 * s);
  lcdShadowTop.addColorStop(0, 'rgba(12, 34, 16, 0.34)');
  lcdShadowTop.addColorStop(1, 'rgba(12, 34, 16, 0)');
  csCtx.fillStyle = lcdShadowTop;
  csCtx.fillRect(0, 0, calcW, 26 * s);

  const lcdShadowLeft = csCtx.createLinearGradient(0, 0, 22 * s, 0);
  lcdShadowLeft.addColorStop(0, 'rgba(12, 34, 16, 0.25)');
  lcdShadowLeft.addColorStop(1, 'rgba(12, 34, 16, 0)');
  csCtx.fillStyle = lcdShadowLeft;
  csCtx.fillRect(0, 0, 22 * s, calcH);

  csCtx.strokeStyle = 'rgba(14, 40, 18, 0.05)';
  csCtx.lineWidth = 1;
  for (let y = 0; y < calcH; y += Math.max(3, Math.round(6 * s))) {
    csCtx.beginPath();
    csCtx.moveTo(0, y);
    csCtx.lineTo(calcW, y);
    csCtx.stroke();
  }

  csCtx.fillStyle = '#1D3E23';
  csCtx.font = `700 ${Math.round(17 * s)}px monospace`;
  csCtx.textAlign = 'left';
  csCtx.fillText('GST 18%  •  TAX COMPUTE', 24 * s, 44 * s);

  csCtx.fillStyle = '#0D2111';
  csCtx.font = `700 ${Math.round(54 * s)}px monospace`;
  csCtx.textAlign = 'right';
  csCtx.fillText('18,45,000', calcW - 24 * s, 128 * s);

  csCtx.fillStyle = '#17341C';
  csCtx.font = `700 ${Math.round(19 * s)}px monospace`;
  csCtx.fillText('NET TAX: 2,14,200.00', calcW - 24 * s, 182 * s);

  // Subtle diagonal glass glare accent
  csCtx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  csCtx.beginPath();
  csCtx.moveTo(0, 0);
  csCtx.lineTo(calcW * 0.45, 0);
  csCtx.lineTo(calcW * 0.18, calcH);
  csCtx.lineTo(0, calcH);
  csCtx.closePath();
  csCtx.fill();

  const calcScreenMap = new THREE.CanvasTexture(csCan);
  calcScreenMap.colorSpace = THREE.SRGBColorSpace;
  calcScreenMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 5. Bright Colourful Laptop Website UI, Fixed Browser Bar & Typing URL (Stage 07)
  // ---------------------------------------------------------------------------
  const lapW = size;
  const lapH = Math.round(size * 0.625);

  // Fixed Browser Chrome Top Bar (macOS-style bright light bar)
  const barH = Math.round(lapH * 0.135);
  const [lbCan, lbCtx] = makeCanvas(lapW, barH);
  lbCtx.fillStyle = '#E8EEF5';
  lbCtx.fillRect(0, 0, lapW, barH);
  lbCtx.fillStyle = '#CBD5E1';
  lbCtx.fillRect(0, barH - Math.max(1, 2 * s), lapW, Math.max(1, 2 * s));
  ['#EF4444', '#F59E0B', '#22C55E'].forEach((dotColor, idx) => {
    lbCtx.fillStyle = dotColor;
    lbCtx.beginPath();
    lbCtx.arc(lapW * (0.034 + idx * 0.024), barH * 0.5, 6.5 * s, 0, Math.PI * 2);
    lbCtx.fill();
  });
  lbCtx.fillStyle = '#FFFFFF';
  drawRoundRect(lbCtx, lapW * 0.13, barH * 0.18, lapW * 0.52, barH * 0.64, 10 * s);
  lbCtx.fill();
  lbCtx.strokeStyle = '#CBD5E1';
  lbCtx.lineWidth = Math.max(1, 1.5 * s);
  lbCtx.stroke();
  for (let i = 0; i < 3; i++) {
    lbCtx.fillStyle = i === 2 ? '#2563EB' : '#94A3B8';
    drawRoundRect(lbCtx, lapW * (0.69 + i * 0.092), barH * 0.3, lapW * 0.072, barH * 0.4, 6 * s);
    lbCtx.fill();
  }
  const laptopBrowserBarMap = new THREE.CanvasTexture(lbCan);
  laptopBrowserBarMap.colorSpace = THREE.SRGBColorSpace;
  laptopBrowserBarMap.anisotropy = anisoMain;

  // Monospace Typing URL Texture (revealed character-by-character in Stage 07)
  const tuW = Math.round(320 * s);
  const tuH = Math.round(44 * s);
  const [tuCan, tuCtx] = makeCanvas(tuW, tuH);
  tuCtx.fillStyle = '#FFFFFF';
  tuCtx.fillRect(0, 0, tuW, tuH);
  tuCtx.fillStyle = '#1E293B';
  tuCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  tuCtx.textAlign = 'left';
  tuCtx.textBaseline = 'middle';
  tuCtx.fillText('https://yourbusiness.in', 6 * s, tuH * 0.52);
  const typingUrlMap = new THREE.CanvasTexture(tuCan);
  typingUrlMap.colorSpace = THREE.SRGBColorSpace;
  typingUrlMap.wrapS = THREE.ClampToEdgeWrapping;
  typingUrlMap.wrapT = THREE.ClampToEdgeWrapping;
  typingUrlMap.anisotropy = anisoMain;

  // Scrollable Tall Bright Website Viewport Texture (1.55x height for smooth UV scrolling)
  const viewH = Math.round(lapH * 1.55);
  const [lpCan, lpCtx] = makeCanvas(lapW, viewH);
  lpCtx.fillStyle = '#F8FAFC';
  lpCtx.fillRect(0, 0, lapW, viewH);

  // Vibrant Blue-Indigo-Cyan Hero Banner
  const heroX = lapW * 0.04;
  const heroY = 20 * s;
  const heroW = lapW * 0.92;
  const heroH = 265 * s;
  const heroGrad = lpCtx.createLinearGradient(heroX, heroY, heroX + heroW, heroY + heroH);
  heroGrad.addColorStop(0, '#1D4ED8');
  heroGrad.addColorStop(0.55, '#2563EB');
  heroGrad.addColorStop(1, '#0EA5E9');
  lpCtx.fillStyle = heroGrad;
  drawRoundRect(lpCtx, heroX, heroY, heroW, heroH, 18 * s);
  lpCtx.fill();

  lpCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  drawRoundRect(lpCtx, heroX + 26 * s, heroY + 22 * s, 192 * s, 26 * s, 13 * s);
  lpCtx.fill();
  lpCtx.fillStyle = '#FFFFFF';
  lpCtx.font = `700 ${Math.round(12.5 * s)}px monospace`;
  lpCtx.textAlign = 'left';
  lpCtx.fillText('MODERN WEB PRESENCE', heroX + 40 * s, heroY + 40 * s);

  lpCtx.font = `800 ${Math.round(33 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.fillText('Grow Your Brand Online', heroX + 26 * s, heroY + 94 * s);

  lpCtx.fillStyle = '#E0F2FE';
  lpCtx.font = `500 ${Math.round(16 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.fillText('Mobile-first website, SEO structure & WhatsApp leads', heroX + 26 * s, heroY + 128 * s);

  // Bright Emerald CTA Button
  lpCtx.fillStyle = '#16B864';
  drawRoundRect(lpCtx, heroX + 26 * s, heroY + 158 * s, 214 * s, 44 * s, 12 * s);
  lpCtx.fill();
  lpCtx.fillStyle = '#FFFFFF';
  lpCtx.font = `800 ${Math.round(15 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.fillText('BOOK CONSULTATION', heroX + 46 * s, heroY + 185 * s);

  // Right Hero Mini Colourful Preview Card
  lpCtx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  drawRoundRect(lpCtx, heroX + heroW * 0.65, heroY + 28 * s, heroW * 0.31, heroH - 56 * s, 14 * s);
  lpCtx.fill();
  const lpBarColors = ['#FDE047', '#4ADE80', '#38BDF8', '#FFFFFF'];
  [0.42, 0.66, 0.84, 1.0].forEach((v, idx) => {
    const bx = heroX + heroW * 0.685 + idx * 44 * s;
    const bh = 115 * s * v;
    lpCtx.fillStyle = lpBarColors[idx];
    drawRoundRect(lpCtx, bx, heroY + heroH - 46 * s - bh, 28 * s, bh, 6 * s);
    lpCtx.fill();
  });

  // Row 2: 3 Bright Colourful Service Cards
  const uiCards: [string, string, string, string][] = [
    ['WEB DESIGN', 'Custom UI / UX', 'RESPONSIVE', '#2563EB'],
    ['SEO & SPEED', 'Clean Structure', 'OPTIMISED', '#0EA5E9'],
    ['ENQUIRIES', 'WhatsApp Ready', 'DIRECT', '#16B864'],
  ];
  uiCards.forEach(([tag, title, badge, accentHex], i) => {
    const kx = lapW * (0.04 + i * 0.313);
    const ky = 308 * s;
    const kw = lapW * 0.29;
    const kh = 165 * s;
    lpCtx.fillStyle = '#FFFFFF';
    drawRoundRect(lpCtx, kx, ky, kw, kh, 16 * s);
    lpCtx.fill();
    lpCtx.strokeStyle = '#E2E8F0';
    lpCtx.lineWidth = 2 * s;
    lpCtx.stroke();

    lpCtx.fillStyle = accentHex;
    drawRoundRect(lpCtx, kx + 18 * s, ky + 18 * s, 44 * s, 8 * s, 4 * s);
    lpCtx.fill();

    lpCtx.fillStyle = '#64748B';
    lpCtx.font = `700 ${Math.round(13 * s)}px monospace`;
    lpCtx.fillText(tag, kx + 18 * s, ky + 50 * s);

    lpCtx.fillStyle = '#0F172A';
    lpCtx.font = `800 ${Math.round(21 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    lpCtx.fillText(title, kx + 18 * s, ky + 90 * s);

    lpCtx.fillStyle = accentHex;
    lpCtx.font = `800 ${Math.round(13.5 * s)}px monospace`;
    lpCtx.fillText(badge, kx + 18 * s, ky + 132 * s);
  });

  // Row 3 (revealed on scroll): Bright Tech Stack & Launch Banner
  lpCtx.fillStyle = '#FFFFFF';
  drawRoundRect(lpCtx, heroX, 496 * s, heroW, 180 * s, 16 * s);
  lpCtx.fill();
  lpCtx.strokeStyle = '#E2E8F0';
  lpCtx.stroke();

  lpCtx.fillStyle = '#0F172A';
  lpCtx.font = `800 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.fillText('Full-Stack Launch Checklist', heroX + 24 * s, 540 * s);

  const stackPills: [string, string][] = [
    ['HTML5', '#E34F26'],
    ['CSS3', '#1572B6'],
    ['JS', '#EAB308'],
    ['SEO', '#0EA5E9'],
    ['WHATSAPP', '#25D366'],
  ];
  stackPills.forEach(([label, col], idx) => {
    const px = heroX + 24 * s + idx * 142 * s;
    lpCtx.fillStyle = col;
    drawRoundRect(lpCtx, px, 568 * s, 126 * s, 42 * s, 10 * s);
    lpCtx.fill();
    lpCtx.fillStyle = idx === 2 ? '#1E293B' : '#FFFFFF';
    lpCtx.font = `800 ${Math.round(15 * s)}px monospace`;
    lpCtx.textAlign = 'center';
    lpCtx.fillText(label, px + 63 * s, 595 * s);
  });
  lpCtx.textAlign = 'left';
  lpCtx.fillStyle = '#64748B';
  lpCtx.font = `600 ${Math.round(14 * s)}px monospace`;
  lpCtx.fillText('ILLUSTRATIVE WEBSITE PREVIEW • SSL & MOBILE READY', heroX + 24 * s, 646 * s);

  const laptopScreenMap = new THREE.CanvasTexture(lpCan);
  laptopScreenMap.colorSpace = THREE.SRGBColorSpace;
  laptopScreenMap.wrapS = THREE.ClampToEdgeWrapping;
  laptopScreenMap.wrapT = THREE.ClampToEdgeWrapping;
  laptopScreenMap.repeat.set(1, 1 / 1.55);
  laptopScreenMap.offset.set(0, 1 - 1 / 1.55);
  laptopScreenMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 5B. Bright Frosted-White Analytics & Growth Card Texture (Stage 07)
  // ---------------------------------------------------------------------------
  const dcW = Math.round(460 * s);
  const dcH = Math.round(280 * s);
  const [dcCan, dcCtx] = makeCanvas(dcW, dcH);
  const dcGrad = dcCtx.createLinearGradient(0, 0, dcW, dcH);
  dcGrad.addColorStop(0, '#FFFFFF');
  dcGrad.addColorStop(1, '#F1F5F9');
  dcCtx.fillStyle = dcGrad;
  dcCtx.fillRect(0, 0, dcW, dcH);
  dcCtx.strokeStyle = '#CBD5E1';
  dcCtx.lineWidth = Math.max(2, 3 * s);
  dcCtx.strokeRect(4 * s, 4 * s, dcW - 8 * s, dcH - 8 * s);

  dcCtx.fillStyle = '#EFF6FF';
  dcCtx.fillRect(14 * s, 14 * s, dcW - 28 * s, 48 * s);
  dcCtx.fillStyle = '#1D4ED8';
  dcCtx.font = `800 ${Math.round(16 * s)}px monospace`;
  dcCtx.textAlign = 'left';
  dcCtx.fillText('ANALYTICS • ILLUSTRATIVE', 26 * s, 44 * s);

  // Subtle horizontal chart gridlines on right side for 3D animated bars
  for (let g = 0; g < 4; g++) {
    const gy = (96 + g * 44) * s;
    dcCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    dcCtx.lineWidth = Math.max(1, 1.5 * s);
    dcCtx.beginPath();
    dcCtx.moveTo(220 * s, gy);
    dcCtx.lineTo(dcW - 26 * s, gy);
    dcCtx.stroke();
  }

  dcCtx.fillStyle = '#0F172A';
  dcCtx.font = `800 ${Math.round(30 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  dcCtx.fillText('Growth', 26 * s, 112 * s);
  dcCtx.fillText('Trends', 26 * s, 148 * s);
  dcCtx.fillStyle = '#64748B';
  dcCtx.font = `600 ${Math.round(14.5 * s)}px monospace`;
  dcCtx.fillText('SEO • CORE VITALS', 26 * s, 184 * s);

  dcCtx.fillStyle = '#16B864';
  drawRoundRect(dcCtx, 26 * s, 208 * s, 168 * s, 40 * s, 10 * s);
  dcCtx.fill();
  dcCtx.fillStyle = '#FFFFFF';
  dcCtx.font = `800 ${Math.round(15 * s)}px monospace`;
  dcCtx.fillText('SSL & MOBILE OK', 42 * s, 233 * s);

  const digitalCardMap = new THREE.CanvasTexture(dcCan);
  digitalCardMap.colorSpace = THREE.SRGBColorSpace;
  digitalCardMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 6. Companion Bright Mobile Website Screen Texture (Scrollable)
  // ---------------------------------------------------------------------------
  const phW = Math.round(size * 0.5);
  const phH = size;
  const phScrollH = Math.round(phH * 1.32);
  const [phCan, phCtx] = makeCanvas(phW, phScrollH);

  phCtx.fillStyle = '#F8FAFC';
  phCtx.fillRect(0, 0, phW, phScrollH);

  // Mobile Address Pill
  phCtx.fillStyle = '#FFFFFF';
  drawRoundRect(phCtx, 28 * s, 68 * s, phW - 56 * s, 54 * s, 14 * s);
  phCtx.fill();
  phCtx.strokeStyle = '#CBD5E1';
  phCtx.lineWidth = 2 * s;
  phCtx.stroke();
  phCtx.fillStyle = '#1E293B';
  phCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  phCtx.textAlign = 'left';
  phCtx.fillText('yourbusiness.in', 48 * s, 102 * s);

  // Vibrant Blue-Cyan Mobile Hero Card
  const mhGrad = phCtx.createLinearGradient(28 * s, 142 * s, phW - 28 * s, 420 * s);
  mhGrad.addColorStop(0, '#1D4ED8');
  mhGrad.addColorStop(1, '#0EA5E9');
  phCtx.fillStyle = mhGrad;
  drawRoundRect(phCtx, 28 * s, 142 * s, phW - 56 * s, 284 * s, 22 * s);
  phCtx.fill();

  phCtx.fillStyle = '#BAE6FD';
  phCtx.font = `700 ${Math.round(15 * s)}px monospace`;
  phCtx.fillText('MOBILE WEBSITE', 52 * s, 190 * s);
  phCtx.fillStyle = '#FFFFFF';
  phCtx.font = `800 ${Math.round(38 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.fillText('Brand', 52 * s, 248 * s);
  phCtx.fillText('Storefront', 52 * s, 294 * s);
  phCtx.fillStyle = '#E0F2FE';
  phCtx.font = `600 ${Math.round(18 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.fillText('Responsive • Fast • SEO', 52 * s, 346 * s);

  // Two Colourful Feature Cards
  [0, 1].forEach((col) => {
    const bx = 28 * s + col * ((phW - 72 * s) * 0.5 + 16 * s);
    const bw = (phW - 72 * s) * 0.5;
    phCtx.fillStyle = '#FFFFFF';
    drawRoundRect(phCtx, bx, 452 * s, bw, 175 * s, 18 * s);
    phCtx.fill();
    phCtx.strokeStyle = '#E2E8F0';
    phCtx.lineWidth = 2 * s;
    phCtx.stroke();
    phCtx.fillStyle = col === 0 ? '#0EA5E9' : '#25D366';
    drawRoundRect(phCtx, bx + 20 * s, 480 * s, 44 * s, 44 * s, 12 * s);
    phCtx.fill();
    phCtx.fillStyle = '#0F172A';
    phCtx.font = `800 ${Math.round(19 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    phCtx.fillText(col === 0 ? 'FAST UI' : 'DIRECT', bx + 20 * s, 560 * s);
    phCtx.fillStyle = '#64748B';
    phCtx.font = `700 ${Math.round(14 * s)}px monospace`;
    phCtx.fillText(col === 0 ? 'SEO READY' : 'WHATSAPP', bx + 20 * s, 592 * s);
  });

  // Lower Scroll Section (Illustrative Insights & Launch CTA)
  phCtx.fillStyle = '#FFFFFF';
  drawRoundRect(phCtx, 28 * s, 654 * s, phW - 56 * s, 150 * s, 18 * s);
  phCtx.fill();
  phCtx.strokeStyle = '#E2E8F0';
  phCtx.stroke();
  phCtx.fillStyle = '#0F172A';
  phCtx.font = `800 ${Math.round(18 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.fillText('Illustrative Preview', 50 * s, 704 * s);
  phCtx.fillStyle = '#64748B';
  phCtx.font = `600 ${Math.round(15 * s)}px sans-serif`;
  phCtx.fillText('HTML5 • CSS3 • JS • Analytics', 50 * s, 742 * s);

  phCtx.fillStyle = '#16B864';
  drawRoundRect(phCtx, 32 * s, 845 * s, phW - 64 * s, 84 * s, 22 * s);
  phCtx.fill();
  phCtx.fillStyle = '#FFFFFF';
  phCtx.font = `800 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.textAlign = 'center';
  phCtx.fillText('LAUNCH WEBSITE', phW * 0.5, 895 * s);

  const phoneScreenMap = new THREE.CanvasTexture(phCan);
  phoneScreenMap.colorSpace = THREE.SRGBColorSpace;
  phoneScreenMap.wrapS = THREE.ClampToEdgeWrapping;
  phoneScreenMap.wrapT = THREE.ClampToEdgeWrapping;
  phoneScreenMap.repeat.set(1, 1 / 1.32);
  phoneScreenMap.offset.set(0, 1 - 1 / 1.32);
  phoneScreenMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 6A-2. Floating Tech & Digital Marketing Icon Textures (Stage 07)
  // ---------------------------------------------------------------------------
  const iconSz = Math.round(192 * s);
  const makeIconTex = (bgTop: string, bgBot: string, drawFn: (ctx: CanvasRenderingContext2D, sz: number) => void) => {
    const [can, ctx] = makeCanvas(iconSz, iconSz);
    const g = ctx.createLinearGradient(0, 0, iconSz, iconSz);
    g.addColorStop(0, bgTop);
    g.addColorStop(1, bgBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, iconSz, iconSz);
    drawFn(ctx, iconSz);
    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisoMain;
    return tex;
  };

  // WhatsApp (#25D366)
  const whatsappIconMap = makeIconTex('#2CE574', '#1EB854', (ctx, sz) => {
    const c = sz * 0.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(4, 13 * s);
    ctx.beginPath();
    ctx.arc(c, c * 0.96, sz * 0.27, 0.72 * Math.PI, 0.38 * Math.PI);
    ctx.lineTo(sz * 0.24, sz * 0.76);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(c * 0.88, c * 0.86, sz * 0.055, 0, Math.PI * 2);
    ctx.arc(c * 1.12, c * 1.08, sz * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(4, 12 * s);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(c * 1.08, c * 0.88, sz * 0.14, 0.55 * Math.PI, 1.18 * Math.PI);
    ctx.stroke();
  });

  // HTML5 (#E34F26)
  const html5IconMap = makeIconTex('#F06529', '#D6411B', (ctx, sz) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = `800 ${Math.round(24 * s)}px monospace`;
    ctx.fillText('HTML', sz * 0.5, sz * 0.27);
    ctx.beginPath();
    ctx.moveTo(sz * 0.24, sz * 0.34);
    ctx.lineTo(sz * 0.76, sz * 0.34);
    ctx.lineTo(sz * 0.71, sz * 0.76);
    ctx.lineTo(sz * 0.5, sz * 0.86);
    ctx.lineTo(sz * 0.29, sz * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E34F26';
    ctx.font = `900 ${Math.round(62 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText('5', sz * 0.5, sz * 0.74);
  });

  // CSS3 (#1572B6)
  const css3IconMap = makeIconTex('#2989D8', '#1572B6', (ctx, sz) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = `800 ${Math.round(24 * s)}px monospace`;
    ctx.fillText('CSS', sz * 0.5, sz * 0.27);
    ctx.beginPath();
    ctx.moveTo(sz * 0.24, sz * 0.34);
    ctx.lineTo(sz * 0.76, sz * 0.34);
    ctx.lineTo(sz * 0.71, sz * 0.76);
    ctx.lineTo(sz * 0.5, sz * 0.86);
    ctx.lineTo(sz * 0.29, sz * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1572B6';
    ctx.font = `900 ${Math.round(62 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText('3', sz * 0.5, sz * 0.74);
  });

  // JavaScript (#F7DF1E)
  const jsIconMap = makeIconTex('#FBE63B', '#ECCE14', (ctx, sz) => {
    ctx.fillStyle = '#1E242B';
    ctx.textAlign = 'right';
    ctx.font = `900 ${Math.round(78 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText('JS', sz * 0.84, sz * 0.8);
  });

  // SEO (#0EA5E9)
  const seoIconMap = makeIconTex('#38BDF8', '#0284C7', (ctx, sz) => {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(3, 10 * s);
    ctx.beginPath();
    ctx.arc(sz * 0.44, sz * 0.42, sz * 0.17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sz * 0.56, sz * 0.54);
    ctx.lineTo(sz * 0.72, sz * 0.7);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(30 * s)}px monospace`;
    ctx.fillText('SEO', sz * 0.5, sz * 0.86);
  });

  // Analytics (#F59E0B)
  const analyticsIconMap = makeIconTex('#FBBF24', '#EA580C', (ctx, sz) => {
    ctx.fillStyle = '#FFFFFF';
    [
      [0.24, 0.56, 0.14, 0.24],
      [0.43, 0.4, 0.14, 0.4],
      [0.62, 0.22, 0.14, 0.58],
    ].forEach(([bx, by, bw, bh]) => {
      drawRoundRect(ctx, sz * bx, sz * by, sz * bw, sz * bh, 6 * s);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.arc(sz * 0.31, sz * 0.42, sz * 0.045, 0, Math.PI * 2);
    ctx.fill();
  });

  // ---------------------------------------------------------------------------
  // 6B. Deep Teal & Gold Registered Office Signboard Texture (Stage 01)
  // ---------------------------------------------------------------------------
  const signW = Math.round(640 * s);
  const signH = Math.round(180 * s);
  const [sgCan, sgCtx] = makeCanvas(signW, signH);
  const sgGrad = sgCtx.createLinearGradient(0, 0, 0, signH);
  sgGrad.addColorStop(0, '#0E4852');
  sgGrad.addColorStop(0.55, '#0A373F');
  sgGrad.addColorStop(1, '#072930');
  sgCtx.fillStyle = sgGrad;
  sgCtx.fillRect(0, 0, signW, signH);

  // Subtle metallic gold double border trim + corner rosettes
  sgCtx.strokeStyle = '#D9B566';
  sgCtx.lineWidth = Math.max(2, 4.5 * s);
  sgCtx.strokeRect(10 * s, 10 * s, signW - 20 * s, signH - 20 * s);
  sgCtx.strokeStyle = 'rgba(240, 211, 142, 0.45)';
  sgCtx.lineWidth = Math.max(1, 1.8 * s);
  sgCtx.strokeRect(18 * s, 18 * s, signW - 36 * s, signH - 36 * s);

  [
    [22 * s, 22 * s],
    [signW - 22 * s, 22 * s],
    [22 * s, signH - 22 * s],
    [signW - 22 * s, signH - 22 * s],
  ].forEach(([rx, ry]) => {
    sgCtx.fillStyle = '#F0D38E';
    sgCtx.beginPath();
    sgCtx.arc(rx, ry, 4.5 * s, 0, Math.PI * 2);
    sgCtx.fill();
  });

  sgCtx.fillStyle = '#F5DCA0';
  sgCtx.textAlign = 'center';
  sgCtx.font = `700 ${Math.round(37 * s)}px Georgia, "Times New Roman", serif`;
  sgCtx.fillText('REGISTERED OFFICE', signW * 0.5, 84 * s);

  sgCtx.fillStyle = '#DEC07C';
  sgCtx.font = `600 ${Math.round(16 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  sgCtx.fillText('COMPANY  •  LLP  •  FIRM  •  MSME', signW * 0.5, 128 * s);
  const storefrontSignMap = new THREE.CanvasTexture(sgCan);
  storefrontSignMap.colorSpace = THREE.SRGBColorSpace;
  storefrontSignMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6B-2. Stage 01 Ivory Incorporation Certificate Texture (Gold Frame + Ivory Paper)
  // ---------------------------------------------------------------------------
  const rcW = Math.round(512 * s);
  const rcH = Math.round(640 * s);
  const [rcCan, rcCtx] = makeCanvas(rcW, rcH);
  const rcPaper = rcCtx.createLinearGradient(0, 0, rcW, rcH);
  rcPaper.addColorStop(0, '#FCF8EE');
  rcPaper.addColorStop(0.5, '#F8F1E1');
  rcPaper.addColorStop(1, '#EFE5CE');
  rcCtx.fillStyle = rcPaper;
  rcCtx.fillRect(0, 0, rcW, rcH);
  drawPaperGrain(rcCtx, rcW, rcH, 0.045);

  rcCtx.strokeStyle = '#C9A252';
  rcCtx.lineWidth = 6 * s;
  rcCtx.strokeRect(20 * s, 20 * s, rcW - 40 * s, rcH - 40 * s);
  rcCtx.strokeStyle = '#0F454E';
  rcCtx.lineWidth = 2 * s;
  rcCtx.strokeRect(32 * s, 32 * s, rcW - 64 * s, rcH - 64 * s);

  rcCtx.textAlign = 'center';
  rcCtx.fillStyle = '#0D3E46';
  rcCtx.font = `700 ${Math.round(16 * s)}px monospace`;
  rcCtx.fillText('INCORPORATION CHARTER', rcW * 0.5, 86 * s);

  rcCtx.fillStyle = '#3B2314';
  rcCtx.font = `700 ${Math.round(32 * s)}px Georgia, serif`;
  rcCtx.fillText('CERTIFICATE', rcW * 0.5, 142 * s);
  rcCtx.font = `italic 600 ${Math.round(22 * s)}px Georgia, serif`;
  rcCtx.fillStyle = '#7A561E';
  rcCtx.fillText('of Registration', rcW * 0.5, 178 * s);

  rcCtx.strokeStyle = '#C9A252';
  rcCtx.lineWidth = 2 * s;
  rcCtx.beginPath();
  rcCtx.moveTo(rcW * 0.22, 204 * s);
  rcCtx.lineTo(rcW * 0.78, 204 * s);
  rcCtx.stroke();

  rcCtx.fillStyle = '#2B1E16';
  rcCtx.font = `700 ${Math.round(21 * s)}px Georgia, serif`;
  rcCtx.fillText('REGISTERED OFFICE', rcW * 0.5, 260 * s);

  rcCtx.fillStyle = '#5C4B3E';
  rcCtx.font = `500 ${Math.round(16 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  rcCtx.fillText('Company • Firm • MSME • Shop Act', rcW * 0.5, 298 * s);

  [356, 392, 428].forEach((ry, i) => {
    rcCtx.fillStyle = 'rgba(59, 35, 20, 0.16)';
    drawRoundRect(rcCtx, 74 * s, ry * s, (i === 2 ? 220 : 364) * s, 10 * s, 5 * s);
    rcCtx.fill();
  });

  // Signature flourish on bottom-left (leaving bottom-right open for the 3D red wax seal!)
  rcCtx.strokeStyle = '#3B2314';
  rcCtx.lineWidth = 2.6 * s;
  rcCtx.beginPath();
  rcCtx.moveTo(76 * s, 534 * s);
  rcCtx.bezierCurveTo(116 * s, 496 * s, 142 * s, 548 * s, 188 * s, 514 * s);
  rcCtx.bezierCurveTo(212 * s, 496 * s, 232 * s, 536 * s, 268 * s, 520 * s);
  rcCtx.stroke();
  rcCtx.lineWidth = 1.6 * s;
  rcCtx.beginPath();
  rcCtx.moveTo(74 * s, 550 * s);
  rcCtx.lineTo(272 * s, 550 * s);
  rcCtx.stroke();
  rcCtx.textAlign = 'left';
  rcCtx.fillStyle = '#6B5544';
  rcCtx.font = `600 ${Math.round(13 * s)}px monospace`;
  rcCtx.fillText('VERIFIED RECORD', 76 * s, 574 * s);

  const regOfficeCertMap = new THREE.CanvasTexture(rcCan);
  regOfficeCertMap.colorSpace = THREE.SRGBColorSpace;
  regOfficeCertMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6C. GST Tax Invoice Paper Texture (Stage 02)
  // ---------------------------------------------------------------------------
  const docW = Math.round(512 * s);
  const docH = Math.round(640 * s);
  const [giCan, giCtx] = makeCanvas(docW, docH);
  drawIvoryPaperBase(giCtx, docW, docH, s, 'none');

  // Soft drop shadow beneath blue invoice heading
  giCtx.fillStyle = 'rgba(18, 52, 114, 0.14)';
  giCtx.fillRect(32 * s, 34 * s, docW - 56 * s, 88 * s);

  const giHeadGrad = giCtx.createLinearGradient(28 * s, 28 * s, docW - 28 * s, 116 * s);
  giHeadGrad.addColorStop(0, '#144EB0');
  giHeadGrad.addColorStop(1, '#1E66D6');
  giCtx.fillStyle = giHeadGrad;
  giCtx.fillRect(28 * s, 28 * s, docW - 56 * s, 88 * s);
  giCtx.fillStyle = '#F47F16';
  giCtx.fillRect(28 * s, 112 * s, docW - 56 * s, 4.5 * s);

  giCtx.fillStyle = '#FFFFFF';
  giCtx.textAlign = 'left';
  giCtx.font = `700 ${Math.round(26 * s)}px Georgia, serif`;
  giCtx.fillText('GST TAX INVOICE', 46 * s, 74 * s);
  giCtx.fillStyle = '#DCEAFF';
  giCtx.font = `600 ${Math.round(14 * s)}px monospace`;
  giCtx.fillText('GSTIN: 27AABCG9012K1Z5', 46 * s, 100 * s);

  const gstLines: [string, string][] = [
    ['Taxable Value', '₹ 1,00,000'],
    ['CGST @ 9%', '₹ 9,000'],
    ['SGST @ 9%', '₹ 9,000'],
    ['Total (GST 18%)', '₹ 1,18,000'],
  ];
  gstLines.forEach(([k, v], idx) => {
    const ry = 166 * s + idx * 64 * s;
    if (idx === 3) {
      giCtx.fillStyle = 'rgba(22, 84, 186, 0.10)';
      giCtx.fillRect(34 * s, ry - 28 * s, docW - 68 * s, 48 * s);
    }
    giCtx.strokeStyle = 'rgba(22, 84, 186, 0.14)';
    giCtx.lineWidth = 1.2 * s;
    giCtx.beginPath();
    giCtx.moveTo(42 * s, ry + 20 * s);
    giCtx.lineTo(docW - 42 * s, ry + 20 * s);
    giCtx.stroke();

    giCtx.textAlign = 'left';
    giCtx.fillStyle = idx === 3 ? '#123A7A' : '#2D3E56';
    giCtx.font = `${idx === 3 ? 700 : 600} ${Math.round(18 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    giCtx.fillText(k, 46 * s, ry + 4 * s);
    giCtx.textAlign = 'right';
    giCtx.fillStyle = idx === 3 ? '#1450B3' : '#1E2E46';
    giCtx.font = `700 ${Math.round(18 * s)}px monospace`;
    giCtx.fillText(v, docW - 46 * s, ry + 4 * s);
  });

  // Authentic crimson-red rubber ink stamp impression
  drawRedStamp(giCtx, docW * 0.72, docH * 0.78, s, 54, 'GSTR FILED', 'VERIFIED ✓', -0.18);

  const gstInvoiceMap = new THREE.CanvasTexture(giCan);
  gstInvoiceMap.colorSpace = THREE.SRGBColorSpace;
  gstInvoiceMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6D. Official FSSAI, Trade & Labour Licence Parchment Textures (Stage 03)
  // ---------------------------------------------------------------------------
  const drawLicenceParchment = (opts: {
    heading: string;
    subtitle: string;
    refLabel: string;
    items: [string, string][];
    footerNote: string;
    castShadowEdge?: boolean;
  }): THREE.CanvasTexture => {
    const [can, ctx] = makeCanvas(docW, docH);

    // Warm ivory parchment gradient
    const parchGrad = ctx.createLinearGradient(0, 0, docW, docH);
    parchGrad.addColorStop(0, '#FCF7E9');
    parchGrad.addColorStop(0.5, '#F7EED7');
    parchGrad.addColorStop(1, '#EFE1C1');
    ctx.fillStyle = parchGrad;
    ctx.fillRect(0, 0, docW, docH);

    // Subtle organic parchment fiber grain
    drawPaperGrain(ctx, docW, docH, 0.06);

    // Warm antique parchment edge vignette
    const vig = ctx.createRadialGradient(docW * 0.5, docH * 0.48, docW * 0.25, docW * 0.5, docH * 0.5, docH * 0.72);
    vig.addColorStop(0, 'rgba(255, 252, 244, 0)');
    vig.addColorStop(1, 'rgba(156, 118, 62, 0.14)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, docW, docH);

    // Decorative double gold borders & corner medallions
    ctx.strokeStyle = '#C49A41';
    ctx.lineWidth = 5 * s;
    ctx.strokeRect(18 * s, 18 * s, docW - 36 * s, docH - 36 * s);
    ctx.strokeStyle = '#E0BE70';
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(27 * s, 27 * s, docW - 54 * s, docH - 54 * s);

    const corners: [number, number][] = [
      [18 * s, 18 * s],
      [docW - 18 * s, 18 * s],
      [18 * s, docH - 18 * s],
      [docW - 18 * s, docH - 18 * s],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#F7EED7';
      ctx.beginPath();
      ctx.arc(cx, cy, 11 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#C49A41';
      ctx.lineWidth = 2 * s;
      ctx.stroke();
      ctx.fillStyle = '#184FA8';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.8 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft drop shadow under royal-blue heading banner
    ctx.fillStyle = 'rgba(18, 42, 92, 0.16)';
    ctx.fillRect(40 * s, 42 * s, docW - 72 * s, 90 * s);

    // Royal-blue heading banner with decorative gold trim bar
    const headGrad = ctx.createLinearGradient(36 * s, 36 * s, docW - 36 * s, 126 * s);
    headGrad.addColorStop(0, '#1246A0');
    headGrad.addColorStop(0.55, '#1958C2');
    headGrad.addColorStop(1, '#1449A6');
    ctx.fillStyle = headGrad;
    ctx.fillRect(36 * s, 36 * s, docW - 72 * s, 90 * s);

    ctx.fillStyle = '#DFBA62';
    ctx.fillRect(36 * s, 121 * s, docW - 72 * s, 5 * s);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(25 * s)}px Georgia, serif`;
    ctx.fillText(opts.heading, docW * 0.5, 78 * s);
    ctx.fillStyle = '#F3DFA4';
    ctx.font = `600 ${Math.round(13.5 * s)}px monospace`;
    ctx.fillText(opts.subtitle, docW * 0.5, 106 * s);

    // Reference pill
    ctx.fillStyle = 'rgba(20, 72, 166, 0.08)';
    drawRoundRect(ctx, 56 * s, 152 * s, docW - 112 * s, 40 * s, 8 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(196, 154, 65, 0.45)';
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();

    ctx.fillStyle = '#153F8A';
    ctx.font = `700 ${Math.round(16 * s)}px monospace`;
    ctx.fillText(opts.refLabel, docW * 0.5, 178 * s);

    // Verification checklist / statutory details
    opts.items.forEach(([label, val], idx) => {
      const y = 236 * s + idx * 66 * s;
      ctx.fillStyle = 'rgba(22, 158, 86, 0.14)';
      ctx.beginPath();
      ctx.arc(72 * s, y, 13 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14944F';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(65 * s, y);
      ctx.lineTo(70 * s, y + 5 * s);
      ctx.lineTo(80 * s, y - 6 * s);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2A3444';
      ctx.font = `700 ${Math.round(16.5 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
      ctx.fillText(label, 98 * s, y - 2 * s);
      ctx.fillStyle = '#5D5140';
      ctx.font = `500 ${Math.round(13.5 * s)}px monospace`;
      ctx.fillText(val, 98 * s, y + 18 * s);

      ctx.strokeStyle = 'rgba(196, 154, 65, 0.25)';
      ctx.lineWidth = 1 * s;
      ctx.beginPath();
      ctx.moveTo(56 * s, y + 32 * s);
      ctx.lineTo(docW - 56 * s, y + 32 * s);
      ctx.stroke();
    });

    // Bottom signature flourish (above wax seal / approved stamp zones)
    ctx.strokeStyle = '#183C7A';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(192 * s, 456 * s);
    ctx.bezierCurveTo(220 * s, 434 * s, 246 * s, 466 * s, 276 * s, 444 * s);
    ctx.bezierCurveTo(298 * s, 430 * s, 322 * s, 458 * s, 350 * s, 444 * s);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6A5B47';
    ctx.font = `600 ${Math.round(12 * s)}px monospace`;
    ctx.fillText(opts.footerNote, docW * 0.54, 478 * s);

    if (opts.castShadowEdge) {
      // Soft ambient overlap shadow along bottom-right where front sheet overlaps
      const shGrad = ctx.createLinearGradient(docW * 0.12, docH * 0.18, docW * 0.72, docH * 0.85);
      shGrad.addColorStop(0, 'rgba(42, 20, 14, 0)');
      shGrad.addColorStop(0.6, 'rgba(42, 20, 14, 0.08)');
      shGrad.addColorStop(1, 'rgba(42, 20, 14, 0.22)');
      ctx.fillStyle = shGrad;
      ctx.fillRect(0, 0, docW, docH);
    }

    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisoMain;
    return tex;
  };

  const licencePermitMap = drawLicenceParchment({
    heading: 'FSSAI LICENCE',
    subtitle: 'FOOD SAFETY & STANDARDS PERMIT',
    refLabel: 'REG NO: 11526018000412',
    items: [
      ['Kitchen & Hygiene Verified', 'Schedule IV Standards Compliant'],
      ['Food Category Cleared', 'Restaurant • Cloud Kitchen • Retail'],
      ['Statutory Inspection Status', 'Active Food Safety Registration'],
    ],
    footerNote: 'FOOD SAFETY OFFICER • SPECIMEN',
  });

  const tradeLicenceMap = drawLicenceParchment({
    heading: 'TRADE LICENCE',
    subtitle: 'MUNICIPAL CORPORATION CLEARANCE',
    refLabel: 'PERMIT NO: TRD-2026-8841',
    items: [
      ['Commercial Premises Active', 'Municipal Ward & Zoning Cleared'],
      ['Fire & Public Safety Check', 'Local Authority Norms Verified'],
      ['Annual Renewal Validity', 'FY 2026-27 Statutory Clearance'],
    ],
    footerNote: 'MUNICIPAL LICENSING DESK • SPECIMEN',
    castShadowEdge: true,
  });

  const labourLicenceMap = drawLicenceParchment({
    heading: 'LABOUR LICENCE',
    subtitle: 'SHOPS & ESTABLISHMENTS ACT',
    refLabel: 'REG NO: LBR-2026-3190',
    items: [
      ['Establishment Registration', 'Workforce & Shift Records Aligned'],
      ['Employee Welfare & Safety', 'Statutory Compliance Registers Ready'],
      ['Labour Department Filing', 'Active Establishment Certificate'],
    ],
    footerNote: 'LABOUR COMMISSIONERATE • SPECIMEN',
    castShadowEdge: true,
  });

  // Vibrant green "APPROVED" ink stamp overlay revealed when the walnut/brass stamp presses down
  const stW = Math.round(384 * s);
  const stH = Math.round(168 * s);
  const [asCan, asCtx] = makeCanvas(stW, stH);
  asCtx.clearRect(0, 0, stW, stH);

  asCtx.fillStyle = 'rgba(18, 178, 84, 0.10)';
  drawRoundRect(asCtx, 12 * s, 12 * s, stW - 24 * s, stH - 24 * s, 16 * s);
  asCtx.fill();

  asCtx.strokeStyle = 'rgba(14, 168, 76, 0.94)';
  asCtx.lineWidth = 7 * s;
  drawRoundRect(asCtx, 12 * s, 12 * s, stW - 24 * s, stH - 24 * s, 16 * s);
  asCtx.stroke();

  asCtx.strokeStyle = 'rgba(14, 168, 76, 0.72)';
  asCtx.lineWidth = 2.4 * s;
  drawRoundRect(asCtx, 24 * s, 24 * s, stW - 48 * s, stH - 48 * s, 10 * s);
  asCtx.stroke();

  asCtx.textAlign = 'center';
  asCtx.fillStyle = 'rgba(12, 158, 70, 0.96)';
  asCtx.font = `900 ${Math.round(52 * s)}px monospace`;
  asCtx.fillText('APPROVED', stW * 0.5, 96 * s);
  asCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  asCtx.fillText('VERIFIED • STATUTORY OK', stW * 0.5, 130 * s);

  // Subtle rubber-stamp paper grain ink breaks
  asCtx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 65; i++) {
    const gx = (i * 7331) % stW;
    const gy = (i * 4919) % stH;
    asCtx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    asCtx.fillRect(gx, gy, 2.6 * s, 2 * s);
  }
  asCtx.globalCompositeOperation = 'source-over';

  const approvedStampMap = new THREE.CanvasTexture(asCan);
  approvedStampMap.colorSpace = THREE.SRGBColorSpace;
  approvedStampMap.anisotropy = anisoMain;

  // Soft radial contact shadow texture for animated stamp press
  const [ssCan, ssCtx] = makeCanvas(128, 128);
  const ssGrad = ssCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  ssGrad.addColorStop(0, 'rgba(32, 18, 10, 0.75)');
  ssGrad.addColorStop(0.55, 'rgba(32, 18, 10, 0.32)');
  ssGrad.addColorStop(1, 'rgba(32, 18, 10, 0)');
  ssCtx.fillStyle = ssGrad;
  ssCtx.fillRect(0, 0, 128, 128);
  const stampShadowMap = new THREE.CanvasTexture(ssCan);

  // ---------------------------------------------------------------------------
  // 6E. Trademark Certificate Texture (Stage 04)
  // ---------------------------------------------------------------------------
  const [tmCan, tmCtx] = makeCanvas(docW, docH);
  const tmParchGrad = tmCtx.createLinearGradient(0, 0, docW, docH);
  tmParchGrad.addColorStop(0, '#FCF8EE');
  tmParchGrad.addColorStop(0.5, '#F7F0DF');
  tmParchGrad.addColorStop(1, '#EFE3CA');
  tmCtx.fillStyle = tmParchGrad;
  tmCtx.fillRect(0, 0, docW, docH);
  drawPaperGrain(tmCtx, docW, docH, 0.055);

  const tmVig = tmCtx.createRadialGradient(docW * 0.5, docH * 0.48, docW * 0.25, docW * 0.5, docH * 0.5, docH * 0.72);
  tmVig.addColorStop(0, 'rgba(255, 252, 244, 0)');
  tmVig.addColorStop(1, 'rgba(156, 118, 62, 0.13)');
  tmCtx.fillStyle = tmVig;
  tmCtx.fillRect(0, 0, docW, docH);

  // Double gold borders & corner medallions
  tmCtx.strokeStyle = '#C49A41';
  tmCtx.lineWidth = 5 * s;
  tmCtx.strokeRect(18 * s, 18 * s, docW - 36 * s, docH - 36 * s);
  tmCtx.strokeStyle = '#E0BE70';
  tmCtx.lineWidth = 2 * s;
  tmCtx.strokeRect(27 * s, 27 * s, docW - 54 * s, docH - 54 * s);

  const tmCorners: [number, number][] = [
    [18 * s, 18 * s],
    [docW - 18 * s, 18 * s],
    [18 * s, docH - 18 * s],
    [docW - 18 * s, docH - 18 * s],
  ];
  for (const [cx, cy] of tmCorners) {
    tmCtx.fillStyle = '#F7F0DF';
    tmCtx.beginPath();
    tmCtx.arc(cx, cy, 11 * s, 0, Math.PI * 2);
    tmCtx.fill();
    tmCtx.strokeStyle = '#C49A41';
    tmCtx.lineWidth = 2 * s;
    tmCtx.stroke();
    tmCtx.fillStyle = '#1554C8';
    tmCtx.beginPath();
    tmCtx.arc(cx, cy, 3.8 * s, 0, Math.PI * 2);
    tmCtx.fill();
  }

  // Royal-blue header banner with gold trim bar
  tmCtx.fillStyle = 'rgba(21, 84, 200, 0.14)';
  tmCtx.fillRect(40 * s, 42 * s, docW - 72 * s, 96 * s);
  const tmHeadGrad = tmCtx.createLinearGradient(36 * s, 36 * s, docW - 36 * s, 132 * s);
  tmHeadGrad.addColorStop(0, '#1248AD');
  tmHeadGrad.addColorStop(0.55, '#195CD4');
  tmHeadGrad.addColorStop(1, '#144EB8');
  tmCtx.fillStyle = tmHeadGrad;
  tmCtx.fillRect(36 * s, 36 * s, docW - 72 * s, 96 * s);
  tmCtx.fillStyle = '#DFBA62';
  tmCtx.fillRect(36 * s, 127 * s, docW - 72 * s, 5 * s);

  tmCtx.textAlign = 'center';
  tmCtx.fillStyle = '#FFFFFF';
  tmCtx.font = `700 ${Math.round(27 * s)}px Georgia, serif`;
  tmCtx.fillText('TRADEMARK CERTIFICATE', docW * 0.5, 80 * s);
  tmCtx.fillStyle = '#F6E4AC';
  tmCtx.font = `600 ${Math.round(13.5 * s)}px monospace`;
  tmCtx.fillText('INTELLECTUAL PROPERTY • INDIA', docW * 0.5, 110 * s);

  // Registration status pill
  tmCtx.fillStyle = 'rgba(21, 84, 200, 0.08)';
  drawRoundRect(tmCtx, 56 * s, 156 * s, docW - 112 * s, 40 * s, 8 * s);
  tmCtx.fill();
  tmCtx.strokeStyle = 'rgba(196, 154, 65, 0.48)';
  tmCtx.lineWidth = 1.5 * s;
  tmCtx.stroke();
  tmCtx.fillStyle = '#1448A8';
  tmCtx.font = `700 ${Math.round(16 * s)}px monospace`;
  tmCtx.fillText('STATUS: REGISTERED MARK ®', docW * 0.5, 182 * s);

  // Crisp registration details above the 3D seal zone
  const tmItems: [string, string][] = [
    ['Brand Name & Logo Protected', 'Exclusive Wordmark & Device Rights'],
    ['Class 35 • Class 42 • TM-A', 'Statutory IP Protection Active'],
  ];
  tmItems.forEach(([label, val], idx) => {
    const y = 246 * s + idx * 74 * s;
    tmCtx.fillStyle = 'rgba(16, 169, 88, 0.14)';
    tmCtx.beginPath();
    tmCtx.arc(72 * s, y, 13 * s, 0, Math.PI * 2);
    tmCtx.fill();
    tmCtx.strokeStyle = '#0F9D58';
    tmCtx.lineWidth = 2.6 * s;
    tmCtx.beginPath();
    tmCtx.moveTo(65 * s, y);
    tmCtx.lineTo(70 * s, y + 5 * s);
    tmCtx.lineTo(80 * s, y - 6 * s);
    tmCtx.stroke();

    tmCtx.textAlign = 'left';
    tmCtx.fillStyle = '#1E2A3B';
    tmCtx.font = `700 ${Math.round(17 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    tmCtx.fillText(label, 98 * s, y - 2 * s);
    tmCtx.fillStyle = '#5D5140';
    tmCtx.font = `500 ${Math.round(13.5 * s)}px monospace`;
    tmCtx.fillText(val, 98 * s, y + 19 * s);

    tmCtx.strokeStyle = 'rgba(196, 154, 65, 0.28)';
    tmCtx.lineWidth = 1 * s;
    tmCtx.beginPath();
    tmCtx.moveTo(56 * s, y + 34 * s);
    tmCtx.lineTo(docW - 56 * s, y + 34 * s);
    tmCtx.stroke();
  });

  // Signature flourish on bottom-left (leaving bottom-right open for the 3D gold seal & red ribbon)
  tmCtx.strokeStyle = '#164599';
  tmCtx.lineWidth = 2.2 * s;
  tmCtx.beginPath();
  tmCtx.moveTo(60 * s, 504 * s);
  tmCtx.bezierCurveTo(96 * s, 474 * s, 122 * s, 518 * s, 162 * s, 488 * s);
  tmCtx.bezierCurveTo(186 * s, 472 * s, 206 * s, 506 * s, 236 * s, 492 * s);
  tmCtx.stroke();
  tmCtx.strokeStyle = '#8B7350';
  tmCtx.lineWidth = 1.4 * s;
  tmCtx.beginPath();
  tmCtx.moveTo(58 * s, 522 * s);
  tmCtx.lineTo(240 * s, 522 * s);
  tmCtx.stroke();
  tmCtx.textAlign = 'left';
  tmCtx.fillStyle = '#5F513E';
  tmCtx.font = `600 ${Math.round(12.5 * s)}px monospace`;
  tmCtx.fillText('REGISTRAR • SPECIMEN', 60 * s, 546 * s);

  const trademarkCertMap = new THREE.CanvasTexture(tmCan);
  trademarkCertMap.colorSpace = THREE.SRGBColorSpace;
  trademarkCertMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6F. Shipping Container Manifest Plate & Kraft Cardboard Parcel Texture (Stage 05)
  // ---------------------------------------------------------------------------
  const cgW = Math.round(384 * s);
  const cgH = Math.round(256 * s);
  const [cgCan, cgCtx] = makeCanvas(cgW, cgH);
  cgCtx.fillStyle = '#F7FAFC';
  cgCtx.fillRect(0, 0, cgW, cgH);
  cgCtx.strokeStyle = '#CBD5E1';
  cgCtx.lineWidth = Math.max(2, 4 * s);
  cgCtx.strokeRect(4 * s, 4 * s, cgW - 8 * s, cgH - 8 * s);

  // Royal-blue header bar
  cgCtx.fillStyle = '#1554B8';
  cgCtx.fillRect(14 * s, 14 * s, cgW - 28 * s, 60 * s);
  cgCtx.fillStyle = '#EA5A12';
  cgCtx.fillRect(14 * s, 70 * s, cgW - 28 * s, 6 * s);

  cgCtx.fillStyle = '#FFFFFF';
  cgCtx.textAlign = 'center';
  cgCtx.font = `800 ${Math.round(32 * s)}px monospace`;
  cgCtx.fillText('IEC • CARGO', cgW * 0.5, 55 * s);

  cgCtx.fillStyle = '#1E293B';
  cgCtx.font = `800 ${Math.round(20 * s)}px monospace`;
  cgCtx.fillText('IMPORT ⇄ EXPORT', cgW * 0.5, 118 * s);
  cgCtx.fillStyle = '#475569';
  cgCtx.font = `700 ${Math.round(13.5 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  cgCtx.fillText('DGFT REGISTERED SHIPPER', cgW * 0.5, 148 * s);

  // Miniature waybill barcode strip
  for (let b = 0; b < 34; b++) {
    const bw = ((b * 7) % 3) + 1.5;
    cgCtx.fillStyle = '#1E293B';
    cgCtx.fillRect((54 + b * 8.2) * s, 174 * s, bw * s, 48 * s);
  }

  const cargoLabelMap = new THREE.CanvasTexture(cgCan);
  cargoLabelMap.colorSpace = THREE.SRGBColorSpace;
  cargoLabelMap.anisotropy = 2;

  // Kraft Corrugated Cardboard Texture with Handling Stencils & Waybill
  const kbSize = Math.round(384 * s);
  const [kbCan, kbCtx] = makeCanvas(kbSize, kbSize);
  const kbGrad = kbCtx.createLinearGradient(0, 0, kbSize, kbSize);
  kbGrad.addColorStop(0, '#CE9F6E');
  kbGrad.addColorStop(0.5, '#C08F5C');
  kbGrad.addColorStop(1, '#B17F4E');
  kbCtx.fillStyle = kbGrad;
  kbCtx.fillRect(0, 0, kbSize, kbSize);

  // Subtle vertical corrugated cardboard fluting & recycled fiber grain
  for (let x = 0; x < kbSize; x += Math.max(3, Math.round(6 * s))) {
    kbCtx.fillStyle = 'rgba(92, 58, 28, 0.06)';
    kbCtx.fillRect(x, 0, Math.max(1, 2 * s), kbSize);
  }
  drawPaperGrain(kbCtx, kbSize, kbSize, 0.065);

  // Crisp dark-ink cargo handling stencil (top-left)
  kbCtx.strokeStyle = 'rgba(42, 28, 16, 0.72)';
  kbCtx.fillStyle = 'rgba(42, 28, 16, 0.76)';
  kbCtx.lineWidth = Math.max(1.5, 3 * s);
  kbCtx.strokeRect(24 * s, 26 * s, 82 * s, 56 * s);
  kbCtx.font = `800 ${Math.round(22 * s)}px monospace`;
  kbCtx.textAlign = 'center';
  kbCtx.fillText('↑ ↑', 65 * s, 54 * s);
  kbCtx.font = `700 ${Math.round(11 * s)}px monospace`;
  kbCtx.fillText('HANDLE', 65 * s, 72 * s);

  // Red airmail/export stamp (top-right)
  kbCtx.strokeStyle = 'rgba(186, 36, 32, 0.8)';
  kbCtx.fillStyle = 'rgba(186, 36, 32, 0.82)';
  kbCtx.lineWidth = Math.max(1.5, 2.5 * s);
  kbCtx.strokeRect(kbSize - 134 * s, 28 * s, 108 * s, 40 * s);
  kbCtx.font = `800 ${Math.round(15 * s)}px monospace`;
  kbCtx.fillText('AIR CARGO', kbSize - 80 * s, 54 * s);

  // White shipping waybill sticker (lower-center)
  kbCtx.fillStyle = '#F8FAFC';
  drawRoundRect(kbCtx, 42 * s, 186 * s, kbSize - 84 * s, 152 * s, 8 * s);
  kbCtx.fill();
  kbCtx.strokeStyle = '#CBD5E1';
  kbCtx.lineWidth = Math.max(1, 2 * s);
  kbCtx.stroke();

  kbCtx.fillStyle = '#1554B8';
  kbCtx.fillRect(54 * s, 198 * s, kbSize - 108 * s, 32 * s);
  kbCtx.fillStyle = '#FFFFFF';
  kbCtx.font = `800 ${Math.round(17 * s)}px monospace`;
  kbCtx.fillText('IEC WAYBILL • EXPRESS', kbSize * 0.5, 220 * s);

  kbCtx.fillStyle = '#1E293B';
  kbCtx.textAlign = 'left';
  kbCtx.font = `700 ${Math.round(14 * s)}px monospace`;
  kbCtx.fillText('ORIGIN: IN   DEST: GLOBAL', 58 * s, 256 * s);

  for (let b = 0; b < 32; b++) {
    const bw = ((b * 5) % 3) + 1.4;
    kbCtx.fillStyle = '#1E293B';
    kbCtx.fillRect((58 + b * 8.4) * s, 276 * s, bw * s, 44 * s);
  }

  const kraftCardboardMap = new THREE.CanvasTexture(kbCan);
  kraftCardboardMap.colorSpace = THREE.SRGBColorSpace;
  kraftCardboardMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6G. Swiggy & Zomato Original Brand Icons + Bright Onboarding Phone UI (Stage 06)
  // ---------------------------------------------------------------------------
  const tileSize = Math.round(256 * s);

  // Swiggy Orange (#FC8019) App Icon with White Pin & Negative-Space S-Curve Mark
  const [swCan, swCtx] = makeCanvas(tileSize, tileSize);
  const swGrad = swCtx.createLinearGradient(0, 0, tileSize, tileSize);
  swGrad.addColorStop(0, '#FF8F29');
  swGrad.addColorStop(0.55, '#FC8019');
  swGrad.addColorStop(1, '#EC6E0B');
  swCtx.fillStyle = swGrad;
  swCtx.fillRect(0, 0, tileSize, tileSize);

  // Outer white teardrop location-pin mark
  const cx = tileSize * 0.5;
  const cy = tileSize * 0.36;
  const pr = tileSize * 0.205;
  swCtx.fillStyle = '#FFFFFF';
  swCtx.beginPath();
  swCtx.arc(cx, cy, pr, Math.PI * 1.05, -Math.PI * 0.05);
  swCtx.bezierCurveTo(
    cx + pr * 1.02,
    cy + pr * 0.72,
    cx + pr * 0.25,
    cy + pr * 1.25,
    cx,
    tileSize * 0.71,
  );
  swCtx.bezierCurveTo(
    cx - pr * 0.25,
    cy + pr * 1.25,
    cx - pr * 1.02,
    cy + pr * 0.72,
    cx - pr * 0.99,
    cy - pr * 0.14,
  );
  swCtx.closePath();
  swCtx.fill();

  // Signature negative-space flowing 'S' inside the Swiggy pin
  swCtx.strokeStyle = '#FC8019';
  swCtx.lineCap = 'round';
  swCtx.lineWidth = Math.max(4, 15 * s);
  swCtx.beginPath();
  swCtx.moveTo(cx + pr * 0.54, cy - pr * 0.34);
  swCtx.bezierCurveTo(
    cx - pr * 0.48,
    cy - pr * 0.42,
    cx - pr * 0.46,
    cy + pr * 0.1,
    cx + pr * 0.02,
    cy + pr * 0.12,
  );
  swCtx.bezierCurveTo(
    cx + pr * 0.48,
    cy + pr * 0.14,
    cx + pr * 0.44,
    cy + pr * 0.62,
    cx - pr * 0.32,
    cy + pr * 0.62,
  );
  swCtx.stroke();

  swCtx.fillStyle = '#FFFFFF';
  swCtx.textAlign = 'center';
  swCtx.font = `800 ${Math.round(30 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  swCtx.fillText('Swiggy', cx, tileSize * 0.875);

  const swiggyTileMap = new THREE.CanvasTexture(swCan);
  swiggyTileMap.colorSpace = THREE.SRGBColorSpace;
  swiggyTileMap.anisotropy = anisoMain;

  // Zomato Crimson-Red (#E23744) App Icon with Crisp Italic Wordmark
  const [zmCan, zmCtx] = makeCanvas(tileSize, tileSize);
  const zmGrad = zmCtx.createLinearGradient(0, 0, tileSize, tileSize);
  zmGrad.addColorStop(0, '#EF4552');
  zmGrad.addColorStop(0.55, '#E23744');
  zmGrad.addColorStop(1, '#CB202D');
  zmCtx.fillStyle = zmGrad;
  zmCtx.fillRect(0, 0, tileSize, tileSize);

  zmCtx.fillStyle = '#FFFFFF';
  zmCtx.textAlign = 'center';
  zmCtx.font = `italic 900 ${Math.round(52 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  zmCtx.fillText('zomato', tileSize * 0.5, tileSize * 0.56);

  zmCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  zmCtx.lineWidth = Math.max(1.5, 3 * s);
  zmCtx.beginPath();
  zmCtx.moveTo(tileSize * 0.24, tileSize * 0.66);
  zmCtx.lineTo(tileSize * 0.76, tileSize * 0.66);
  zmCtx.stroke();

  const zomatoTileMap = new THREE.CanvasTexture(zmCan);
  zomatoTileMap.colorSpace = THREE.SRGBColorSpace;
  zomatoTileMap.anisotropy = anisoMain;

  // Bright Food-Delivery Onboarding Phone UI Texture
  const [obCan, obCtx] = makeCanvas(phW, phH);
  const obBg = obCtx.createLinearGradient(0, 0, 0, phH);
  obBg.addColorStop(0, '#FFFFFF');
  obBg.addColorStop(1, '#F1F5F9');
  obCtx.fillStyle = obBg;
  obCtx.fillRect(0, 0, phW, phH);

  // Subtle Dynamic Island pill
  obCtx.fillStyle = '#0F172A';
  drawRoundRect(obCtx, phW * 0.33, 20 * s, phW * 0.34, 24 * s, 12 * s);
  obCtx.fill();

  // Top Header + Emerald Setup Badge
  obCtx.textAlign = 'left';
  obCtx.fillStyle = '#0F172A';
  obCtx.font = `800 ${Math.round(21 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.fillText('DELIVERY ONBOARDING', 32 * s, 96 * s);

  obCtx.fillStyle = '#DCFCE7';
  drawRoundRect(obCtx, 32 * s, 110 * s, 196 * s, 30 * s, 15 * s);
  obCtx.fill();
  obCtx.fillStyle = '#0F9D58';
  obCtx.font = `800 ${Math.round(13.5 * s)}px monospace`;
  obCtx.fillText('● INDEPENDENT SETUP', 46 * s, 130 * s);

  // Swiggy Orange Listing Card
  obCtx.fillStyle = '#FFFFFF';
  drawRoundRect(obCtx, 30 * s, 162 * s, phW - 60 * s, 158 * s, 20 * s);
  obCtx.fill();
  obCtx.strokeStyle = 'rgba(252, 128, 25, 0.45)';
  obCtx.lineWidth = 2.5 * s;
  obCtx.stroke();
  obCtx.fillStyle = '#FC8019';
  drawRoundRect(obCtx, 50 * s, 186 * s, 66 * s, 66 * s, 16 * s);
  obCtx.fill();
  obCtx.fillStyle = '#FFFFFF';
  obCtx.beginPath();
  obCtx.arc(83 * s, 212 * s, 14 * s, Math.PI, 0);
  obCtx.lineTo(83 * s, 238 * s);
  obCtx.closePath();
  obCtx.fill();
  obCtx.textAlign = 'left';
  obCtx.fillStyle = '#0F172A';
  obCtx.font = `800 ${Math.round(24 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.fillText('Swiggy Listing', 134 * s, 216 * s);
  obCtx.fillStyle = '#0F9D58';
  obCtx.font = `700 ${Math.round(15.5 * s)}px monospace`;
  obCtx.fillText('FSSAI & MENU READY ✓', 134 * s, 246 * s);
  obCtx.fillStyle = '#64748B';
  obCtx.font = `600 ${Math.round(15 * s)}px sans-serif`;
  obCtx.fillText('Storefront & Packaging Verified', 50 * s, 294 * s);

  // Zomato Red Listing Card
  obCtx.fillStyle = '#FFFFFF';
  drawRoundRect(obCtx, 30 * s, 340 * s, phW - 60 * s, 158 * s, 20 * s);
  obCtx.fill();
  obCtx.strokeStyle = 'rgba(226, 55, 68, 0.45)';
  obCtx.lineWidth = 2.5 * s;
  obCtx.stroke();
  obCtx.fillStyle = '#E23744';
  drawRoundRect(obCtx, 50 * s, 364 * s, 66 * s, 66 * s, 16 * s);
  obCtx.fill();
  obCtx.fillStyle = '#FFFFFF';
  obCtx.font = `italic 900 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.textAlign = 'center';
  obCtx.fillText('zomato', 83 * s, 404 * s);
  obCtx.textAlign = 'left';
  obCtx.fillStyle = '#0F172A';
  obCtx.font = `800 ${Math.round(24 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.fillText('Zomato Listing', 134 * s, 394 * s);
  obCtx.fillStyle = '#0F9D58';
  obCtx.font = `700 ${Math.round(15.5 * s)}px monospace`;
  obCtx.fillText('GST & BANK LINKED ✓', 134 * s, 424 * s);
  obCtx.fillStyle = '#64748B';
  obCtx.font = `600 ${Math.round(15 * s)}px sans-serif`;
  obCtx.fillText('Catalogue & Tax Profile Synced', 50 * s, 472 * s);

  // White Onboarding Progress Card (with space for animated 3D green step dots & progress bar)
  obCtx.fillStyle = '#FFFFFF';
  drawRoundRect(obCtx, 30 * s, 522 * s, phW - 60 * s, 246 * s, 20 * s);
  obCtx.fill();
  obCtx.strokeStyle = '#E2E8F0';
  obCtx.lineWidth = 2 * s;
  obCtx.stroke();

  obCtx.fillStyle = '#0F172A';
  obCtx.font = `800 ${Math.round(17 * s)}px monospace`;
  obCtx.fillText('ONBOARDING PROGRESS', 52 * s, 568 * s);

  // Step labels aligned with 3D green indicator dots at x = 108*s, 256*s, 404*s
  obCtx.textAlign = 'center';
  obCtx.fillStyle = '#334155';
  obCtx.font = `700 ${Math.round(14 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.fillText('1. Docs', 108 * s, 728 * s);
  obCtx.fillText('2. Menu', 256 * s, 728 * s);
  obCtx.fillText('3. Live', 404 * s, 728 * s);

  // Bottom Emerald-Green Action Pill
  obCtx.fillStyle = '#16B864';
  drawRoundRect(obCtx, 34 * s, 822 * s, phW - 68 * s, 86 * s, 22 * s);
  obCtx.fill();
  obCtx.fillStyle = '#FFFFFF';
  obCtx.font = `800 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.textAlign = 'center';
  obCtx.fillText('GO LIVE ON APPS', phW * 0.5, 873 * s);

  const onboardingPhoneMap = new THREE.CanvasTexture(obCan);
  onboardingPhoneMap.colorSpace = THREE.SRGBColorSpace;
  onboardingPhoneMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 7. Architectural Basalt Plinth Compass Paving (Selective Accent Rings)
  // ---------------------------------------------------------------------------
  const plinthSize = res === 'hd' ? 512 : 384;
  const plinthS = plinthSize / 1024;
  const [pCan, pCtx] = makeCanvas(plinthSize, plinthSize);
  drawPlinthCompass(pCtx, plinthSize, plinthS, accent);

  const plinthMap = new THREE.CanvasTexture(pCan);
  plinthMap.colorSpace = THREE.SRGBColorSpace;
  plinthMap.anisotropy = 2;

  return {
    facadeMap,
    facadeEmissive,
    facadeBump,
    facadeRoughness,
    metalBrushRoughness,
    woodGrainMap,
    darkWoodPlatformMap,
    woodCrateMap,
    containerCorrugationBump,
    certificateMap,
    regOfficeCertMap,
    certificateBump,
    paperFiberBump,
    taxLedgerMap,
    calcScreenMap,
    laptopScreenMap,
    laptopBrowserBarMap,
    typingUrlMap,
    phoneScreenMap,
    digitalCardMap,
    whatsappIconMap,
    html5IconMap,
    css3IconMap,
    jsIconMap,
    seoIconMap,
    analyticsIconMap,
    storefrontSignMap,
    gstInvoiceMap,
    licencePermitMap,
    tradeLicenceMap,
    labourLicenceMap,
    approvedStampMap,
    stampShadowMap,
    trademarkCertMap,
    cargoLabelMap,
    kraftCardboardMap,
    swiggyTileMap,
    zomatoTileMap,
    onboardingPhoneMap,
    plinthMap,
    updatePlinth: (nextAccent: SceneAccentTokens) => {
      drawPlinthCompass(pCtx, plinthSize, plinthS, nextAccent);
      plinthMap.needsUpdate = true;
    },
    dispose: () => {
      facadeMap.dispose();
      facadeEmissive.dispose();
      facadeBump.dispose();
      facadeRoughness.dispose();
      metalBrushRoughness.dispose();
      woodGrainMap.dispose();
      darkWoodPlatformMap.dispose();
      woodCrateMap.dispose();
      containerCorrugationBump.dispose();
      certificateMap.dispose();
      regOfficeCertMap.dispose();
      certificateBump.dispose();
      paperFiberBump.dispose();
      taxLedgerMap.dispose();
      calcScreenMap.dispose();
      laptopScreenMap.dispose();
      laptopBrowserBarMap.dispose();
      typingUrlMap.dispose();
      phoneScreenMap.dispose();
      digitalCardMap.dispose();
      whatsappIconMap.dispose();
      html5IconMap.dispose();
      css3IconMap.dispose();
      jsIconMap.dispose();
      seoIconMap.dispose();
      analyticsIconMap.dispose();
      storefrontSignMap.dispose();
      gstInvoiceMap.dispose();
      licencePermitMap.dispose();
      tradeLicenceMap.dispose();
      labourLicenceMap.dispose();
      approvedStampMap.dispose();
      stampShadowMap.dispose();
      trademarkCertMap.dispose();
      cargoLabelMap.dispose();
      kraftCardboardMap.dispose();
      swiggyTileMap.dispose();
      zomatoTileMap.dispose();
      onboardingPhoneMap.dispose();
      plinthMap.dispose();
    },
  };
}
