import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SceneAccentTokens } from '../../lib/config/themes';
import type { NormalizedModelMetrics } from './modelBounds';
import { createRoundedBoxGeo } from './EmpireAssets';
import {
  SERVICE_LOGO_SPECS,
  type ServiceLogoKey,
  type ServiceLogoTexturePool,
} from './serviceLogoTextures';

/** Approved service logo keys mapped to each of the 7 Business Journey stages (0..6). */
export const JOURNEY_STAGE_LOGOS: Record<number, readonly ServiceLogoKey[]> = {
  0: ['private-limited-company-registration', 'llp-registration', 'msme-registration'],
  1: ['gst-registration', 'income-tax-returns'],
  2: ['food-licence', 'labour-licence', 'trade-licence'],
  3: ['trademark-registration', 'iso-certification'],
  4: ['import-export-code', 'digital-signature-certificate'],
  5: ['food-licence', 'trade-licence', 'swiggy-zomato-onboarding'],
  6: ['website-designing'],
};

interface LogoMotionParams {
  baseAngle: number;
  arcAmp: number;
  orbitSpeed: number;
  floatFreq: number;
  depthFreq: number;
  swayFreq: number;
  tiltFreq: number;
  phase: number;
  zPhase: number;
}

/** Per-stage collision-free orbital sectors & independent floating parameters for stages 0..6 */
const STAGE_ORBIT_LAYOUTS: Record<number, LogoMotionParams[]> = {
  // Stage 01: Business Registration (MCA, LLP, MSME)
  0: [
    { baseAngle: 2.04, arcAmp: 0.34, orbitSpeed: 0.36, floatFreq: 1.08, depthFreq: 0.84, swayFreq: 0.71, tiltFreq: 0.89, phase: 0.3, zPhase: 0.4 },
    { baseAngle: 3.24, arcAmp: 0.26, orbitSpeed: 0.31, floatFreq: 1.24, depthFreq: 0.96, swayFreq: 0.63, tiltFreq: 0.97, phase: 1.9, zPhase: 2.1 },
    { baseAngle: 4.76, arcAmp: 0.42, orbitSpeed: 0.28, floatFreq: 0.97, depthFreq: 0.78, swayFreq: 0.77, tiltFreq: 0.83, phase: 3.7, zPhase: 4.2 },
  ],
  // Stage 02: GST & Taxation (GST, Income Tax)
  1: [
    { baseAngle: 1.15, arcAmp: 0.42, orbitSpeed: 0.34, floatFreq: 1.12, depthFreq: 0.88, swayFreq: 0.69, tiltFreq: 0.91, phase: 0.7, zPhase: 0.9 },
    { baseAngle: 4.35, arcAmp: 0.42, orbitSpeed: 0.29, floatFreq: 1.28, depthFreq: 0.94, swayFreq: 0.61, tiltFreq: 0.85, phase: 2.4, zPhase: 2.8 },
  ],
  // Stage 03: Licences & Permits (FSSAI, Labour/Telangana, GHMC)
  2: [
    { baseAngle: 1.60, arcAmp: 0.36, orbitSpeed: 0.33, floatFreq: 1.05, depthFreq: 0.82, swayFreq: 0.73, tiltFreq: 0.87, phase: 0.5, zPhase: 0.6 },
    { baseAngle: 3.80, arcAmp: 0.26, orbitSpeed: 0.37, floatFreq: 1.21, depthFreq: 0.91, swayFreq: 0.65, tiltFreq: 0.95, phase: 2.1, zPhase: 2.3 },
    { baseAngle: 5.38, arcAmp: 0.26, orbitSpeed: 0.3, floatFreq: 0.99, depthFreq: 0.76, swayFreq: 0.79, tiltFreq: 0.81, phase: 3.9, zPhase: 4.0 },
  ],
  // Stage 04: Trademark & ISO Certification (Trademark, ISO)
  3: [
    { baseAngle: 1.66, arcAmp: 0.44, orbitSpeed: 0.32, floatFreq: 1.14, depthFreq: 0.86, swayFreq: 0.68, tiltFreq: 0.92, phase: 0.8, zPhase: 1.1 },
    { baseAngle: 4.78, arcAmp: 0.44, orbitSpeed: 0.28, floatFreq: 1.26, depthFreq: 0.93, swayFreq: 0.64, tiltFreq: 0.84, phase: 2.7, zPhase: 3.1 },
  ],
  // Stage 05: Import Export Code & DSC (IEC, DSC)
  4: [
    { baseAngle: 2.24, arcAmp: 0.34, orbitSpeed: 0.33, floatFreq: 1.1, depthFreq: 0.85, swayFreq: 0.7, tiltFreq: 0.9, phase: 0.4, zPhase: 0.8 },
    { baseAngle: 5.02, arcAmp: 0.28, orbitSpeed: 0.29, floatFreq: 1.22, depthFreq: 0.95, swayFreq: 0.62, tiltFreq: 0.86, phase: 2.2, zPhase: 2.6 },
  ],
  // Stage 06: Food & Retail Readiness (FSSAI, GHMC, Swiggy & Zomato)
  5: [
    { baseAngle: 1.88, arcAmp: 0.22, orbitSpeed: 0.35, floatFreq: 1.08, depthFreq: 0.84, swayFreq: 0.71, tiltFreq: 0.89, phase: 0.3, zPhase: 0.5 },
    { baseAngle: 4.72, arcAmp: 0.42, orbitSpeed: 0.29, floatFreq: 1.24, depthFreq: 0.96, swayFreq: 0.63, tiltFreq: 0.97, phase: 1.9, zPhase: 2.1 },
    { baseAngle: 1.12, arcAmp: 0.22, orbitSpeed: 0.32, floatFreq: 0.97, depthFreq: 0.78, swayFreq: 0.77, tiltFreq: 0.83, phase: 3.7, zPhase: 4.2 },
  ],
  // Stage 07: Website & Digital Presence (Website Designing)
  6: [
    { baseAngle: 4.74, arcAmp: 0.58, orbitSpeed: 0.3, floatFreq: 1.12, depthFreq: 0.86, swayFreq: 0.68, tiltFreq: 0.9, phase: 0.6, zPhase: 1.0 },
  ],
};

