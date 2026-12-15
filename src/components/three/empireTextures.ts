import * as THREE from 'three';
import { DEFAULT_THEME_ID, THEMES, type SceneAccentTokens } from '../../lib/config/themes';

export interface EmpireTextures {
  facadeMap: THREE.CanvasTexture;
  facadeEmissive: THREE.CanvasTexture;
  facadeBump: THREE.CanvasTexture;
  facadeRoughness: THREE.CanvasTexture;
  certificateMap: THREE.CanvasTexture;
  certificateBump: THREE.CanvasTexture;
  taxLedgerMap: THREE.CanvasTexture;
  calcScreenMap: THREE.CanvasTexture;
  laptopScreenMap: THREE.CanvasTexture;
  phoneScreenMap: THREE.CanvasTexture;
  storefrontSignMap: THREE.CanvasTexture;
  gstInvoiceMap: THREE.CanvasTexture;
  licencePermitMap: THREE.CanvasTexture;
  trademarkCertMap: THREE.CanvasTexture;
  cargoLabelMap: THREE.CanvasTexture;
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
  pCtx.fillStyle = '#091527';
  pCtx.fillRect(0, 0, size, size);
  const cxp = size / 2;
  const cyp = size / 2;

  // Platform highlight concentric rings (selective theme accent)
  pCtx.strokeStyle = hexToRgba(accent.ringPrimary, 0.38);
  pCtx.lineWidth = Math.max(1.5, 2.2 * s);
  [0.2, 0.31, 0.43, 0.47].forEach((rFrac) => {
    pCtx.beginPath();
    pCtx.arc(cxp, cyp, size * rFrac, 0, Math.PI * 2);
    pCtx.stroke();
  });

