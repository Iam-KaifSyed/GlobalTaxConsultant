import * as THREE from 'three';

export interface EmpireTextures {
  facadeMap: THREE.CanvasTexture;
  facadeEmissive: THREE.CanvasTexture;
  documentMap: THREE.CanvasTexture;
  screenMap: THREE.CanvasTexture;
  plinthMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createEmpireTextures(res: 'hd' | 'sd' = 'hd'): EmpireTextures {
  const size = res === 'hd' ? 512 : 256;

  // 1. Skyscraper curtain-wall facade + illuminated window emissive map
  const facadeCanvas = document.createElement('canvas');
  facadeCanvas.width = size;
  facadeCanvas.height = size;
  const fCtx = facadeCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d')!;

  fCtx.fillStyle = '#0B1B30';
  fCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 16;
  const cellW = size / cols;
  const cellH = size / rows;
  const padX = cellW * 0.18;
  const padY = cellH * 0.22;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellW + padX;
      const y = r * cellH + padY;
      const w = cellW - padX * 2;
      const h = cellH - padY * 2;

      // Subtle architectural mullion glass pane
      fCtx.fillStyle = '#153156';
      fCtx.fillRect(x, y, w, h);

      // Deterministic lit floors (golden & warm ivory corporate suites)
      const hash = ((r * 31 + c * 17) % 19) / 19;
      if (hash > 0.34) {
        const isGold = hash > 0.68;
        const alpha = 0.45 + hash * 0.55;
        eCtx.fillStyle = isGold
          ? `rgba(232, 198, 134, ${alpha})`
          : `rgba(176, 212, 248, ${alpha * 0.65})`;
        eCtx.fillRect(x, y, w, h);

        fCtx.fillStyle = isGold ? '#C9A66B' : '#7AA8DE';
        fCtx.fillRect(x, y, w, h);
      }
    }
    // Horizontal floor slab band
    fCtx.fillStyle = '#07111F';
    fCtx.fillRect(0, r * cellH, size, Math.max(1, cellH * 0.12));
  }

  const facadeMap = new THREE.CanvasTexture(facadeCanvas);
  facadeMap.wrapS = THREE.RepeatWrapping;
  facadeMap.wrapT = THREE.RepeatWrapping;
  facadeMap.colorSpace = THREE.SRGBColorSpace;

  const facadeEmissive = new THREE.CanvasTexture(emissiveCanvas);
  facadeEmissive.wrapS = THREE.RepeatWrapping;
  facadeEmissive.wrapT = THREE.RepeatWrapping;
  facadeEmissive.colorSpace = THREE.SRGBColorSpace;

  // 2. Charter Certificate & Ledger Document texture
  const docCanvas = document.createElement('canvas');
  docCanvas.width = size;
  docCanvas.height = size;
  const dCtx = docCanvas.getContext('2d')!;

  dCtx.fillStyle = '#F7F5EF';
  dCtx.fillRect(0, 0, size, size);

  // Fine border frame
  dCtx.strokeStyle = '#C9A66B';
  dCtx.lineWidth = Math.max(2, size * 0.015);
  dCtx.strokeRect(size * 0.06, size * 0.06, size * 0.88, size * 0.88);

  // Header crest bar
  dCtx.fillStyle = '#0D2038';
  dCtx.fillRect(size * 0.12, size * 0.13, size * 0.76, size * 0.11);
  dCtx.fillStyle = '#C9A66B';
  dCtx.fillRect(size * 0.16, size * 0.17, size * 0.44, size * 0.03);

  // Ledger / statutory lines
  dCtx.fillStyle = '#263D5C';
  for (let i = 0; i < 7; i++) {
    const y = size * (0.31 + i * 0.065);
    const width = i % 3 === 2 ? size * 0.48 : size * 0.72;
    dCtx.fillRect(size * 0.12, y, width, size * 0.02);
  }
  // Bottom signature line
  dCtx.fillStyle = '#C9A66B';
  dCtx.fillRect(size * 0.12, size * 0.8, size * 0.32, size * 0.018);

  const documentMap = new THREE.CanvasTexture(docCanvas);
  documentMap.colorSpace = THREE.SRGBColorSpace;

  // 3. Digital Storefront & Analytics Laptop/Mobile Screen texture
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = size;
  scrCanvas.height = size;
  const sCtx = scrCanvas.getContext('2d')!;

  sCtx.fillStyle = '#071324';
  sCtx.fillRect(0, 0, size, size);

  // Top nav bar
  sCtx.fillStyle = '#102644';
  sCtx.fillRect(0, 0, size, size * 0.14);
  sCtx.fillStyle = '#C9A66B';
  sCtx.fillRect(size * 0.07, size * 0.05, size * 0.25, size * 0.04);

  // KPI Cards
  for (let i = 0; i < 3; i++) {
    const x = size * (0.07 + i * 0.3);
    sCtx.fillStyle = '#122C4F';
    sCtx.fillRect(x, size * 0.21, size * 0.26, size * 0.18);
    sCtx.fillStyle = '#E8CA8C';
    sCtx.fillRect(x + size * 0.03, size * 0.26, size * 0.14, size * 0.03);
  }

  // Ascending growth curve inside UI
  sCtx.strokeStyle = '#E8CA8C';
  sCtx.lineWidth = Math.max(3, size * 0.014);
  sCtx.beginPath();
  sCtx.moveTo(size * 0.08, size * 0.76);
  sCtx.bezierCurveTo(size * 0.3, size * 0.72, size * 0.55, size * 0.52, size * 0.88, size * 0.44);
  sCtx.stroke();

  // Status bar
  sCtx.fillStyle = '#1E4370';
  sCtx.fillRect(size * 0.07, size * 0.84, size * 0.86, size * 0.07);

  const screenMap = new THREE.CanvasTexture(scrCanvas);
  screenMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Architectural plinth dial markings
  const plinthCanvas = document.createElement('canvas');
  plinthCanvas.width = size;
  plinthCanvas.height = size;
  const pCtx = plinthCanvas.getContext('2d')!;

  pCtx.fillStyle = '#0A1628';
  pCtx.fillRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  pCtx.strokeStyle = 'rgba(201, 166, 107, 0.35)';
  pCtx.lineWidth = Math.max(1.5, size * 0.004);
  [0.24, 0.34, 0.44].forEach((rFrac) => {
    pCtx.beginPath();
    pCtx.arc(cx, cy, size * rFrac, 0, Math.PI * 2);
    pCtx.stroke();
  });
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const inner = i % 4 === 0 ? 0.39 : 0.415;
    pCtx.beginPath();
    pCtx.moveTo(cx + Math.cos(a) * size * inner, cy + Math.sin(a) * size * inner);
    pCtx.lineTo(cx + Math.cos(a) * size * 0.44, cy + Math.sin(a) * size * 0.44);
    pCtx.stroke();
  }

  const plinthMap = new THREE.CanvasTexture(plinthCanvas);
  plinthMap.colorSpace = THREE.SRGBColorSpace;

  return {
    facadeMap,
    facadeEmissive,
    documentMap,
    screenMap,
    plinthMap,
    dispose: () => {
      facadeMap.dispose();
      facadeEmissive.dispose();
      documentMap.dispose();
      screenMap.dispose();
      plinthMap.dispose();
    },
  };
}