interface BillboardNodeHandle {
  key: ServiceLogoKey;
  anchor: THREE.Group | null;
  panel: THREE.Group | null;
  logoMat: THREE.MeshBasicMaterial | null;
  whiteMat: THREE.MeshBasicMaterial | null;
  rimMat: THREE.MeshStandardMaterial | null;
  opacity: number;
}

export interface StageBillboardRegistry {
  setStageHandle: (stageIdx: number, nodes: BillboardNodeHandle[]) => void;
  getPanelGeos: (width: number, height: number) => {
    rimGeo: THREE.BufferGeometry;
    bodyGeo: THREE.BufferGeometry;
    planeGeo: THREE.BufferGeometry;
  };
  getPlaneGeo: (width: number, height: number) => THREE.BufferGeometry;
  dispose: () => void;
  update: (
    stageIdx: number,
    stageGroup: THREE.Group | null,
    t: number,
    dt: number,
    camera: THREE.Camera,
    isAnimated: boolean,
    motionScale: number,
    metrics: NormalizedModelMetrics | undefined,
    logoPool: ServiceLogoTexturePool | null,
  ) => void;
}

const _stageWorldQuat = new THREE.Quaternion();
const _invStageQuat = new THREE.Quaternion();
const _tiltQuat = new THREE.Quaternion();
const _tiltEuler = new THREE.Euler();

