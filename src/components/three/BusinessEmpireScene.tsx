import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { TierConfig } from '../../lib/tier';
import {
  PHYSICAL_BASELINE,
  useTheme,
  type SceneAccentTokens,
} from '../../lib/config/themes';
import { createStudioEnvironment } from './studioEnv';
import { createEmpireTextures } from './empireTextures';
import { createGlobeTextures } from './globeTextures';
import {
  ExecutiveDigitalDevices,
  FinancialCalculatorAndLedger,
  GlassCorporateSkyline,
  InternationalTradeArmillary,
  MetallicComplianceShield,
  PaperCharterCertificate,
  createRoundedBoxGeo,
} from './EmpireAssets';

/** Ambient multi-depth bokeh motes for foreground/background parallax */
function DepthParticles({
  count,
  enabled,
  color,
  lightMode,
}: {
  count: number;
  enabled: boolean;
  color: string;
  lightMode: boolean;
}) {
  const targetColorRef = useRef(new THREE.Color(color));
  useEffect(() => {
    targetColorRef.current.set(color);
  }, [color]);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const spreadX = layer === 0 ? 5.2 : layer === 1 ? 7.5 : 10.5;
      const zBase = layer === 0 ? 1.8 : layer === 1 ? -0.4 : -3.4;
      positions[i * 3] = (Math.random() - 0.5) * spreadX;
      positions[i * 3 + 1] = (Math.random() - 0.45) * 5.0;
      positions[i * 3 + 2] = zBase + (Math.random() - 0.5) * 1.8;
      sizes[i] = layer === 0 ? 1.2 + Math.random() * 1.0 : 0.6 + Math.random() * 1.0;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color(color) },
        uOpacityScale: { value: lightMode ? 0.36 : 0.62 },
      },
      transparent: true,
      depthWrite: false,
      blending: lightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPixelRatio;
        attribute float aSize;
        attribute float aPhase;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.5 + aPhase) * 0.12;
          pos.x += cos(uTime * 0.3 + aPhase) * 0.06;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(aSize * 16.0 * uPixelRatio / max(0.7, -mv.z), 1.5, 16.0);
          vAlpha = 0.25 + 0.4 * sin(uTime * 1.0 + aPhase);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacityScale;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float mask = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(uColor, mask * mask * vAlpha * uOpacityScale);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    material.blending = lightMode ? THREE.NormalBlending : THREE.AdditiveBlending;
    material.uniforms.uOpacityScale.value = lightMode ? 0.36 : 0.62;
    material.needsUpdate = true;
  }, [lightMode, material]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((state, delta) => {
    material.uniforms.uColor.value.lerp(targetColorRef.current, Math.min(1, delta * 8));
    if (!enabled) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = state.viewport.dpr;
  });

  return <points geometry={geometry} material={material} />;
}

