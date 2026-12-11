import * as THREE from 'three';
import { CONTINENT_POLYGONS, GLOBAL_HUBS, INDIA_POLYGON, type LonLat } from './worldData';

export interface GlobeTextureSet {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  dispose: () => void;
}

function tracePolygon(ctx: CanvasRenderingContext2D, pts: LonLat[], w: number, h: number) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [lon, lat] = pts[i];
    const x = ((lon + 180) / 360) * w;
    const y = ((90 - lat) / 180) * h;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Generates high-contrast metallic-navy + champagne-gold equirectangular textures
 * (albedo, raised-relief bump, roughness, and coastline/hub emissive) procedurally
 * from vector continent polygons with zero external image fetches.
 */
export function createGlobeTextures(resolution: 'hd' | 'sd' = 'hd'): GlobeTextureSet {
  const w = resolution === 'hd' ? 2048 : 1024;
  const h = resolution === 'hd' ? 1024 : 512;
  const scale = w / 2048;

  // 1. Albedo Color Map
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const oceanGrad = cCtx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#071324');
  oceanGrad.addColorStop(0.25, '#0B1D36');
  oceanGrad.addColorStop(0.5, '#0E2442');
  oceanGrad.addColorStop(0.75, '#0B1D36');
  oceanGrad.addColorStop(1, '#071324');
  cCtx.fillStyle = oceanGrad;
  cCtx.fillRect(0, 0, w, h);

  // Subtle bathymetric grid lines in ocean
  cCtx.strokeStyle = 'rgba(127, 166, 201, 0.08)';
  cCtx.lineWidth = Math.max(1, 1 * scale);
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * h;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(w, y);
    cCtx.stroke();
  }
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * w;
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, h);
    cCtx.stroke();
  }

  // Landmass fills + crisp champagne coastline border
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(cCtx, poly, w, h);
    const landGrad = cCtx.createLinearGradient(0, 0, 0, h);
    landGrad.addColorStop(0, '#1B395E');
    landGrad.addColorStop(0.5, '#224773');
    landGrad.addColorStop(1, '#193354');
    cCtx.fillStyle = landGrad;
    cCtx.fill();

    // Subtle crisp champagne coastline
    cCtx.strokeStyle = 'rgba(201, 166, 107, 0.78)';
    cCtx.lineWidth = Math.max(1.2, 2.2 * scale);
    cCtx.lineJoin = 'round';
    cCtx.stroke();
  }

  // Subtle dot-matrix surface texture clipped to continents
  cCtx.save();
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(cCtx, poly, w, h);
  }
  // Clip each continent individually would overwrite; draw subtle gold micro-dots globally over land via composite
  cCtx.globalCompositeOperation = 'source-atop';
  cCtx.fillStyle = 'rgba(201, 166, 107, 0.07)';
  const step = Math.max(6, Math.round(10 * scale));
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      cCtx.fillRect(x, y, Math.max(1, 1.5 * scale), Math.max(1, 1.5 * scale));
    }
  }
  cCtx.restore();

  // Subtle warm brushed-gold inlay spotlight over India
  tracePolygon(cCtx, INDIA_POLYGON, w, h);
  cCtx.fillStyle = 'rgba(196, 154, 86, 0.34)';
  cCtx.fill();
  cCtx.strokeStyle = 'rgba(235, 206, 144, 0.96)';
  cCtx.lineWidth = Math.max(1.4, 2.6 * scale);
  cCtx.stroke();

  // 2. Bump Map (raised continental plateau + feathered coastal shelf)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, w, h);

  bCtx.save();
  bCtx.shadowColor = '#ffffff';
  bCtx.shadowBlur = 10 * scale;
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(bCtx, poly, w, h);
    bCtx.fillStyle = '#D8D8D8';
    bCtx.fill();
  }
  bCtx.restore();

  // Extra slight elevation for India hub region
  tracePolygon(bCtx, INDIA_POLYGON, w, h);
  bCtx.fillStyle = '#F5F5F5';
  bCtx.fill();

  // 3. Roughness Map (ocean smoother & reflective; land brushed satin)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;
  // Ocean: roughness ~0.32 (grey 82)
  rCtx.fillStyle = '#525252';
  rCtx.fillRect(0, 0, w, h);
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(rCtx, poly, w, h);
    // Land: brushed satin ~0.48 (grey 122)
    rCtx.fillStyle = '#7A7A7A';
    rCtx.fill();
    // Coastline rim: bright specular edge (roughness ~0.2)
    rCtx.strokeStyle = '#303030';
    rCtx.lineWidth = Math.max(1.5, 3 * scale);
    rCtx.stroke();
  }

  // 4. Emissive Map (luminous gold coastlines + city glow nodes)
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(eCtx, poly, w, h);
    eCtx.fillStyle = 'rgba(24, 52, 88, 0.25)';
    eCtx.fill();
    eCtx.strokeStyle = 'rgba(201, 166, 107, 0.55)';
    eCtx.lineWidth = Math.max(1.2, 2.0 * scale);
    eCtx.lineJoin = 'round';
    eCtx.stroke();
  }

  tracePolygon(eCtx, INDIA_POLYGON, w, h);
  eCtx.fillStyle = 'rgba(180, 138, 72, 0.22)';
  eCtx.fill();
  eCtx.strokeStyle = 'rgba(232, 201, 138, 0.92)';
  eCtx.lineWidth = Math.max(1.5, 2.5 * scale);
  eCtx.stroke();

  for (const hub of GLOBAL_HUBS) {
    const hx = ((hub.lon + 180) / 360) * w;
    const hy = ((90 - hub.lat) / 180) * h;
    const rad = (hub.primary ? 26 : 16) * scale;
    const g = eCtx.createRadialGradient(hx, hy, 0, hx, hy, rad);
    g.addColorStop(0, hub.primary ? 'rgba(255, 232, 179, 0.95)' : 'rgba(201, 166, 107, 0.75)');
    g.addColorStop(0.45, 'rgba(201, 166, 107, 0.32)');
    g.addColorStop(1, 'rgba(201, 166, 107, 0)');
    eCtx.fillStyle = g;
    eCtx.beginPath();
    eCtx.arc(hx, hy, rad, 0, Math.PI * 2);
    eCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return {
    colorMap,
    bumpMap,
    roughnessMap,
    emissiveMap,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      emissiveMap.dispose();
    },
  };
}