export function createStageBillboardRegistry(): StageBillboardRegistry {
  const stageNodes = new Map<number, BillboardNodeHandle[]>();
  const panelGeoCache = new Map<
    string,
    { rimGeo: THREE.BufferGeometry; bodyGeo: THREE.BufferGeometry; planeGeo: THREE.BufferGeometry }
  >();
  const planeGeoCache = new Map<string, THREE.BufferGeometry>();

  const getPlaneGeo = (width: number, height: number) => {
    const key = `${width}x${height}`;
    let geo = planeGeoCache.get(key);
    if (!geo) {
      geo = new THREE.PlaneGeometry(width, height);
      planeGeoCache.set(key, geo);
    }
    return geo;
  };

  return {
    setStageHandle(stageIdx, nodes) {
      if (nodes.length === 0) stageNodes.delete(stageIdx);
      else stageNodes.set(stageIdx, nodes);
    },
    getPanelGeos(width, height) {
      const key = `${width}x${height}`;
      let cached = panelGeoCache.get(key);
      if (!cached) {
        const cornerR = Math.min(width, height) * 0.15;
        const rimGeo = createRoundedBoxGeo(
          width + 0.022,
          height + 0.022,
          0.013,
          cornerR + 0.007,
          0.003,
          2,
          8,
        );
        const bodyGeo = createRoundedBoxGeo(
          width,
          height,
          0.017,
          cornerR,
          0.003,
          2,
          8,
        );
        cached = { rimGeo, bodyGeo, planeGeo: getPlaneGeo(width, height) };
        panelGeoCache.set(key, cached);
      }
      return cached;
    },
    getPlaneGeo,
    dispose() {
      panelGeoCache.forEach(({ rimGeo, bodyGeo }) => {
        rimGeo.dispose();
        bodyGeo.dispose();
      });
      panelGeoCache.clear();
      planeGeoCache.forEach((geo) => geo.dispose());
      planeGeoCache.clear();
    },
    update(stageIdx, stageGroup, t, dt, camera, isAnimated, motionScale, metrics, logoPool) {
      if (stageIdx < 0 || stageIdx > 6 || !stageGroup || !logoPool) return;
      const nodes = stageNodes.get(stageIdx);
      if (!nodes || nodes.length === 0) return;

      stageGroup.getWorldQuaternion(_stageWorldQuat);
      _invStageQuat.copy(_stageWorldQuat).invert();

      const ringR = metrics?.innerRingRadius ?? 2.22;
      const hx = metrics?.halfExtents.x ?? 1.48;
      const hy = metrics?.halfExtents.y ?? 1.24;
      const layout = STAGE_ORBIT_LAYOUTS[stageIdx] ?? STAGE_ORBIT_LAYOUTS[0];

      nodes.forEach((node, idx) => {
        if (!node.anchor || !node.panel) return;
        const spec = SERVICE_LOGO_SPECS[node.key];
        const texEntry = logoPool.get(node.key);

        if (!texEntry.loaded) {
          node.anchor.visible = false;
          return;
        }
        node.anchor.visible = true;

        node.opacity = isAnimated ? Math.min(1, node.opacity + dt * 6.5) : 1;
        if (node.logoMat) node.logoMat.opacity = node.opacity;
        if (node.whiteMat) node.whiteMat.opacity = node.opacity;
        if (node.rimMat) node.rimMat.opacity = node.opacity;

        const motion = layout[idx % layout.length];
        const halfW = spec.width * 0.5 + 0.014;
        const halfH = spec.height * 0.5 + 0.014;

        const theta =
          motion.baseAngle +
          (isAnimated ? Math.sin(t * motion.orbitSpeed * motionScale + motion.phase) * motion.arcAmp : 0);
        const ux = Math.cos(theta);
        const uy = Math.sin(theta);
        const absUx = Math.abs(ux);
        const absUy = Math.abs(uy);

        const floatY = isAnimated ? Math.sin(t * motion.floatFreq + motion.phase) * 0.028 * motionScale : 0;
        const floatZ = isAnimated ? Math.cos(t * motion.depthFreq + motion.phase) * 0.026 * motionScale : 0;
        const posZ = 0.16 + Math.sin(theta + motion.zPhase) * 0.08 + floatZ;

        // Exact maximum radial distance at angle `theta` so the projected outer corner stays inside `ringR`
        const camZ = Math.max(4.5, camera.position.z);
        const perspectiveFactor = camZ / Math.max(3.2, camZ - Math.max(0, posZ));
        const safeInnerR = (ringR - 0.06) / perspectiveFactor;
        const b = 2 * (absUx * halfW + absUy * halfH);
        const c = halfW * halfW + halfH * halfH - safeInnerR * safeInnerR;
        const disc = Math.max(0, b * b - 4 * c);
        const rMax = Math.max(1.25, (-b + Math.sqrt(disc)) * 0.5 - 0.03);

        // Orbit cleanly along the outer perimeter clear of the 3D diorama
        const rModelClear = Math.hypot(absUx * (hx + halfW + 0.08), absUy * (hy + halfH + 0.08));
        const r = THREE.MathUtils.clamp(Math.max(rModelClear, rMax * 0.96), rMax * 0.9, rMax);

        node.anchor.position.set(
          ux * r,
          uy * r + floatY,
          posZ,
        );

        // True front-facing billboard alignment in world space + subtle alive floating sway
        const swayY = isAnimated ? Math.sin(t * motion.swayFreq + motion.phase) * 0.042 * motionScale : 0;
        const tiltZ = isAnimated ? Math.cos(t * motion.tiltFreq + motion.phase) * 0.028 * motionScale : 0;
        _tiltEuler.set(0, swayY, tiltZ);
        _tiltQuat.setFromEuler(_tiltEuler);

        node.panel.quaternion
          .copy(_invStageQuat)
          .multiply(camera.quaternion)
          .multiply(_tiltQuat);
      });
    },
  };
}

