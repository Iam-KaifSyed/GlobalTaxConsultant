import * as THREE from 'three';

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
  plinthMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function drawPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.04) {
  ctx.save();
  for (let i = 0; i < 2400; i++) {
    const x = ((i * 7919) % 1000) * 0.001 * w;
    const y = ((i * 6271) % 1000) * 0.001 * h;
    const len = 1 + ((i * 17) % 3);
    ctx.fillStyle = i % 2 === 0 ? `rgba(120, 98, 66, ${alpha})` : `rgba(255, 255, 255, ${alpha * 1.4})`;
    ctx.fillRect(x, y, len, 1);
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

export function createEmpireTextures(res: 'hd' | 'sd' = 'hd'): EmpireTextures {
  const size = res === 'hd' ? 1024 : 512;
  const s = size / 1024;

  // ---------------------------------------------------------------------------
  // 1. Architectural Curtain-Wall Glass Facade (Color, Emissive, Bump, Roughness)
  // ---------------------------------------------------------------------------
  const [fCan, fCtx] = makeCanvas(size, size);
  const [eCan, eCtx] = makeCanvas(size, size);
  const [bCan, bCtx] = makeCanvas(size, size);
  const [rCan, rCtx] = makeCanvas(size, size);

  // Dark anodized spandrel & structural frame base
  fCtx.fillStyle = '#091526';
  fCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);
  // Mullions raised slightly above recessed glass
  bCtx.fillStyle = '#D8D8D8';
  bCtx.fillRect(0, 0, size, size);
  // Frame satin roughness ~0.36
  rCtx.fillStyle = '#5C5C5C';
  rCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 14;
  const cellW = size / cols;
  const cellH = size / rows;
  const mulX = cellW * 0.08;
  const mulY = cellH * 0.12;

  for (let r = 0; r < rows; r++) {
    // Structural spandrel beam per floor
    const floorY = r * cellH;
    fCtx.fillStyle = '#0D1E36';
    fCtx.fillRect(0, floorY, size, cellH * 0.24);
    // Subtle champagne architectural trim strip every 4th floor
    if (r % 4 === 0) {
      fCtx.fillStyle = '#8F7143';
      fCtx.fillRect(0, floorY + cellH * 0.06, size, Math.max(1, cellH * 0.05));
    }

    for (let c = 0; c < cols; c++) {
      const gx = c * cellW + mulX;
      const gy = floorY + cellH * 0.24 + mulY * 0.4;
      const gw = cellW - mulX * 2;
      const gh = cellH * 0.76 - mulY * 0.9;

      // Recessed glass pane in bump & glossy mirror-like glass in roughness
      bCtx.fillStyle = '#404040';
      bCtx.fillRect(gx, gy, gw, gh);
      rCtx.fillStyle = '#181818'; // ~0.09 roughness for crisp curtain-wall reflection
      rCtx.fillRect(gx, gy, gw, gh);

      // Subtle architectural sky reflection gradient on each pane
      const glassGrad = fCtx.createLinearGradient(gx, gy, gx, gy + gh);
      glassGrad.addColorStop(0, '#1B3D68');
      glassGrad.addColorStop(0.45, '#122947');
      glassGrad.addColorStop(1, '#0A1A30');
      fCtx.fillStyle = glassGrad;
      fCtx.fillRect(gx, gy, gw, gh);

      // Subtle interior partition / warm & cool executive suite lighting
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

        // Subtle interior ceiling fixture bar
        eCtx.fillStyle = isWarm
          ? `rgba(255, 244, 214, ${Math.min(1, alpha * 1.15)})`
          : `rgba(224, 240, 255, ${Math.min(0.85, alpha * 0.9)})`;
        eCtx.fillRect(gx + gw * 0.16, gy + gh * 0.12, gw * 0.68, Math.max(1, gh * 0.14));

        fCtx.fillStyle = isWarm ? 'rgba(218, 178, 112, 0.55)' : 'rgba(130, 178, 228, 0.42)';
        fCtx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);
      }

      // Fine vertical interior mullion hairline
      fCtx.fillStyle = 'rgba(10, 22, 38, 0.6)';
      fCtx.fillRect(gx + gw * 0.5, gy, Math.max(1, 1.5 * s), gh);
    }
  }

  const facadeMap = new THREE.CanvasTexture(fCan);
  facadeMap.wrapS = THREE.RepeatWrapping;
  facadeMap.wrapT = THREE.RepeatWrapping;
  facadeMap.colorSpace = THREE.SRGBColorSpace;
  facadeMap.anisotropy = 8;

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
  // 2. Illustrative Cotton-Paper Corporate Charter Certificate (Color + Bump)
  // ---------------------------------------------------------------------------
  const certW = size;
  const certH = Math.round(size * 1.25);
  const [cCan, cCtx] = makeCanvas(certW, certH);
  const [cbCan, cbCtx] = makeCanvas(certW, certH);

  // Warm cotton archival paper base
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

  // Faint archival watermark medallion in center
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

  // Double engraved gold & navy filigree border
  const m1 = 44 * s;
  const m2 = 60 * s;
  cCtx.strokeStyle = '#B8924E';
  cCtx.lineWidth = 4 * s;
  cCtx.strokeRect(m1, m1, certW - m1 * 2, certH - m1 * 2);

  cCtx.strokeStyle = '#132B4C';
  cCtx.lineWidth = 1.6 * s;
  cCtx.strokeRect(m2, m2, certW - m2 * 2, certH - m2 * 2);

  // Emboss border lines on bump map
  cbCtx.strokeStyle = '#D0D0D0';
  cbCtx.lineWidth = 4 * s;
  cbCtx.strokeRect(m1, m1, certW - m1 * 2, certH - m1 * 2);

  // Corner architectural rosettes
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

  // Header Crest & Typography
  cCtx.textAlign = 'center';
  cCtx.fillStyle = '#10243E';
  cCtx.font = `700 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  cCtx.fillText('GLOBAL TAX CONSULTANT  •  ADVISORY DESK', certW * 0.5, 138 * s);

  // Illustrative non-government badge pill
  drawRoundRect(cCtx, certW * 0.24, 162 * s, certW * 0.52, 34 * s, 17 * s);
  cCtx.fillStyle = '#10243E';
  cCtx.fill();
  cCtx.fillStyle = '#E8CA8C';
  cCtx.font = `700 ${Math.round(14 * s)}px monospace`;
  cCtx.fillText('ILLUSTRATIVE SAMPLE  •  NON-GOVT', certW * 0.5, 184 * s);

  // Formal Serif Title
  cCtx.fillStyle = '#0D1E36';
  cCtx.font = `700 ${Math.round(46 * s)}px Georgia, "Times New Roman", serif`;
  cCtx.fillText('Certificate of Charter', certW * 0.5, 266 * s);

  // Gold divider with diamond
  cCtx.strokeStyle = '#C9A66B';
  cCtx.lineWidth = 2 * s;
  cCtx.beginPath();
  cCtx.moveTo(certW * 0.18, 294 * s);
  cCtx.lineTo(certW * 0.82, 294 * s);
  cCtx.stroke();

  // Body formal typography
  cCtx.fillStyle = '#334863';
  cCtx.font = `italic ${Math.round(22 * s)}px Georgia, serif`;
  cCtx.fillText('Illustrative Corporate Incorporation & Compliance Record', certW * 0.5, 342 * s);

  cCtx.fillStyle = '#132B4C';
  cCtx.font = `700 ${Math.round(30 * s)}px Georgia, serif`;
  cCtx.fillText('ACME VENTURES PRIVATE LIMITED', certW * 0.5, 405 * s);

  cCtx.fillStyle = '#4A5E78';
  cCtx.font = `400 ${Math.round(19 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  cCtx.fillText('Structured for Corporate Governance, Statutory Filings & Tax Readiness', certW * 0.5, 446 * s);

  // Structured specification ledger grid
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

  // Fine legal-style clauses text block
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

  // Signature block (bottom-left, leaving bottom-right clear for embossed 3D seal)
  cCtx.strokeStyle = '#132B4C';
  cCtx.lineWidth = 2 * s;
  cCtx.beginPath();
  cCtx.moveTo(120 * s, 1050 * s);
  cCtx.lineTo(420 * s, 1050 * s);
  cCtx.stroke();

  // Calligraphic signature flourish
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
  certificateMap.anisotropy = 8;

  const certificateBump = new THREE.CanvasTexture(cbCan);
  certificateBump.anisotropy = 4;

  // ---------------------------------------------------------------------------
  // 3. Taxation & Financial Computation Ledger Paper Texture
  // ---------------------------------------------------------------------------
  const [lCan, lCtx] = makeCanvas(certW, certH);
  lCtx.fillStyle = '#F7F3E8';
  lCtx.fillRect(0, 0, certW, certH);
  drawPaperGrain(lCtx, certW, certH, 0.04);

  // Top navy ledger banner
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

  // Mini bar chart inside ledger bottom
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
  taxLedgerMap.anisotropy = 8;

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

  // Subtle LCD pixel grid lines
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
  calcScreenMap.anisotropy = 4;

  // ---------------------------------------------------------------------------
  // 5. Executive Laptop Dark Analytics & Commerce Dashboard Texture
  // ---------------------------------------------------------------------------
  const lapW = size;
  const lapH = Math.round(size * 0.625);
  const [lpCan, lpCtx] = makeCanvas(lapW, lapH);

  lpCtx.fillStyle = '#071323';
  lpCtx.fillRect(0, 0, lapW, lapH);

  // Sidebar + Top Bar
  lpCtx.fillStyle = '#0B1D34';
  lpCtx.fillRect(0, 0, lapW * 0.2, lapH);
  lpCtx.fillStyle = '#0E2440';
  lpCtx.fillRect(0, 0, lapW, lapH * 0.12);

  // Brand dot & title in top bar
  lpCtx.fillStyle = '#C9A66B';
  lpCtx.beginPath();
  lpCtx.arc(lapW * 0.04, lapH * 0.06, 10 * s, 0, Math.PI * 2);
  lpCtx.fill();
  lpCtx.fillStyle = '#F7F5EF';
  lpCtx.font = `700 ${Math.round(20 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  lpCtx.textAlign = 'left';
  lpCtx.fillText('GTC COMMERCE & COMPLIANCE', lapW * 0.07, lapH * 0.072);

  // Sidebar menu bars
  for (let i = 0; i < 5; i++) {
    lpCtx.fillStyle = i === 0 ? 'rgba(201, 166, 107, 0.24)' : 'rgba(169, 184, 201, 0.12)';
    drawRoundRect(lpCtx, lapW * 0.025, lapH * (0.18 + i * 0.11), lapW * 0.15, lapH * 0.07, 8 * s);
    lpCtx.fill();
  }

  // 3 KPI Cards
  const kpis = [
    ['MONTHLY REVENUE', '₹ 14.8L', '+24%'],
    ['GST FILING STATUS', 'READY', '100%'],
    ['ONLINE ORDERS', '1,240', 'LIVE'],
  ];
  kpis.forEach(([title, val, tag], i) => {
    const kx = lapW * (0.235 + i * 0.252);
    const ky = lapH * 0.17;
    const kw = lapW * 0.228;
    const kh = lapH * 0.22;
    lpCtx.fillStyle = '#0E2542';
    drawRoundRect(lpCtx, kx, ky, kw, kh, 12 * s);
    lpCtx.fill();
    lpCtx.strokeStyle = 'rgba(201, 166, 107, 0.28)';
    lpCtx.lineWidth = 1.5 * s;
    lpCtx.stroke();

    lpCtx.fillStyle = '#8FA7C4';
    lpCtx.font = `600 ${Math.round(13 * s)}px monospace`;
    lpCtx.fillText(title, kx + 16 * s, ky + 30 * s);

    lpCtx.fillStyle = '#F7F5EF';
    lpCtx.font = `700 ${Math.round(30 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
    lpCtx.fillText(val, kx + 16 * s, ky + 78 * s);

    lpCtx.fillStyle = '#E8CA8C';
    lpCtx.font = `700 ${Math.round(15 * s)}px monospace`;
    lpCtx.fillText(tag, kx + 16 * s, ky + 110 * s);
  });

  // Main Analytics Chart Card
  const cx = lapW * 0.235;
  const cy = lapH * 0.44;
  const cw = lapW * 0.73;
  const ch = lapH * 0.48;
  lpCtx.fillStyle = '#0B1F38';
  drawRoundRect(lpCtx, cx, cy, cw, ch, 14 * s);
  lpCtx.fill();
  lpCtx.strokeStyle = 'rgba(123, 167, 212, 0.2)';
  lpCtx.stroke();

  // Horizontal grid lines
  lpCtx.strokeStyle = 'rgba(123, 167, 212, 0.1)';
  for (let g = 1; g <= 3; g++) {
    const gy = cy + (ch / 4) * g;
    lpCtx.beginPath();
    lpCtx.moveTo(cx + 24 * s, gy);
    lpCtx.lineTo(cx + cw - 24 * s, gy);
    lpCtx.stroke();
  }

  // Smooth filled bezier area
  const chartGrad = lpCtx.createLinearGradient(0, cy + 30 * s, 0, cy + ch - 20 * s);
  chartGrad.addColorStop(0, 'rgba(201, 166, 107, 0.36)');
  chartGrad.addColorStop(1, 'rgba(201, 166, 107, 0.0)');
  lpCtx.beginPath();
  lpCtx.moveTo(cx + 32 * s, cy + ch - 30 * s);
  lpCtx.lineTo(cx + 32 * s, cy + ch * 0.72);
  lpCtx.bezierCurveTo(
    cx + cw * 0.28,
    cy + ch * 0.78,
    cx + cw * 0.52,
    cy + ch * 0.32,
    cx + cw - 36 * s,
    cy + ch * 0.22,
  );
  lpCtx.lineTo(cx + cw - 36 * s, cy + ch - 30 * s);
  lpCtx.closePath();
  lpCtx.fillStyle = chartGrad;
  lpCtx.fill();

  // Crisp gold line
  lpCtx.strokeStyle = '#E8CA8C';
  lpCtx.lineWidth = 5 * s;
  lpCtx.beginPath();
  lpCtx.moveTo(cx + 32 * s, cy + ch * 0.72);
  lpCtx.bezierCurveTo(
    cx + cw * 0.28,
    cy + ch * 0.78,
    cx + cw * 0.52,
    cy + ch * 0.32,
    cx + cw - 36 * s,
    cy + ch * 0.22,
  );
  lpCtx.stroke();

  const laptopScreenMap = new THREE.CanvasTexture(lpCan);
  laptopScreenMap.colorSpace = THREE.SRGBColorSpace;
  laptopScreenMap.anisotropy = 8;

  // ---------------------------------------------------------------------------
  // 6. Companion Smartphone Screen Texture
  // ---------------------------------------------------------------------------
  const phW = Math.round(size * 0.5);
  const phH = size;
  const [phCan, phCtx] = makeCanvas(phW, phH);

  phCtx.fillStyle = '#071324';
  phCtx.fillRect(0, 0, phW, phH);

  // Dynamic Island notch
  phCtx.fillStyle = '#02060D';
  drawRoundRect(phCtx, phW * 0.33, 24 * s, phW * 0.34, 28 * s, 14 * s);
  phCtx.fill();

  phCtx.fillStyle = '#E8CA8C';
  phCtx.font = `700 ${Math.round(22 * s)}px monospace`;
  phCtx.fillText('STOREFRONT LIVE', 42 * s, 120 * s);

  phCtx.fillStyle = '#102746';
  drawRoundRect(phCtx, 36 * s, 160 * s, phW - 72 * s, 260 * s, 22 * s);
  phCtx.fill();
  phCtx.fillStyle = '#F7F5EF';
  phCtx.font = `700 ${Math.round(52 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.fillText('98.4%', 64 * s, 268 * s);
  phCtx.fillStyle = '#9BC2EB';
  phCtx.font = `600 ${Math.round(22 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.fillText('Onboarding & FSSAI Ready', 64 * s, 326 * s);

  // Mobile chart
  phCtx.strokeStyle = '#E8CA8C';
  phCtx.lineWidth = 6 * s;
  phCtx.beginPath();
  phCtx.moveTo(46 * s, 680 * s);
  phCtx.bezierCurveTo(phW * 0.35, 650 * s, phW * 0.65, 520 * s, phW - 46 * s, 490 * s);
  phCtx.stroke();

  // CTA pill on phone UI
  phCtx.fillStyle = '#C9A66B';
  drawRoundRect(phCtx, 42 * s, 820 * s, phW - 84 * s, 88 * s, 22 * s);
  phCtx.fill();
  phCtx.fillStyle = '#07111F';
  phCtx.font = `700 ${Math.round(24 * s)}px "Plus Jakarta Sans", Arial, sans-serif`;
  phCtx.textAlign = 'center';
  phCtx.fillText('LAUNCH DIGITAL', phW * 0.5, 874 * s);

  const phoneScreenMap = new THREE.CanvasTexture(phCan);
  phoneScreenMap.colorSpace = THREE.SRGBColorSpace;
  phoneScreenMap.anisotropy = 4;

  // ---------------------------------------------------------------------------
  // 7. Architectural Obsidian Plinth Compass Paving
  // ---------------------------------------------------------------------------
  const [pCan, pCtx] = makeCanvas(size, size);
  pCtx.fillStyle = '#091527';
  pCtx.fillRect(0, 0, size, size);
  const cxp = size / 2;
  const cyp = size / 2;

  // Subtle brushed concentric rings
  pCtx.strokeStyle = 'rgba(201, 166, 107, 0.36)';
  pCtx.lineWidth = Math.max(1.5, 2.2 * s);
  [0.2, 0.31, 0.43, 0.47].forEach((rFrac) => {
    pCtx.beginPath();
    pCtx.arc(cxp, cyp, size * rFrac, 0, Math.PI * 2);
    pCtx.stroke();
  });

  // Radial paving seams
  pCtx.strokeStyle = 'rgba(130, 175, 226, 0.14)';
  pCtx.lineWidth = Math.max(1, 1.4 * s);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pCtx.beginPath();
    pCtx.moveTo(cxp + Math.cos(a) * size * 0.2, cyp + Math.sin(a) * size * 0.2);
    pCtx.lineTo(cxp + Math.cos(a) * size * 0.47, cyp + Math.sin(a) * size * 0.47);
    pCtx.stroke();
  }

  // Precision degree tick marks
  pCtx.strokeStyle = 'rgba(232, 202, 140, 0.48)';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const inner = i % 6 === 0 ? 0.39 : 0.415;
    pCtx.beginPath();
    pCtx.moveTo(cxp + Math.cos(a) * size * inner, cyp + Math.sin(a) * size * inner);
    pCtx.lineTo(cxp + Math.cos(a) * size * 0.43, cyp + Math.sin(a) * size * 0.43);
    pCtx.stroke();
  }

  const plinthMap = new THREE.CanvasTexture(pCan);
  plinthMap.colorSpace = THREE.SRGBColorSpace;
  plinthMap.anisotropy = 4;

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
    plinthMap,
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
      plinthMap.dispose();
    },
  };
}
