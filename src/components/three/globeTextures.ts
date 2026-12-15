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
export function createGlobeTextures(resolution: 'hd' | 'sd' | 'xs' = 'sd'): GlobeTextureSet {
  const w = resolution === 'hd' ? 2048 : resolution === 'sd' ? 1024 : 512;
  const h = w >> 1;
  const scale = w / 2048;
  const aniso = resolution === 'hd' ? 4 : 2;

  // 1. Albedo Color Map
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const oceanGrad = cCtx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#070E18');
  oceanGrad.addColorStop(0.25, '#0B1624');
  oceanGrad.addColorStop(0.5, '#0F1F32');
  oceanGrad.addColorStop(0.75, '#0B1624');
  oceanGrad.addColorStop(1, '#070E18');
  cCtx.fillStyle = oceanGrad;
  cCtx.fillRect(0, 0, w, h);

  // Subtle cartographic graticule lines in ocean
  cCtx.strokeStyle = 'rgba(148, 174, 204, 0.07)';
  cCtx.lineWidth = Math.max(0.8, 0.9 * scale);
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

  // Landmass fills + natural mineral relief & fine champagne coastline
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(cCtx, poly, w, h);
    const landGrad = cCtx.createLinearGradient(0, 0, 0, h);
    landGrad.addColorStop(0, '#222D3B');
    landGrad.addColorStop(0.5, '#2C3A4B');
    landGrad.addColorStop(1, '#1E2834');
    cCtx.fillStyle = landGrad;
    cCtx.fill();

    cCtx.strokeStyle = 'rgba(204, 174, 114, 0.65)';
    cCtx.lineWidth = Math.max(1, 1.8 * scale);
    cCtx.lineJoin = 'round';
    cCtx.stroke();
  }

  // Subtle topographic micro-texture clipped to continents
  cCtx.save();
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(cCtx, poly, w, h);
  }
  cCtx.globalCompositeOperation = 'source-atop';
  const dotStep = Math.max(4, Math.round(7 * scale));
  const dotSize = Math.max(1, Math.round(1.3 * scale));
  const patCan = document.createElement('canvas');
  patCan.width = dotStep;
  patCan.height = dotStep;
  const patCtx = patCan.getContext('2d')!;
  patCtx.fillStyle = 'rgba(218, 194, 142, 0.06)';
  patCtx.fillRect(0, 0, dotSize, dotSize);
  const dotPattern = cCtx.createPattern(patCan, 'repeat');
  if (dotPattern) {
    cCtx.fillStyle = dotPattern;
    cCtx.fillRect(0, 0, w, h);
  }
  cCtx.restore();

  // Subtle brushed-brass cartographic highlight over India
  tracePolygon(cCtx, INDIA_POLYGON, w, h);
  cCtx.fillStyle = 'rgba(198, 161, 91, 0.28)';
  cCtx.fill();
  cCtx.strokeStyle = 'rgba(227, 197, 134, 0.9)';
  cCtx.lineWidth = Math.max(1.2, 2.2 * scale);
  cCtx.stroke();

  // 2. Bump Map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, w, h);

  bCtx.strokeStyle = 'rgba(225, 225, 225, 0.45)';
  bCtx.lineWidth = Math.max(2, 5 * scale);
  bCtx.lineJoin = 'round';
  bCtx.fillStyle = '#CFCFCF';
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(bCtx, poly, w, h);
    bCtx.stroke();
    bCtx.fill();
  }

  tracePolygon(bCtx, INDIA_POLYGON, w, h);
  bCtx.fillStyle = '#EFEFEF';
  bCtx.fill();

  // 3. Roughness Map (glossy deep ocean vs matte mineral landmasses for realistic light glint)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, w, h);
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(rCtx, poly, w, h);
    rCtx.fillStyle = '#9E9E9E';
    rCtx.fill();
    rCtx.strokeStyle = '#585858';
    rCtx.lineWidth = Math.max(1.2, 2.5 * scale);
    rCtx.stroke();
  }

  // 4. Emissive Map (restrained city/hub pinpoints & hairline coastlines)
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(eCtx, poly, w, h);
    eCtx.fillStyle = 'rgba(26, 40, 58, 0.14)';
    eCtx.fill();
    eCtx.strokeStyle = 'rgba(198, 161, 91, 0.34)';
    eCtx.lineWidth = Math.max(1, 1.5 * scale);
    eCtx.lineJoin = 'round';
    eCtx.stroke();
  }

  tracePolygon(eCtx, INDIA_POLYGON, w, h);
  eCtx.fillStyle = 'rgba(180, 140, 74, 0.18)';
  eCtx.fill();
  eCtx.strokeStyle = 'rgba(227, 197, 134, 0.78)';
  eCtx.lineWidth = Math.max(1.2, 2.0 * scale);
  eCtx.stroke();

  for (const hub of GLOBAL_HUBS) {
    const hx = ((hub.lon + 180) / 360) * w;
    const hy = ((90 - hub.lat) / 180) * h;
    const rad = (hub.primary ? 20 : 12) * scale;
    const g = eCtx.createRadialGradient(hx, hy, 0, hx, hy, rad);
    g.addColorStop(0, hub.primary ? 'rgba(255, 236, 192, 0.92)' : 'rgba(227, 197, 134, 0.68)');
    g.addColorStop(0.45, 'rgba(198, 161, 91, 0.24)');
    g.addColorStop(1, 'rgba(198, 161, 91, 0)');
    eCtx.fillStyle = g;
    eCtx.beginPath();
    eCtx.arc(hx, hy, rad, 0, Math.PI * 2);
    eCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = aniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 2;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 2;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 2;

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
