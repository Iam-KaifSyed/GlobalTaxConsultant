import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { TierConfig } from '../../lib/tier';
import type { StageFrame } from '../../lib/empireStage';
import {
  PHYSICAL_BASELINE,
  useTheme,
  type SceneAccentTokens,
} from '../../lib/config/themes';
import { createStudioEnvironment } from './studioEnv';
import { createEmpireTextures } from './empireTextures';
import { createGlobeTextures } from './globeTextures';
import { normalizeModelByBounds, type NormalizedModelMetrics } from './modelBounds';
import { createServiceLogoTexturePool } from './serviceLogoTextures';
import { createStageBillboardRegistry, StageLogoBillboards } from './StageLogoBillboards';
import {
  BusinessRegistrationDiorama,
  GlassCorporateSkyline,
  GstTaxationDiorama,
  HeroServiceOrbit,
  ImportExportDiorama,
  LicencesPermitsDiorama,
  SwiggyZomatoDiorama,
  TrademarkDiorama,
  WebsiteDigitalDiorama,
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

/** Precision Architectural Growth Trajectory Arc + Smoked Glass & Brass Columns */
function GrowthTrajectory({ animated, accent }: { animated: boolean; accent: SceneAccentTokens }) {
  const pulse1Ref = useRef<THREE.Mesh>(null!);
  const pulse2Ref = useRef<THREE.Mesh>(null!);
  const glassBarsRef = useRef<THREE.InstancedMesh>(null!);

  const { curve, tubeGeo, barGeo, pulseGeo } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.08, -0.76, -0.22),
      new THREE.Vector3(-0.55, -0.36, -0.48),
      new THREE.Vector3(0.08, 0.16, -0.6),
      new THREE.Vector3(0.68, 0.58, -0.44),
      new THREE.Vector3(1.04, 0.96, -0.22),
    ]);
    const tube = new THREE.TubeGeometry(c, 52, 0.008, 10, false);
    const bar = createRoundedBoxGeo(0.072, 1, 0.072, 0.008, 0.0025);
    const pulse = new THREE.SphereGeometry(0.018, 12, 12);
    return { curve: c, tubeGeo: tube, barGeo: bar, pulseGeo: pulse };
  }, []);

  useEffect(() => () => {
    tubeGeo.dispose();
    barGeo.dispose();
    pulseGeo.dispose();
  }, [tubeGeo, barGeo, pulseGeo]);

  useEffect(() => {
    if (!glassBarsRef.current) return;
    const dummy = new THREE.Object3D();
    [0.18, 0.29, 0.42].forEach((h, idx) => {
      dummy.position.set((idx - 1.5) * 0.105, h / 2, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      glassBarsRef.current.setMatrixAt(idx, dummy.matrix);
    });
    glassBarsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (pulse1Ref.current) curve.getPointAt((t * 0.18) % 1, pulse1Ref.current.position);
    if (pulse2Ref.current) curve.getPointAt((t * 0.18 + 0.5) % 1, pulse2Ref.current.position);
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={accent.accentBright}
          emissive={accent.ringPrimary}
          emissiveIntensity={0.22}
          metalness={0.95}
          roughness={0.16}
          envMapIntensity={1.65}
        />
      </mesh>
      <mesh ref={pulse1Ref} geometry={pulseGeo}>
        <meshBasicMaterial color={accent.pulseColor} />
      </mesh>
      <mesh ref={pulse2Ref} geometry={pulseGeo} scale={0.82}>
        <meshBasicMaterial color={accent.accentBright} />
      </mesh>
      {/* Ascending Architectural Smoked-Glass & Brass-Capped Columns */}
      <group position={[0.96, -0.78, 0.24]} rotation={[0, -0.45, 0]}>
        <instancedMesh ref={glassBarsRef} args={[barGeo, undefined, 3]}>
          <meshStandardMaterial
            color="#192330"
            metalness={0.62}
            roughness={0.16}
            envMapIntensity={1.65}
          />
        </instancedMesh>
        <group position={[1.5 * 0.105, 0.28, 0]}>
          <mesh geometry={barGeo} scale={[1, 0.56, 1]}>
            <meshStandardMaterial
              color={accent.ringPrimary}
              metalness={0.95}
              roughness={0.18}
              envMapIntensity={1.6}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Restrained architectural background depth monoliths (subtle smoked glass & brass edge) */
function BackgroundArchitecturalAccents({
  animated,
  accent,
}: {
  animated: boolean;
  accent: SceneAccentTokens;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useEffect(() => () => geo.dispose(), [geo]);

  const items = useMemo(
    () => [
      { pos: [-3.3, 1.45, -2.8] as [number, number, number], s: [0.014, 0.42, 0.014] as [number, number, number], accent: true },
      { pos: [3.5, -1.25, -3.0] as [number, number, number], s: [0.014, 0.36, 0.014] as [number, number, number], accent: false },
      { pos: [-3.5, -1.35, -3.2] as [number, number, number], s: [0.016, 0.4, 0.016] as [number, number, number], accent: false },
      { pos: [3.3, 1.5, -3.1] as [number, number, number], s: [0.014, 0.38, 0.014] as [number, number, number], accent: true },
    ],
    [],
  );

  useFrame((state) => {
    if (!animated || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      child.position.y = items[i].pos[1] + Math.sin(t * 0.45 + i * 1.5) * 0.06;
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item, i) => (
        <mesh key={i} geometry={geo} position={item.pos} scale={item.s} rotation={[0.12, 0.4, 0.08]}>
          <meshStandardMaterial
            color={item.accent ? accent.ringPrimary : accent.ringSecondary}
            metalness={0.9}
            roughness={0.2}
            transparent
            opacity={0.22}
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
  /** Interactive mouse-drag turnaround angles (radians) & inertia velocity */
  dragYaw: number;
  dragPitch: number;
  dragVelX: number;
  dragVelY: number;
  isDragging: boolean;
  /** Mobile/tablet hero stage vertical center in NDC [-1, 1], or null on desktop/other stages */
  heroStageNdcY?: number | null;
  /** Screen-space framing derived from active drag/stage container */
  stageFrame: StageFrame;
  /** Increments when the scene should snap cleanly without crossfade */
  snapCounter: number;
}

interface Props {
  config: TierConfig;
  stateRef: React.MutableRefObject<EmpireSceneState>;
  journeyActive?: boolean;
  onReady?: () => void;
}

const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(38 * 0.5));
const SKYLINE_TARGET_RADIUS = 1.92;
const JOURNEY_TARGET_RADIUS = 1.88;
const RING_PADDING = 0.18;
const JOURNEY_RING_PADDING = 0.26;
const OUTER_RING_RATIO = 1.095;
const JOURNEY_OUTER_RING_RATIO = 1.085;
const JOURNEY_BOUNDS_OPTIONS = {
  tightVertexBounds: true,
  balanceProminence: true,
  maxScale: 3.2,
  outerRingRatio: JOURNEY_OUTER_RING_RATIO,
} as const;

export default function BusinessEmpireScene({
  config,
  stateRef,
  journeyActive = false,
  onReady,
}: Props) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const theme = useTheme();
  const accent = theme.scene;
  const initialAccentRef = useRef(accent);
  const appliedThemeIdRef = useRef(theme.id);

  const worldRef = useRef<THREE.Group>(null!);
  const ring1Ref = useRef<THREE.Mesh>(null!);
  const ring2Ref = useRef<THREE.Mesh>(null!);

  const skylineWrapRef = useRef<THREE.Group>(null!);
  const skylineNormRef = useRef<THREE.Group>(null!);

  const stage0Ref = useRef<THREE.Group>(null!);
  const stage1Ref = useRef<THREE.Group>(null!);
  const stage2Ref = useRef<THREE.Group>(null!);
  const stage3Ref = useRef<THREE.Group>(null!);
  const stage4Ref = useRef<THREE.Group>(null!);
  const stage5Ref = useRef<THREE.Group>(null!);
  const stage6Ref = useRef<THREE.Group>(null!);

  const norm0Ref = useRef<THREE.Group>(null!);
  const norm1Ref = useRef<THREE.Group>(null!);
  const norm2Ref = useRef<THREE.Group>(null!);
  const norm3Ref = useRef<THREE.Group>(null!);
  const norm4Ref = useRef<THREE.Group>(null!);
  const norm5Ref = useRef<THREE.Group>(null!);
  const norm6Ref = useRef<THREE.Group>(null!);

  const sweepLightRef = useRef<THREE.PointLight>(null!);
  const keySpotRef = useRef<THREE.PointLight>(null!);

  const readyFiredRef = useRef(false);
  const readyRafRef = useRef<number | null>(null);
  const firstFrameRef = useRef(false);
  const mountTimeRef = useRef<number | null>(null);

  // Exclusive transition state (prevents two models from ever intersecting/overlapping)
  const displayedStageRef = useRef<number>(stateRef.current.stage);
  const phaseRef = useRef<'idle' | 'exiting' | 'entering'>('idle');
  const phaseScaleRef = useRef<number>(1);
  const lastSnapCounterRef = useRef<number>(-1);
  const targetWasMountedRef = useRef<boolean>(false);
  const ringRadiusRef = useRef<number>(
    stateRef.current.stage >= 0 && stateRef.current.stage <= 6
      ? JOURNEY_TARGET_RADIUS + JOURNEY_RING_PADDING
      : SKYLINE_TARGET_RADIUS + RING_PADDING,
  );
  const boundsMapRef = useRef<Record<number, NormalizedModelMetrics>>({});

  const isAnimated = config.frameloop === 'always';
  const motionScale = config.reducedMotion ? 0.55 : 1;
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : size.width;
  const isDesktop = viewportW >= 1024;
  const isTablet = viewportW >= 768 && viewportW < 1024;
  const aspect = size.width / Math.max(1, size.height);

  const [mountStep, setMountStep] = useState(1);
  const [journeyStep, setJourneyStep] = useState(journeyActive ? 1 : 0);

  // Mount Hero scene completely right on load (single unified shader compilation pass)
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMountStep(2));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Mount Journey dioramas (Stages 01–07) progressively once user starts scrolling or jumps to #journey
  useEffect(() => {
    if (!journeyActive) return;
    let raf1 = 0;
    let raf2 = 0;
    let raf3 = 0;
    setJourneyStep((prev) => (prev >= 1 ? prev : 1));
    raf1 = requestAnimationFrame(() => {
      setJourneyStep((prev) => (prev >= 2 ? prev : 2));
      raf2 = requestAnimationFrame(() => {
        setJourneyStep((prev) => (prev >= 3 ? prev : 3));
        raf3 = requestAnimationFrame(() => setJourneyStep(4));
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cancelAnimationFrame(raf3);
    };
  }, [journeyActive]);

  // Baseline physical textures created once; only plinth compass rings update on theme switch
  const textures = useMemo(
    () => createEmpireTextures(config.textureRes, initialAccentRef.current),
    [config.textureRes],
  );
  const globeTextures = useMemo(
    () => (mountStep >= 1 ? createGlobeTextures('xs') : null),
    [mountStep >= 1],
  );
  const logoPool = useMemo(() => {
    if (journeyStep < 1) return null;
    return createServiceLogoTexturePool(
      config.textureRes,
      gl.capabilities.getMaxAnisotropy(),
      () => invalidate(),
    );
  }, [journeyStep >= 1, config.textureRes, gl, invalidate]);
  const billboardRegistry = useMemo(() => createStageBillboardRegistry(), []);

  useEffect(() => () => {
    textures.dispose();
  }, [textures]);

  useEffect(() => () => {
    globeTextures?.dispose();
  }, [globeTextures]);

  useEffect(() => () => {
    logoPool?.dispose();
  }, [logoPool]);

  useEffect(() => () => {
    billboardRegistry.dispose();
  }, [billboardRegistry]);

  useEffect(() => {
    if (appliedThemeIdRef.current === theme.id) return;
    appliedThemeIdRef.current = theme.id;
    textures.updatePlinth(accent);
    invalidate();
  }, [theme.id, accent, textures, invalidate]);

  // Attach studio environment synchronously during render so Three.js never compiles shaders twice
  // (once without envMap, then again after useEffect binds scene.environment).
  const envTarget = useMemo(() => {
    if (!config.enableEnv) return null;
    return createStudioEnvironment(gl, accent);
  }, [gl, config.enableEnv, accent]);

  if (scene.environment !== (envTarget?.texture ?? null)) {
    scene.environment = envTarget?.texture ?? null;
  }

  useEffect(() => {
    invalidate();
    return () => {
      if (envTarget) {
        if (scene.environment === envTarget.texture) scene.environment = null;
        envTarget.dispose();
      }
    };
  }, [scene, envTarget, invalidate]);

  // Dynamically center and scale each model using its bounding box whenever new parts mount
  useEffect(() => {
    if (skylineNormRef.current) {
      const m = normalizeModelByBounds(skylineNormRef.current, SKYLINE_TARGET_RADIUS, RING_PADDING);
      if (m) boundsMapRef.current[-1] = m;
    }
    const normRefs = [
      norm0Ref.current,
      norm1Ref.current,
      norm2Ref.current,
      norm3Ref.current,
      norm4Ref.current,
      norm5Ref.current,
      norm6Ref.current,
    ];
    normRefs.forEach((normGrp, idx) => {
      if (!normGrp || boundsMapRef.current[idx]) return;
      const m = normalizeModelByBounds(
        normGrp,
        JOURNEY_TARGET_RADIUS,
        JOURNEY_RING_PADDING,
        JOURNEY_BOUNDS_OPTIONS,
      );
      if (m) boundsMapRef.current[idx] = m;
    });
    invalidate();
  }, [mountStep, journeyStep, globeTextures, isDesktop, config.tier, invalidate]);

  useEffect(() => {
    return () => {
      if (readyRafRef.current !== null) cancelAnimationFrame(readyRafRef.current);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const {
      stage: targetStage,
      pointerX,
      pointerY,
      heroStageNdcY,
      isDragging,
      stageFrame,
      snapCounter,
    } = stateRef.current;

    if (!isDragging) {
      const hasVel =
        Math.abs(stateRef.current.dragVelX) > 0.0015 ||
        Math.abs(stateRef.current.dragVelY) > 0.0015;
      if (hasVel) {
        stateRef.current.dragYaw += stateRef.current.dragVelX * dt;
        stateRef.current.dragPitch = THREE.MathUtils.clamp(
          stateRef.current.dragPitch + stateRef.current.dragVelY * dt,
          -0.65,
          0.72,
        );
        const decay = Math.exp(-4.2 * dt);
        stateRef.current.dragVelX *= decay;
        stateRef.current.dragVelY *= decay;
        if (!isAnimated) invalidate();
      } else {
        stateRef.current.dragVelX = 0;
        stateRef.current.dragVelY = 0;
      }
    }

    const { dragYaw, dragPitch } = stateRef.current;

    const stageGroups = [
      stage0Ref.current,
      stage1Ref.current,
      stage2Ref.current,
      stage3Ref.current,
      stage4Ref.current,
      stage5Ref.current,
      stage6Ref.current,
    ];
    const normGroups = [
      norm0Ref.current,
      norm1Ref.current,
      norm2Ref.current,
      norm3Ref.current,
      norm4Ref.current,
      norm5Ref.current,
      norm6Ref.current,
    ];

    const getPivotGroup = (s: number) => {
      if (s === -1 || s === 7) return skylineWrapRef.current;
      if (s >= 0 && s <= 6) return stageGroups[s];
      return null;
    };

    const isStageReady = (s: number) => {
      if (s === -1 || s === 7) return Boolean(skylineWrapRef.current && mountStep >= 1);
      if (s >= 0 && s <= 6) return Boolean(stageGroups[s] && normGroups[s]);
      return false;
    };

    // Ensure bounds are measured if a stage mounted since last effect
    const activeKey = targetStage === 7 ? -1 : targetStage;
    const activeNorm = activeKey === -1 ? skylineNormRef.current : normGroups[activeKey];
    if (activeNorm && !boundsMapRef.current[activeKey]) {
      const m =
        activeKey === -1
          ? normalizeModelByBounds(activeNorm, SKYLINE_TARGET_RADIUS, RING_PADDING)
          : normalizeModelByBounds(
              activeNorm,
              JOURNEY_TARGET_RADIUS,
              JOURNEY_RING_PADDING,
              JOURNEY_BOUNDS_OPTIONS,
            );
      if (m) boundsMapRef.current[activeKey] = m;
    }

    const isFirstFrame = !firstFrameRef.current;
    if (isFirstFrame) {
      firstFrameRef.current = true;
      mountTimeRef.current = targetStage >= 0 || !isAnimated ? t - 2 : t;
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

    const targetIsReady = isStageReady(targetStage);
    const justMountedTarget = targetIsReady && !targetWasMountedRef.current;
    targetWasMountedRef.current = targetIsReady;

    const snapRequested = snapCounter !== lastSnapCounterRef.current;
    if (snapRequested) lastSnapCounterRef.current = snapCounter;

    const snap = !isAnimated || isFirstFrame || snapRequested || justMountedTarget;

    // Exclusive single-model transition state machine: never show two models at once
    if (snap) {
      displayedStageRef.current = targetStage;
      phaseRef.current = 'idle';
      phaseScaleRef.current = 1;
    } else if (displayedStageRef.current !== targetStage) {
      const bothSkyline =
        (displayedStageRef.current === -1 || displayedStageRef.current === 7) &&
        (targetStage === -1 || targetStage === 7);
      if (bothSkyline) {
        displayedStageRef.current = targetStage;
        phaseRef.current = 'idle';
        phaseScaleRef.current = 1;
      } else if (phaseRef.current !== 'exiting') {
        phaseRef.current = 'exiting';
      }
    }

    if (!snap) {
      if (phaseRef.current === 'exiting') {
        phaseScaleRef.current = THREE.MathUtils.damp(phaseScaleRef.current, 0, 20, dt);
        if (phaseScaleRef.current <= 0.055) {
          const oldGrp = getPivotGroup(displayedStageRef.current);
          if (oldGrp) {
            oldGrp.visible = false;
            oldGrp.scale.setScalar(0.001);
          }
          displayedStageRef.current = targetStage;
          phaseRef.current = 'entering';
          phaseScaleRef.current = 0.14;
          const newGrp = getPivotGroup(targetStage);
          if (newGrp) {
            newGrp.rotation.set(0, 0, 0);
            newGrp.position.set(0, -0.1, 0);
          }
        }
      } else if (phaseRef.current === 'entering') {
        if (isStageReady(displayedStageRef.current)) {
          phaseScaleRef.current = THREE.MathUtils.damp(phaseScaleRef.current, 1, 13, dt);
          if (phaseScaleRef.current >= 0.994) {
            phaseScaleRef.current = 1;
            phaseRef.current = 'idle';
          }
        }
      } else {
        phaseScaleRef.current = 1;
      }
    }

    const activeStage = displayedStageRef.current;
    const isJourneyStage = activeStage >= 0 && activeStage <= 6;
    const metricsKey = activeStage === 7 || activeStage === -1 ? -1 : activeStage;
    const activeMetrics = boundsMapRef.current[metricsKey];
    const targetInnerRing =
      activeMetrics?.innerRingRadius ??
      (isJourneyStage ? JOURNEY_TARGET_RADIUS + JOURNEY_RING_PADDING : SKYLINE_TARGET_RADIUS + RING_PADDING);
    const activeOuterRatio = isJourneyStage ? JOURNEY_OUTER_RING_RATIO : OUTER_RING_RATIO;

    const elapsedSinceMount = mountTimeRef.current !== null ? t - mountTimeRef.current : 2;
    const introEase = !isAnimated || targetStage >= 0 ? 1 : Math.min(1, elapsedSinceMount / 1.7);
    const step = (curr: number, target: number, lambda: number) =>
      snap ? target : THREE.MathUtils.damp(curr, target, lambda, dt);

    // Smoothly fit orbital rings around the currently displayed model's bounding box
    ringRadiusRef.current = step(ringRadiusRef.current, targetInnerRing, 10);
    if (ring1Ref.current) {
      ring1Ref.current.position.z = isJourneyStage ? 0 : -0.05;
      ring1Ref.current.scale.setScalar(ringRadiusRef.current);
    }
    if (ring2Ref.current) {
      ring2Ref.current.scale.setScalar(ringRadiusRef.current * activeOuterRatio);
    }

    const liveViewportW = typeof window !== 'undefined' ? window.innerWidth : size.width;
    const liveIsDesktop = liveViewportW >= 1024;
    const liveIsTablet = liveViewportW >= 768 && liveViewportW < 1024;
    const activeWorldScale = liveIsDesktop ? 1.04 : liveIsTablet ? 0.88 : 0.76;
    let targetWorldX = 0;
    let targetWorldY = 0;
    let targetWorldRotY = isAnimated ? Math.sin(t * 0.2) * 0.1 : 0.08;
    const targetCamX = 0;
    let targetCamY = 0;
    let targetCamZ = liveIsDesktop ? 8.2 : liveIsTablet ? 9.0 : 9.8;

    if (liveIsDesktop) {
      const fitW = stageFrame.ndcHalfW * aspect;
      const fitH = stageFrame.ndcHalfH;
      if (isJourneyStage) {
        const innerWorldR = targetInnerRing * activeWorldScale;
        const outerWorldR = innerWorldR * activeOuterRatio;
        const depthClearance = 0.35 * innerWorldR;
        const outerCamZ =
          outerWorldR / (0.93 * TAN_HALF_FOV * Math.max(0.26, fitW)) + depthClearance;
        const innerCamZ =
          innerWorldR / (0.91 * TAN_HALF_FOV * Math.max(0.26, fitH)) + depthClearance;
        targetCamZ = THREE.MathUtils.clamp(Math.max(outerCamZ, innerCamZ), 4.8, 15.0);
      } else {
        const outerCamZ =
          (targetInnerRing * OUTER_RING_RATIO * activeWorldScale) /
          (0.96 * TAN_HALF_FOV * Math.max(0.26, fitW));
        const innerCamZ =
          (targetInnerRing * activeWorldScale) /
          (0.94 * TAN_HALF_FOV * Math.max(0.26, fitH));
        targetCamZ = THREE.MathUtils.clamp(Math.max(outerCamZ, innerCamZ), 5.6, 11.4);
      }

      const halfH = targetCamZ * TAN_HALF_FOV;
      const halfW = aspect * halfH;
      targetWorldX = stageFrame.ndcCenterX * halfW;
      targetWorldY = stageFrame.ndcCenterY * halfH;
    } else if (activeStage < 0) {
      const mobileHalfH = targetCamZ * TAN_HALF_FOV;
      const desiredNdcY = heroStageNdcY ?? -0.42;
      targetWorldX = 0;
      targetCamY = 0;
      targetWorldY = desiredNdcY * mobileHalfH;
    }

    if (isJourneyStage) {
      const stageAngles = [0.08, 0.06, -0.08, -0.06, 0.1, -0.05, 0.02];
      targetWorldRotY = stageAngles[activeStage] + (isAnimated ? Math.sin(t * 0.3) * 0.04 : 0);
    } else if (activeStage === 7) {
      targetWorldRotY = isAnimated ? Math.sin(t * 0.26) * 0.18 : 0.12;
    }

    const pX = isAnimated ? pointerX * (liveIsDesktop ? 0.26 : 0.12) * motionScale : 0;
    const pY = isAnimated ? pointerY * (liveIsDesktop ? 0.16 : 0.08) * motionScale : 0;

    const startZ = liveIsDesktop ? targetCamZ + 1.2 : 10.6;
    const desiredCamZ = THREE.MathUtils.lerp(startZ, targetCamZ, 1 - Math.pow(1 - introEase, 3));

    camera.position.x = step(camera.position.x, targetCamX + pX * 0.45, 5.2);
    camera.position.y = step(camera.position.y, targetCamY - pY * 0.3, 5.2);
    camera.position.z = step(camera.position.z, desiredCamZ, 5.2);
    camera.lookAt(0, 0, 0);

    if (worldRef.current) {
      const bobY = isAnimated ? Math.sin(t * 0.65) * 0.028 : 0;
      worldRef.current.position.x = step(worldRef.current.position.x, targetWorldX, 7.5);
      worldRef.current.position.y = step(worldRef.current.position.y, targetWorldY + bobY, 7.5);
      worldRef.current.scale.setScalar(step(worldRef.current.scale.x, activeWorldScale, 6.5));
      worldRef.current.rotation.y = step(
        worldRef.current.rotation.y,
        targetWorldRotY + pX * 0.15,
        4.2,
      );
      worldRef.current.rotation.x = step(worldRef.current.rotation.x, -pY * 0.07, 4.2);
    }

    // Apply exclusive visibility & transforms to Skyline (-1 / 7)
    if (skylineWrapRef.current) {
      const showSkyline = !isJourneyStage;
      skylineWrapRef.current.visible = showSkyline;
      if (showSkyline) {
        const s = phaseScaleRef.current;
        skylineWrapRef.current.scale.setScalar(s);
        const entryY = phaseRef.current === 'entering' ? 0 : phaseRef.current === 'exiting' ? -0.14 : 0;
        skylineWrapRef.current.position.y = step(skylineWrapRef.current.position.y, entryY, 12);
        skylineWrapRef.current.rotation.y = step(
          skylineWrapRef.current.rotation.y,
          dragYaw,
          isDragging ? 22 : 11,
        );
        skylineWrapRef.current.rotation.x = step(
          skylineWrapRef.current.rotation.x,
          dragPitch,
          isDragging ? 22 : 11,
        );
      } else {
        skylineWrapRef.current.scale.setScalar(0.001);
      }
    }

    // Apply exclusive visibility & transforms to active Journey stage (0..6)
    const stageBaseRotY = [-0.08, 0.06, -0.05, 0.06, -0.06, 0.04, -0.08];
    stageGroups.forEach((grp, idx) => {
      if (!grp) return;
      const isActive = activeStage === idx;
      grp.visible = isActive;
      if (!isActive) {
        grp.scale.setScalar(0.001);
        return;
      }

      const s = phaseScaleRef.current;
      grp.scale.setScalar(s);

      const floatY = isAnimated ? Math.sin(t * 0.95 + idx * 0.9) * 0.032 : 0;
      const offsetY = phaseRef.current === 'exiting' ? -0.14 : floatY;
      const idleRotY = isAnimated && !isDragging ? Math.sin(t * 0.42 + idx) * 0.04 : 0;
      const targetRotY = stageBaseRotY[idx] + dragYaw + idleRotY;
      const targetRotX = dragPitch;

      grp.position.x = step(grp.position.x, 0, 10);
      grp.position.y = step(grp.position.y, offsetY, 10);
      grp.position.z = step(grp.position.z, 0, 10);
      grp.rotation.y = step(grp.rotation.y, targetRotY, isDragging ? 22 : 10);
      grp.rotation.x = step(grp.rotation.x, targetRotX, isDragging ? 22 : 10);
    });

    if (isJourneyStage && worldRef.current) {
      worldRef.current.updateMatrixWorld(true);
      billboardRegistry.update(
        activeStage,
        stageGroups[activeStage],
        t,
        dt,
        camera,
        isAnimated,
        motionScale,
        activeMetrics,
        logoPool,
      );
    }

    if (sweepLightRef.current && isAnimated) {
      sweepLightRef.current.position.set(
        Math.cos(t * 0.58) * 4.2,
        2.1 + Math.sin(t * 0.36) * 0.7,
        Math.sin(t * 0.58) * 4.2,
      );
    }
    if (keySpotRef.current) {
      keySpotRef.current.position.set(targetWorldX + 1.2, targetWorldY + 1.4, 4.2);
    }
  });

  const worldScale = isDesktop ? 1.04 : isTablet ? 0.88 : 0.76;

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
      {/* Constant front-fill light (moved from HeroServiceOrbit) so NUM_POINT_LIGHTS never changes & triggers shader recompilation */}
      <pointLight position={[0, 1.2, 2.3]} intensity={0.62} distance={6.5} color="#FFFDF8" />

      <group ref={worldRef} scale={worldScale}>
        {/* Dynamically Fitted Orbital Meridian Rings centered at (0,0,0) */}
        <mesh ref={ring1Ref} position={[0, 0, -0.05]} rotation={[0.16, 0, 0]} scale={SKYLINE_TARGET_RADIUS + RING_PADDING}>
          <torusGeometry args={[1, 0.004, 10, 80]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} transparent opacity={0.42} />
        </mesh>
        <mesh ref={ring2Ref} position={[0, 0, 0]} rotation={[1.42, 0.28, 0]} scale={(SKYLINE_TARGET_RADIUS + RING_PADDING) * OUTER_RING_RATIO}>
          <torusGeometry args={[1, 0.0028, 10, 80]} />
          <meshStandardMaterial color={accent.ringSecondary} metalness={0.82} roughness={0.24} transparent opacity={0.28} />
        </mesh>

        {/* Centerpiece (Hero & Final CTA only): Realistic Glass Corporate Skyline + Orbiting Service Satellites */}
        <group ref={skylineWrapRef}>
          <group ref={skylineNormRef}>
            <GlassCorporateSkyline
              textures={textures}
              animated={isAnimated}
              accent={accent}
              highDetail={config.highDetail}
              showMullions={config.tier !== 'LOW'}
            />
            <GrowthTrajectory animated={isAnimated} accent={accent} />
            {mountStep >= 1 && (
              <HeroServiceOrbit
                textures={textures}
                globeTextures={globeTextures}
                animated={isAnimated}
                compact={!isDesktop || config.tier === 'LOW'}
                accent={accent}
                pointerRef={stateRef}
                highDetail={config.highDetail}
              />
            )}
          </group>
        </group>

        {/* Stage 01: Business Registration */}
        {journeyStep >= 1 && (
          <group ref={stage0Ref} scale={0.001} visible={false}>
            <group ref={norm0Ref}>
              <BusinessRegistrationDiorama textures={textures} animated={isAnimated} accent={accent} />
            </group>
            <StageLogoBillboards stageIdx={0} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}

        {/* Stage 02: GST & Taxation */}
        {journeyStep >= 1 && (
          <group ref={stage1Ref} scale={0.001} visible={false}>
            <group ref={norm1Ref}>
              <GstTaxationDiorama textures={textures} animated={isAnimated} accent={accent} />
            </group>
            <StageLogoBillboards stageIdx={1} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}

        {/* Stage 03: Licences & Permits */}
        {journeyStep >= 2 && (
          <group ref={stage2Ref} scale={0.001} visible={false}>
            <group ref={norm2Ref}>
              <LicencesPermitsDiorama textures={textures} animated={isAnimated} accent={accent} />
            </group>
            <StageLogoBillboards stageIdx={2} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}

        {/* Stage 04: Trademark */}
        {journeyStep >= 2 && (
          <group ref={stage3Ref} scale={0.001} visible={false}>
            <group ref={norm3Ref}>
              <TrademarkDiorama
                textures={textures}
                animated={isAnimated}
                accent={accent}
                highDetail={config.highDetail}
              />
            </group>
            <StageLogoBillboards stageIdx={3} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}

        {/* Stage 05: Import Export */}
        {journeyStep >= 3 && globeTextures && (
          <group ref={stage4Ref} scale={0.001} visible={false}>
            <group ref={norm4Ref}>
              <ImportExportDiorama
                textures={textures}
                globeTextures={globeTextures}
                animated={isAnimated}
                accent={accent}
                sphereSegments={config.sphereSegments}
              />
            </group>
            <StageLogoBillboards stageIdx={4} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}

        {/* Stage 06: Swiggy & Zomato Onboarding */}
        {journeyStep >= 3 && (
          <group ref={stage5Ref} scale={0.001} visible={false}>
            <group ref={norm5Ref}>
              <SwiggyZomatoDiorama textures={textures} animated={isAnimated} accent={accent} />
            </group>
            <StageLogoBillboards stageIdx={5} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}

        {/* Stage 07: Website & Digital */}
        {journeyStep >= 4 && (
          <group ref={stage6Ref} scale={0.001} visible={false}>
            <group ref={norm6Ref}>
              <WebsiteDigitalDiorama textures={textures} animated={isAnimated} accent={accent} />
            </group>
            <StageLogoBillboards stageIdx={6} logoPool={logoPool} accent={accent} registry={billboardRegistry} />
          </group>
        )}
      </group>

      {mountStep >= 2 && config.enableArtifacts && (
        <BackgroundArchitecturalAccents animated={isAnimated} accent={accent} />
      )}
      {mountStep >= 2 && config.enableSparkles && (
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