/** Graceful Background Growth Trajectory Ribbon + Beveled KPI Columns */
function GrowthTrajectory({ animated, accent }: { animated: boolean; accent: SceneAccentTokens }) {
  const pulse1Ref = useRef<THREE.Mesh>(null!);
  const pulse2Ref = useRef<THREE.Mesh>(null!);
  const blueBarsRef = useRef<THREE.InstancedMesh>(null!);

  const { curve, tubeGeo, barGeo, pulseGeo } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.08, -0.76, -0.22),
      new THREE.Vector3(-0.55, -0.36, -0.48),
      new THREE.Vector3(0.08, 0.16, -0.6),
      new THREE.Vector3(0.68, 0.58, -0.44),
      new THREE.Vector3(1.04, 0.96, -0.22),
    ]);
    const tube = new THREE.TubeGeometry(c, 40, 0.014, 8, false);
    const bar = createRoundedBoxGeo(0.085, 1, 0.085, 0.015, 0.005);
    const pulse = new THREE.SphereGeometry(0.03, 10, 10);
    return { curve: c, tubeGeo: tube, barGeo: bar, pulseGeo: pulse };
  }, []);

  useEffect(() => () => {
    tubeGeo.dispose();
    barGeo.dispose();
    pulseGeo.dispose();
  }, [tubeGeo, barGeo, pulseGeo]);

  useEffect(() => {
    if (!blueBarsRef.current) return;
    const dummy = new THREE.Object3D();
    [0.18, 0.29, 0.42].forEach((h, idx) => {
      dummy.position.set((idx - 1.5) * 0.115, h / 2, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      blueBarsRef.current.setMatrixAt(idx, dummy.matrix);
    });
    blueBarsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (pulse1Ref.current) curve.getPointAt((t * 0.22) % 1, pulse1Ref.current.position);
    if (pulse2Ref.current) curve.getPointAt((t * 0.22 + 0.5) % 1, pulse2Ref.current.position);
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={accent.accentBright}
          emissive={accent.ringPrimary}
          emissiveIntensity={0.38}
          metalness={0.94}
          roughness={0.16}
          envMapIntensity={1.6}
        />
      </mesh>
      <mesh ref={pulse1Ref} geometry={pulseGeo}>
        <meshBasicMaterial color={accent.pulseColor} />
      </mesh>
      <mesh ref={pulse2Ref} geometry={pulseGeo} scale={0.85}>
        <meshBasicMaterial color={accent.accentBright} />
      </mesh>
      {/* Ascending Beveled Glass & Accent-Capped Financial Columns */}
      <group position={[0.96, -0.78, 0.24]} rotation={[0, -0.45, 0]}>
        <instancedMesh ref={blueBarsRef} args={[barGeo, undefined, 3]}>
          <meshStandardMaterial
            color="#1D4476"
            metalness={0.5}
            roughness={0.16}
            emissive="#13325A"
            emissiveIntensity={0.15}
            envMapIntensity={1.5}
          />
        </instancedMesh>
        <group position={[1.5 * 0.115, 0.28, 0]}>
          <mesh geometry={barGeo} scale={[1, 0.56, 1]}>
            <meshStandardMaterial
              color={accent.ringPrimary}
              metalness={0.94}
              roughness={0.16}
              emissive={accent.ringPrimary}
              emissiveIntensity={0.28}
              envMapIntensity={1.5}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Subtle deep-background architectural light facets */
function BackgroundArchitecturalAccents({
  animated,
  accent,
}: {
  animated: boolean;
  accent: SceneAccentTokens;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const geo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  useEffect(() => () => geo.dispose(), [geo]);

  const items = useMemo(
    () => [
      { pos: [-3.2, 1.5, -2.6] as [number, number, number], s: [0.06, 0.24, 0.06] as [number, number, number], accent: true },
      { pos: [3.4, -1.2, -2.8] as [number, number, number], s: [0.06, 0.22, 0.06] as [number, number, number], accent: false },
      { pos: [-3.4, -1.3, -3.1] as [number, number, number], s: [0.07, 0.26, 0.07] as [number, number, number], accent: false },
      { pos: [3.2, 1.55, -2.9] as [number, number, number], s: [0.065, 0.24, 0.065] as [number, number, number], accent: true },
    ],
    [],
  );

  useFrame((state) => {
    if (!animated || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      child.rotation.y += 0.004 * (i % 2 === 0 ? 1 : -1);
      child.position.y = items[i].pos[1] + Math.sin(t * 0.65 + i * 1.5) * 0.12;
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item, i) => (
        <mesh key={i} geometry={geo} position={item.pos} scale={item.s} rotation={[0.3, 0.5, 0.2]}>
          <meshStandardMaterial
            color={item.accent ? accent.ringPrimary : accent.ringSecondary}
            metalness={0.85}
            roughness={0.22}
            transparent
            opacity={0.32}
          />
        </mesh>
      ))}
    </group>
  );
}

export interface EmpireSceneState {
  /** -1 = Hero, 0..6 = Journey chapters 01..07, 7 = Final CTA */
  stage: number;
  /** Normalized scroll within the page (0..1) */
  scrollRatio: number;
  /** Pointer X/Y in [-1, 1] */
  pointerX: number;
  pointerY: number;
  /** Mobile/tablet hero stage vertical center in NDC [-1, 1], or null on desktop/other stages */
  heroStageNdcY?: number | null;
}

interface Props {
  config: TierConfig;
  stateRef: React.MutableRefObject<EmpireSceneState>;
  onReady?: () => void;
}

export default function BusinessEmpireScene({ config, stateRef, onReady }: Props) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const theme = useTheme();
  const accent = theme.scene;
  const initialAccentRef = useRef(accent);
  const appliedThemeIdRef = useRef(theme.id);

  const worldRef = useRef<THREE.Group>(null!);
  const skylineWrapRef = useRef<THREE.Group>(null!);
  const charterRef = useRef<THREE.Group>(null!);
  const calcRef = useRef<THREE.Group>(null!);
  const shieldRef = useRef<THREE.Group>(null!);
  const meridianRef = useRef<THREE.Group>(null!);
  const digitalRef = useRef<THREE.Group>(null!);
  const sweepLightRef = useRef<THREE.PointLight>(null!);
  const keySpotRef = useRef<THREE.PointLight>(null!);
  const readyFiredRef = useRef(false);
  const readyRafRef = useRef<number | null>(null);
  const firstFrameRef = useRef(false);
  const mountTimeRef = useRef<number | null>(null);

  const isAnimated = config.frameloop === 'always';
  const motionScale = config.reducedMotion ? 0.55 : 1;
  const isDesktop = size.width >= 1024;
  const isTablet = size.width >= 768 && size.width < 1024;
  const aspect = size.width / Math.max(1, size.height);

  const [mountStep, setMountStep] = useState(0);

  // Progressive multi-frame mount: split geometry/shader setup across frames to avoid main-thread long tasks
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let raf3 = 0;
    raf1 = requestAnimationFrame(() => {
      setMountStep(1);
      raf2 = requestAnimationFrame(() => {
        setMountStep(2);
        raf3 = requestAnimationFrame(() => setMountStep(3));
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cancelAnimationFrame(raf3);
    };
  }, []);

  // Baseline physical textures created once; only plinth compass rings update on theme switch
  const textures = useMemo(
    () => createEmpireTextures(config.textureRes, initialAccentRef.current),
    [config.textureRes],
  );
  const globeTextures = useMemo(
    () => (mountStep >= 2 ? createGlobeTextures('xs') : null),
    [mountStep >= 2],
  );

  useEffect(() => () => {
    textures.dispose();
  }, [textures]);

  useEffect(() => () => {
    globeTextures?.dispose();
  }, [globeTextures]);

  useEffect(() => {
    if (appliedThemeIdRef.current === theme.id) return;
    appliedThemeIdRef.current = theme.id;
    textures.updatePlinth(accent);
    invalidate();
  }, [theme.id, accent, textures, invalidate]);

  useEffect(() => {
    if (!config.enableEnv || mountStep < 1) {
      scene.environment = null;
      return;
    }
    const rt = createStudioEnvironment(gl, accent);
    scene.environment = rt.texture;
    invalidate();
    return () => {
      scene.environment = null;
      rt.dispose();
    };
  }, [gl, scene, config.enableEnv, accent, invalidate, mountStep >= 1]);

  useEffect(() => {
    return () => {
      if (readyRafRef.current !== null) cancelAnimationFrame(readyRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (isAnimated && stateRef.current.stage < 0) {
      camera.position.set(0, 1.15, isDesktop ? 9.4 : 10.6);
    }
  }, [camera, isAnimated, isDesktop, stateRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { stage, pointerX, pointerY, heroStageNdcY } = stateRef.current;

    const isFirstFrame = !firstFrameRef.current;
    if (isFirstFrame) {
      firstFrameRef.current = true;
      mountTimeRef.current = stage >= 0 || !isAnimated ? t - 2 : t;
      readyRafRef.current = requestAnimationFrame(() => {
        readyRafRef.current = null;
        const ctx = gl.getContext();
        if (
          !readyFiredRef.current &&
          ctx &&
          !ctx.isContextLost() &&
          ctx.drawingBufferWidth > 0 &&
          ctx.drawingBufferHeight > 0
        ) {
          readyFiredRef.current = true;
          onReady?.();
        }
      });
    }

    const elapsedSinceMount = mountTimeRef.current !== null ? t - mountTimeRef.current : 2;
    const introEase = !isAnimated || stage >= 0 ? 1 : Math.min(1, elapsedSinceMount / 1.7);
    const snap = !isAnimated || (isFirstFrame && stage >= 0);
    const step = (curr: number, target: number, lambda: number) =>
      snap ? target : THREE.MathUtils.damp(curr, target, lambda, dt);

    const activeWorldScale =
      stage < 0
        ? isDesktop
          ? 0.94
          : isTablet
            ? 0.78
            : 0.66
        : isDesktop
          ? 0.96
          : isTablet
            ? 0.84
            : 0.72;

    let targetWorldX = 0;
    let targetWorldY = -0.32;
    let targetWorldRotY = isAnimated ? Math.sin(t * 0.2) * 0.14 : 0.1;
    const targetCamX = 0;
    let targetCamY = 0.22;
    let targetCamZ = isDesktop ? 6.85 : isTablet ? 8.3 : 9.4;

    if (stage < 0) {
      if (isDesktop) {
        // Desktop Hero: frame entire 3D Empire cleanly within the right 60% (centered at 70%, ndcX = +0.40)
        const heroCamZ = Math.max(6.85, Math.min(8.2, 10.2 / Math.max(1.15, aspect)));
        const heroHalfW = aspect * heroCamZ * 0.34433;
        targetCamZ = heroCamZ;
        targetWorldX = (0.4 * heroHalfW) / 0.92;
        targetWorldY = -0.32;
        targetCamY = 0.22;
      } else {
        // Mobile / Tablet Hero: position 3D Empire below stacked content in [data-hero-stage]
        const mobileHalfH = targetCamZ * 0.34433;
        const desiredNdcY = heroStageNdcY ?? -0.42;
        targetWorldX = 0;
        targetCamY = 0.14;
        targetWorldY = (desiredNdcY * mobileHalfH - 0.55 * activeWorldScale) / 0.85;
      }
    } else if (stage >= 0 && stage <= 6) {
      targetWorldX = isDesktop ? Math.min(1.66, Math.max(1.22, aspect * 1.02)) : 0;
      targetWorldY = isDesktop ? -0.26 : -0.06;
      targetCamZ = isDesktop ? 6.45 : isTablet ? 7.4 : 8.2;

      const stageAngles = [0.1, 0.08, -0.1, -0.08, 0.12, -0.06, 0.02];
      const stageCamY = [0.28, 0.2, 0.18, 0.22, 0.26, 0.18, 0.24];
      targetWorldRotY = stageAngles[stage] + (isAnimated ? Math.sin(t * 0.3) * 0.04 : 0);
      targetCamY = stageCamY[stage];
    } else if (stage === 7) {
      targetWorldX = 0;
      targetWorldY = -0.34;
      targetCamY = 0.08;
      targetCamZ = isDesktop ? 6.5 : isTablet ? 7.45 : 8.2;
      targetWorldRotY = isAnimated ? Math.sin(t * 0.26) * 0.22 : 0.14;
    }

    const pX = isAnimated ? pointerX * (isDesktop ? 0.3 : 0.12) * motionScale : 0;
    const pY = isAnimated ? pointerY * (isDesktop ? 0.18 : 0.08) * motionScale : 0;

    const startZ = isDesktop ? 8.6 : 10.6;
    const desiredCamZ = THREE.MathUtils.lerp(startZ, targetCamZ, 1 - Math.pow(1 - introEase, 3));

    camera.position.x = step(camera.position.x, targetCamX + pX * 0.55, 3.8);
    camera.position.y = step(camera.position.y, targetCamY - pY * 0.36, 3.8);
    camera.position.z = step(camera.position.z, desiredCamZ, 3.8);
    camera.lookAt(targetWorldX * 0.08, targetWorldY * 0.15, 0);

    if (worldRef.current) {
      if (isFirstFrame && stage < 0) {
        worldRef.current.position.x = targetWorldX;
        worldRef.current.position.y = targetWorldY;
        worldRef.current.scale.setScalar(activeWorldScale);
      } else {
        worldRef.current.position.x = step(worldRef.current.position.x, targetWorldX, 3.6);
        worldRef.current.position.y = step(
          worldRef.current.position.y,
          targetWorldY + (isAnimated ? Math.sin(t * 0.65) * 0.035 : 0),
          3.6,
        );
        worldRef.current.scale.setScalar(step(worldRef.current.scale.x, activeWorldScale, 3.8));
      }
      worldRef.current.rotation.y = step(
        worldRef.current.rotation.y,
        targetWorldRotY + pX * 0.18,
        3.2,
      );
      worldRef.current.rotation.x = step(worldRef.current.rotation.x, -pY * 0.08, 3.5);
    }

    const hasForegroundHero = stage >= 1 && stage <= 5;

    if (skylineWrapRef.current) {
      const skyTargetZ = hasForegroundHero ? -0.45 : 0;
      const skyTargetScale = hasForegroundHero ? 0.92 : 1.04;
      skylineWrapRef.current.position.z = step(skylineWrapRef.current.position.z, skyTargetZ, 4.2);
      skylineWrapRef.current.scale.setScalar(step(skylineWrapRef.current.scale.x, skyTargetScale, 4.2));
    }

    if (charterRef.current) {
      const active = stage === 1;
      const targetX = active ? 0.0 : hasForegroundHero ? -1.36 : -1.34;
      const targetZ = active ? 1.72 : hasForegroundHero ? -0.42 : 0.38;
      const targetY = (active ? 0.2 : 0.46) + (isAnimated ? Math.sin(t * 0.85 + 0.5) * 0.05 : 0);
      const targetRotY = active ? 0.05 : 0.34;
      const targetS = active ? 1.56 : hasForegroundHero ? 0.78 : 0.9;
      charterRef.current.position.x = step(charterRef.current.position.x, targetX, 4.6);
      charterRef.current.position.y = step(charterRef.current.position.y, targetY, 4.6);
      charterRef.current.position.z = step(charterRef.current.position.z, targetZ, 4.6);
      charterRef.current.rotation.y = step(
        charterRef.current.rotation.y,
        targetRotY + (isAnimated ? Math.sin(t * 0.4) * 0.06 : 0),
        4.2,
      );
      charterRef.current.scale.setScalar(step(charterRef.current.scale.x, targetS, 4.6));
    }

    if (calcRef.current) {
      const active = stage === 2;
      const targetX = active ? 0.02 : hasForegroundHero ? -1.28 : -1.22;
      const targetZ = active ? 1.72 : hasForegroundHero ? -0.25 : 0.54;
      const targetY = (active ? 0.14 : -0.4) + (isAnimated ? Math.sin(t * 0.9 + 1.4) * 0.05 : 0);
      const targetRotY = active ? 0.08 : 0.28;
      const targetS = active ? 1.52 : hasForegroundHero ? 0.74 : 0.86;
      calcRef.current.position.x = step(calcRef.current.position.x, targetX, 4.6);
      calcRef.current.position.y = step(calcRef.current.position.y, targetY, 4.6);
      calcRef.current.position.z = step(calcRef.current.position.z, targetZ, 4.6);
      calcRef.current.rotation.y = step(
        calcRef.current.rotation.y,
        targetRotY + (isAnimated ? Math.cos(t * 0.42) * 0.06 : 0),
        4.2,
      );
      calcRef.current.scale.setScalar(step(calcRef.current.scale.x, targetS, 4.6));
    }

    if (shieldRef.current) {
      const active = stage === 3;
      const targetX = active ? 0.0 : hasForegroundHero ? 1.38 : 1.34;
      const targetZ = active ? 1.72 : hasForegroundHero ? -0.35 : 0.44;
      const targetY = (active ? 0.18 : 0.36) + (isAnimated ? Math.sin(t * 1.0 + 2.2) * 0.05 : 0);
      const targetRotY = active ? 0.06 : -0.28;
      const targetS = active ? 1.54 : hasForegroundHero ? 0.78 : 0.9;
      shieldRef.current.position.x = step(shieldRef.current.position.x, targetX, 4.6);
      shieldRef.current.position.y = step(shieldRef.current.position.y, targetY, 4.6);
      shieldRef.current.position.z = step(shieldRef.current.position.z, targetZ, 4.6);
      shieldRef.current.rotation.y = step(
        shieldRef.current.rotation.y,
        targetRotY + (isAnimated ? Math.cos(t * 0.46) * 0.06 : 0),
        4.2,
      );
      shieldRef.current.scale.setScalar(step(shieldRef.current.scale.x, targetS, 4.6));
    }

    if (meridianRef.current) {
      const active = stage === 4;
      const targetX = active ? 0.0 : hasForegroundHero ? 1.24 : 1.18;
      const targetZ = active ? 1.72 : hasForegroundHero ? -0.72 : -0.38;
      const targetY = (active ? 0.22 : 0.98) + (isAnimated ? Math.sin(t * 0.78 + 3.4) * 0.05 : 0);
      const targetS = active ? 1.56 : hasForegroundHero ? 0.78 : 0.92;
      meridianRef.current.position.x = step(meridianRef.current.position.x, targetX, 4.6);
      meridianRef.current.position.y = step(meridianRef.current.position.y, targetY, 4.6);
      meridianRef.current.position.z = step(meridianRef.current.position.z, targetZ, 4.6);
      meridianRef.current.scale.setScalar(step(meridianRef.current.scale.x, targetS, 4.6));
    }

    if (digitalRef.current) {
      const active = stage === 5;
      const targetX = active ? 0.0 : hasForegroundHero ? 1.3 : 1.24;
      const targetZ = active ? 1.74 : hasForegroundHero ? -0.48 : -0.22;
      const targetY = (active ? 0.18 : -0.42) + (isAnimated ? Math.sin(t * 0.92 + 4.7) * 0.05 : 0);
      const targetRotY = active ? 0.06 : -0.32;
      const targetS = active ? 1.5 : hasForegroundHero ? 0.76 : 0.88;
      digitalRef.current.position.x = step(digitalRef.current.position.x, targetX, 4.6);
      digitalRef.current.position.y = step(digitalRef.current.position.y, targetY, 4.6);
      digitalRef.current.position.z = step(digitalRef.current.position.z, targetZ, 4.6);
      digitalRef.current.rotation.y = step(
        digitalRef.current.rotation.y,
        targetRotY + (isAnimated ? Math.sin(t * 0.34) * 0.06 : 0),
        4.2,
      );
      digitalRef.current.scale.setScalar(step(digitalRef.current.scale.x, targetS, 4.6));
    }

    if (sweepLightRef.current && isAnimated) {
      sweepLightRef.current.position.set(
        Math.cos(t * 0.58) * 4.2,
        2.1 + Math.sin(t * 0.36) * 0.7,
        Math.sin(t * 0.58) * 4.2,
      );
    }
    if (keySpotRef.current) {
      keySpotRef.current.position.set(targetWorldX + 1.2, 1.4, 4.2);
    }
  });

  const worldScale = isDesktop ? 0.96 : isTablet ? 0.84 : 0.72;

  return (
    <>
      {/* Neutral white/studio key lighting (baseline) + selective subtle rim/bounce lighting */}
      <ambientLight intensity={PHYSICAL_BASELINE.ambientIntensity} color={PHYSICAL_BASELINE.ambientLight} />
      <directionalLight position={[5.5, 6.2, 5.2]} intensity={PHYSICAL_BASELINE.keyIntensity} color={PHYSICAL_BASELINE.keyLight} />
      <directionalLight position={[-6, 2.2, -4]} intensity={accent.rimIntensity} color={accent.rimLight} />
      <directionalLight position={[0, -4, 3.5]} intensity={accent.bounceIntensity} color={accent.bounceLight} />
      {config.highDetail && (
        <pointLight ref={keySpotRef} position={[1.2, 1.4, 4.2]} intensity={PHYSICAL_BASELINE.spotIntensity} color={PHYSICAL_BASELINE.spotLight} distance={12} />
      )}
      {config.tier !== 'LOW' && (
        <pointLight ref={sweepLightRef} position={[3.5, 2.2, 3.5]} intensity={accent.sweepIntensity} color={accent.sweepLight} distance={14} />
      )}

      <group ref={worldRef} scale={worldScale}>
        {/* Architectural Backdrop Meridian Halo (Selective Orbital Rings) */}
        <mesh position={[0, 0.22, -0.52]} rotation={[0.16, 0, 0]}>
          <torusGeometry args={[1.76, 0.007, 8, 72]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} transparent opacity={0.42} />
        </mesh>
        <mesh position={[0, 0.22, -0.52]} rotation={[1.42, 0.28, 0]}>
          <torusGeometry args={[1.98, 0.0045, 8, 72]} />
          <meshStandardMaterial color={accent.ringSecondary} metalness={0.82} roughness={0.24} transparent opacity={0.28} />
        </mesh>

        {/* Centerpiece: Realistic Glass Corporate Skyline + Selective Growth Trajectory */}
        <group ref={skylineWrapRef}>
          <GlassCorporateSkyline
            textures={textures}
            animated={isAnimated}
            accent={accent}
            highDetail={config.highDetail}
            showMullions={config.tier !== 'LOW'}
          />
          <GrowthTrajectory animated={isAnimated} accent={accent} />
        </group>

        {/* Stage 02 Satellite: Realistic Cotton-Paper Charter Certificate + Gold Seal */}
        {mountStep >= 1 && (
          <group ref={charterRef} position={[-1.36, 0.44, 0.36]}>
            <PaperCharterCertificate textures={textures} />
          </group>
        )}

        {/* Stage 03 Satellite: Realistic Financial Calculator + Tax Ledger */}
        {mountStep >= 1 && (
          <group ref={calcRef} position={[-1.24, -0.42, 0.52]}>
            <FinancialCalculatorAndLedger textures={textures} accent={accent} />
          </group>
        )}

        {/* Stage 04 Satellite: CNC-Milled Metallic Compliance Shield (Selective Shield Details) */}
        {mountStep >= 2 && (
          <group ref={shieldRef} position={[1.36, 0.34, 0.42]}>
            <MetallicComplianceShield accent={accent} highDetail={config.highDetail} />
          </group>
        )}

        {/* Stage 05 Satellite: Trade Armillary (Selective Orbital Rings + Realistic Earth) */}
        {mountStep >= 2 && globeTextures && (
          <group ref={meridianRef} position={[1.18, 0.94, -0.42]}>
            <InternationalTradeArmillary
              globeTextures={globeTextures}
              animated={isAnimated}
              accent={accent}
              sphereSegments={config.sphereSegments}
            />
          </group>
        )}

        {/* Stage 06 Satellite: Realistic Unibody Executive Laptop & Titanium Smartphone */}
        {mountStep >= 3 && (
          <group ref={digitalRef} position={[1.26, -0.44, -0.28]}>
            <ExecutiveDigitalDevices textures={textures} accent={accent} />
          </group>
        )}
      </group>

      {mountStep >= 3 && config.enableArtifacts && (
        <BackgroundArchitecturalAccents animated={isAnimated} accent={accent} />
      )}
      {mountStep >= 3 && config.enableSparkles && (
        <DepthParticles
          count={config.pointsCount}
          enabled={isAnimated}
          color={accent.particleColor}
          lightMode={accent.particleLightMode}
        />
      )}
    </>
  );
}
