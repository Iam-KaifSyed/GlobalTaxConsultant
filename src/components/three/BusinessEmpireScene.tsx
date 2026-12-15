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
  const stage0Ref = useRef<THREE.Group>(null!);
  const stage1Ref = useRef<THREE.Group>(null!);
  const stage2Ref = useRef<THREE.Group>(null!);
  const stage3Ref = useRef<THREE.Group>(null!);
  const stage4Ref = useRef<THREE.Group>(null!);
  const stage5Ref = useRef<THREE.Group>(null!);
  const stage6Ref = useRef<THREE.Group>(null!);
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
    const { stage, pointerX, pointerY, heroStageNdcY, isDragging } = stateRef.current;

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

    const isJourneyStage = stage >= 0 && stage <= 6;

    // Generic building skyline belongs ONLY to Hero (-1) & Final CTA (7) — never reused per Journey stage
    if (skylineWrapRef.current) {
      const skyTargetScale = isJourneyStage ? 0.001 : 1.04;
      const skyTargetY = isJourneyStage ? -0.9 : 0;
      const nextSkyScale = snap
        ? skyTargetScale
        : THREE.MathUtils.damp(skylineWrapRef.current.scale.x, skyTargetScale, 5.2, dt);
      skylineWrapRef.current.scale.setScalar(nextSkyScale);
      skylineWrapRef.current.position.y = step(skylineWrapRef.current.position.y, skyTargetY, 5.2);
      skylineWrapRef.current.visible = nextSkyScale > 0.025;

      const skyTargetRotY = !isJourneyStage ? dragYaw : 0;
      const skyTargetRotX = !isJourneyStage ? dragPitch : 0;
      skylineWrapRef.current.rotation.y = step(
        skylineWrapRef.current.rotation.y,
        skyTargetRotY,
        isDragging ? 22 : 11,
      );
      skylineWrapRef.current.rotation.x = step(
        skylineWrapRef.current.rotation.x,
        skyTargetRotX,
        isDragging ? 22 : 11,
      );
    }

    const stageRefs = [
      stage0Ref.current,
      stage1Ref.current,
      stage2Ref.current,
      stage3Ref.current,
      stage4Ref.current,
      stage5Ref.current,
      stage6Ref.current,
    ];
    const stageBaseRotY = [-0.08, 0.06, -0.05, 0.06, -0.06, 0.04, -0.08];

    stageRefs.forEach((grp, idx) => {
      if (!grp) return;
      const active = stage === idx;
      const targetS = active ? 1.26 : 0.001;
      const nextS = snap ? targetS : THREE.MathUtils.damp(grp.scale.x, targetS, 5.6, dt);
      grp.scale.setScalar(nextS);
      grp.visible = nextS > 0.025;

      const floatY = active && isAnimated ? Math.sin(t * 0.95 + idx * 0.9) * 0.045 : 0;
      const targetY = (active ? 0.08 : -0.45) + floatY;
      const targetZ = active ? 0.72 : -0.35;
      const idleRotY = active && isAnimated && !isDragging ? Math.sin(t * 0.42 + idx) * 0.04 : 0;
      const targetRotY = (active ? stageBaseRotY[idx] + dragYaw : 0) + idleRotY;
      const targetRotX = active ? dragPitch : 0;

      grp.position.x = step(grp.position.x, 0, 5.4);
      grp.position.y = step(grp.position.y, targetY, 5.4);
      grp.position.z = step(grp.position.z, targetZ, 5.4);
      grp.rotation.y = step(grp.rotation.y, targetRotY, active && isDragging ? 22 : 9.5);
      grp.rotation.x = step(grp.rotation.x, targetRotX, active && isDragging ? 22 : 9.5);
    });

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

        {/* Centerpiece (Hero & Final CTA only): Realistic Glass Corporate Skyline + Orbiting Service Satellites */}
        <group ref={skylineWrapRef}>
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

        {/* Stage 01: Business Registration — Shop / Storefront & Office Registration */}
        {mountStep >= 1 && (
          <group ref={stage0Ref} scale={0.001} visible={false}>
            <BusinessRegistrationDiorama textures={textures} animated={isAnimated} accent={accent} />
          </group>
        )}

        {/* Stage 02: GST & Taxation — Prominent GST Symbol, Invoices, Calculator & Compliance */}
        {mountStep >= 1 && (
          <group ref={stage1Ref} scale={0.001} visible={false}>
            <GstTaxationDiorama textures={textures} animated={isAnimated} accent={accent} />
          </group>
        )}

        {/* Stage 03: Licences & Permits — Licence Papers, Permit Docs & Approval Stamp */}
        {mountStep >= 1 && (
          <group ref={stage2Ref} scale={0.001} visible={false}>
            <LicencesPermitsDiorama textures={textures} animated={isAnimated} accent={accent} />
          </group>
        )}

        {/* Stage 04: Trademark — ™ / ® Symbol, Shield, Seal & Certificate */}
        {mountStep >= 2 && (
          <group ref={stage3Ref} scale={0.001} visible={false}>
            <TrademarkDiorama
              textures={textures}
              animated={isAnimated}
              accent={accent}
              highDetail={config.highDetail}
            />
          </group>
        )}

        {/* Stage 05: Import Export — Globe, Cargo Box, Shipping Container & Directional Arrows */}
        {mountStep >= 2 && globeTextures && (
          <group ref={stage4Ref} scale={0.001} visible={false}>
            <ImportExportDiorama
              textures={textures}
              globeTextures={globeTextures}
              animated={isAnimated}
              accent={accent}
              sphereSegments={config.sphereSegments}
            />
          </group>
        )}

        {/* Stage 06: Swiggy & Zomato Onboarding — Floating App Icons & Mobile Onboarding UI */}
        {mountStep >= 2 && (
          <group ref={stage5Ref} scale={0.001} visible={false}>
            <SwiggyZomatoDiorama textures={textures} animated={isAnimated} accent={accent} />
          </group>
        )}

        {/* Stage 07: Website & Digital — Laptop, Website UI & Mobile Screen */}
        {mountStep >= 3 && (
          <group ref={stage6Ref} scale={0.001} visible={false}>
            <WebsiteDigitalDiorama textures={textures} animated={isAnimated} accent={accent} />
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