export function StageLogoBillboards({
  stageIdx,
  logoPool,
  accent,
  registry,
}: {
  stageIdx: number;
  logoPool: ServiceLogoTexturePool | null;
  accent: SceneAccentTokens;
  registry: StageBillboardRegistry;
}) {
  const keys = JOURNEY_STAGE_LOGOS[stageIdx] ?? [];
  const handlesRef = useRef<BillboardNodeHandle[]>([]);

  useEffect(() => {
    registry.setStageHandle(stageIdx, handlesRef.current);
    return () => {
      registry.setStageHandle(stageIdx, []);
    };
  }, [registry, stageIdx, logoPool]);

  if (!logoPool || keys.length === 0) return null;

  return (
    <group>
      {keys.map((key, idx) => {
        const spec = SERVICE_LOGO_SPECS[key];
        const texEntry = logoPool.get(key);
        const panelGeos =
          spec.presentation === 'rounded-white'
            ? registry.getPanelGeos(spec.width, spec.height)
            : null;
        const planeGeo = panelGeos?.planeGeo ?? registry.getPlaneGeo(spec.width, spec.height);

        if (!handlesRef.current[idx] || handlesRef.current[idx].key !== key) {
          handlesRef.current[idx] = {
            key,
            anchor: null,
            panel: null,
            logoMat: null,
            whiteMat: null,
            rimMat: null,
            opacity: texEntry.loaded ? 1 : 0,
          };
        }

        const handle = handlesRef.current[idx];

        return (
          <group
            key={key}
            ref={(el) => {
              handle.anchor = el;
            }}
            visible={false}
          >
            <group
              ref={(el) => {
                handle.panel = el;
              }}
            >
              {spec.presentation === 'rounded-white' && panelGeos ? (
                <>
                  {/* Subtle metallic-champagne rim for 3D depth */}
                  <mesh geometry={panelGeos.rimGeo} position={[0, 0, -0.002]}>
                    <meshStandardMaterial
                      ref={(m) => {
                        handle.rimMat = m;
                      }}
                      color={accent.ringPrimary}
                      metalness={0.86}
                      roughness={0.22}
                      envMapIntensity={1.45}
                      transparent
                      opacity={handle.opacity}
                    />
                  </mesh>
                  {/* Clean rounded white panel keeping original logo colours crisp & legible */}
                  <mesh geometry={panelGeos.bodyGeo}>
                    <meshBasicMaterial
                      ref={(m) => {
                        handle.whiteMat = m;
                      }}
                      color="#FFFFFF"
                      toneMapped={false}
                      transparent
                      opacity={handle.opacity}
                    />
                  </mesh>
                  {/* Front logo artwork plane */}
                  <mesh geometry={planeGeo} position={[0, 0, 0.01]}>
                    <meshBasicMaterial
                      ref={(m) => {
                        handle.logoMat = m;
                      }}
                      map={texEntry.texture}
                      transparent
                      toneMapped={false}
                      polygonOffset
                      polygonOffsetFactor={-2}
                      opacity={handle.opacity}
                    />
                  </mesh>
                </>
              ) : (
                /* Clean transparent-edge floating emblem */
                <mesh geometry={planeGeo}>
                  <meshBasicMaterial
                    ref={(m) => {
                      handle.logoMat = m;
                    }}
                    map={texEntry.texture}
                    transparent
                    depthWrite={false}
                    toneMapped={false}
                    opacity={handle.opacity}
                  />
                </mesh>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