  // Subtle neutral radial paving seams
  pCtx.strokeStyle = 'rgba(130, 175, 226, 0.14)';
  pCtx.lineWidth = Math.max(1, 1.4 * s);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pCtx.beginPath();
    pCtx.moveTo(cxp + Math.cos(a) * size * 0.2, cyp + Math.sin(a) * size * 0.2);
    pCtx.lineTo(cxp + Math.cos(a) * size * 0.47, cyp + Math.sin(a) * size * 0.47);
    pCtx.stroke();
  }

  // Precision degree tick marks (selective theme accent)
  pCtx.strokeStyle = hexToRgba(accent.accentBright, 0.5);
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
  // 1. Architectural Curtain-Wall Glass Facade (Realistic Royal Gold Baseline)
  // ---------------------------------------------------------------------------
  const [fCan, fCtx] = makeCanvas(facadeSize, facadeSize);
  const [eCan, eCtx] = makeCanvas(facadeSize, facadeSize);
  const [bCan, bCtx] = makeCanvas(facadeSize, facadeSize);
  const [rCan, rCtx] = makeCanvas(facadeSize, facadeSize);

  fCtx.fillStyle = '#091526';
  fCtx.fillRect(0, 0, facadeSize, facadeSize);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, facadeSize, facadeSize);
  bCtx.fillStyle = '#D8D8D8';
  bCtx.fillRect(0, 0, facadeSize, facadeSize);
  rCtx.fillStyle = '#5C5C5C';
  rCtx.fillRect(0, 0, facadeSize, facadeSize);

  const cols = 8;
  const rows = 14;
  const cellW = facadeSize / cols;
  const cellH = facadeSize / rows;
  const mulX = cellW * 0.08;
  const mulY = cellH * 0.12;

  for (let r = 0; r < rows; r++) {
    const floorY = r * cellH;
    fCtx.fillStyle = '#0D1E36';
    fCtx.fillRect(0, floorY, facadeSize, cellH * 0.24);
    if (r % 4 === 0) {
      fCtx.fillStyle = '#8F7143';
      fCtx.fillRect(0, floorY + cellH * 0.06, facadeSize, Math.max(1, cellH * 0.05));
    }

    for (let c = 0; c < cols; c++) {
      const gx = c * cellW + mulX;
      const gy = floorY + cellH * 0.24 + mulY * 0.4;
      const gw = cellW - mulX * 2;
      const gh = cellH * 0.76 - mulY * 0.9;

      bCtx.fillStyle = '#404040';
      bCtx.fillRect(gx, gy, gw, gh);
      rCtx.fillStyle = '#181818';
      rCtx.fillRect(gx, gy, gw, gh);

      const glassGrad = fCtx.createLinearGradient(gx, gy, gx, gy + gh);
      glassGrad.addColorStop(0, '#1B3D68');
      glassGrad.addColorStop(0.45, '#122947');
      glassGrad.addColorStop(1, '#0A1A30');
      fCtx.fillStyle = glassGrad;
      fCtx.fillRect(gx, gy, gw, gh);

      const hash = ((r * 37 + c * 19 + (r % 3) * 11) % 23) / 23;
      if (hash > 0.46) {
        const isWarm = hash > 0.72;
        const alpha = 0.22 + (hash - 0.46) * 0.85;

        const roomGrad = eCtx.createLinearGradient(gx, gy, gx, gy + gh);
        if (isWarm) {
          roomGrad.addColorStop(0, `rgba(255, 224, 166, ${alpha})`);
          roomGrad.addColorStop(0.65, `rgba(214, 168, 94, ${alpha * 0.7})`);
          roomGrad.addColorStop(1, `rgba(92, 68, 34, ${alpha * 0.28})`);
        } else {
          roomGrad.addColorStop(0, `rgba(196, 226, 255, ${alpha * 0.72})`);
          roomGrad.addColorStop(0.7, `rgba(116, 168, 224, ${alpha * 0.45})`);
          roomGrad.addColorStop(1, `rgba(42, 74, 118, ${alpha * 0.2})`);
        }
        eCtx.fillStyle = roomGrad;
        eCtx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);

        eCtx.fillStyle = isWarm
          ? `rgba(255, 244, 214, ${Math.min(1, alpha * 1.15)})`
          : `rgba(224, 240, 255, ${Math.min(0.85, alpha * 0.9)})`;
        eCtx.fillRect(gx + gw * 0.16, gy + gh * 0.12, gw * 0.68, Math.max(1, gh * 0.14));

        fCtx.fillStyle = isWarm ? 'rgba(218, 178, 112, 0.55)' : 'rgba(130, 178, 228, 0.42)';
        fCtx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);
      }

      fCtx.fillStyle = 'rgba(10, 22, 38, 0.6)';
      fCtx.fillRect(gx + gw * 0.5, gy, Math.max(1, 1.5 * facadeS), gh);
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

  // ---------------------------------------------------------------------------
  // 3. Taxation & Financial Computation Ledger Paper Texture
  // ---------------------------------------------------------------------------
  const [lCan, lCtx] = makeCanvas(certW, certH);
  lCtx.fillStyle = '#F7F3E8';
  lCtx.fillRect(0, 0, certW, certH);
  drawPaperGrain(lCtx, certW, certH, 0.04);

  lCtx.fillStyle = '#0F233D';
  lCtx.fillRect(54 * s, 56 * s, certW - 108 * s, 118 * s);
  lCtx.fillStyle = '#E8CA8C';
  lCtx.font = `700 ${Math.round(28 * s)}px Georgia, serif`;
  lCtx.fillText('TAX & GST COMPUTATION', 88 * s, 112 * s);
  lCtx.fillStyle = '#A9B8C9';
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
      lCtx.fillStyle = 'rgba(201, 166, 107, 0.16)';
      lCtx.fillRect(68 * s, y - 42 * s, certW - 136 * s, 72 * s);
    }
    lCtx.strokeStyle = 'rgba(19, 43, 76, 0.14)';
    lCtx.lineWidth = 1.5 * s;
    lCtx.beginPath();
    lCtx.moveTo(68 * s, y + 30 * s);
    lCtx.lineTo(certW - 68 * s, y + 30 * s);
    lCtx.stroke();

    lCtx.textAlign = 'left';
    lCtx.fillStyle = highlight ? '#0D1E36' : '#334863';
    lCtx.font = `${highlight ? 700 : 500} ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    lCtx.fillText(label, 84 * s, y + 4 * s);

    lCtx.textAlign = 'right';
    lCtx.fillStyle = highlight ? '#79551F' : '#132B4C';
    lCtx.font = `700 ${Math.round(22 * s)}px monospace`;
    lCtx.fillText(amt, certW - 84 * s, y + 4 * s);
  });

  const barVals = [0.42, 0.58, 0.74, 0.92, 1.0];
  barVals.forEach((v, idx) => {
    const bx = 92 * s + idx * 82 * s;
    const bh = 160 * s * v;
    lCtx.fillStyle = idx === 4 ? '#C9A66B' : '#1D3E69';
    drawRoundRect(lCtx, bx, 1140 * s - bh, 52 * s, bh, 6 * s);
    lCtx.fill();
  });
  lCtx.textAlign = 'left';
  lCtx.fillStyle = '#536477';
  lCtx.font = `600 ${Math.round(16 * s)}px monospace`;
  lCtx.fillText('COMPLIANCE READINESS: 100%', 520 * s, 1040 * s);
  lCtx.fillText('ITR + GSTR-3B ALIGNED', 520 * s, 1076 * s);

  const taxLedgerMap = new THREE.CanvasTexture(lCan);
  taxLedgerMap.colorSpace = THREE.SRGBColorSpace;
  taxLedgerMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 4. Financial Calculator LCD Display Texture
  // ---------------------------------------------------------------------------
  const calcW = Math.round(512 * s);
  const calcH = Math.round(220 * s);
  const [csCan, csCtx] = makeCanvas(calcW, calcH);
  const lcdGrad = csCtx.createLinearGradient(0, 0, 0, calcH);
  lcdGrad.addColorStop(0, '#102235');
  lcdGrad.addColorStop(1, '#091624');
  csCtx.fillStyle = lcdGrad;
  csCtx.fillRect(0, 0, calcW, calcH);

  csCtx.strokeStyle = 'rgba(136, 186, 232, 0.06)';
  csCtx.lineWidth = 1;
  for (let y = 0; y < calcH; y += Math.max(3, Math.round(6 * s))) {
    csCtx.beginPath();
    csCtx.moveTo(0, y);
    csCtx.lineTo(calcW, y);
    csCtx.stroke();
  }

  csCtx.fillStyle = '#82B4EC';
  csCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  csCtx.textAlign = 'left';
  csCtx.fillText('GST 18%  •  TAX CALC', 24 * s, 44 * s);

  csCtx.fillStyle = '#E8CA8C';
  csCtx.font = `700 ${Math.round(56 * s)}px monospace`;
  csCtx.textAlign = 'right';
  csCtx.fillText('18,45,000', calcW - 24 * s, 128 * s);

  csCtx.fillStyle = '#9BC2EB';
  csCtx.font = `600 ${Math.round(20 * s)}px monospace`;
  csCtx.fillText('NET TAX: 2,14,200.00', calcW - 24 * s, 182 * s);

  const calcScreenMap = new THREE.CanvasTexture(csCan);
  calcScreenMap.colorSpace = THREE.SRGBColorSpace;
  calcScreenMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 5. Executive Laptop Website UI Texture (Browser + Responsive Landing Page)
  // ---------------------------------------------------------------------------
  const lapW = size;
  const lapH = Math.round(size * 0.625);
  const [lpCan, lpCtx] = makeCanvas(lapW, lapH);

  lpCtx.fillStyle = '#071323';
  lpCtx.fillRect(0, 0, lapW, lapH);

  // Browser Top Bar + Address Pill
  lpCtx.fillStyle = '#0C1E36';
  lpCtx.fillRect(0, 0, lapW, lapH * 0.125);
  ['#E26D5A', '#E8CA8C', '#4ADE80'].forEach((dotColor, idx) => {
    lpCtx.fillStyle = dotColor;
    lpCtx.beginPath();
    lpCtx.arc(lapW * (0.032 + idx * 0.022), lapH * 0.062, 6.5 * s, 0, Math.PI * 2);
    lpCtx.fill();
  });
  lpCtx.fillStyle = '#071323';
  drawRoundRect(lpCtx, lapW * 0.14, lapH * 0.028, lapW * 0.48, lapH * 0.068, 12 * s);
  lpCtx.fill();
  lpCtx.strokeStyle = 'rgba(201, 166, 107, 0.32)';
  lpCtx.lineWidth = 1.2 * s;
  lpCtx.stroke();
  lpCtx.fillStyle = '#E8CA8C';
  lpCtx.font = `600 ${Math.round(14 * s)}px monospace`;
  lpCtx.textAlign = 'left';
  lpCtx.fillText('https://yourbusiness.in', lapW * 0.165, lapH * 0.072);

  // Nav pills
  for (let i = 0; i < 3; i++) {
    lpCtx.fillStyle = 'rgba(169, 184, 201, 0.22)';
    drawRoundRect(lpCtx, lapW * (0.66 + i * 0.095), lapH * 0.044, lapW * 0.075, lapH * 0.034, 6 * s);
    lpCtx.fill();
  }

  // Hero Banner Section inside Website UI
  const heroX = lapW * 0.045;
  const heroY = lapH * 0.165;
  const heroW = lapW * 0.91;
  const heroH = lapH * 0.41;
  const heroGrad = lpCtx.createLinearGradient(heroX, heroY, heroX + heroW, heroY + heroH);
  heroGrad.addColorStop(0, '#0F2746');
  heroGrad.addColorStop(1, '#091A30');
  lpCtx.fillStyle = heroGrad;
  drawRoundRect(lpCtx, heroX, heroY, heroW, heroH, 16 * s);
  lpCtx.fill();
  lpCtx.strokeStyle = 'rgba(201, 166, 107, 0.38)';
  lpCtx.lineWidth = 1.6 * s;
  lpCtx.stroke();

  lpCtx.fillStyle = '#E8CA8C';
  lpCtx.font = `700 ${Math.round(13 * s)}px monospace`;
  lpCtx.fillText('WEBSITE UI • CONVERSION READY', heroX + 26 * s, heroY + 38 * s);

  lpCtx.fillStyle = '#F7F5EF';
  lpCtx.font = `700 ${Math.round(32 * s)}px Georgia, serif`;
  lpCtx.fillText('Grow Your Brand Online', heroX + 26 * s, heroY + 84 * s);

  lpCtx.fillStyle = '#A9B8C9';
  lpCtx.font = `400 ${Math.round(16 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.fillText('Fast mobile-first storefront, SEO & instant WhatsApp leads', heroX + 26 * s, heroY + 118 * s);

  // Gold CTA Button
  lpCtx.fillStyle = '#C9A66B';
  drawRoundRect(lpCtx, heroX + 26 * s, heroY + 140 * s, 210 * s, 40 * s, 10 * s);
  lpCtx.fill();
  lpCtx.fillStyle = '#07111F';
  lpCtx.font = `700 ${Math.round(15 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.fillText('BOOK CONSULTATION', heroX + 46 * s, heroY + 165 * s);

  // Right Hero Mini Graphic Preview Box
  lpCtx.fillStyle = '#09172B';
  drawRoundRect(lpCtx, heroX + heroW * 0.64, heroY + 24 * s, heroW * 0.32, heroH - 48 * s, 12 * s);
  lpCtx.fill();
  lpCtx.strokeStyle = 'rgba(201, 166, 107, 0.45)';
  lpCtx.stroke();
  const uiBars = [0.45, 0.68, 0.86, 1.0];
  uiBars.forEach((v, idx) => {
    const bx = heroX + heroW * 0.675 + idx * 46 * s;
    const bh = 95 * s * v;
    lpCtx.fillStyle = idx === 3 ? '#E8CA8C' : '#28568E';
    drawRoundRect(lpCtx, bx, heroY + heroH - 42 * s - bh, 30 * s, bh, 5 * s);
    lpCtx.fill();
  });

  // 3 Feature Cards along Bottom of Website UI
  const uiCards = [
    ['WEB DESIGN', 'Custom UI / UX', 'LIVE'],
    ['MOBILE FIRST', '99 Speed Score', 'FAST'],
    ['ENQUIRIES', 'WhatsApp Ready', '24/7'],
  ];
  uiCards.forEach(([tag, title, badge], i) => {
    const kx = lapW * (0.045 + i * 0.312);
    const ky = lapH * 0.625;
    const kw = lapW * 0.286;
    const kh = lapH * 0.30;
    lpCtx.fillStyle = '#0E2542';
    drawRoundRect(lpCtx, kx, ky, kw, kh, 14 * s);
    lpCtx.fill();
    lpCtx.strokeStyle = 'rgba(201, 166, 107, 0.28)';
    lpCtx.lineWidth = 1.5 * s;
    lpCtx.stroke();

    lpCtx.fillStyle = '#8FA7C4';
    lpCtx.font = `700 ${Math.round(13 * s)}px monospace`;
    lpCtx.fillText(tag, kx + 18 * s, ky + 34 * s);

    lpCtx.fillStyle = '#F7F5EF';
    lpCtx.font = `700 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    lpCtx.fillText(title, kx + 18 * s, ky + 76 * s);

    lpCtx.fillStyle = '#E8CA8C';
    lpCtx.font = `700 ${Math.round(14 * s)}px monospace`;
    lpCtx.fillText(badge, kx + 18 * s, ky + 114 * s);
  });

  const laptopScreenMap = new THREE.CanvasTexture(lpCan);
  laptopScreenMap.colorSpace = THREE.SRGBColorSpace;
  laptopScreenMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6. Companion Mobile Website Screen Texture
  // ---------------------------------------------------------------------------
  const phW = Math.round(size * 0.5);
  const phH = size;
  const [phCan, phCtx] = makeCanvas(phW, phH);

  phCtx.fillStyle = '#071324';
  phCtx.fillRect(0, 0, phW, phH);

  // Dynamic Island & Mobile Browser Header
  phCtx.fillStyle = '#02060D';
  drawRoundRect(phCtx, phW * 0.32, 22 * s, phW * 0.36, 26 * s, 13 * s);
  phCtx.fill();

  phCtx.fillStyle = '#0D213B';
  drawRoundRect(phCtx, 32 * s, 72 * s, phW - 64 * s, 54 * s, 14 * s);
  phCtx.fill();
  phCtx.fillStyle = '#E8CA8C';
  phCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  phCtx.textAlign = 'left';
  phCtx.fillText('yourbusiness.in', 52 * s, 106 * s);

  phCtx.fillStyle = '#102746';
  drawRoundRect(phCtx, 32 * s, 148 * s, phW - 64 * s, 290 * s, 22 * s);
  phCtx.fill();
  phCtx.strokeStyle = 'rgba(201, 166, 107, 0.42)';
  phCtx.lineWidth = 2 * s;
  phCtx.stroke();

  phCtx.fillStyle = '#E8CA8C';
  phCtx.font = `700 ${Math.round(16 * s)}px monospace`;
  phCtx.fillText('MOBILE WEB UI', 56 * s, 196 * s);
  phCtx.fillStyle = '#F7F5EF';
  phCtx.font = `700 ${Math.round(38 * s)}px Georgia, serif`;
  phCtx.fillText('Brand', 56 * s, 256 * s);
  phCtx.fillText('Storefront', 56 * s, 302 * s);
  phCtx.fillStyle = '#9BC2EB';
  phCtx.font = `600 ${Math.round(19 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.fillText('Responsive • Fast • SEO', 56 * s, 354 * s);

  // Two mini UI block cards
  [0, 1].forEach((col) => {
    const bx = 32 * s + col * ((phW - 80 * s) * 0.5 + 16 * s);
    const bw = (phW - 80 * s) * 0.5;
    phCtx.fillStyle = '#0E2440';
    drawRoundRect(phCtx, bx, 468 * s, bw, 175 * s, 18 * s);
    phCtx.fill();
    phCtx.fillStyle = '#C9A66B';
    drawRoundRect(phCtx, bx + 20 * s, 496 * s, 44 * s, 44 * s, 10 * s);
    phCtx.fill();
    phCtx.fillStyle = '#F7F5EF';
    phCtx.font = `700 ${Math.round(18 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    phCtx.fillText(col === 0 ? '99%' : '24/7', bx + 20 * s, 576 * s);
    phCtx.fillStyle = '#8FA7C4';
    phCtx.font = `600 ${Math.round(14 * s)}px monospace`;
    phCtx.fillText(col === 0 ? 'SPEED' : 'LEADS', bx + 20 * s, 608 * s);
  });

  phCtx.fillStyle = '#C9A66B';
  drawRoundRect(phCtx, 36 * s, 825 * s, phW - 72 * s, 86 * s, 22 * s);
  phCtx.fill();
  phCtx.fillStyle = '#07111F';
  phCtx.font = `700 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.textAlign = 'center';
  phCtx.fillText('LAUNCH WEBSITE', phW * 0.5, 876 * s);

  const phoneScreenMap = new THREE.CanvasTexture(phCan);
  phoneScreenMap.colorSpace = THREE.SRGBColorSpace;
  phoneScreenMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 6B. Storefront Signage & Registered Office Plaque Texture (Stage 01)
  // ---------------------------------------------------------------------------
  const signW = Math.round(512 * s);
  const signH = Math.round(160 * s);
  const [sgCan, sgCtx] = makeCanvas(signW, signH);
  sgCtx.fillStyle = '#0A1A30';
  sgCtx.fillRect(0, 0, signW, signH);
  sgCtx.strokeStyle = '#E8CA8C';
  sgCtx.lineWidth = Math.max(2, 5 * s);
  sgCtx.strokeRect(8 * s, 8 * s, signW - 16 * s, signH - 16 * s);
  sgCtx.fillStyle = '#E8CA8C';
  sgCtx.textAlign = 'center';
  sgCtx.font = `700 ${Math.round(30 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  sgCtx.fillText('REGISTERED OFFICE', signW * 0.5, 68 * s);
  sgCtx.fillStyle = '#9BC2EB';
  sgCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  sgCtx.fillText('FIRM • COMPANY • MSME • SHOP', signW * 0.5, 112 * s);
  const storefrontSignMap = new THREE.CanvasTexture(sgCan);
  storefrontSignMap.colorSpace = THREE.SRGBColorSpace;
  storefrontSignMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 6C. GST Tax Invoice Paper Texture (Stage 02)
  // ---------------------------------------------------------------------------
  const docW = Math.round(512 * s);
  const docH = Math.round(640 * s);
  const [giCan, giCtx] = makeCanvas(docW, docH);
  giCtx.fillStyle = '#FBF8EF';
  giCtx.fillRect(0, 0, docW, docH);
  drawPaperGrain(giCtx, docW, docH, 0.04);

  giCtx.fillStyle = '#0F243E';
  giCtx.fillRect(28 * s, 28 * s, docW - 56 * s, 88 * s);
  giCtx.fillStyle = '#E8CA8C';
  giCtx.textAlign = 'left';
  giCtx.font = `700 ${Math.round(28 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  giCtx.fillText('GST TAX INVOICE', 46 * s, 74 * s);
  giCtx.fillStyle = '#9BC2EB';
  giCtx.font = `700 ${Math.round(14 * s)}px monospace`;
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
      giCtx.fillStyle = 'rgba(201, 166, 107, 0.2)';
      giCtx.fillRect(34 * s, ry - 28 * s, docW - 68 * s, 48 * s);
    }
    giCtx.textAlign = 'left';
    giCtx.fillStyle = idx === 3 ? '#0F243E' : '#334863';
    giCtx.font = `${idx === 3 ? 700 : 600} ${Math.round(18 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    giCtx.fillText(k, 46 * s, ry + 4 * s);
    giCtx.textAlign = 'right';
    giCtx.fillStyle = idx === 3 ? '#79551F' : '#132B4C';
    giCtx.font = `700 ${Math.round(18 * s)}px monospace`;
    giCtx.fillText(v, docW - 46 * s, ry + 4 * s);
  });

  // Circular GST Compliant Stamp on Invoice
  giCtx.save();
  giCtx.translate(docW * 0.72, docH * 0.78);
  giCtx.rotate(-0.18);
  giCtx.strokeStyle = '#0F766E';
  giCtx.lineWidth = 4 * s;
  giCtx.beginPath();
  giCtx.arc(0, 0, 56 * s, 0, Math.PI * 2);
  giCtx.stroke();
  giCtx.textAlign = 'center';
  giCtx.fillStyle = '#0F766E';
  giCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  giCtx.fillText('GSTR FILED', 0, -4 * s);
  giCtx.font = `700 ${Math.round(14 * s)}px monospace`;
  giCtx.fillText('VERIFIED ✓', 0, 18 * s);
  giCtx.restore();

  const gstInvoiceMap = new THREE.CanvasTexture(giCan);
  gstInvoiceMap.colorSpace = THREE.SRGBColorSpace;
  gstInvoiceMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6D. Official Licence & Permit Document Texture (Stage 03)
  // ---------------------------------------------------------------------------
  const [lpDocCan, lpDocCtx] = makeCanvas(docW, docH);
  lpDocCtx.fillStyle = '#F7F9FC';
  lpDocCtx.fillRect(0, 0, docW, docH);
  drawPaperGrain(lpDocCtx, docW, docH, 0.035);

  lpDocCtx.strokeStyle = '#132B4C';
  lpDocCtx.lineWidth = 5 * s;
  lpDocCtx.strokeRect(18 * s, 18 * s, docW - 36 * s, docH - 36 * s);
  lpDocCtx.strokeStyle = '#C9A66B';
  lpDocCtx.lineWidth = 2.5 * s;
  lpDocCtx.strokeRect(26 * s, 26 * s, docW - 52 * s, docH - 52 * s);

  lpDocCtx.fillStyle = '#0F243E';
  lpDocCtx.fillRect(36 * s, 38 * s, docW - 72 * s, 96 * s);
  lpDocCtx.fillStyle = '#C9A66B';
  lpDocCtx.fillRect(36 * s, 128 * s, docW - 72 * s, 6 * s);

  lpDocCtx.textAlign = 'center';
  lpDocCtx.fillStyle = '#FFFFFF';
  lpDocCtx.font = `700 ${Math.round(26 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpDocCtx.fillText('LICENCE & PERMIT', docW * 0.5, 82 * s);
  lpDocCtx.fillStyle = '#E8CA8C';
  lpDocCtx.font = `700 ${Math.round(14 * s)}px monospace`;
  lpDocCtx.fillText('FSSAI • MUNICIPAL TRADE • LABOUR', docW * 0.5, 112 * s);

  lpDocCtx.fillStyle = '#E8F0FA';
  drawRoundRect(lpDocCtx, 64 * s, 162 * s, docW - 128 * s, 44 * s, 10 * s);
  lpDocCtx.fill();
  lpDocCtx.fillStyle = '#10243E';
  lpDocCtx.font = `700 ${Math.round(17 * s)}px monospace`;
  lpDocCtx.fillText('PERMIT NO: LIC-2026-0482', docW * 0.5, 190 * s);

  [245, 305, 365].forEach((yPos, idx) => {
    const cy = yPos * s;
    lpDocCtx.fillStyle = 'rgba(201, 166, 107, 0.25)';
    lpDocCtx.beginPath();
    lpDocCtx.arc(76 * s, cy, 14 * s, 0, Math.PI * 2);
    lpDocCtx.fill();
    lpDocCtx.strokeStyle = '#0F243E';
    lpDocCtx.lineWidth = 3 * s;
    lpDocCtx.beginPath();
    lpDocCtx.moveTo(69 * s, cy);
    lpDocCtx.lineTo(74 * s, cy + 5 * s);
    lpDocCtx.lineTo(84 * s, cy - 6 * s);
    lpDocCtx.stroke();

    lpDocCtx.textAlign = 'left';
    lpDocCtx.fillStyle = '#1E385B';
    lpDocCtx.font = `600 ${Math.round(17 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    const labels = ['Premises & Safety Verified', 'Municipal Trade Clearance', 'Statutory Permit Active'];
    lpDocCtx.fillText(labels[idx], 108 * s, cy + 6 * s);
  });

  // Bold "APPROVED" Stamp Impression on Bottom-Right
  lpDocCtx.save();
  lpDocCtx.translate(docW * 0.68, docH * 0.79);
  lpDocCtx.rotate(-0.2);
  lpDocCtx.strokeStyle = '#0F766E';
  lpDocCtx.lineWidth = 5 * s;
  drawRoundRect(lpDocCtx, -88 * s, -34 * s, 176 * s, 68 * s, 12 * s);
  lpDocCtx.stroke();
  lpDocCtx.fillStyle = 'rgba(15, 118, 110, 0.1)';
  lpDocCtx.fill();
  lpDocCtx.textAlign = 'center';
  lpDocCtx.fillStyle = '#0F766E';
  lpDocCtx.font = `800 ${Math.round(25 * s)}px monospace`;
  lpDocCtx.fillText('APPROVED', 0, 9 * s);
  lpDocCtx.restore();

  const licencePermitMap = new THREE.CanvasTexture(lpDocCan);
  licencePermitMap.colorSpace = THREE.SRGBColorSpace;
  licencePermitMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6E. Trademark Certificate Texture (Stage 04)
  // ---------------------------------------------------------------------------
  const [tmCan, tmCtx] = makeCanvas(docW, docH);
  tmCtx.fillStyle = '#F7F1E2';
  tmCtx.fillRect(0, 0, docW, docH);
  drawPaperGrain(tmCtx, docW, docH, 0.045);

  tmCtx.strokeStyle = '#B8924E';
  tmCtx.lineWidth = 6 * s;
  tmCtx.strokeRect(20 * s, 20 * s, docW - 40 * s, docH - 40 * s);
  tmCtx.strokeStyle = '#132B4C';
  tmCtx.lineWidth = 2 * s;
  tmCtx.strokeRect(32 * s, 32 * s, docW - 64 * s, docH - 64 * s);

  tmCtx.textAlign = 'center';
  tmCtx.fillStyle = '#10243E';
  tmCtx.font = `700 ${Math.round(16 * s)}px monospace`;
  tmCtx.fillText('INTELLECTUAL PROPERTY • INDIA', docW * 0.5, 86 * s);

  tmCtx.fillStyle = '#0D1E36';
  tmCtx.font = `700 ${Math.round(32 * s)}px Georgia, serif`;
  tmCtx.fillText('TRADEMARK', docW * 0.5, 138 * s);
  tmCtx.fillText('CERTIFICATE', docW * 0.5, 178 * s);

  tmCtx.fillStyle = '#10243E';
  tmCtx.beginPath();
  tmCtx.arc(docW * 0.5, 290 * s, 66 * s, 0, Math.PI * 2);
  tmCtx.fill();
  tmCtx.strokeStyle = '#E8CA8C';
  tmCtx.lineWidth = 5 * s;
  tmCtx.stroke();
  tmCtx.fillStyle = '#E8CA8C';
  tmCtx.font = `800 ${Math.round(54 * s)}px Georgia, serif`;
  tmCtx.fillText('®', docW * 0.5, 310 * s);

  tmCtx.fillStyle = '#79551F';
  tmCtx.font = `700 ${Math.round(19 * s)}px monospace`;
  tmCtx.fillText('BRAND NAME & LOGO PROTECTED', docW * 0.5, 412 * s);
  tmCtx.fillStyle = '#334863';
  tmCtx.font = `600 ${Math.round(16 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  tmCtx.fillText('CLASS 35 • CLASS 42 • TM-A FILED', docW * 0.5, 452 * s);

  const trademarkCertMap = new THREE.CanvasTexture(tmCan);
  trademarkCertMap.colorSpace = THREE.SRGBColorSpace;
  trademarkCertMap.anisotropy = anisoMain;

  // ---------------------------------------------------------------------------
  // 6F. Shipping Container & Cargo Crate Marking Texture (Stage 05)
  // ---------------------------------------------------------------------------
  const cgW = Math.round(384 * s);
  const cgH = Math.round(256 * s);
  const [cgCan, cgCtx] = makeCanvas(cgW, cgH);
  cgCtx.fillStyle = '#112947';
  cgCtx.fillRect(0, 0, cgW, cgH);
  cgCtx.strokeStyle = '#E8CA8C';
  cgCtx.lineWidth = Math.max(2, 4 * s);
  cgCtx.strokeRect(10 * s, 10 * s, cgW - 20 * s, cgH - 20 * s);
  cgCtx.fillStyle = '#E8CA8C';
  cgCtx.textAlign = 'center';
  cgCtx.font = `800 ${Math.round(42 * s)}px monospace`;
  cgCtx.fillText('IEC • CARGO', cgW * 0.5, 114 * s);
  cgCtx.fillStyle = '#F7F5EF';
  cgCtx.font = `700 ${Math.round(20 * s)}px monospace`;
  cgCtx.fillText('IMPORT ⇄ EXPORT', cgW * 0.5, 162 * s);
  cgCtx.fillStyle = '#9BC2EB';
  cgCtx.font = `600 ${Math.round(14 * s)}px monospace`;
  cgCtx.fillText('DGFT REGISTERED SHIPPER', cgW * 0.5, 204 * s);

  const cargoLabelMap = new THREE.CanvasTexture(cgCan);
  cargoLabelMap.colorSpace = THREE.SRGBColorSpace;
  cargoLabelMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 6G. Swiggy & Zomato Floating App Icon Tiles + Onboarding Phone UI (Stage 06)
  // ---------------------------------------------------------------------------
  const tileSize = Math.round(256 * s);
  const [swCan, swCtx] = makeCanvas(tileSize, tileSize);
  const swGrad = swCtx.createLinearGradient(0, 0, tileSize, tileSize);
  swGrad.addColorStop(0, '#FF912E');
  swGrad.addColorStop(1, '#EA6A0A');
  swCtx.fillStyle = swGrad;
  swCtx.fillRect(0, 0, tileSize, tileSize);
  // Crisp white location-pin / food-drop emblem
  swCtx.fillStyle = '#FFFFFF';
  swCtx.beginPath();
  swCtx.arc(tileSize * 0.5, tileSize * 0.39, tileSize * 0.2, Math.PI, 0);
  swCtx.quadraticCurveTo(tileSize * 0.7, tileSize * 0.56, tileSize * 0.5, tileSize * 0.75);
  swCtx.quadraticCurveTo(tileSize * 0.3, tileSize * 0.56, tileSize * 0.5, tileSize * 0.39);
  swCtx.fill();
  swCtx.fillStyle = '#FC8019';
  swCtx.beginPath();
  swCtx.arc(tileSize * 0.5, tileSize * 0.39, tileSize * 0.075, 0, Math.PI * 2);
  swCtx.fill();
  swCtx.fillStyle = '#FFFFFF';
  swCtx.textAlign = 'center';
  swCtx.font = `800 ${Math.round(28 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  swCtx.fillText('SWIGGY', tileSize * 0.5, tileSize * 0.89);

  const swiggyTileMap = new THREE.CanvasTexture(swCan);
  swiggyTileMap.colorSpace = THREE.SRGBColorSpace;
  swiggyTileMap.anisotropy = 2;

  const [zmCan, zmCtx] = makeCanvas(tileSize, tileSize);
  const zmGrad = zmCtx.createLinearGradient(0, 0, tileSize, tileSize);
  zmGrad.addColorStop(0, '#F04754');
  zmGrad.addColorStop(1, '#CB202D');
  zmCtx.fillStyle = zmGrad;
  zmCtx.fillRect(0, 0, tileSize, tileSize);
  // Crisp bold Zomato medallion + wordmark
  zmCtx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  zmCtx.lineWidth = Math.max(2, 4 * s);
  zmCtx.beginPath();
  zmCtx.arc(tileSize * 0.5, tileSize * 0.42, tileSize * 0.25, 0, Math.PI * 2);
  zmCtx.stroke();
  zmCtx.fillStyle = '#FFFFFF';
  zmCtx.textAlign = 'center';
  zmCtx.font = `italic 900 ${Math.round(78 * s)}px Georgia, serif`;
  zmCtx.fillText('Z', tileSize * 0.5, tileSize * 0.52);
  zmCtx.font = `italic 800 ${Math.round(30 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  zmCtx.fillText('zomato', tileSize * 0.5, tileSize * 0.88);

  const zomatoTileMap = new THREE.CanvasTexture(zmCan);
  zomatoTileMap.colorSpace = THREE.SRGBColorSpace;
  zomatoTileMap.anisotropy = 2;

  // Onboarding Phone UI Texture
  const [obCan, obCtx] = makeCanvas(phW, phH);
  obCtx.fillStyle = '#071324';
  obCtx.fillRect(0, 0, phW, phH);
  obCtx.fillStyle = '#02060D';
  drawRoundRect(obCtx, phW * 0.32, 22 * s, phW * 0.36, 26 * s, 13 * s);
  obCtx.fill();

  obCtx.textAlign = 'left';
  obCtx.fillStyle = '#E8CA8C';
  obCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  obCtx.fillText('PARTNER ONBOARDING', 36 * s, 108 * s);

  // Swiggy Partner Row Card
  obCtx.fillStyle = '#112744';
  drawRoundRect(obCtx, 32 * s, 140 * s, phW - 64 * s, 175 * s, 20 * s);
  obCtx.fill();
  obCtx.strokeStyle = '#FC8019';
  obCtx.lineWidth = 3 * s;
  obCtx.stroke();
  obCtx.fillStyle = '#FC8019';
  drawRoundRect(obCtx, 52 * s, 166 * s, 68 * s, 68 * s, 16 * s);
  obCtx.fill();
  obCtx.fillStyle = '#FFFFFF';
  obCtx.font = `800 ${Math.round(34 * s)}px sans-serif`;
  obCtx.textAlign = 'center';
  obCtx.fillText('S', 86 * s, 212 * s);
  obCtx.textAlign = 'left';
  obCtx.fillStyle = '#F7F5EF';
  obCtx.font = `700 ${Math.round(26 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.fillText('Swiggy Partner', 138 * s, 198 * s);
  obCtx.fillStyle = '#4ADE80';
  obCtx.font = `700 ${Math.round(17 * s)}px monospace`;
  obCtx.fillText('FSSAI & MENU ✓', 138 * s, 232 * s);
  obCtx.fillStyle = '#9BC2EB';
  obCtx.font = `600 ${Math.round(16 * s)}px sans-serif`;
  obCtx.fillText('Outlet KYC Approved', 54 * s, 286 * s);

  // Zomato Partner Row Card
  obCtx.fillStyle = '#112744';
  drawRoundRect(obCtx, 32 * s, 344 * s, phW - 64 * s, 175 * s, 20 * s);
  obCtx.fill();
  obCtx.strokeStyle = '#E23744';
  obCtx.lineWidth = 3 * s;
  obCtx.stroke();
  obCtx.fillStyle = '#E23744';
  drawRoundRect(obCtx, 52 * s, 370 * s, 68 * s, 68 * s, 16 * s);
  obCtx.fill();
  obCtx.fillStyle = '#FFFFFF';
  obCtx.font = `italic 900 ${Math.round(36 * s)}px Georgia, serif`;
  obCtx.textAlign = 'center';
  obCtx.fillText('Z', 86 * s, 417 * s);
  obCtx.textAlign = 'left';
  obCtx.fillStyle = '#F7F5EF';
  obCtx.font = `700 ${Math.round(26 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.fillText('Zomato Partner', 138 * s, 402 * s);
  obCtx.fillStyle = '#4ADE80';
  obCtx.font = `700 ${Math.round(17 * s)}px monospace`;
  obCtx.fillText('LISTING ACTIVE ✓', 138 * s, 436 * s);
  obCtx.fillStyle = '#9BC2EB';
  obCtx.font = `600 ${Math.round(16 * s)}px sans-serif`;
  obCtx.fillText('GST & Bank Linked', 54 * s, 490 * s);

  // Checklist progress bar
  obCtx.fillStyle = '#0E2440';
  drawRoundRect(obCtx, 32 * s, 554 * s, phW - 64 * s, 190 * s, 20 * s);
  obCtx.fill();
  obCtx.fillStyle = '#E8CA8C';
  obCtx.font = `700 ${Math.round(18 * s)}px monospace`;
  obCtx.fillText('ONBOARDING: 100%', 54 * s, 604 * s);
  obCtx.fillStyle = '#18365D';
  drawRoundRect(obCtx, 54 * s, 630 * s, phW - 108 * s, 22 * s, 11 * s);
  obCtx.fill();
  obCtx.fillStyle = '#C9A66B';
  drawRoundRect(obCtx, 54 * s, 630 * s, phW - 108 * s, 22 * s, 11 * s);
  obCtx.fill();
  obCtx.fillStyle = '#9BC2EB';
  obCtx.font = `600 ${Math.round(17 * s)}px sans-serif`;
  obCtx.fillText('Ready for Live Orders', 54 * s, 696 * s);

  obCtx.fillStyle = '#C9A66B';
  drawRoundRect(obCtx, 36 * s, 825 * s, phW - 72 * s, 86 * s, 22 * s);
  obCtx.fill();
  obCtx.fillStyle = '#07111F';
  obCtx.font = `700 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  obCtx.textAlign = 'center';
  obCtx.fillText('GO LIVE ON APPS', phW * 0.5, 876 * s);

  const onboardingPhoneMap = new THREE.CanvasTexture(obCan);
  onboardingPhoneMap.colorSpace = THREE.SRGBColorSpace;
  onboardingPhoneMap.anisotropy = 2;

  // ---------------------------------------------------------------------------
  // 7. Architectural Obsidian Plinth Compass Paving (Selective Accent Rings)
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
    certificateMap,
    certificateBump,
    taxLedgerMap,
    calcScreenMap,
    laptopScreenMap,
    phoneScreenMap,
    storefrontSignMap,
    gstInvoiceMap,
    licencePermitMap,
    trademarkCertMap,
    cargoLabelMap,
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
      certificateMap.dispose();
      certificateBump.dispose();
      taxLedgerMap.dispose();
      calcScreenMap.dispose();
      laptopScreenMap.dispose();
      phoneScreenMap.dispose();
      storefrontSignMap.dispose();
      gstInvoiceMap.dispose();
      licencePermitMap.dispose();
      trademarkCertMap.dispose();
      cargoLabelMap.dispose();
      swiggyTileMap.dispose();
      zomatoTileMap.dispose();
      onboardingPhoneMap.dispose();
      plinthMap.dispose();
    },
  };
}
