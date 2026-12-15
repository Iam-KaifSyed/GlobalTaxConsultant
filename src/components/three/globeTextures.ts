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
 * Generates realistic blue-green Earth equirectangular textures
 * (natural oceans & coastal shelves, green/earthy terrain, raised-relief bump,
 * glossy-ocean/matte-land roughness, and trade-hub emissive pinpoints)
 * procedurally from vector continent polygons with zero external image fetches.
 */
export function createGlobeTextures(resolution: 'hd' | 'sd' | 'xs' = 'sd'): GlobeTextureSet {
  const w = resolution === 'hd' ? 2048 : resolution === 'sd' ? 1024 : 512;
  const h = w >> 1;
  const scale = w / 2048;
  const aniso = resolution === 'hd' ? 4 : 2;

  // 1. Albedo Color Map (Vibrant Natural Blue Oceans + Lush Green/Earthy Continents)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const oceanGrad = cCtx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#1B5E94');
  oceanGrad.addColorStop(0.16, '#12599E');
  oceanGrad.addColorStop(0.5, '#1979C8');
  oceanGrad.addColorStop(0.84, '#12599E');
  oceanGrad.addColorStop(1, '#1B5E94');
  cCtx.fillStyle = oceanGrad;
  cCtx.fillRect(0, 0, w, h);

  // Subtle polar ice caps
  const iceTop = cCtx.createLinearGradient(0, 0, 0, h * 0.09);
  iceTop.addColorStop(0, 'rgba(235, 246, 255, 0.72)');
  iceTop.addColorStop(1, 'rgba(235, 246, 255, 0)');
  cCtx.fillStyle = iceTop;
  cCtx.fillRect(0, 0, w, h * 0.09);

  const iceBottom = cCtx.createLinearGradient(0, h * 0.9, 0, h);
  iceBottom.addColorStop(0, 'rgba(235, 246, 255, 0)');
  iceBottom.addColorStop(1, 'rgba(240, 248, 255, 0.85)');
  cCtx.fillStyle = iceBottom;
  cCtx.fillRect(0, h * 0.9, w, h * 0.1);

  // Subtle cartographic graticule lines in ocean
  cCtx.strokeStyle = 'rgba(205, 236, 255, 0.11)';
  cCtx.lineWidth = Math.max(0.7, 0.9 * scale);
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

  // Shallow turquoise coastal shelf halo around all landmasses
  cCtx.save();
  cCtx.strokeStyle = 'rgba(56, 202, 224, 0.34)';
  cCtx.lineWidth = Math.max(3, 12 * scale);
  cCtx.lineJoin = 'round';
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(cCtx, poly, w, h);
    cCtx.stroke();
  }
  cCtx.restore();

  // Natural geographical biome gradient across latitudes
  const biomeGrad = cCtx.createLinearGradient(0, 0, 0, h);
  biomeGrad.addColorStop(0, '#DCEBF2');
  biomeGrad.addColorStop(0.14, '#3B8A52');
  biomeGrad.addColorStop(0.28, '#2C8244');
  biomeGrad.addColorStop(0.38, '#538E45');
  biomeGrad.addColorStop(0.5, '#207C3E');
  biomeGrad.addColorStop(0.64, '#3A8B49');
  biomeGrad.addColorStop(0.78, '#4E8F50');
  biomeGrad.addColorStop(1, '#E6F1F7');

  for (let idx = 0; idx < CONTINENT_POLYGONS.length; idx++) {
    const poly = CONTINENT_POLYGONS[idx];
    tracePolygon(cCtx, poly, w, h);
    // Greenland gets crisp glacial snow-white tint
    cCtx.fillStyle = idx === 1 ? '#E6F1F8' : biomeGrad;
    cCtx.fill();
  }

  // Geographical desert/highland/rainforest regional variations clipped to continents
  cCtx.save();
  cCtx.beginPath();
  for (const poly of CONTINENT_POLYGONS) {
    for (let i = 0; i < poly.length; i++) {
      const [lon, lat] = poly[i];
      const x = ((lon + 180) / 360) * w;
      const y = ((90 - lat) / 180) * h;
      if (i === 0) cCtx.moveTo(x, y);
      else cCtx.lineTo(x, y);
    }
    cCtx.closePath();
  }
  cCtx.clip();

  const terrainPatches: [number, number, number, string][] = [
    // Sahara & Arabia warm sandy ochre
    [12, 22, 110, 'rgba(186, 162, 98, 0.56)'],
    [45, 24, 70, 'rgba(192, 166, 102, 0.52)'],
    // Central Asia & Outback warm savanna
    [68, 42, 85, 'rgba(154, 152, 92, 0.42)'],
    [134, -24, 68, 'rgba(188, 142, 86, 0.58)'],
    // Amazon, Congo & SE Asia lush deep tropical green
    [-60, -6, 95, 'rgba(22, 108, 48, 0.52)'],
    [22, 0, 75, 'rgba(24, 112, 52, 0.48)'],
    [104, 8, 82, 'rgba(26, 116, 54, 0.45)'],
    // Western US / Rockies & Andes highland relief
    [-110, 38, 68, 'rgba(146, 142, 96, 0.4)'],
    [-68, -20, 48, 'rgba(142, 138, 98, 0.38)'],
  ];
  for (const [lon, lat, rad, color] of terrainPatches) {
    const px = ((lon + 180) / 360) * w;
    const py = ((90 - lat) / 180) * h;
    const r = rad * scale;
    const g = cCtx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(px, py, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Subtle organic landmass relief grain
  const dotStep = Math.max(4, Math.round(7 * scale));
  const dotSize = Math.max(1, Math.round(1.5 * scale));
  const patCan = document.createElement('canvas');
  patCan.width = dotStep;
  patCan.height = dotStep;
  const patCtx = patCan.getContext('2d')!;
  patCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  patCtx.fillRect(0, 0, dotSize, dotSize);
  const dotPattern = cCtx.createPattern(patCan, 'repeat');
  if (dotPattern) {
    cCtx.fillStyle = dotPattern;
    cCtx.fillRect(0, 0, w, h);
  }
  cCtx.restore();

  // Crisp natural coastline strokes
  cCtx.strokeStyle = 'rgba(220, 246, 232, 0.46)';
  cCtx.lineWidth = Math.max(0.9, 1.6 * scale);
  cCtx.lineJoin = 'round';
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(cCtx, poly, w, h);
    cCtx.stroke();
  }

  // Natural luminous emerald-green geographical highlight over India
  tracePolygon(cCtx, INDIA_POLYGON, w, h);
  cCtx.fillStyle = 'rgba(46, 178, 96, 0.45)';
  cCtx.fill();
  cCtx.strokeStyle = 'rgba(182, 248, 206, 0.88)';
  cCtx.lineWidth = Math.max(1.2, 2.2 * scale);
  cCtx.stroke();

  // 2. Bump Map (raised continental & Himalayan relief)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, w, h);

  bCtx.strokeStyle = 'rgba(225, 225, 225, 0.45)';
  bCtx.lineWidth = Math.max(2, 5 * scale);
  bCtx.lineJoin = 'round';
  bCtx.fillStyle = '#C8C8C8';
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(bCtx, poly, w, h);
    bCtx.stroke();
    bCtx.fill();
  }

  tracePolygon(bCtx, INDIA_POLYGON, w, h);
  bCtx.fillStyle = '#E8E8E8';
  bCtx.fill();

  // 3. Roughness Map (glossy ocean glint vs matte-satin landmasses)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#2E2E2E';
  rCtx.fillRect(0, 0, w, h);
  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(rCtx, poly, w, h);
    rCtx.fillStyle = '#A6A6A6';
    rCtx.fill();
    rCtx.strokeStyle = '#606060';
    rCtx.lineWidth = Math.max(1.2, 2.5 * scale);
    rCtx.stroke();
  }

  // 4. Emissive Map (luminous trade-hub nodes & delicate coastal rim)
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  for (const poly of CONTINENT_POLYGONS) {
    tracePolygon(eCtx, poly, w, h);
    eCtx.fillStyle = 'rgba(22, 82, 62, 0.14)';
    eCtx.fill();
    eCtx.strokeStyle = 'rgba(84, 212, 180, 0.28)';
    eCtx.lineWidth = Math.max(1, 1.4 * scale);
    eCtx.lineJoin = 'round';
    eCtx.stroke();
  }

  tracePolygon(eCtx, INDIA_POLYGON, w, h);
  eCtx.fillStyle = 'rgba(42, 186, 120, 0.22)';
  eCtx.fill();
  eCtx.strokeStyle = 'rgba(130, 245, 198, 0.72)';
  eCtx.lineWidth = Math.max(1.2, 2.0 * scale);
  eCtx.stroke();

  for (const hub of GLOBAL_HUBS) {
    const hx = ((hub.lon + 180) / 360) * w;
    const hy = ((90 - hub.lat) / 180) * h;
    const rad = (hub.primary ? 22 : 14) * scale;
    const g = eCtx.createRadialGradient(hx, hy, 0, hx, hy, rad);
    g.addColorStop(0, hub.primary ? 'rgba(255, 244, 200, 0.96)' : 'rgba(164, 238, 255, 0.78)');
    g.addColorStop(0.45, hub.primary ? 'rgba(84, 235, 178, 0.34)' : 'rgba(64, 196, 245, 0.26)');
    g.addColorStop(1, 'rgba(64, 196, 245, 0)');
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
