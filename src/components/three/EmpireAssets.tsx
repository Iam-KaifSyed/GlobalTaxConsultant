import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_THEME_ID,
  PHYSICAL_BASELINE,
  THEMES,
  type SceneAccentTokens,
} from '../../lib/config/themes';
import type { EmpireTextures } from './empireTextures';
import type { GlobeTextureSet } from './globeTextures';

const DEFAULT_ACCENT: SceneAccentTokens = THEMES[DEFAULT_THEME_ID].scene;

/** Creates a precision-chamfered rounded rectangle ExtrudeGeometry */
export function createRoundedBoxGeo(
  w: number,
  h: number,
  d: number,
  r = 0.02,
  bevel = 0.004,
  bevelSegments = 2,
  curveSegments = 8,
) {
  const bw = Math.max(0.002, w - bevel * 2);
  const bh = Math.max(0.002, h - bevel * 2);
  const bd = Math.max(0.001, d - bevel * 2);
  const br = Math.min(r, bw * 0.45, bh * 0.45);

  const shape = new THREE.Shape();
  const hw = bw / 2 - br;
  const hh = bh / 2 - br;
  shape.moveTo(-hw, -bh / 2);
  shape.lineTo(hw, -bh / 2);
  shape.quadraticCurveTo(bw / 2, -bh / 2, bw / 2, -hh);
  shape.lineTo(bw / 2, hh);
  shape.quadraticCurveTo(bw / 2, bh / 2, hw, bh / 2);
  shape.lineTo(-hw, bh / 2);
  shape.quadraticCurveTo(-bw / 2, bh / 2, -bw / 2, hh);
  shape.lineTo(-bw / 2, -hh);
  shape.quadraticCurveTo(-bw / 2, -bh / 2, -hw, -bh / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: bd,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments,
  });
  geo.center();
  return geo;
}

/** Instanced 3D architectural vertical mullions & horizontal floor spandrels around a tower block */
function TowerMullions({
  width,
  height,
  depth,
  cols = 4,
  floors = 8,
  color = PHYSICAL_BASELINE.mullionPrimary,
}: {
  width: number;
  height: number;
  depth: number;
  cols?: number;
  floors?: number;
  color?: string;
}) {
  const vertRef = useRef<THREE.InstancedMesh>(null!);
  const horizRef = useRef<THREE.InstancedMesh>(null!);

  const vertCount = (cols + 1) * 4;
  const horizCount = (floors - 1) * 4;

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (vertRef.current) {
      let idx = 0;
      const offsetZ = depth / 2 + 0.002;
      const offsetX = width / 2 + 0.002;
      for (let i = 0; i <= cols; i++) {
        const u = -0.5 + i / cols;
        dummy.position.set(u * (width - 0.02), 0, offsetZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.011, height - 0.02, 0.012);
        dummy.updateMatrix();
        vertRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(u * (width - 0.02), 0, -offsetZ);
        dummy.updateMatrix();
        vertRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(offsetX, 0, u * (depth - 0.02));
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(0.011, height - 0.02, 0.012);
        dummy.updateMatrix();
        vertRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(-offsetX, 0, u * (depth - 0.02));
        dummy.updateMatrix();
        vertRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      vertRef.current.instanceMatrix.needsUpdate = true;
    }

    if (horizRef.current) {
      let idx = 0;
      const offsetZ = depth / 2 + 0.003;
      const offsetX = width / 2 + 0.003;
      for (let f = 1; f < floors; f++) {
        const y = -height / 2 + (f / floors) * height;
        dummy.position.set(0, y, offsetZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(width + 0.006, 0.014, 0.012);
        dummy.updateMatrix();
        horizRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(0, y, -offsetZ);
        dummy.updateMatrix();
        horizRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(offsetX, y, 0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(depth + 0.006, 0.014, 0.012);
        dummy.updateMatrix();
        horizRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(-offsetX, y, 0);
        dummy.updateMatrix();
        horizRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      horizRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [width, height, depth, cols, floors]);

  return (
    <group>
      <instancedMesh ref={vertRef} args={[undefined, undefined, vertCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={color} metalness={0.92} roughness={0.22} envMapIntensity={1.5} />
      </instancedMesh>
      <instancedMesh ref={horizRef} args={[undefined, undefined, horizCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PHYSICAL_BASELINE.mullionHoriz} metalness={0.88} roughness={0.26} envMapIntensity={1.3} />
      </instancedMesh>
    </group>
  );
}

/** Detailed Glass Curtain-Wall Corporate Skyline on Stepped Basalt Plinth */
export function GlassCorporateSkyline({
  textures,
  animated,
  scale = 1,
  accent = DEFAULT_ACCENT,
  highDetail = true,
  showMullions = true,
}: {
  textures: EmpireTextures;
  animated: boolean;
  scale?: number;
  accent?: SceneAccentTokens;
  highDetail?: boolean;
  showMullions?: boolean;
}) {
  const beaconRef = useRef<THREE.Mesh>(null!);
  const finsRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, -0.2),
      new THREE.Vector2(1.36, -0.2),
      new THREE.Vector2(1.32, -0.13),
      new THREE.Vector2(1.12, -0.13),
      new THREE.Vector2(1.08, -0.06),
      new THREE.Vector2(0.88, -0.06),
      new THREE.Vector2(0.86, 0),
      new THREE.Vector2(0, 0),
    ];
    const plinth = new THREE.LatheGeometry(pts, highDetail ? 48 : 32);

    // Crisp architectural chamfered tower volumes (sharp real-world skyscraper proportions)
    const podium = createRoundedBoxGeo(1.56, 0.14, 0.78, 0.015, 0.003);
    const mainBase = createRoundedBoxGeo(0.58, 1.5, 0.58, 0.01, 0.0028);
    const mainMid = createRoundedBoxGeo(0.45, 0.54, 0.45, 0.009, 0.0025);
    const mainCrown = createRoundedBoxGeo(0.31, 0.22, 0.31, 0.008, 0.0022);
    const sideTowerA = createRoundedBoxGeo(0.44, 1.08, 0.44, 0.01, 0.0026);
    const sideTowerASetback = createRoundedBoxGeo(0.33, 0.28, 0.33, 0.008, 0.0022);
    const sideTowerB = createRoundedBoxGeo(0.4, 0.88, 0.4, 0.01, 0.0026);
    const sideTowerBSetback = createRoundedBoxGeo(0.28, 0.24, 0.28, 0.008, 0.0022);

    return {
      plinth,
      podium,
      mainBase,
      mainMid,
      mainCrown,
      sideTowerA,
      sideTowerASetback,
      sideTowerB,
      sideTowerBSetback,
    };
  }, [highDetail]);

  const curtainGlassMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: textures.facadeMap,
      bumpMap: textures.facadeBump,
      bumpScale: 0.014,
      roughnessMap: textures.facadeRoughness,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveMap: textures.facadeEmissive,
      emissiveIntensity: 0.65,
      metalness: 0.58,
      roughness: 0.22,
      envMapIntensity: 2.05,
    });
  }, [textures]);

  useEffect(() => () => {
    Object.values(geos).forEach((g) => g.dispose());
    curtainGlassMat.dispose();
  }, [geos, curtainGlassMat]);

  useEffect(() => {
    if (!finsRef.current) return;
    const dummy = new THREE.Object3D();
    const coords: [number, number][] = [
      [-0.125, -0.125],
      [0.125, -0.125],
      [-0.125, 0.125],
      [0.125, 0.125],
    ];
    coords.forEach(([fx, fz], i) => {
      dummy.position.set(fx, 0.065, fz);
      dummy.scale.set(0.012, 0.22, 0.012);
      dummy.updateMatrix();
      finsRef.current.setMatrixAt(i, dummy.matrix);
    });
    finsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      // Realistic subtle architectural aviation strobe pulse
      const pulse = Math.pow(Math.max(0, Math.sin(t * 1.8)), 4);
      mat.emissiveIntensity = 0.45 + pulse * 1.35;
    }
  });

  return (
    <group position={[0, -0.78, 0]} scale={scale}>
      {/* Stepped Honed Basalt Plinth + Selective Brass Inlay Ring */}
      <mesh geometry={geos.plinth}>
        <meshStandardMaterial
          color={PHYSICAL_BASELINE.towerDeep}
          metalness={0.42}
          roughness={0.46}
          roughnessMap={textures.metalBrushRoughness}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <circleGeometry args={[0.85, highDetail ? 48 : 32]} />
        <meshStandardMaterial map={textures.plinthMap} metalness={0.45} roughness={0.42} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.056, 0]}>
        <torusGeometry args={[1.09, 0.0085, 10, highDetail ? 64 : 40]} />
        <meshStandardMaterial
          color={accent.ringPrimary}
          metalness={0.94}
          roughness={0.2}
          roughnessMap={textures.metalBrushRoughness}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Architectural Dark Granite Lobby Podium */}
      <group position={[0, 0.07, 0]}>
        <mesh geometry={geos.podium}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.lobbyPodium} metalness={0.35} roughness={0.34} envMapIntensity={1.4} />
        </mesh>
        {/* Warm Recessed Architectural Lobby Clerestory */}
        <mesh position={[0, -0.012, 0.386]}>
          <boxGeometry args={[0.44, 0.072, 0.008]} />
          <meshStandardMaterial
            color={PHYSICAL_BASELINE.lobbyBandGlow}
            emissive={PHYSICAL_BASELINE.lobbyBandEmissive}
            emissiveIntensity={0.72}
            roughness={0.18}
          />
        </mesh>
        {/* Sleek Cantilevered Glass & Brass Entrance Canopy */}
        <mesh position={[0, 0.042, 0.425]}>
          <boxGeometry args={[0.52, 0.009, 0.11]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.22} />
        </mesh>
      </group>

      {/* Central Sovereign Glass Tower */}
      <group position={[0, 0.145, 0]}>
        <group position={[0, 0.75, 0]}>
          <mesh geometry={geos.mainBase} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.58} height={1.5} depth={0.58} cols={4} floors={8} />}
        </group>

        {/* Setback Terrace Collar & Architectural Glass Parapet */}
        <mesh position={[0, 1.505, 0]}>
          <boxGeometry args={[0.605, 0.022, 0.605]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.538, 0]}>
          <boxGeometry args={[0.575, 0.036, 0.575]} />
          <meshStandardMaterial color={PHYSICAL_BASELINE.terraceGlass} transparent opacity={0.32} roughness={0.06} metalness={0.25} />
        </mesh>

        {/* Mid Tier */}
        <group position={[0, 1.78, 0]}>
          <mesh geometry={geos.mainMid} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.45} height={0.54} depth={0.45} cols={3} floors={3} />}
        </group>

        <mesh position={[0, 2.055, 0]}>
          <boxGeometry args={[0.47, 0.02, 0.47]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Mechanical Penthouse & Architectural Crown Fins */}
        <group position={[0, 2.175, 0]}>
          <mesh geometry={geos.mainCrown}>
            <meshStandardMaterial
              color={PHYSICAL_BASELINE.penthouse}
              metalness={0.78}
              roughness={0.26}
              roughnessMap={textures.metalBrushRoughness}
              envMapIntensity={1.5}
            />
          </mesh>
          <instancedMesh ref={finsRef} args={[undefined, undefined, 4]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={accent.accentBright} metalness={0.94} roughness={0.18} />
          </instancedMesh>
        </group>

        {/* Precision Tapered Architectural Communication Mast & Aviation Beacon */}
        <mesh position={[0, 2.305, 0]}>
          <cylinderGeometry args={[0.048, 0.072, 0.035, 24]} />
          <meshStandardMaterial color={PHYSICAL_BASELINE.hardwareDark} metalness={0.86} roughness={0.24} />
        </mesh>
        <mesh position={[0, 2.52, 0]}>
          <cylinderGeometry args={[0.0045, 0.018, 0.42, 16]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 2.74, 0]}>
          <sphereGeometry args={[0.02, 14, 14]} />
          <meshStandardMaterial color={accent.pulseColor} emissive={accent.accentBright} emissiveIntensity={0.8} metalness={0.4} roughness={0.1} />
        </mesh>
      </group>

      {/* Left Wing Corporate Tower */}
      <group position={[-0.6, 0.145, -0.1]} rotation={[0, 0.22, 0]}>
        <group position={[0, 0.54, 0]}>
          <mesh geometry={geos.sideTowerA} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.44} height={1.08} depth={0.44} cols={3} floors={6} color={PHYSICAL_BASELINE.mullionSecondary} />}
        </group>
        <mesh position={[0, 1.088, 0]}>
          <boxGeometry args={[0.455, 0.02, 0.455]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh geometry={geos.sideTowerASetback} position={[0, 1.24, 0]} material={curtainGlassMat} />
        <mesh position={[0, 1.385, 0]}>
          <boxGeometry args={[0.345, 0.016, 0.345]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Right Wing Corporate Tower */}
      <group position={[0.59, 0.145, 0.08]} rotation={[0, -0.24, 0]}>
        <group position={[0, 0.44, 0]}>
          <mesh geometry={geos.sideTowerB} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.4} height={0.88} depth={0.4} cols={3} floors={5} color={PHYSICAL_BASELINE.mullionSecondary} />}
        </group>
        <mesh position={[0, 0.888, 0]}>
          <boxGeometry args={[0.415, 0.02, 0.415]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh geometry={geos.sideTowerBSetback} position={[0, 1.02, 0]} material={curtainGlassMat} />
        <mesh position={[0, 1.145, 0]}>
          <boxGeometry args={[0.295, 0.016, 0.295]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.92} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Hero & Final CTA Service Orbit — 8 Distinct Realistic Service Satellites (4 on compact/mobile)
 * Orbiting the Central Corporate Building with Connecting Light Trails & Mouse Parallax
 */
export function HeroServiceOrbit({
  textures,
  globeTextures,
  animated,
  compact = false,
  accent = DEFAULT_ACCENT,
  pointerRef,
  highDetail = true,
}: {
  textures: EmpireTextures;
  globeTextures: GlobeTextureSet | null;
  animated: boolean;
  compact?: boolean;
  accent?: SceneAccentTokens;
  pointerRef?: React.MutableRefObject<{ pointerX: number; pointerY: number }>;
  highDetail?: boolean;
}) {
  const orbitGroupRef = useRef<THREE.Group>(null!);
  const satRefs = useRef<(THREE.Group | null)[]>([]);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const geos = useMemo(() => {
    const cardSmall = createRoundedBoxGeo(0.24, 0.3, 0.008, 0.008, 0.002, 2, 6);
    const badgeRect = createRoundedBoxGeo(0.32, 0.14, 0.02, 0.022, 0.004, 2, 8);
    const tileSquare = createRoundedBoxGeo(0.18, 0.18, 0.018, 0.036, 0.004, 2, 8);
    const laptopBase = createRoundedBoxGeo(0.3, 0.012, 0.2, 0.01, 0.002, 2, 6);
    const laptopLid = createRoundedBoxGeo(0.3, 0.19, 0.008, 0.01, 0.002, 2, 6);
    const phoneBody = createRoundedBoxGeo(0.11, 0.21, 0.01, 0.016, 0.002, 2, 6);
    const calcBody = createRoundedBoxGeo(0.19, 0.24, 0.018, 0.014, 0.003, 2, 6);
    const shopBody = createRoundedBoxGeo(0.28, 0.2, 0.18, 0.01, 0.003, 2, 6);
    const cargoBox = createRoundedBoxGeo(0.16, 0.11, 0.11, 0.006, 0.002, 2, 6);
    const tmPill = createRoundedBoxGeo(0.16, 0.088, 0.014, 0.022, 0.003, 2, 8);
    const gGeo = createLetterGeo('G', 0.018, 0.08, 1.1, 2);
    const sGeo = createLetterGeo('S', 0.018, 0.08, 1.1, 2);
    const tGeo = createLetterGeo('T', 0.018, 0.08, 1.1, 2);
    const mGeo = createLetterGeo('M', 0.018, 0.08, 1.1, 2);
    const rGeo = createLetterGeo('R', 0.016, 0.11, 1.1, 2);

    const sh = new THREE.Shape();
    sh.moveTo(0, 0.17);
    sh.lineTo(0.13, 0.12);
    sh.quadraticCurveTo(0.135, -0.03, 0, -0.18);
    sh.quadraticCurveTo(-0.135, -0.03, -0.13, 0.12);
    sh.closePath();
    const shieldGeo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 8,
    });
    shieldGeo.center();

    const chk = new THREE.Shape();
    chk.moveTo(-0.055, 0.008);
    chk.lineTo(-0.038, 0.025);
    chk.lineTo(-0.012, -0.005);
    chk.lineTo(0.048, 0.06);
    chk.lineTo(0.064, 0.042);
    chk.lineTo(-0.012, -0.04);
    chk.closePath();
    const checkGeo = new THREE.ExtrudeGeometry(chk, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.0025,
      bevelSegments: 2,
    });
    checkGeo.center();

    const pulseSphere = new THREE.SphereGeometry(0.014, 8, 8);

    return {
      cardSmall,
      badgeRect,
      tileSquare,
      laptopBase,
      laptopLid,
      phoneBody,
      calcBody,
      shopBody,
      cargoBox,
      tmPill,
      gGeo,
      sGeo,
      tGeo,
      mGeo,
      rGeo,
      shieldGeo,
      checkGeo,
      pulseSphere,
    };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  // 8 Service Nodes arranged around the central skyline (on compact/mobile, 4 balanced quadrant nodes only)
  const nodes = useMemo(() => {
    const rx = compact ? 1.38 : 1.56;
    const rz = compact ? 0.92 : 1.04;
    const defs = [
      { id: 'gst', angle: Math.PI * 0.125, y: 0.68, freq: 1.05, phase: 0.2 },
      { id: 'tax', angle: Math.PI * 0.375, y: -0.32, freq: 1.18, phase: 1.1 },
      { id: 'office', angle: Math.PI * 0.625, y: -0.34, freq: 0.98, phase: 2.0 },
      { id: 'trademark', angle: Math.PI * 0.875, y: 0.64, freq: 1.12, phase: 2.9 },
      { id: 'licence', angle: Math.PI * 1.125, y: 0.28, freq: 1.02, phase: 3.7 },
      { id: 'iec', angle: Math.PI * 1.375, y: 1.02, freq: 1.16, phase: 4.5 },
      { id: 'digital', angle: Math.PI * 1.625, y: 0.98, freq: 1.08, phase: 5.2 },
      { id: 'delivery', angle: Math.PI * 1.875, y: 0.22, freq: 1.24, phase: 0.8 },
    ];
    const activeDefs = compact ? [defs[0], defs[2], defs[3], defs[6]] : defs;

    return activeDefs.map((d) => {
      const pos: [number, number, number] = [
        Math.cos(d.angle) * rx,
        d.y,
        Math.sin(d.angle) * rz,
      ];
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(pos[0] * 0.22, pos[1] * 0.42 + 0.16, pos[2] * 0.22),
        new THREE.Vector3(pos[0] * 0.62, pos[1] * 0.72 + 0.28, pos[2] * 0.62),
        new THREE.Vector3(pos[0], pos[1], pos[2]),
      ]);
      const tube = new THREE.TubeGeometry(curve, highDetail ? 22 : 14, 0.0045, 6, false);
      return { ...d, pos, curve, tube };
    });
  }, [compact, highDetail]);

  useEffect(() => () => nodes.forEach((n) => n.tube.dispose()), [nodes]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const orbitYaw = animated ? t * 0.085 : 0;

    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = orbitYaw;
      const px = animated && pointerRef ? pointerRef.current.pointerX : 0;
      const py = animated && pointerRef ? pointerRef.current.pointerY : 0;
      orbitGroupRef.current.position.x = THREE.MathUtils.damp(orbitGroupRef.current.position.x, px * 0.14, 4.2, dt);
      orbitGroupRef.current.position.y = THREE.MathUtils.damp(orbitGroupRef.current.position.y, -py * 0.09, 4.2, dt);
    }

    nodes.forEach((node, idx) => {
      const sat = satRefs.current[idx];
      if (sat) {
        sat.position.y = node.pos[1] + (animated ? Math.sin(t * node.freq + node.phase) * 0.055 : 0);
        // Counter-rotate by -orbitYaw so every service element remains legible and front-facing while orbiting
        sat.rotation.y = -orbitYaw + (animated ? Math.sin(t * 0.65 + node.phase) * 0.14 : 0);
        sat.rotation.z = animated ? Math.cos(t * 0.8 + node.phase) * 0.04 : 0;
      }
      const pulse = pulseRefs.current[idx];
      if (pulse && animated) {
        const u = (t * 0.28 + idx * 0.13) % 1;
        node.curve.getPointAt(u, pulse.position);
      }
    });
  });

  const renderSatellite = (id: string) => {
    switch (id) {
      case 'office':
        return (
          <group>
            {/* Registered Office / Storefront Shop */}
            <mesh geometry={geos.shopBody}>
              <meshStandardMaterial color="#F6F1E6" roughness={0.55} />
            </mesh>
            {/* Striped Red & Cream Canopy Awning */}
            <mesh position={[0, 0.05, 0.105]} rotation={[0.42, 0, 0]}>
              <boxGeometry args={[0.29, 0.022, 0.085]} />
              <meshStandardMaterial color="#C83228" roughness={0.4} />
            </mesh>
            {/* Teal Registered Office Fascia */}
            <mesh position={[0, 0.115, 0.092]}>
              <boxGeometry args={[0.26, 0.046, 0.012]} />
              <meshStandardMaterial color="#0E4852" roughness={0.35} />
            </mesh>
            {/* Warm Illuminated Shop Window */}
            <mesh position={[0, -0.028, 0.092]}>
              <boxGeometry args={[0.18, 0.08, 0.008]} />
              <meshStandardMaterial color="#4EA8DE" emissive="#2563EB" emissiveIntensity={0.25} roughness={0.14} metalness={0.2} />
            </mesh>
          </group>
        );
      case 'licence':
        return (
          <group rotation={[0.08, 0.1, -0.06]}>
            {/* Burgundy Portfolio + Ivory Licence Document + Red Wax Seal */}
            <mesh geometry={geos.cardSmall} position={[-0.02, 0.01, -0.008]}>
              <meshStandardMaterial color="#6A1827" roughness={0.46} />
            </mesh>
            <mesh geometry={geos.cardSmall} position={[0.01, -0.01, 0.002]}>
              <meshStandardMaterial color="#FAF4E3" roughness={0.78} />
            </mesh>
            <mesh position={[0.01, -0.01, 0.007]}>
              <planeGeometry args={[0.22, 0.28]} />
              <meshStandardMaterial map={textures.licencePermitMap} roughness={0.8} />
            </mesh>
            {/* Crimson Wax Seal & Green Stamp */}
            <mesh position={[-0.045, -0.085, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.008, 16]} />
              <meshStandardMaterial color="#C42724" roughness={0.28} />
            </mesh>
            <mesh position={[0.065, -0.075, 0.014]} rotation={[0.2, 0, -0.15]}>
              <cylinderGeometry args={[0.024, 0.026, 0.036, 14]} />
              <meshStandardMaterial color="#C88E68" roughness={0.3} />
            </mesh>
            <mesh position={[0.065, -0.095, 0.014]} rotation={[0.2, 0, -0.15]}>
              <boxGeometry args={[0.065, 0.012, 0.04]} />
              <meshStandardMaterial color="#15B864" roughness={0.45} />
            </mesh>
          </group>
        );
      case 'gst':
        return (
          <group>
            {/* Royal-Blue GST Badge with Saffron Rim + Mini Ivory GST Invoice */}
            <group position={[0.05, -0.04, -0.03]} rotation={[0.06, -0.18, -0.06]}>
              <mesh geometry={geos.cardSmall}>
                <meshStandardMaterial color="#FAF6EC" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0, 0.005]}>
                <planeGeometry args={[0.22, 0.28]} />
                <meshStandardMaterial map={textures.gstInvoiceMap} roughness={0.82} />
              </mesh>
            </group>
            <group position={[-0.04, 0.08, 0.03]}>
              <mesh geometry={geos.badgeRect} scale={[1.05, 1.08, 0.8]} position={[0, 0, -0.003]}>
                <meshStandardMaterial color="#F47F16" roughness={0.28} metalness={0.2} />
              </mesh>
              <mesh geometry={geos.badgeRect}>
                <meshPhysicalMaterial color="#1554B8" roughness={0.2} clearcoat={0.8} />
              </mesh>
              <mesh geometry={geos.gGeo} position={[-0.09, 0, 0.014]}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
              </mesh>
              <mesh geometry={geos.sGeo} position={[0, 0, 0.014]}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
              </mesh>
              <mesh geometry={geos.tGeo} position={[0.09, 0, 0.014]}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
              </mesh>
            </group>
          </group>
        );
      case 'trademark':
        return (
          <group>
            {/* Emerald-Green Protection Shield + Royal-Blue ® & Orange ™ Badges */}
            <group position={[-0.05, -0.02, -0.02]}>
              <mesh geometry={geos.shieldGeo} scale={1.08} position={[0, 0, -0.003]}>
                <meshStandardMaterial color="#DCE3EE" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh geometry={geos.shieldGeo}>
                <meshPhysicalMaterial color="#0FA958" roughness={0.18} clearcoat={0.85} />
              </mesh>
              <mesh geometry={geos.checkGeo} position={[0.004, 0.006, 0.015]}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
              </mesh>
            </group>
            <group position={[0.08, 0.04, 0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.105, 0.105, 0.018, 24]} />
                <meshPhysicalMaterial color="#1656CC" roughness={0.18} clearcoat={0.85} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.106, 0.009, 10, 28]} />
                <meshStandardMaterial color="#DCE3EE" metalness={0.92} roughness={0.18} />
              </mesh>
              <mesh geometry={geos.rGeo} position={[0, 0, 0.012]}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
              </mesh>
            </group>
            <group position={[0.09, 0.16, 0.05]}>
              <mesh geometry={geos.tmPill}>
                <meshPhysicalMaterial color="#F5630F" roughness={0.18} clearcoat={0.85} />
              </mesh>
              <mesh geometry={geos.tGeo} position={[-0.03, 0, 0.01]} scale={0.62}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
              </mesh>
              <mesh geometry={geos.mGeo} position={[0.032, 0, 0.01]} scale={0.62}>
                <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
              </mesh>
            </group>
          </group>
        );
      case 'iec':
        return (
          <group>
            {/* Blue-Green Earth Globe + Orange Shipping Container & Kraft Parcel */}
            <mesh position={[0, 0.08, 0]} rotation={[0.2, 3.1, 0]}>
              <sphereGeometry args={[0.13, 20, 16]} />
              <meshStandardMaterial
                map={globeTextures?.colorMap ?? null}
                color={globeTextures ? '#FFFFFF' : '#1979C8'}
                roughness={0.55}
                metalness={0.08}
                emissive={globeTextures ? '#FFFFFF' : '#000000'}
                emissiveMap={globeTextures?.emissiveMap ?? null}
                emissiveIntensity={0.35}
              />
            </mesh>
            <mesh geometry={geos.cargoBox} position={[-0.08, -0.09, 0.05]} rotation={[0.08, 0.25, 0]}>
              <meshStandardMaterial color="#EA5A12" roughness={0.35} metalness={0.22} />
            </mesh>
            <mesh geometry={geos.cargoBox} scale={[0.76, 0.85, 0.82]} position={[0.09, -0.09, 0.06]} rotation={[0.08, -0.3, 0]}>
              <meshStandardMaterial map={textures.kraftCardboardMap} roughness={0.84} />
            </mesh>
          </group>
        );
      case 'delivery':
        return (
          <group>
            {/* Swiggy Orange & Zomato Red Floating App Icons + Green Onboarding Indicator */}
            <group position={[-0.09, 0.04, 0.02]} rotation={[0.04, 0.16, -0.06]}>
              <mesh geometry={geos.tileSquare} scale={1.07} position={[0, 0, -0.002]}>
                <meshStandardMaterial color="#EEF2F7" metalness={0.6} roughness={0.2} />
              </mesh>
              <mesh geometry={geos.tileSquare}>
                <meshPhysicalMaterial color="#FC8019" roughness={0.18} clearcoat={0.88} />
              </mesh>
              <mesh position={[0, 0, 0.011]}>
                <planeGeometry args={[0.158, 0.158]} />
                <meshStandardMaterial map={textures.swiggyTileMap} emissive="#FFFFFF" emissiveMap={textures.swiggyTileMap} emissiveIntensity={0.18} roughness={0.16} />
              </mesh>
            </group>
            <group position={[0.09, -0.03, -0.02]} rotation={[0.04, -0.16, 0.06]}>
              <mesh geometry={geos.tileSquare} scale={1.07} position={[0, 0, -0.002]}>
                <meshStandardMaterial color="#EEF2F7" metalness={0.6} roughness={0.2} />
              </mesh>
              <mesh geometry={geos.tileSquare}>
                <meshPhysicalMaterial color="#E23744" roughness={0.18} clearcoat={0.88} />
              </mesh>
              <mesh position={[0, 0, 0.011]}>
                <planeGeometry args={[0.158, 0.158]} />
                <meshStandardMaterial map={textures.zomatoTileMap} emissive="#FFFFFF" emissiveMap={textures.zomatoTileMap} emissiveIntensity={0.18} roughness={0.16} />
              </mesh>
            </group>
            <mesh position={[0, -0.12, 0.05]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.5} />
            </mesh>
          </group>
        );
      case 'digital':
        return (
          <group>
            {/* Silver Aluminium Laptop & Companion Silver Smartphone */}
            <group position={[-0.04, -0.04, 0]} rotation={[0.12, -0.18, 0]}>
              <mesh geometry={geos.laptopBase}>
                <meshStandardMaterial color="#DCE3EC" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.007, 0]}>
                <boxGeometry args={[0.24, 0.003, 0.09]} />
                <meshStandardMaterial color="#2A303B" roughness={0.4} />
              </mesh>
              <group position={[0, 0.004, -0.096]} rotation={[-0.24, 0, 0]}>
                <mesh geometry={geos.laptopLid} position={[0, 0.095, 0]}>
                  <meshStandardMaterial color="#DCE3EC" metalness={0.88} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.095, 0.0048]}>
                  <planeGeometry args={[0.275, 0.165]} />
                  <meshStandardMaterial map={textures.laptopScreenMap} emissive="#FFFFFF" emissiveMap={textures.laptopScreenMap} emissiveIntensity={0.42} roughness={0.1} />
                </mesh>
              </group>
            </group>
            <group position={[0.15, 0.02, 0.06]} rotation={[-0.06, -0.24, 0.05]}>
              <mesh geometry={geos.phoneBody}>
                <meshStandardMaterial color="#DCE3EC" metalness={0.88} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.006]}>
                <planeGeometry args={[0.096, 0.192]} />
                <meshStandardMaterial map={textures.phoneScreenMap} emissive="#FFFFFF" emissiveMap={textures.phoneScreenMap} emissiveIntensity={0.42} roughness={0.1} />
              </mesh>
            </group>
          </group>
        );
      case 'tax':
      default:
        return (
          <group>
            {/* Ivory Tax / ITR Papers + Graphite Calculator */}
            <group position={[0.07, 0.02, -0.02]} rotation={[0.04, -0.18, -0.06]}>
              <mesh geometry={geos.cardSmall}>
                <meshStandardMaterial color="#FAF6EC" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0, 0.005]}>
                <planeGeometry args={[0.22, 0.28]} />
                <meshStandardMaterial map={textures.taxLedgerMap} roughness={0.82} />
              </mesh>
            </group>
            <group position={[-0.06, -0.03, 0.03]} rotation={[0.14, 0.18, 0.04]}>
              <mesh geometry={geos.calcBody}>
                <meshStandardMaterial color="#252A34" metalness={0.45} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.062, 0.01]}>
                <planeGeometry args={[0.15, 0.056]} />
                <meshStandardMaterial map={textures.calcScreenMap} emissive="#A7F3D0" emissiveMap={textures.calcScreenMap} emissiveIntensity={0.3} roughness={0.14} />
              </mesh>
              <mesh position={[0.045, -0.06, 0.011]}>
                <boxGeometry args={[0.04, 0.065, 0.005]} />
                <meshStandardMaterial color="#16B864" roughness={0.35} />
              </mesh>
            </group>
          </group>
        );
    }
  };

  return (
    <group>
      {/* Subtle neutral front-fill light so realistic satellite colours stay vivid alongside royal navy & gold building */}
      <pointLight position={[0, 1.2, 2.3]} intensity={0.62} distance={6.5} color="#FFFDF8" />

      <group ref={orbitGroupRef}>
        {/* Subtle Gold Orbital Meridian Guide Ring unifying the service satellites */}
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2 - 0.12, 0.08, 0]}>
          <torusGeometry args={[compact ? 1.26 : 1.44, 0.0045, 8, 64]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} transparent opacity={0.26} />
        </mesh>

        {nodes.map((node, idx) => (
          <group key={node.id}>
            {/* Connecting Light Trail Arc from Central Building to Satellite */}
            <mesh geometry={node.tube}>
              <meshStandardMaterial
                color={accent.accentBright}
                emissive={accent.ringPrimary}
                emissiveIntensity={0.65}
                transparent
                opacity={0.44}
                roughness={0.2}
              />
            </mesh>
            {highDetail && (
              <mesh ref={(el) => { pulseRefs.current[idx] = el; }} geometry={geos.pulseSphere}>
                <meshBasicMaterial color={accent.pulseColor} />
              </mesh>
            )}

            {/* Floating Service Satellite */}
            <group
              ref={(el) => {
                satRefs.current[idx] = el;
              }}
              position={node.pos}
            >
              {renderSatellite(node.id)}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Realistic Multi-Sheet Cotton-Paper Illustrative Charter Certificate with 3D Embossed Gold Foil Seal */
export function PaperCharterCertificate({ textures }: { textures: EmpireTextures }) {
  const geos = useMemo(() => {
    const sheetCard = createRoundedBoxGeo(0.56, 0.7, 0.006, 0.01, 0.002);
    const backingSheet = createRoundedBoxGeo(0.56, 0.7, 0.005, 0.01, 0.0018);

    const starShape = new THREE.Shape();
    const teeth = 20;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.072 : 0.062;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const sealBase = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.006,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    sealBase.center();

    const embossPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.052, 0),
      new THREE.Vector2(0.054, 0.007),
      new THREE.Vector2(0.044, 0.01),
      new THREE.Vector2(0.038, 0.006),
      new THREE.Vector2(0.032, 0.011),
      new THREE.Vector2(0, 0.011),
    ];
    const sealCrest = new THREE.LatheGeometry(embossPts, 20);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.018, 0);
    tailShape.lineTo(0.018, 0);
    tailShape.lineTo(0.018, -0.11);
    tailShape.lineTo(0, -0.088);
    tailShape.lineTo(-0.018, -0.11);
    tailShape.closePath();
    const ribbonTail = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.0025,
      bevelEnabled: true,
      bevelThickness: 0.0008,
      bevelSize: 0.0008,
      bevelSegments: 1,
    });
    ribbonTail.center();

    return { sheetCard, backingSheet, sealBase, sealCrest, ribbonTail };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group rotation={[0.08, -0.14, -0.03]}>
      <mesh geometry={geos.backingSheet} position={[0.018, -0.016, -0.018]} rotation={[0, 0, -0.04]}>
        <meshStandardMaterial color="#E6DEC8" roughness={0.86} metalness={0.02} />
      </mesh>
      <mesh geometry={geos.backingSheet} position={[0.009, -0.008, -0.009]} rotation={[0, 0, -0.02]}>
        <meshStandardMaterial color="#EFE8D5" roughness={0.84} metalness={0.02} />
      </mesh>
      <mesh geometry={geos.sheetCard}>
        <meshStandardMaterial color="#F4EFE2" roughness={0.82} metalness={0.02} />
      </mesh>

      <mesh position={[0, 0, 0.0036]}>
        <planeGeometry args={[0.546, 0.684]} />
        <meshStandardMaterial
          map={textures.certificateMap}
          bumpMap={textures.certificateBump}
          bumpScale={0.0035}
          roughness={0.82}
          metalness={0.03}
        />
      </mesh>

      <mesh position={[0, 0, -0.0036]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.546, 0.684]} />
        <meshStandardMaterial color="#EFE9D8" bumpMap={textures.certificateBump} bumpScale={0.0025} roughness={0.86} />
      </mesh>

      {/* Authentic Gold Foil Seal + Silk Ribbon Tails */}
      <group position={[0.15, -0.21, 0.007]}>
        <mesh geometry={geos.ribbonTail} position={[-0.018, -0.068, -0.002]} rotation={[0, 0, -0.24]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.ribbonNavy} roughness={0.42} metalness={0.25} />
        </mesh>
        <mesh geometry={geos.ribbonTail} position={[0.018, -0.068, -0.001]} rotation={[0, 0, 0.22]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.sealGoldDeep} roughness={0.36} metalness={0.65} />
        </mesh>
        <mesh geometry={geos.sealBase} position={[0, 0, 0.003]}>
          <meshStandardMaterial
            color={PHYSICAL_BASELINE.sealGold}
            metalness={0.96}
            roughness={0.16}
            emissive="#C9A66B"
            emissiveIntensity={0.16}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh geometry={geos.sealCrest} position={[0, 0, 0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color={PHYSICAL_BASELINE.sealGoldCrest}
            metalness={0.97}
            roughness={0.13}
            envMapIntensity={1.8}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Realistic Graphite-Grey Financial Calculator + Ivory Tax Ledger Sheet */
export function FinancialCalculatorAndLedger({
  textures,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  accent?: SceneAccentTokens;
}) {
  const keysRef = useRef<THREE.InstancedMesh>(null!);
  const accentKeysRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const body = createRoundedBoxGeo(0.36, 0.54, 0.026, 0.024, 0.007, 4, 12);
    const bezelTrim = createRoundedBoxGeo(0.368, 0.548, 0.016, 0.028, 0.005, 4, 12);
    const lcdFrame = createRoundedBoxGeo(0.304, 0.136, 0.012, 0.012, 0.0035, 3, 10);
    const keycap = createRoundedBoxGeo(0.06, 0.042, 0.012, 0.008, 0.003, 3, 8);
    const ledgerSheet = createRoundedBoxGeo(0.42, 0.525, 0.0055, 0.008, 0.0018, 3, 8);
    return { body, bezelTrim, lcdFrame, keycap, ledgerSheet };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const keyColor = new THREE.Color();
    const cols = 4;
    const rows = 5;
    const startX = -0.108;
    const stepX = 0.072;
    const startY = 0.032;
    const stepY = -0.056;

    if (keysRef.current) {
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r === 0 && c === 0) || (c === 3 && (r === 3 || r === 4))) continue;
          dummy.position.set(startX + c * stepX, startY + r * stepY, 0.016);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          keysRef.current.setMatrixAt(idx, dummy.matrix);

          if (c === 3) {
            // Right operator column: vibrant saffron-orange
            keyColor.set('#F28622');
          } else if (r === 0) {
            // Top function keys: vibrant emerald-teal
            keyColor.set('#1FA977');
          } else if (r === 4 && c === 2) {
            // Decimal key: cool slate-blue
            keyColor.set('#8E9CB0');
          } else {
            // Numeric keys: crisp ivory-pearl grey
            keyColor.set('#E4E9F0');
          }
          keysRef.current.setColorAt(idx, keyColor);
          idx++;
        }
      }
      keysRef.current.instanceMatrix.needsUpdate = true;
      if (keysRef.current.instanceColor) keysRef.current.instanceColor.needsUpdate = true;
      if (!Array.isArray(keysRef.current.material)) keysRef.current.material.needsUpdate = true;
    }

    if (accentKeysRef.current) {
      dummy.position.set(startX, startY, 0.017);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      accentKeysRef.current.setMatrixAt(0, dummy.matrix);
      // AC key: vibrant coral-red
      accentKeysRef.current.setColorAt(0, keyColor.set('#E2493D'));

      dummy.position.set(startX + 3 * stepX, startY + 3.5 * stepY, 0.017);
      dummy.scale.set(1, 2.15, 1);
      dummy.updateMatrix();
      accentKeysRef.current.setMatrixAt(1, dummy.matrix);
      // Tall '=' key: vibrant cobalt-blue
      accentKeysRef.current.setColorAt(1, keyColor.set('#1E68DE'));

      accentKeysRef.current.instanceMatrix.needsUpdate = true;
      if (accentKeysRef.current.instanceColor) accentKeysRef.current.instanceColor.needsUpdate = true;
      if (!Array.isArray(accentKeysRef.current.material)) accentKeysRef.current.material.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      {/* Crisp Ivory-White Tax Computation Ledger behind-right */}
      <group position={[0.24, 0.04, -0.08]} rotation={[0.04, -0.22, -0.06]}>
        <mesh geometry={geos.ledgerSheet}>
          <meshStandardMaterial color="#FAF6EC" roughness={0.86} metalness={0.01} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.0036]}>
          <planeGeometry args={[0.408, 0.512]} />
          <meshStandardMaterial
            map={textures.taxLedgerMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0032}
            roughness={0.85}
            metalness={0.01}
            envMapIntensity={0.92}
          />
        </mesh>
        <mesh position={[0, 0, -0.0036]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.408, 0.512]} />
          <meshStandardMaterial color="#F2ECE0" roughness={0.86} metalness={0.01} />
        </mesh>
      </group>

      {/* Precision Satin Graphite-Grey Financial Calculator front-left */}
      <group position={[-0.14, -0.02, 0.08]} rotation={[-0.16, 0.22, 0.04]}>
        <mesh geometry={geos.bezelTrim} position={[0, 0, -0.003]}>
          <meshStandardMaterial
            color="#383E48"
            metalness={0.72}
            roughness={0.24}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.5}
          />
        </mesh>
        <mesh geometry={geos.body}>
          <meshStandardMaterial
            color="#555D6A"
            metalness={0.38}
            roughness={0.3}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.4}
          />
        </mesh>

        <mesh geometry={geos.lcdFrame} position={[0, 0.162, 0.011]}>
          <meshStandardMaterial color="#232830" metalness={0.35} roughness={0.28} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0, 0.162, 0.0172]}>
          <planeGeometry args={[0.278, 0.112]} />
          <meshStandardMaterial
            map={textures.calcScreenMap}
            emissive="#72B578"
            emissiveMap={textures.calcScreenMap}
            emissiveIntensity={0.36}
            roughness={0.14}
            metalness={0.04}
          />
        </mesh>
        {/* Subtle Glass Cover Reflection Layer over Green LCD */}
        <mesh position={[0, 0.162, 0.0182]}>
          <planeGeometry args={[0.284, 0.116]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.08} roughness={0.04} metalness={0.22} envMapIntensity={2.2} />
        </mesh>
        <mesh position={[0.075, 0.242, 0.0148]}>
          <boxGeometry args={[0.13, 0.022, 0.004]} />
          <meshStandardMaterial color="#2A201C" metalness={0.68} roughness={0.14} envMapIntensity={1.6} />
        </mesh>

        <instancedMesh ref={keysRef} args={[geos.keycap, undefined, 17]}>
          <meshStandardMaterial color="#FFFFFF" metalness={0.12} roughness={0.32} envMapIntensity={1.25} />
        </instancedMesh>
        <instancedMesh ref={accentKeysRef} args={[geos.keycap, undefined, 2]}>
          <meshStandardMaterial color="#FFFFFF" metalness={0.14} roughness={0.28} envMapIntensity={1.35} />
        </instancedMesh>
      </group>
    </group>
  );
}

/** Precision CNC-Milled Metallic Compliance Shield (dark anodized plate + selective theme shield details) */
export function MetallicComplianceShield({
  scale = 1,
  accent = DEFAULT_ACCENT,
  highDetail = true,
}: {
  scale?: number;
  accent?: SceneAccentTokens;
  highDetail?: boolean;
}) {
  const pinsRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const makeShield = (s: number) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.38 * s);
      sh.lineTo(0.29 * s, 0.27 * s);
      sh.quadraticCurveTo(0.3 * s, -0.07 * s, 0, -0.4 * s);
      sh.quadraticCurveTo(-0.3 * s, -0.07 * s, -0.29 * s, 0.27 * s);
      sh.closePath();
      return sh;
    };

    const outer = new THREE.ExtrudeGeometry(makeShield(1), {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: highDetail ? 3 : 2,
      curveSegments: 6,
    });
    outer.center();

    const inner = new THREE.ExtrudeGeometry(makeShield(0.84), {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 6,
    });
    inner.center();

    const inlay = new THREE.ExtrudeGeometry(makeShield(0.76), {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 1,
      curveSegments: 6,
    });
    inlay.center();

    const chk = new THREE.Shape();
    chk.moveTo(-0.1, 0.015);
    chk.lineTo(-0.072, 0.042);
    chk.lineTo(-0.025, -0.012);
    chk.lineTo(0.088, 0.105);
    chk.lineTo(0.116, 0.076);
    chk.lineTo(-0.025, -0.072);
    chk.closePath();

    const checkGeo = new THREE.ExtrudeGeometry(chk, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    checkGeo.center();

    return { outer, inner, inlay, checkGeo };
  }, [highDetail]);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useEffect(() => {
    if (!pinsRef.current) return;
    const dummy = new THREE.Object3D();
    const pinPositions: [number, number][] = [
      [-0.2, 0.19],
      [0.2, 0.19],
      [-0.14, -0.14],
      [0.14, -0.14],
    ];
    pinPositions.forEach(([px, py], i) => {
      dummy.position.set(px, py, 0.028);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      pinsRef.current.setMatrixAt(i, dummy.matrix);
    });
    pinsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group scale={scale} rotation={[-0.06, 0.14, 0.03]}>
      <mesh geometry={geos.outer}>
        <meshStandardMaterial
          color={accent.shieldRim}
          metalness={0.95}
          roughness={0.18}
          envMapIntensity={1.85}
        />
      </mesh>
      <mesh geometry={geos.inner} position={[0, 0, 0.008]}>
        <meshStandardMaterial
          color={PHYSICAL_BASELINE.shieldBody}
          metalness={0.72}
          roughness={0.28}
          envMapIntensity={1.65}
        />
      </mesh>
      <mesh geometry={geos.inlay} position={[0, 0, 0.012]}>
        <meshStandardMaterial color={PHYSICAL_BASELINE.shieldInlay} metalness={0.78} roughness={0.24} envMapIntensity={1.4} />
      </mesh>
      <instancedMesh ref={pinsRef} args={[undefined, undefined, 4]}>
        <cylinderGeometry args={[0.01, 0.01, 0.008, 6]} />
        <meshStandardMaterial color={accent.shieldCheck} metalness={0.96} roughness={0.16} />
      </instancedMesh>
      <mesh geometry={geos.checkGeo} position={[0.006, 0.012, 0.036]}>
        <meshStandardMaterial
          color={accent.shieldCheck}
          metalness={0.95}
          roughness={0.15}
          envMapIntensity={1.8}
        />
      </mesh>
    </group>
  );
}

/** Precision Brushed-Silver Orbital Armillary Meridian + Natural Blue-Green Earth Globe with Atmospheric Fresnel */
export function InternationalTradeArmillary({
  globeTextures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
  sphereSegments = [28, 22],
}: {
  globeTextures: GlobeTextureSet;
  animated: boolean;
  accent?: SceneAccentTokens;
  sphereSegments?: [number, number];
}) {
  const outerRingRef = useRef<THREE.Group>(null!);
  const innerRingRef = useRef<THREE.Mesh>(null!);
  const globeRef = useRef<THREE.Mesh>(null!);
  const ticksRef = useRef<THREE.InstancedMesh>(null!);

  const atmoMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#4DC3FF') },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(normalize(-vNormal), normalize(vViewPos))), 2.6);
          gl_FragColor = vec4(uColor, fresnel * 0.52);
        }
      `,
    });
  }, []);

  useEffect(() => () => atmoMat.dispose(), [atmoMat]);

  useEffect(() => {
    if (!ticksRef.current) return;
    const dummy = new THREE.Object3D();
    const count = 36;
    const r = 0.386;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const major = i % 3 === 0;
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(major ? 0.02 : 0.012, 0.004, 0.018);
      dummy.updateMatrix();
      ticksRef.current.setMatrixAt(i, dummy.matrix);
    }
    ticksRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    if (!animated) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) outerRingRef.current.rotation.y += dt * 0.28;
    if (innerRingRef.current) innerRingRef.current.rotation.x -= dt * 0.22;
    if (globeRef.current) globeRef.current.rotation.y += dt * 0.38;
  });

  return (
    <group>
      {/* Brushed-Silver Engraved Meridian Ring + Degree Ticks */}
      <group ref={outerRingRef} rotation={[0.32, 0.25, 0.1]}>
        <mesh>
          <torusGeometry args={[0.398, 0.01, 12, 60]} />
          <meshStandardMaterial
            color="#D8E2EE"
            metalness={0.92}
            roughness={0.18}
            envMapIntensity={1.75}
          />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, 36]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#E6EEF8" metalness={0.94} roughness={0.16} />
        </instancedMesh>
      </group>

      {/* Tilted Secondary Platinum Gimbal Ring */}
      <mesh ref={innerRingRef} rotation={[1.18, -0.35, 0.45]}>
        <torusGeometry args={[0.325, 0.0075, 12, 52]} />
        <meshStandardMaterial color="#B5C4D6" metalness={0.88} roughness={0.22} envMapIntensity={1.55} />
      </mesh>

      {/* Fine Ecliptic Band */}
      <mesh rotation={[0.2, 0.85, 1.15]}>
        <torusGeometry args={[0.275, 0.0048, 10, 48]} />
        <meshStandardMaterial color="#DCE6F2" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Realistic Blue-Green Earth Globe Core + Sky-Blue Atmospheric Fresnel Shell */}
      <mesh ref={globeRef} rotation={[0.22, 3.2, -0.08]}>
        <sphereGeometry args={[0.225, sphereSegments[0], sphereSegments[1]]} />
        <meshStandardMaterial
          map={globeTextures.colorMap}
          bumpMap={globeTextures.bumpMap}
          bumpScale={0.014}
          roughnessMap={globeTextures.roughnessMap}
          roughness={0.68}
          metalness={0.08}
          emissive="#FFFFFF"
          emissiveMap={globeTextures.emissiveMap}
          emissiveIntensity={0.42}
          envMapIntensity={1.38}
        />
      </mesh>
      <mesh material={atmoMat}>
        <sphereGeometry args={[0.242, sphereSegments[0], sphereSegments[1]]} />
      </mesh>
    </group>
  );
}

/** Unibody Silver Aluminium Laptop (56 Graphite Keys, Scrollable Bright UI & Typing Effect) + Silver Aluminium Smartphone */
export function ExecutiveDigitalDevices({
  textures,
  animated = true,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated?: boolean;
  accent?: SceneAccentTokens;
}) {
  const keysRef = useRef<THREE.InstancedMesh>(null!);
  const typingMeshRef = useRef<THREE.Mesh>(null!);
  const cursorRef = useRef<THREE.Mesh>(null!);

  const geos = useMemo(() => {
    const base = createRoundedBoxGeo(0.64, 0.018, 0.43, 0.018, 0.0035, 3, 10);
    const lid = createRoundedBoxGeo(0.64, 0.41, 0.01, 0.018, 0.003, 3, 10);
    const trackpad = createRoundedBoxGeo(0.2, 0.0025, 0.125, 0.008, 0.0008);
    const keycap = createRoundedBoxGeo(0.032, 0.0038, 0.028, 0.002, 0.0007);
    const phoneBody = createRoundedBoxGeo(0.195, 0.38, 0.014, 0.024, 0.0035, 3, 10);
    const camBump = createRoundedBoxGeo(0.068, 0.068, 0.005, 0.012, 0.0015);
    return { base, lid, trackpad, keycap, phoneBody, camBump };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useEffect(() => {
    if (!keysRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    const cols = 14;
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -0.247 + c * 0.038;
        const z = -0.056 + r * 0.034;
        dummy.position.set(x, 0.01, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        keysRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    keysRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;

    // 1. Smooth website content scrolling inside laptop & phone viewports
    const lapScrollRange = 1 - 1 / 1.55;
    const lapWave = 0.5 - 0.5 * Math.cos(t * 0.72);
    textures.laptopScreenMap.offset.y = lapScrollRange * (1 - lapWave);

    const phScrollRange = 1 - 1 / 1.32;
    const phWave = 0.5 - 0.5 * Math.cos(t * 0.85 + 0.9);
    textures.phoneScreenMap.offset.y = phScrollRange * (1 - phWave);

    // 2. Character-by-character typing effect in laptop address bar
    const typeCycle = (t % 4.6) / 4.6;
    const charFrac =
      typeCycle < 0.55
        ? Math.max(0.06, Math.floor((typeCycle / 0.55) * 18) / 18)
        : typeCycle < 0.88
          ? 1
          : Math.max(0.06, 1 - (typeCycle - 0.88) / 0.12);

    textures.typingUrlMap.repeat.x = charFrac;
    if (typingMeshRef.current) {
      typingMeshRef.current.scale.x = charFrac;
      typingMeshRef.current.position.x = -0.205 + 0.26 * charFrac * 0.5;
    }
    if (cursorRef.current) {
      cursorRef.current.position.x = -0.205 + 0.26 * charFrac + 0.004;
      cursorRef.current.visible = Math.sin(t * 7.5) > 0;
    }
  });

  return (
    <group rotation={[0.14, -0.24, 0.03]}>
      {/* Soft Contact Shadows under Laptop & Smartphone */}
      <mesh position={[-0.06, -0.163, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.78, 0.56]} />
        <meshBasicMaterial map={textures.stampShadowMap} transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh position={[0.42, -0.205, 0.16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.26, 0.22]} />
        <meshBasicMaterial map={textures.stampShadowMap} transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* Laptop Unibody Base (Brushed Silver Aluminium) */}
      <group position={[-0.06, -0.15, 0.12]}>
        <mesh geometry={geos.base}>
          <meshStandardMaterial
            color="#DCE3EC"
            metalness={0.88}
            roughness={0.2}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.75}
          />
        </mesh>
        {/* Recessed Graphite Keyboard Well */}
        <mesh position={[0, 0.0085, -0.005]}>
          <boxGeometry args={[0.555, 0.0025, 0.16]} />
          <meshStandardMaterial color="#1F242D" roughness={0.48} metalness={0.2} />
        </mesh>
        {/* 56 Individual Beveled Graphite Keycaps */}
        <instancedMesh ref={keysRef} args={[geos.keycap, undefined, 56]}>
          <meshStandardMaterial color="#2D333E" roughness={0.34} metalness={0.18} envMapIntensity={1.2} />
        </instancedMesh>
        {/* Force-Touch Glass Trackpad */}
        <mesh geometry={geos.trackpad} position={[0, 0.0095, 0.138]}>
          <meshPhysicalMaterial
            color="#C7D0DC"
            metalness={0.52}
            roughness={0.16}
            clearcoat={0.65}
            envMapIntensity={1.5}
          />
        </mesh>
        {/* Polished Silver Front Thumb-Notch Trim */}
        <mesh position={[0, 0.0035, 0.214]}>
          <boxGeometry args={[0.095, 0.0045, 0.0045]} />
          <meshStandardMaterial color="#B5C0CE" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      {/* Brushed Silver Clutch Hinge */}
      <mesh position={[-0.06, -0.14, -0.092]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.009, 0.009, 0.44, 14]} />
        <meshStandardMaterial color="#C2CBD6" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Ultra-Thin Hinged Silver Aluminium Display Lid */}
      <group position={[-0.06, -0.135, -0.095]} rotation={[-0.24, 0, 0]}>
        <group position={[0, 0.205, 0]}>
          <mesh geometry={geos.lid}>
            <meshStandardMaterial
              color="#DCE3EC"
              metalness={0.9}
              roughness={0.18}
              roughnessMap={textures.metalBrushRoughness}
              envMapIntensity={1.75}
            />
          </mesh>
          {/* Rear Polished Silver Emblem (for 360° turnaround) */}
          <mesh position={[0, 0, -0.006]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.002, 22]} />
            <meshStandardMaterial color="#EFF4FA" metalness={0.96} roughness={0.12} envMapIntensity={1.9} />
          </mesh>
          {/* Slim Dark Screen Bezel */}
          <mesh position={[0, 0, 0.0055]}>
            <planeGeometry args={[0.608, 0.382]} />
            <meshStandardMaterial color="#121720" roughness={0.16} metalness={0.25} />
          </mesh>
          {/* Scrollable Bright Colourful Website Viewport */}
          <mesh position={[0, -0.022, 0.0065]}>
            <planeGeometry args={[0.576, 0.314]} />
            <meshStandardMaterial
              map={textures.laptopScreenMap}
              emissive="#FFFFFF"
              emissiveMap={textures.laptopScreenMap}
              emissiveIntensity={0.44}
              roughness={0.08}
            />
          </mesh>
          {/* Fixed Browser Top Chrome Bar */}
          <mesh position={[0, 0.156, 0.0068]}>
            <planeGeometry args={[0.576, 0.046]} />
            <meshStandardMaterial
              map={textures.laptopBrowserBarMap}
              emissive="#FFFFFF"
              emissiveMap={textures.laptopBrowserBarMap}
              emissiveIntensity={0.42}
              roughness={0.1}
            />
          </mesh>
          {/* Live Character-by-Character Typing URL & Blinking Cursor */}
          <mesh ref={typingMeshRef} position={[-0.075, 0.156, 0.0072]}>
            <planeGeometry args={[0.26, 0.022]} />
            <meshBasicMaterial map={textures.typingUrlMap} />
          </mesh>
          <mesh ref={cursorRef} position={[0.059, 0.156, 0.0074]}>
            <planeGeometry args={[0.003, 0.02]} />
            <meshBasicMaterial color="#2563EB" />
          </mesh>
          {/* Realistic Tempered Glass Display Reflection Layer */}
          <mesh position={[0, 0, 0.0078]}>
            <planeGeometry args={[0.606, 0.38]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.06}
              roughness={0.04}
              metalness={0.1}
              clearcoat={0.95}
              envMapIntensity={2.0}
            />
          </mesh>
          <mesh position={[0, 0.185, 0.008]}>
            <circleGeometry args={[0.0035, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.12} />
          </mesh>
        </group>
      </group>

      {/* Companion Brushed Silver Aluminium Smartphone */}
      <group position={[0.42, -0.02, 0.16]} rotation={[-0.1, -0.28, 0.06]}>
        <mesh geometry={geos.phoneBody}>
          <meshStandardMaterial
            color="#DCE3EC"
            metalness={0.88}
            roughness={0.2}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.75}
          />
        </mesh>
        <mesh position={[0, 0, 0.0072]}>
          <planeGeometry args={[0.178, 0.358]} />
          <meshStandardMaterial color="#121720" roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.0076]}>
          <planeGeometry args={[0.17, 0.348]} />
          <meshStandardMaterial
            map={textures.phoneScreenMap}
            emissive="#FFFFFF"
            emissiveMap={textures.phoneScreenMap}
            emissiveIntensity={0.44}
            roughness={0.08}
          />
        </mesh>
        {/* Dynamic Island & Glass Sheen */}
        <mesh position={[0, 0.158, 0.008]}>
          <planeGeometry args={[0.048, 0.011]} />
          <meshBasicMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0, 0, 0.0082]}>
          <planeGeometry args={[0.172, 0.352]} />
          <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.06} roughness={0.04} clearcoat={0.95} envMapIntensity={2.0} />
        </mesh>
        <mesh geometry={geos.camBump} position={[-0.042, 0.125, -0.0088]}>
          <meshStandardMaterial color="#C8D2DF" metalness={0.84} roughness={0.22} />
        </mesh>
        <mesh position={[-0.052, 0.136, -0.012]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.003, 12]} />
          <meshStandardMaterial color="#1A2230" metalness={0.6} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}

type LetterGlyph = 'G' | 'S' | 'T' | 'M' | 'R';

function createLetterGeo(
  letter: LetterGlyph,
  depth = 0.045,
  scale = 0.2,
  bevelScale = 1,
  bevelSegments = 3,
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const x = (v: number) => v * scale;
  const y = (v: number) => v * scale;

  if (letter === 'T') {
    s.moveTo(x(-0.44), y(0.58));
    s.lineTo(x(0.44), y(0.58));
    s.lineTo(x(0.44), y(0.38));
    s.lineTo(x(0.11), y(0.38));
    s.lineTo(x(0.11), y(-0.58));
    s.lineTo(x(-0.11), y(-0.58));
    s.lineTo(x(-0.11), y(0.38));
    s.lineTo(x(-0.44), y(0.38));
    s.closePath();
  } else if (letter === 'M') {
    s.moveTo(x(-0.5), y(-0.58));
    s.lineTo(x(-0.5), y(0.58));
    s.lineTo(x(-0.27), y(0.58));
    s.lineTo(x(0), y(0.06));
    s.lineTo(x(0.27), y(0.58));
    s.lineTo(x(0.5), y(0.58));
    s.lineTo(x(0.5), y(-0.58));
    s.lineTo(x(0.29), y(-0.58));
    s.lineTo(x(0.29), y(0.24));
    s.lineTo(x(0.08), y(-0.2));
    s.lineTo(x(-0.08), y(-0.2));
    s.lineTo(x(-0.29), y(0.24));
    s.lineTo(x(-0.29), y(-0.58));
    s.closePath();
  } else if (letter === 'G') {
    // Smooth curved architectural G
    s.moveTo(x(0.42), y(0.28));
    s.bezierCurveTo(x(0.34), y(0.54), x(0.12), y(0.6), x(-0.04), y(0.6));
    s.bezierCurveTo(x(-0.36), y(0.6), x(-0.5), y(0.32), x(-0.5), y(0));
    s.bezierCurveTo(x(-0.5), y(-0.34), x(-0.34), y(-0.6), x(-0.02), y(-0.6));
    s.bezierCurveTo(x(0.24), y(-0.6), x(0.42), y(-0.46), x(0.46), y(-0.24));
    s.lineTo(x(0.46), y(0.04));
    s.lineTo(x(0.02), y(0.04));
    s.lineTo(x(0.02), y(-0.14));
    s.lineTo(x(0.25), y(-0.14));
    s.lineTo(x(0.25), y(-0.28));
    s.bezierCurveTo(x(0.18), y(-0.38), x(0.08), y(-0.41), x(-0.02), y(-0.41));
    s.bezierCurveTo(x(-0.2), y(-0.41), x(-0.28), y(-0.22), x(-0.28), y(0));
    s.bezierCurveTo(x(-0.28), y(0.24), x(-0.18), y(0.41), x(0.0), y(0.41));
    s.bezierCurveTo(x(0.14), y(0.41), x(0.23), y(0.34), x(0.27), y(0.22));
    s.closePath();
  } else if (letter === 'S') {
    // Smooth curved architectural S
    s.moveTo(x(0.38), y(0.34));
    s.bezierCurveTo(x(0.3), y(0.52), x(0.12), y(0.6), x(-0.04), y(0.6));
    s.bezierCurveTo(x(-0.3), y(0.6), x(-0.44), y(0.44), x(-0.44), y(0.24));
    s.bezierCurveTo(x(-0.44), y(0.02), x(-0.24), y(-0.06), x(0.02), y(-0.11));
    s.bezierCurveTo(x(0.18), y(-0.14), x(0.24), y(-0.2), x(0.24), y(-0.29));
    s.bezierCurveTo(x(0.24), y(-0.39), x(0.13), y(-0.43), x(-0.02), y(-0.43));
    s.bezierCurveTo(x(-0.18), y(-0.43), x(-0.28), y(-0.36), x(-0.34), y(-0.24));
    s.lineTo(x(-0.47), y(-0.38));
    s.bezierCurveTo(x(-0.37), y(-0.54), x(-0.2), y(-0.6), x(-0.02), y(-0.6));
    s.bezierCurveTo(x(0.28), y(-0.6), x(0.46), y(-0.45), x(0.46), y(-0.25));
    s.bezierCurveTo(x(0.46), y(-0.04), x(0.26), y(0.05), x(0.0), y(0.1));
    s.bezierCurveTo(x(-0.17), y(0.13), x(-0.22), y(0.18), x(-0.22), y(0.26));
    s.bezierCurveTo(x(-0.22), y(0.36), x(-0.14), y(0.42), x(-0.02), y(0.42));
    s.bezierCurveTo(x(0.12), y(0.42), x(0.22), y(0.36), x(0.27), y(0.24));
    s.closePath();
  } else {
    // Smooth curved architectural R with rounded counter hole
    s.moveTo(x(-0.42), y(-0.58));
    s.lineTo(x(-0.42), y(0.58));
    s.lineTo(x(0.08), y(0.58));
    s.bezierCurveTo(x(0.34), y(0.58), x(0.46), y(0.43), x(0.46), y(0.22));
    s.bezierCurveTo(x(0.46), y(0.04), x(0.34), y(-0.07), x(0.18), y(-0.11));
    s.lineTo(x(0.46), y(-0.58));
    s.lineTo(x(0.2), y(-0.58));
    s.lineTo(x(-0.04), y(-0.13));
    s.lineTo(x(-0.2), y(-0.13));
    s.lineTo(x(-0.2), y(-0.58));
    s.closePath();

    const hole = new THREE.Path();
    hole.moveTo(x(-0.2), y(0.07));
    hole.lineTo(x(0.06), y(0.07));
    hole.bezierCurveTo(x(0.19), y(0.07), x(0.24), y(0.14), x(0.24), y(0.23));
    hole.bezierCurveTo(x(0.24), y(0.33), x(0.19), y(0.39), x(0.06), y(0.39));
    hole.lineTo(x(-0.2), y(0.39));
    hole.closePath();
    s.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.14 * bevelScale,
    bevelSize: scale * 0.024 * bevelScale,
    bevelSegments,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Stage 01: Business Registration — Warm Cream & Teal Boutique Registered Office Storefront + Floating Gold/Ivory Certificate
 */
export function BusinessRegistrationDiorama({
  textures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const badgeRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    // Rich polished dark wood base platform & entrance step
    const plinth = createRoundedBoxGeo(1.9, 0.095, 1.28, 0.045, 0.012);
    const step = createRoundedBoxGeo(0.56, 0.036, 0.22, 0.016, 0.006);

    // Warm cream / soft ivory storefront building volumes with soft bevels
    const body = createRoundedBoxGeo(1.42, 0.74, 0.84, 0.032, 0.008);
    const cornice = createRoundedBoxGeo(1.48, 0.052, 0.9, 0.02, 0.007);
    const upperOffice = createRoundedBoxGeo(1.2, 0.31, 0.68, 0.026, 0.007);
    const roofCap = createRoundedBoxGeo(1.26, 0.04, 0.74, 0.018, 0.006);

    // Deep teal + gold signboard housing
    const signFrame = createRoundedBoxGeo(1.24, 0.31, 0.046, 0.022, 0.006);
    const signBody = createRoundedBoxGeo(1.19, 0.265, 0.052, 0.016, 0.004);

    // Window (muted teal) & door (warm wood brown) frames
    const winFrame = createRoundedBoxGeo(0.41, 0.42, 0.036, 0.016, 0.005);
    const winSill = createRoundedBoxGeo(0.45, 0.028, 0.07, 0.01, 0.004);
    const sideWinFrame = createRoundedBoxGeo(0.034, 0.34, 0.34, 0.014, 0.004);
    const doorFrame = createRoundedBoxGeo(0.38, 0.5, 0.04, 0.016, 0.005);

    // Coral-red & off-white striped awning ribs + scalloped valance tabs
    const awningStripe = createRoundedBoxGeo(0.142, 0.036, 0.3, 0.014, 0.006);
    const awningEndTrim = createRoundedBoxGeo(1.3, 0.022, 0.022, 0.008, 0.003);

    // Floating certificate (gold frame + ivory paper + 3D red wax seal)
    const certFrame = createRoundedBoxGeo(0.37, 0.46, 0.016, 0.018, 0.004);
    const certPaper = createRoundedBoxGeo(0.325, 0.415, 0.019, 0.008, 0.002);

    const waxShape = new THREE.Shape();
    const teeth = 16;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.042 : 0.036;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (i === 0) waxShape.moveTo(vx, vy);
      else waxShape.lineTo(vx, vy);
    }
    waxShape.closePath();
    const redSealBase = new THREE.ExtrudeGeometry(waxShape, {
      depth: 0.007,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    redSealBase.center();

    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.011, 0);
    tailShape.lineTo(0.011, 0);
    tailShape.lineTo(0.011, -0.068);
    tailShape.lineTo(0, -0.054);
    tailShape.lineTo(-0.011, -0.068);
    tailShape.closePath();
    const ribbonTail = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.0025,
      bevelEnabled: true,
      bevelThickness: 0.0008,
      bevelSize: 0.0008,
      bevelSegments: 1,
    });
    ribbonTail.center();

    return {
      plinth,
      step,
      body,
      cornice,
      upperOffice,
      roofCap,
      signFrame,
      signBody,
      winFrame,
      winSill,
      sideWinFrame,
      doorFrame,
      awningStripe,
      awningEndTrim,
      certFrame,
      certPaper,
      redSealBase,
      ribbonTail,
    };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated || !badgeRef.current) return;
    const t = state.clock.elapsedTime;
    badgeRef.current.position.y = 0.62 + Math.sin(t * 1.15) * 0.032;
    badgeRef.current.rotation.y = -0.24 + Math.sin(t * 0.6) * 0.07;
  });

  const awningIndices = useMemo(() => [-4, -3, -2, -1, 0, 1, 2, 3, 4], []);
  const flowerOffsets: { pos: [number, number, number]; color: string; r: number }[] = useMemo(
    () => [
      { pos: [-0.042, 0.068, 0.034], color: '#F27D63', r: 0.013 },
      { pos: [0.038, 0.074, 0.03], color: '#F5C95B', r: 0.012 },
      { pos: [0.005, 0.092, -0.02], color: '#FCEAD2', r: 0.012 },
      { pos: [-0.03, 0.084, -0.025], color: '#F27D63', r: 0.011 },
      { pos: [0.046, 0.056, -0.018], color: '#F5C95B', r: 0.011 },
    ],
    [],
  );

  return (
    <group position={[0, -0.18, 0]} rotation={[0.08, -0.26, 0]}>
      {/* Local Warm Golden Accent Studio Light for Lifelike Interior & Facade Glow */}
      <pointLight position={[0, 0.25, 0.98]} intensity={0.78} distance={2.8} color="#FFD796" />

      {/* Rich Dark Wood / Polished Brown Base Platform & Step */}
      <mesh geometry={geos.plinth} position={[0, -0.39, 0.05]}>
        <meshStandardMaterial
          map={textures.darkWoodPlatformMap}
          color="#5C3824"
          roughness={0.26}
          metalness={0.08}
          envMapIntensity={1.45}
        />
      </mesh>
      <mesh geometry={geos.step} position={[0, -0.332, 0.51]}>
        <meshStandardMaterial
          map={textures.darkWoodPlatformMap}
          color="#72462D"
          roughness={0.28}
          metalness={0.08}
          envMapIntensity={1.35}
        />
      </mesh>
      {/* Subtle Gold Step Nosing Accent */}
      <mesh position={[0, -0.317, 0.612]}>
        <boxGeometry args={[0.52, 0.008, 0.012]} />
        <meshStandardMaterial color="#D9B566" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Warm Cream / Soft Ivory Main Building Walls */}
      <mesh geometry={geos.body} position={[0, 0.015, -0.02]}>
        <meshStandardMaterial color="#F4EBE0" roughness={0.72} metalness={0.04} envMapIntensity={1.05} />
      </mesh>

      {/* Architectural Stone/Cream Corner Pilasters for Realism & Depth */}
      {[-0.67, 0.67].map((px) => (
        <mesh key={px} position={[px, 0.01, 0.39]}>
          <boxGeometry args={[0.065, 0.72, 0.032]} />
          <meshStandardMaterial color="#EADCC8" roughness={0.7} metalness={0.04} />
        </mesh>
      ))}

      {/* Left & Right Front Display Windows (Muted Teal Frames + Warm Golden Interior Office Lighting) */}
      {[-0.44, 0.44].map((wx) => (
        <group key={wx} position={[wx, -0.035, 0.392]}>
          {/* Muted Teal Window Frame */}
          <mesh geometry={geos.winFrame}>
            <meshStandardMaterial color="#2E6F75" roughness={0.34} metalness={0.18} envMapIntensity={1.25} />
          </mesh>
          {/* Muted Teal Window Sill */}
          <mesh geometry={geos.winSill} position={[0, -0.21, 0.02]}>
            <meshStandardMaterial color="#275E63" roughness={0.32} metalness={0.18} />
          </mesh>
          {/* Warm Illuminated Interior Office Backdrop */}
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.33, 0.34]} />
            <meshStandardMaterial
              color="#FFE5BA"
              emissive="#E5A952"
              emissiveIntensity={0.72}
              roughness={0.45}
            />
          </mesh>
          {/* Warm Golden Interior Ceiling Cove Strip */}
          <mesh position={[0, 0.14, 0.014]}>
            <boxGeometry args={[0.3, 0.024, 0.01]} />
            <meshStandardMaterial color="#FFF4DA" emissive="#FFD180" emissiveIntensity={1.35} />
          </mesh>
          {/* Miniature Interior Wood Office Desk & Bookshelf Silhouette */}
          <mesh position={[0, -0.1, 0.013]}>
            <boxGeometry args={[0.24, 0.075, 0.01]} />
            <meshStandardMaterial color="#6D4127" roughness={0.5} />
          </mesh>
          <mesh position={[wx < 0 ? 0.08 : -0.08, -0.04, 0.013]}>
            <boxGeometry args={[0.06, 0.055, 0.01]} />
            <meshStandardMaterial color="#265A60" roughness={0.4} />
          </mesh>
          {/* Muted Teal Window Cross Mullion */}
          <mesh position={[0, 0.04, 0.018]}>
            <boxGeometry args={[0.335, 0.014, 0.012]} />
            <meshStandardMaterial color="#2E6F75" roughness={0.34} metalness={0.18} />
          </mesh>
          {/* Clean Reflective Glass Pane */}
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.34, 0.35]} />
            <meshStandardMaterial
              color="#D9EEF5"
              transparent
              opacity={0.22}
              roughness={0.04}
              metalness={0.28}
              envMapIntensity={2.1}
            />
          </mesh>
        </group>
      ))}

      {/* Side Wall Windows (Muted Teal + Warm Interior Glow for 360° Turnaround Completeness) */}
      {[-0.705, 0.705].map((sx) => (
        <group key={sx} position={[sx, 0.02, -0.02]} rotation={[0, sx < 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <mesh geometry={geos.sideWinFrame} rotation={[0, Math.PI / 2, 0]}>
            <meshStandardMaterial color="#2E6F75" roughness={0.34} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.019]}>
            <planeGeometry args={[0.26, 0.26]} />
            <meshStandardMaterial color="#FFE2B0" emissive="#E0A148" emissiveIntensity={0.58} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Central Warm Wood Brown Entrance Door + Glass Panes + Gold Handles */}
      <group position={[0, -0.072, 0.394]}>
        {/* Warm Wood Brown Outer Door Frame */}
        <mesh geometry={geos.doorFrame}>
          <meshStandardMaterial
            map={textures.woodGrainMap}
            color="#8A5230"
            roughness={0.36}
            metalness={0.08}
            envMapIntensity={1.2}
          />
        </mesh>
        {/* Warm Illuminated Interior Door Glass */}
        <mesh position={[0, 0.04, 0.013]}>
          <planeGeometry args={[0.28, 0.3]} />
          <meshStandardMaterial
            color="#FFE6BF"
            emissive="#E3A54C"
            emissiveIntensity={0.68}
            roughness={0.3}
          />
        </mesh>
        {/* Lower Warm Wood Door Kick Panels */}
        <mesh position={[0, -0.145, 0.016]}>
          <boxGeometry args={[0.295, 0.135, 0.014]} />
          <meshStandardMaterial color="#6D3E21" roughness={0.42} metalness={0.06} />
        </mesh>
        {/* Center Wood Door Stile Mullion */}
        <mesh position={[0, 0, 0.018]}>
          <boxGeometry args={[0.022, 0.43, 0.014]} />
          <meshStandardMaterial color="#7C492A" roughness={0.38} />
        </mesh>
        {/* Clean Glass Door Reflection Layer */}
        <mesh position={[0, 0.04, 0.022]}>
          <planeGeometry args={[0.285, 0.305]} />
          <meshStandardMaterial color="#DDF0F6" transparent opacity={0.22} roughness={0.04} metalness={0.28} envMapIntensity={2.0} />
        </mesh>
        {/* Polished Gold Vertical Door Handles */}
        {[-0.024, 0.024].map((hx) => (
          <mesh key={hx} position={[hx, -0.02, 0.032]}>
            <cylinderGeometry args={[0.0055, 0.0055, 0.14, 12]} />
            <meshStandardMaterial color="#E6C577" metalness={0.95} roughness={0.16} envMapIntensity={1.7} />
          </mesh>
        ))}
      </group>

      {/* Warm Golden Accent Wall Sconces Flanking the Entrance */}
      {[-0.215, 0.215].map((lx) => (
        <group key={lx} position={[lx, 0.06, 0.415]}>
          <mesh>
            <cylinderGeometry args={[0.012, 0.012, 0.018, 12]} />
            <meshStandardMaterial color="#D6B162" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.022, 0.014]}>
            <sphereGeometry args={[0.017, 14, 14]} />
            <meshStandardMaterial color="#FFF5DC" emissive="#FFCA70" emissiveIntensity={1.5} roughness={0.15} />
          </mesh>
        </group>
      ))}

      {/* Coral Red + Off-White Striped Storefront Awning Canopy */}
      <group position={[0, 0.215, 0.51]}>
        {awningIndices.map((idx) => {
          const isCoral = Math.abs(idx) % 2 === 0;
          const xPos = idx * 0.14;
          return (
            <group key={idx} position={[xPos, 0, 0]}>
              <mesh geometry={geos.awningStripe} rotation={[0.36, 0, 0]}>
                <meshStandardMaterial
                  color={isCoral ? '#DC5B4B' : '#F6EFE2'}
                  roughness={0.56}
                  metalness={0.04}
                  envMapIntensity={1.05}
                />
              </mesh>
              {/* Scalloped Soft Valance Front Tab */}
              <mesh position={[0, -0.064, 0.138]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.068, 0.068, 0.022, 16, 1, false, 0, Math.PI]} />
                <meshStandardMaterial
                  color={isCoral ? '#C84B3C' : '#EAE0CF'}
                  roughness={0.58}
                  metalness={0.04}
                />
              </mesh>
            </group>
          );
        })}
        {/* Subtle Gold Canopy Rear Mounting Bar */}
        <mesh geometry={geos.awningEndTrim} position={[0, 0.056, -0.132]}>
          <meshStandardMaterial color="#D6B162" metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Cream Stone Cornice Moulding + Upper Mezzanine Facade */}
      <mesh geometry={geos.cornice} position={[0, 0.395, -0.02]}>
        <meshStandardMaterial color="#EADCC8" roughness={0.68} metalness={0.04} />
      </mesh>
      <mesh geometry={geos.upperOffice} position={[0, 0.565, -0.08]}>
        <meshStandardMaterial color="#F4EBE0" roughness={0.72} metalness={0.04} />
      </mesh>
      <mesh geometry={geos.roofCap} position={[0, 0.725, -0.08]}>
        <meshStandardMaterial color="#E5D6BF" roughness={0.66} metalness={0.05} />
      </mesh>

      {/* Deep Teal Signboard with Elegant Gold Text & Trim + Warm Accent Sign Lamps */}
      <group position={[0, 0.565, 0.272]}>
        <mesh geometry={geos.signFrame}>
          <meshStandardMaterial color="#D6B162" metalness={0.94} roughness={0.18} envMapIntensity={1.7} />
        </mesh>
        <mesh geometry={geos.signBody}>
          <meshStandardMaterial color="#0A3A42" roughness={0.34} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.027]}>
          <planeGeometry args={[1.16, 0.25]} />
          <meshStandardMaterial
            map={textures.storefrontSignMap}
            emissive="#FFF1C8"
            emissiveMap={textures.storefrontSignMap}
            emissiveIntensity={0.26}
            roughness={0.26}
            metalness={0.18}
          />
        </mesh>
        {/* Two Gold Overhead Sign Lamps with Warm Golden Glow */}
        {[-0.36, 0.36].map((gx) => (
          <group key={gx} position={[gx, 0.168, 0.045]}>
            <mesh rotation={[0.45, 0, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.075, 10]} />
              <meshStandardMaterial color="#D6B162" metalness={0.94} roughness={0.18} />
            </mesh>
            <mesh position={[0, -0.018, 0.03]}>
              <coneGeometry args={[0.024, 0.024, 16]} />
              <meshStandardMaterial color="#D6B162" metalness={0.94} roughness={0.18} />
            </mesh>
            <mesh position={[0, -0.028, 0.03]}>
              <sphereGeometry args={[0.012, 12, 12]} />
              <meshStandardMaterial color="#FFF4D8" emissive="#FFCA6E" emissiveIntensity={1.45} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Fresh Natural Green Plants with Small Warm Flowers in Terracotta Planters */}
      {[-0.82, 0.82].map((px) => (
        <group key={px} position={[px, -0.34, 0.44]}>
          {/* Rounded Ceramic Terracotta Planter Pot */}
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.088, 0.068, 0.11, 20]} />
            <meshStandardMaterial color="#A85D44" roughness={0.56} metalness={0.04} />
          </mesh>
          {/* Planter Rim */}
          <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.086, 0.012, 10, 24]} />
            <meshStandardMaterial color="#B5684E" roughness={0.52} />
          </mesh>
          {/* Dark Potting Soil */}
          <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.076, 18]} />
            <meshStandardMaterial color="#322116" roughness={0.9} />
          </mesh>
          {/* Layered Fresh Natural Green Foliage */}
          <group position={[0, 0.115, 0]}>
            <mesh position={[0, 0.055, 0]}>
              <sphereGeometry args={[0.076, 14, 14]} />
              <meshStandardMaterial color="#3A8647" roughness={0.68} />
            </mesh>
            <mesh position={[-0.044, 0.036, 0.028]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshStandardMaterial color="#4B9E57" roughness={0.65} />
            </mesh>
            <mesh position={[0.044, 0.042, 0.024]}>
              <sphereGeometry args={[0.05, 12, 12]} />
              <meshStandardMaterial color="#449450" roughness={0.65} />
            </mesh>
            <mesh position={[0.01, 0.092, -0.015]}>
              <sphereGeometry args={[0.046, 12, 12]} />
              <meshStandardMaterial color="#58AD64" roughness={0.64} />
            </mesh>
            {/* Small Warm Flowers */}
            {flowerOffsets.map((fl, fi) => (
              <mesh key={fi} position={fl.pos}>
                <sphereGeometry args={[fl.r, 8, 8]} />
                <meshStandardMaterial
                  color={fl.color}
                  emissive={fl.color}
                  emissiveIntensity={0.12}
                  roughness={0.48}
                />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* Floating Gold-Framed Certificate with Ivory Paper & 3D Red Wax Seal */}
      <group ref={badgeRef} position={[0.8, 0.62, 0.36]} rotation={[0.05, -0.24, -0.04]}>
        {/* Polished Gold Certificate Frame */}
        <mesh geometry={geos.certFrame}>
          <meshStandardMaterial
            color="#D6B162"
            metalness={0.94}
            roughness={0.18}
            envMapIntensity={1.8}
          />
        </mesh>
        {/* Ivory Paper Backing Sheet */}
        <mesh geometry={geos.certPaper}>
          <meshStandardMaterial color="#FAF4E6" roughness={0.82} metalness={0.02} />
        </mesh>
        {/* Front Printed Ivory Certificate Face */}
        <mesh position={[0, 0, 0.0102]}>
          <planeGeometry args={[0.315, 0.405]} />
          <meshStandardMaterial
            map={textures.regOfficeCertMap}
            bumpMap={textures.certificateBump}
            bumpScale={0.0025}
            roughness={0.8}
            metalness={0.02}
          />
        </mesh>
        {/* Back Clean Ivory Face (for 360° mouse turnaround) */}
        <mesh position={[0, 0, -0.0102]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.315, 0.405]} />
          <meshStandardMaterial color="#F2E9D6" roughness={0.84} />
        </mesh>
        {/* 3D Embossed Red Wax Seal & Crimson Ribbon Tails */}
        <group position={[0.095, -0.125, 0.013]}>
          <mesh geometry={geos.ribbonTail} position={[-0.011, -0.042, -0.001]} rotation={[0, 0, -0.22]}>
            <meshStandardMaterial color="#96201E" roughness={0.48} metalness={0.12} />
          </mesh>
          <mesh geometry={geos.ribbonTail} position={[0.011, -0.042, 0]} rotation={[0, 0, 0.2]}>
            <meshStandardMaterial color="#B52B27" roughness={0.45} metalness={0.12} />
          </mesh>
          <mesh geometry={geos.redSealBase} position={[0, 0, 0.003]}>
            <meshStandardMaterial color="#C42F2B" roughness={0.34} metalness={0.14} envMapIntensity={1.35} />
          </mesh>
          <mesh position={[0, 0, 0.0075]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.027, 0.004, 24]} />
            <meshStandardMaterial color="#D43B36" roughness={0.3} metalness={0.16} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Stage 02: GST & Taxation — Rich Blue GST Signboard with White Letters & Saffron Accents, Ivory Invoices, Graphite Calculator & Emerald Checkmark
 */
export function GstTaxationDiorama({
  textures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const gstBadgeRef = useRef<THREE.Group>(null!);
  const checkSealRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const gGeo = createLetterGeo('G', 0.044, 0.21, 1.25, 4);
    const sGeo = createLetterGeo('S', 0.044, 0.21, 1.25, 4);
    const tGeo = createLetterGeo('T', 0.044, 0.21, 1.25, 4);
    const badgeBack = createRoundedBoxGeo(0.92, 0.36, 0.032, 0.046, 0.009, 4, 12);
    const badgeRim = createRoundedBoxGeo(0.96, 0.4, 0.022, 0.052, 0.007, 4, 12);
    const badgeAccentBar = createRoundedBoxGeo(0.56, 0.015, 0.008, 0.006, 0.0025, 3, 8);
    const invoiceSheet = createRoundedBoxGeo(0.56, 0.7, 0.007, 0.01, 0.002, 3, 8);
    const chk = new THREE.Shape();
    chk.moveTo(-0.075, 0.01);
    chk.lineTo(-0.052, 0.032);
    chk.lineTo(-0.015, -0.01);
    chk.lineTo(0.068, 0.078);
    chk.lineTo(0.09, 0.054);
    chk.lineTo(-0.015, -0.058);
    chk.closePath();
    const checkGeo = new THREE.ExtrudeGeometry(chk, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.0045,
      bevelSize: 0.004,
      bevelSegments: 4,
    });
    checkGeo.center();
    return { gGeo, sGeo, tGeo, badgeBack, badgeRim, badgeAccentBar, invoiceSheet, checkGeo };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (gstBadgeRef.current) {
      gstBadgeRef.current.position.y = 0.56 + Math.sin(t * 1.1) * 0.032;
      gstBadgeRef.current.rotation.y = Math.sin(t * 0.55) * 0.08;
    }
    if (checkSealRef.current) {
      checkSealRef.current.position.y = 0.22 + Math.cos(t * 1.25) * 0.028;
      checkSealRef.current.rotation.z = Math.sin(t * 0.75) * 0.06;
    }
  });

  return (
    <group position={[0, -0.06, 0]}>
      {/* Balanced Neutral Studio Lighting local to GST Stage (preserves true object colours across all themes) */}
      <pointLight position={[-0.65, 0.85, 1.45]} intensity={1.35} distance={3.8} color="#FFFBF2" />
      <pointLight position={[0.95, -0.35, 1.25]} intensity={0.78} distance={3.5} color="#E6F0FF" />
      <pointLight position={[0.1, 0.95, -0.55]} intensity={0.65} distance={3.0} color="#FFFFFF" />

      {/* Rich Blue GST Signboard with Raised White Lettering & Saffron Accents */}
      <group ref={gstBadgeRef} position={[-0.02, 0.56, 0.34]}>
        <mesh geometry={geos.badgeRim} position={[0, 0, -0.006]}>
          <meshStandardMaterial
            color="#F47F16"
            metalness={0.25}
            roughness={0.26}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh geometry={geos.badgeBack}>
          <meshStandardMaterial
            color="#1554B8"
            metalness={0.22}
            roughness={0.24}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.55}
          />
        </mesh>
        <mesh geometry={geos.badgeAccentBar} position={[0, -0.142, 0.017]}>
          <meshStandardMaterial
            color="#FF8A1E"
            metalness={0.24}
            roughness={0.24}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh geometry={geos.gGeo} position={[-0.25, 0.008, 0.034]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.06}
            roughness={0.18}
            emissive="#E8F0FF"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh geometry={geos.sGeo} position={[0, 0.008, 0.034]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.06}
            roughness={0.18}
            emissive="#E8F0FF"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh geometry={geos.tGeo} position={[0.25, 0.008, 0.034]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.06}
            roughness={0.18}
            emissive="#E8F0FF"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
      </group>

      {/* Supporting Graphite-Grey Financial Calculator + Ivory Tax Ledger */}
      <group position={[-0.2, -0.26, 0.08]} scale={0.96}>
        <FinancialCalculatorAndLedger textures={textures} />
      </group>

      {/* Crisp Ivory-White Cotton-Paper GST Tax Invoice Sheet angled on Right */}
      <group position={[0.42, -0.14, 0.24]} rotation={[0.06, -0.26, -0.05]}>
        <mesh geometry={geos.invoiceSheet}>
          <meshStandardMaterial color="#FAF6EC" roughness={0.86} metalness={0.01} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.0046]}>
          <planeGeometry args={[0.54, 0.68]} />
          <meshStandardMaterial
            map={textures.gstInvoiceMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0032}
            roughness={0.84}
            metalness={0.01}
            envMapIntensity={0.95}
          />
        </mesh>
      </group>

      {/* Bright Emerald-Green Approval Checkmark Seal Medallion */}
      <group ref={checkSealRef} position={[0.72, 0.22, 0.42]} rotation={[0.05, -0.22, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.135, 0.135, 0.02, 48]} />
          <meshStandardMaterial color="#F7FAF8" metalness={0.06} roughness={0.22} envMapIntensity={1.3} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.135, 0.011, 16, 48]} />
          <meshStandardMaterial color="#11B866" metalness={0.32} roughness={0.22} envMapIntensity={1.5} />
        </mesh>
        <mesh geometry={geos.checkGeo} position={[0, 0, 0.015]}>
          <meshStandardMaterial
            color="#12DE76"
            metalness={0.18}
            roughness={0.16}
            emissive="#099E52"
            emissiveIntensity={0.28}
            envMapIntensity={1.65}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 03: Licences & Permits — Burgundy Leather Folders, FSSAI / Trade / Labour Parchments, Red Wax Seals & Animated Walnut/Brass Approval Stamp
 */
export function LicencesPermitsDiorama({
  textures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const stampRef = useRef<THREE.Group>(null!);
  const approvedMarkRef = useRef<THREE.Mesh>(null!);
  const stampShadowRef = useRef<THREE.Mesh>(null!);

  const geos = useMemo(() => {
    const folioBack = createRoundedBoxGeo(0.84, 0.98, 0.022, 0.026, 0.006, 4, 10);
    const folioRear = createRoundedBoxGeo(0.82, 0.96, 0.018, 0.024, 0.005, 3, 10);
    const docSheet = createRoundedBoxGeo(0.68, 0.84, 0.006, 0.014, 0.0022, 3, 8);
    const stampBlock = createRoundedBoxGeo(0.34, 0.064, 0.18, 0.02, 0.006, 4, 10);
    const stampPad = createRoundedBoxGeo(0.315, 0.02, 0.158, 0.01, 0.003, 3, 8);

    const handlePts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.064, 0),
      new THREE.Vector2(0.048, 0.048),
      new THREE.Vector2(0.032, 0.11),
      new THREE.Vector2(0.06, 0.21),
      new THREE.Vector2(0.065, 0.268),
      new THREE.Vector2(0.04, 0.305),
      new THREE.Vector2(0, 0.31),
    ];
    const handle = new THREE.LatheGeometry(handlePts, 40);

    const waxShape = new THREE.Shape();
    const teeth = 16;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.044 : 0.037;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (i === 0) waxShape.moveTo(vx, vy);
      else waxShape.lineTo(vx, vy);
    }
    waxShape.closePath();
    const waxSeal = new THREE.ExtrudeGeometry(waxShape, {
      depth: 0.007,
      bevelEnabled: true,
      bevelThickness: 0.0028,
      bevelSize: 0.0022,
      bevelSegments: 3,
    });
    waxSeal.center();

    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.011, 0);
    tailShape.lineTo(0.011, 0);
    tailShape.lineTo(0.011, -0.068);
    tailShape.lineTo(0, -0.054);
    tailShape.lineTo(-0.011, -0.068);
    tailShape.closePath();
    const ribbonTail = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.0025,
      bevelEnabled: true,
      bevelThickness: 0.0008,
      bevelSize: 0.0008,
      bevelSegments: 2,
    });
    ribbonTail.center();

    const waxInnerDisc = new THREE.CylinderGeometry(0.025, 0.027, 0.004, 24);

    return { folioBack, folioRear, docSheet, stampBlock, stampPad, handle, waxSeal, ribbonTail, waxInnerDisc };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    const cycle = (t % 6.2) / 6.2;

    const moveIn = THREE.MathUtils.smoothstep(cycle, 0.08, 0.26);
    const moveOut = THREE.MathUtils.smoothstep(cycle, 0.44, 0.62);
    const poise = moveIn * (1 - moveOut);

    const pressDown = THREE.MathUtils.smoothstep(cycle, 0.26, 0.34);
    const liftUp = THREE.MathUtils.smoothstep(cycle, 0.38, 0.46);
    const press = pressDown * (1 - liftUp);

    if (stampRef.current) {
      const idleBob = Math.sin(t * 1.35) * 0.028 * (1 - poise);
      stampRef.current.position.set(
        THREE.MathUtils.lerp(0.38, 0.11, poise),
        THREE.MathUtils.lerp(-0.04 + idleBob, -0.29, poise),
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.34, 0.21, poise), 0.065, press),
      );
      stampRef.current.rotation.set(
        THREE.MathUtils.lerp(0.34, Math.PI / 2, poise),
        THREE.MathUtils.lerp(-0.22, 0, poise),
        THREE.MathUtils.lerp(-0.22 + Math.sin(t * 0.9) * 0.03 * (1 - poise), -0.14, poise),
      );
    }

    if (approvedMarkRef.current) {
      const reveal = THREE.MathUtils.smoothstep(cycle, 0.33, 0.37);
      const resetFade = THREE.MathUtils.smoothstep(cycle, 0.86, 0.96);
      const opacity = reveal * (1 - resetFade);
      const mat = approvedMarkRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = opacity;
      approvedMarkRef.current.visible = opacity > 0.005;
      const settle = 1.04 - 0.04 * THREE.MathUtils.smoothstep(cycle, 0.33, 0.4);
      approvedMarkRef.current.scale.setScalar(settle);
    }

    if (stampShadowRef.current) {
      const mat = stampShadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.03 + 0.11 * poise + 0.24 * press;
      const sScale = 1.35 - 0.42 * press;
      stampShadowRef.current.scale.set(sScale, sScale * 0.72, 1);
    }
  });

  const renderWaxSeal = (pos: [number, number, number]) => (
    <group position={pos}>
      <mesh geometry={geos.ribbonTail} position={[-0.011, -0.042, -0.001]} rotation={[0, 0, -0.22]}>
        <meshStandardMaterial color="#8F1D1C" roughness={0.48} metalness={0.1} />
      </mesh>
      <mesh geometry={geos.ribbonTail} position={[0.011, -0.042, 0]} rotation={[0, 0, 0.2]}>
        <meshStandardMaterial color="#AD2825" roughness={0.44} metalness={0.1} />
      </mesh>
      <mesh geometry={geos.waxSeal} position={[0, 0, 0.003]}>
        <meshStandardMaterial color="#C42724" roughness={0.3} metalness={0.14} envMapIntensity={1.4} />
      </mesh>
      <mesh geometry={geos.waxInnerDisc} position={[0, 0, 0.0075]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#D63632" roughness={0.26} metalness={0.16} envMapIntensity={1.4} />
      </mesh>
    </group>
  );

  return (
    <group position={[0, -0.04, 0]} rotation={[0.08, -0.14, 0]}>
      {/* Balanced Neutral Studio Lighting local to Licences & Permits Stage (preserves natural colours across all themes) */}
      <pointLight position={[-0.6, 0.85, 1.45]} intensity={1.3} distance={3.8} color="#FFFBF2" />
      <pointLight position={[0.95, -0.35, 1.25]} intensity={0.75} distance={3.5} color="#E8F1FF" />
      <pointLight position={[0.05, 0.95, -0.55]} intensity={0.62} distance={3.0} color="#FFFFFF" />

      {/* Rear Burgundy Calfskin Leather Portfolio Folder */}
      <group position={[-0.27, 0.12, -0.155]} rotation={[0, 0.075, 0.105]}>
        <mesh geometry={geos.folioRear}>
          <meshStandardMaterial
            color="#54121E"
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0022}
            roughness={0.48}
            metalness={0.06}
            envMapIntensity={1.2}
          />
        </mesh>
        {/* Decorative Gold Folder Spine Trim */}
        <mesh position={[-0.388, 0, 0.004]}>
          <boxGeometry args={[0.022, 0.9, 0.02]} />
          <meshStandardMaterial color="#D4AF5A" metalness={0.92} roughness={0.2} envMapIntensity={1.6} />
        </mesh>
      </group>

      {/* Primary Burgundy Leather Portfolio Folder */}
      <group position={[-0.21, 0.06, -0.115]} rotation={[0, 0.05, 0.07]}>
        <mesh geometry={geos.folioBack}>
          <meshStandardMaterial
            color="#6A1827"
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0024}
            roughness={0.44}
            metalness={0.07}
            envMapIntensity={1.28}
          />
        </mesh>
        {/* Decorative Gold Corner & Spine Hardware */}
        <mesh position={[-0.398, 0, 0.004]}>
          <boxGeometry args={[0.024, 0.92, 0.024]} />
          <meshStandardMaterial color="#D9B662" metalness={0.93} roughness={0.18} envMapIntensity={1.7} />
        </mesh>
      </group>

      {/* Document 3 (Rear): LABOUR LICENCE */}
      <group position={[-0.24, 0.17, -0.06]} rotation={[0, 0.05, 0.08]}>
        <mesh geometry={geos.docSheet}>
          <meshStandardMaterial color="#F7EED7" roughness={0.86} metalness={0.01} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[0.66, 0.82]} />
          <meshStandardMaterial
            map={textures.labourLicenceMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0036}
            roughness={0.84}
            metalness={0.01}
            envMapIntensity={0.92}
          />
        </mesh>
      </group>

      {/* Document 2 (Middle): TRADE LICENCE + Red Wax Seal */}
      <group position={[-0.15, 0.045, -0.015]} rotation={[0, 0.025, 0.04]}>
        <mesh geometry={geos.docSheet}>
          <meshStandardMaterial color="#F8F0DC" roughness={0.86} metalness={0.01} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[0.66, 0.82]} />
          <meshStandardMaterial
            map={textures.tradeLicenceMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0036}
            roughness={0.84}
            metalness={0.01}
            envMapIntensity={0.92}
          />
        </mesh>
        {renderWaxSeal([-0.27, 0.03, 0.0055])}
      </group>

      {/* Document 1 (Front Primary): FSSAI LICENCE + Red Wax Seal + Animated Green APPROVED Mark */}
      <group position={[-0.02, -0.08, 0.03]}>
        <mesh geometry={geos.docSheet}>
          <meshStandardMaterial color="#FAF4E3" roughness={0.86} metalness={0.01} envMapIntensity={0.92} />
        </mesh>
        <mesh position={[0, 0, 0.004]}>
          <planeGeometry args={[0.66, 0.82]} />
          <meshStandardMaterial
            map={textures.licencePermitMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0036}
            roughness={0.84}
            metalness={0.01}
            envMapIntensity={0.95}
          />
        </mesh>
        {renderWaxSeal([-0.19, -0.24, 0.0055])}

        {/* Soft Contact Shadow under the Stamp Target */}
        <mesh ref={stampShadowRef} position={[0.13, -0.21, 0.0046]}>
          <planeGeometry args={[0.32, 0.24]} />
          <meshBasicMaterial map={textures.stampShadowMap} transparent opacity={animated ? 0.03 : 0.08} depthWrite={false} />
        </mesh>

        {/* Vibrant Green APPROVED Ink Stamp Overlay (revealed on stamp press) */}
        <mesh
          ref={approvedMarkRef}
          position={[0.13, -0.21, 0.0055]}
          rotation={[0, 0, -0.14]}
          visible={!animated}
        >
          <planeGeometry args={[0.27, 0.118]} />
          <meshStandardMaterial
            map={textures.approvedStampMap}
            transparent
            opacity={animated ? 0 : 1}
            depthWrite={false}
            roughness={0.78}
            metalness={0.02}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      </group>

      {/* Executive Polished Walnut & Brass Official Approval Stamp with Vibrant Green Ink Pad */}
      <group ref={stampRef} position={[0.38, -0.04, 0.34]} rotation={[0.34, -0.22, -0.22]}>
        {/* Turned Polished Walnut Wood Handle */}
        <mesh geometry={geos.handle} position={[0, 0.065, 0]}>
          <meshStandardMaterial
            map={textures.woodGrainMap}
            color="#C88E68"
            roughness={0.22}
            metalness={0.08}
            envMapIntensity={1.6}
          />
        </mesh>
        {/* Machined Brass Collar Ferrule */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.072, 0.078, 0.034, 36]} />
          <meshStandardMaterial color="#E5C370" metalness={0.94} roughness={0.17} envMapIntensity={1.8} />
        </mesh>
        {/* Brushed Brass Stamp Block Base */}
        <mesh geometry={geos.stampBlock} position={[0, 0.014, 0]}>
          <meshStandardMaterial
            color="#CFA54B"
            metalness={0.93}
            roughness={0.2}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.7}
          />
        </mesh>
        {/* Vibrant Green Approval Ink Die Pad */}
        <mesh geometry={geos.stampPad} position={[0, -0.022, 0]}>
          <meshStandardMaterial
            color="#15B864"
            roughness={0.56}
            metalness={0.05}
            emissive="#0B7A40"
            emissiveIntensity={0.16}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 04: Trademark — Glossy Royal-Blue ® Badge with Metallic Silver Rim, Vibrant Orange ™ Badge,
 * Emerald-Green Protection Shield with White Checkmark & Ivory Certificate with Gold Seal and Red Ribbon
 */
export function TrademarkDiorama({
  textures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
  highDetail = true,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
  highDetail?: boolean;
}) {
  const regMarkRef = useRef<THREE.Group>(null!);
  const tmBadgeRef = useRef<THREE.Group>(null!);
  const shieldRef = useRef<THREE.Group>(null!);
  const certRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const bevelSegs = highDetail ? 4 : 2;
    const letterSegs = highDetail ? 4 : 3;

    // Royal-Blue ® Badge beveled disc & raised white R
    const regShape = new THREE.Shape();
    regShape.absarc(0, 0, 0.345, 0, Math.PI * 2, false);
    const regDisc = new THREE.ExtrudeGeometry(regShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: highDetail ? 5 : 3,
      curveSegments: highDetail ? 48 : 32,
    });
    regDisc.center();
    const rGeo = createLetterGeo('R', 0.042, 0.33, 1.3, letterSegs);

    // Vibrant Orange ™ Badge beveled plaque, silver backing rim & raised white T / M
    const tmBody = createRoundedBoxGeo(0.436, 0.232, 0.034, 0.052, 0.011, bevelSegs, 12);
    const tmRim = createRoundedBoxGeo(0.472, 0.268, 0.022, 0.064, 0.008, bevelSegs, 12);
    const tGeo = createLetterGeo('T', 0.036, 0.135, 1.25, letterSegs);
    const mGeo = createLetterGeo('M', 0.036, 0.135, 1.25, letterSegs);

    // Emerald-Green Protection Shield with Metallic Silver Rim & White Checkmark
    const makeShield = (s: number) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.39 * s);
      sh.lineTo(0.295 * s, 0.275 * s);
      sh.quadraticCurveTo(0.305 * s, -0.07 * s, 0, -0.41 * s);
      sh.quadraticCurveTo(-0.305 * s, -0.07 * s, -0.295 * s, 0.275 * s);
      sh.closePath();
      return sh;
    };
    const shieldCurveSegs = highDetail ? 14 : 8;
    const shieldRim = new THREE.ExtrudeGeometry(makeShield(1.0), {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: bevelSegs,
      curveSegments: shieldCurveSegs,
    });
    shieldRim.center();

    const shieldBody = new THREE.ExtrudeGeometry(makeShield(0.88), {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.011,
      bevelSegments: bevelSegs,
      curveSegments: shieldCurveSegs,
    });
    shieldBody.center();

    const shieldInlay = new THREE.ExtrudeGeometry(makeShield(0.75), {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: highDetail ? 3 : 2,
      curveSegments: shieldCurveSegs,
    });
    shieldInlay.center();

    const chk = new THREE.Shape();
    chk.moveTo(-0.125, 0.015);
    chk.lineTo(-0.088, 0.052);
    chk.lineTo(-0.028, -0.012);
    chk.lineTo(0.108, 0.132);
    chk.lineTo(0.144, 0.095);
    chk.lineTo(-0.028, -0.088);
    chk.closePath();
    const shieldCheck = new THREE.ExtrudeGeometry(chk, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.0055,
      bevelSegments: bevelSegs,
    });
    shieldCheck.center();

    // Ivory Trademark Certificate, Scalloped Gold Seal & Twin Notched Red Ribbon Tails
    const certCard = createRoundedBoxGeo(0.58, 0.72, 0.008, 0.012, 0.0022, highDetail ? 3 : 2, 10);

    const sealShape = new THREE.Shape();
    const teeth = 20;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.086 : 0.074;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (i === 0) sealShape.moveTo(vx, vy);
      else sealShape.lineTo(vx, vy);
    }
    sealShape.closePath();
    const goldSeal = new THREE.ExtrudeGeometry(sealShape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.0028,
      bevelSegments: highDetail ? 3 : 2,
    });
    goldSeal.center();

    const tailShape = new THREE.Shape();
    tailShape.moveTo(-0.017, 0);
    tailShape.lineTo(0.017, 0);
    tailShape.lineTo(0.017, -0.135);
    tailShape.lineTo(0, -0.108);
    tailShape.lineTo(-0.017, -0.135);
    tailShape.closePath();
    const ribbonTail = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.0012,
      bevelSize: 0.0012,
      bevelSegments: 2,
    });
    ribbonTail.center();

    return {
      regDisc,
      rGeo,
      tmBody,
      tmRim,
      tGeo,
      mGeo,
      shieldRim,
      shieldBody,
      shieldInlay,
      shieldCheck,
      certCard,
      goldSeal,
      ribbonTail,
    };
  }, [highDetail]);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;

    // 1. Slow continuous rotation on the ® badge
    if (regMarkRef.current) {
      regMarkRef.current.rotation.y = t * 0.34;
      regMarkRef.current.rotation.x = Math.sin(t * 0.65) * 0.045;
      regMarkRef.current.position.y = 0.1 + Math.sin(t * 1.05) * 0.02;
    }

    // 2. Independently floating ™ badge
    if (tmBadgeRef.current) {
      tmBadgeRef.current.position.y = 0.56 + Math.sin(t * 1.48 + 1.3) * 0.044;
      tmBadgeRef.current.position.x = 0.44 + Math.cos(t * 0.88 + 0.7) * 0.018;
      tmBadgeRef.current.rotation.y = -0.18 + Math.sin(t * 0.76 + 1.1) * 0.11;
      tmBadgeRef.current.rotation.z = 0.04 + Math.cos(t * 1.12 + 0.5) * 0.036;
    }

    // 3. Gentle pulsing on the emerald-green protection shield
    if (shieldRef.current) {
      const pulse = 1 + Math.sin(t * 1.65 + 0.4) * 0.028;
      shieldRef.current.scale.setScalar(0.98 * pulse);
      shieldRef.current.position.y = -0.06 + Math.sin(t * 0.95 + 0.8) * 0.016;
    }

    // 4. Subtle movement on the ivory trademark certificate
    if (certRef.current) {
      certRef.current.position.y = -0.06 + Math.sin(t * 0.82 + 2.1) * 0.016;
      certRef.current.rotation.y = -0.26 + Math.sin(t * 0.54 + 1.5) * 0.032;
      certRef.current.rotation.z = -0.05 + Math.cos(t * 0.68 + 0.8) * 0.014;
    }
  });

  return (
    <group position={[0, -0.04, 0]}>
      {/* Balanced Neutral Studio Lighting local to Trademark Stage (preserves natural colours across all themes) */}
      <pointLight position={[-0.65, 0.9, 1.5]} intensity={1.35} distance={4.0} color="#FFFBF2" />
      <pointLight position={[0.95, -0.3, 1.3]} intensity={0.8} distance={3.8} color="#E6F0FF" />
      <pointLight position={[0.05, 1.0, -0.55]} intensity={0.68} distance={3.2} color="#FFFFFF" />

      {/* Emerald-Green Protection Shield with White Checkmark (left-rear) */}
      <group ref={shieldRef} position={[-0.46, -0.06, -0.18]} scale={0.98} rotation={[-0.04, 0.28, 0.05]}>
        <mesh geometry={geos.shieldRim}>
          <meshStandardMaterial
            color="#DCE3EE"
            metalness={0.92}
            roughness={0.18}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.85}
          />
        </mesh>
        <mesh geometry={geos.shieldBody} position={[0, 0, 0.012]}>
          <meshPhysicalMaterial
            color="#0FA958"
            metalness={0.12}
            roughness={0.16}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
            envMapIntensity={1.65}
          />
        </mesh>
        <mesh geometry={geos.shieldInlay} position={[0, 0, 0.024]}>
          <meshPhysicalMaterial
            color="#098444"
            metalness={0.16}
            roughness={0.19}
            clearcoat={0.8}
            clearcoatRoughness={0.14}
            envMapIntensity={1.5}
          />
        </mesh>
        <mesh geometry={geos.shieldCheck} position={[0.006, 0.012, 0.052]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.05}
            roughness={0.15}
            emissive="#E8FFF3"
            emissiveIntensity={0.09}
            envMapIntensity={1.45}
          />
        </mesh>
      </group>

      {/* Ivory Trademark Certificate with 3D Gold Seal & Red Ribbon (right-rear) */}
      <group ref={certRef} position={[0.46, -0.06, -0.14]} rotation={[0.04, -0.26, -0.05]}>
        <mesh geometry={geos.certCard}>
          <meshStandardMaterial color="#F9F4E8" roughness={0.82} metalness={0.01} envMapIntensity={0.95} />
        </mesh>
        <mesh position={[0, 0, 0.0046]}>
          <planeGeometry args={[0.556, 0.696]} />
          <meshStandardMaterial
            map={textures.trademarkCertMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0028}
            roughness={0.8}
            metalness={0.01}
            envMapIntensity={0.95}
          />
        </mesh>

        {/* Gold Seal & Red Satin Ribbon Tails */}
        <group position={[0.105, -0.175, 0.008]}>
          <mesh geometry={geos.ribbonTail} position={[-0.022, -0.072, 0]} rotation={[0, 0, -0.22]}>
            <meshPhysicalMaterial
              color="#B51926"
              roughness={0.34}
              metalness={0.08}
              clearcoat={0.35}
              clearcoatRoughness={0.3}
              envMapIntensity={1.35}
            />
          </mesh>
          <mesh geometry={geos.ribbonTail} position={[0.022, -0.072, 0.0018]} rotation={[0, 0, 0.2]}>
            <meshPhysicalMaterial
              color="#D62332"
              roughness={0.3}
              metalness={0.08}
              clearcoat={0.4}
              clearcoatRoughness={0.28}
              envMapIntensity={1.4}
            />
          </mesh>
          <mesh geometry={geos.goldSeal} position={[0, 0, 0.005]}>
            <meshStandardMaterial color="#E5BC54" metalness={0.94} roughness={0.16} envMapIntensity={1.9} />
          </mesh>
          <mesh position={[0, 0, 0.011]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.056, 0.058, 0.008, highDetail ? 32 : 24]} />
            <meshStandardMaterial color="#F5D57A" metalness={0.95} roughness={0.14} envMapIntensity={2.0} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <torusGeometry args={[0.054, 0.0045, 12, highDetail ? 36 : 24]} />
            <meshStandardMaterial color="#C99B35" metalness={0.94} roughness={0.18} envMapIntensity={1.8} />
          </mesh>
        </group>
      </group>

      {/* Primary Glossy Royal-Blue ® Badge with Metallic Silver Rim & Double-Sided Raised White R */}
      <group ref={regMarkRef} position={[-0.06, 0.1, 0.34]} rotation={[0, 0.08, 0]}>
        <mesh geometry={geos.regDisc}>
          <meshPhysicalMaterial
            color="#1656CC"
            metalness={0.14}
            roughness={0.16}
            clearcoat={0.92}
            clearcoatRoughness={0.11}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.365, 0.028, highDetail ? 22 : 16, highDetail ? 64 : 44]} />
          <meshStandardMaterial
            color="#DCE3EE"
            metalness={0.94}
            roughness={0.16}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.9}
          />
        </mesh>
        <mesh geometry={geos.rGeo} position={[0, 0, 0.026]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.05}
            roughness={0.15}
            emissive="#E8F0FF"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh geometry={geos.rGeo} position={[0, 0, -0.026]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.05}
            roughness={0.15}
            emissive="#E8F0FF"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
      </group>

      {/* Independently Floating Glossy Vibrant Orange ™ Badge with Metallic Silver Rim & Raised White T/M */}
      <group ref={tmBadgeRef} position={[0.44, 0.56, 0.46]} rotation={[0.06, -0.18, 0.04]}>
        <mesh geometry={geos.tmRim} position={[0, 0, -0.008]}>
          <meshStandardMaterial
            color="#DCE3EE"
            metalness={0.92}
            roughness={0.18}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.8}
          />
        </mesh>
        <mesh geometry={geos.tmBody} position={[0, 0, 0.004]}>
          <meshPhysicalMaterial
            color="#F5630F"
            metalness={0.1}
            roughness={0.17}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
            envMapIntensity={1.65}
          />
        </mesh>
        <mesh geometry={geos.tGeo} position={[-0.082, 0, 0.024]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.05}
            roughness={0.15}
            emissive="#FFF2E8"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh geometry={geos.mGeo} position={[0.082, 0, 0.024]}>
          <meshStandardMaterial
            color="#FFFFFF"
            metalness={0.05}
            roughness={0.15}
            emissive="#FFF2E8"
            emissiveIntensity={0.08}
            envMapIntensity={1.45}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Shared corrugated intermodal shipping container sub-assembly for Stage 05 */
function CorrugatedShippingContainer({
  containerBodyGeo,
  ribGeo,
  textures,
  bodyColor,
  ribColor,
  frameColor,
}: {
  containerBodyGeo: THREE.BufferGeometry;
  ribGeo: THREE.BufferGeometry;
  textures: EmpireTextures;
  bodyColor: string;
  ribColor: string;
  frameColor: string;
}) {
  const ribsRef = useRef<THREE.InstancedMesh>(null!);
  const lockBarsRef = useRef<THREE.InstancedMesh>(null!);

  useEffect(() => {
    if (ribsRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 10; i++) {
        dummy.position.set(-0.28 + i * 0.062, 0, 0);
        dummy.updateMatrix();
        ribsRef.current.setMatrixAt(i, dummy.matrix);
      }
      ribsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (lockBarsRef.current) {
      const dummy = new THREE.Object3D();
      [-0.075, -0.025, 0.025, 0.075].forEach((zOff, i) => {
        dummy.position.set(0.344, 0, zOff);
        dummy.scale.set(0.0085, 0.255, 0.0085);
        dummy.updateMatrix();
        lockBarsRef.current.setMatrixAt(i, dummy.matrix);
      });
      lockBarsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      <mesh geometry={containerBodyGeo}>
        <meshPhysicalMaterial
          color={bodyColor}
          metalness={0.28}
          roughness={0.34}
          clearcoat={0.38}
          clearcoatRoughness={0.28}
          bumpMap={textures.containerCorrugationBump}
          bumpScale={0.011}
          roughnessMap={textures.metalBrushRoughness}
          envMapIntensity={1.45}
        />
      </mesh>
      <instancedMesh ref={ribsRef} args={[ribGeo, undefined, 10]}>
        <meshStandardMaterial color={ribColor} metalness={0.34} roughness={0.36} envMapIntensity={1.25} />
      </instancedMesh>
      {/* Stainless-Steel Container Door Locking Rods */}
      <instancedMesh ref={lockBarsRef} args={[undefined, undefined, 4]}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#DDE5EE" metalness={0.92} roughness={0.18} envMapIntensity={1.7} />
      </instancedMesh>
      {/* Brushed Steel Top & Bottom Structural Corner Rails */}
      <mesh position={[0, 0.142, 0]}>
        <boxGeometry args={[0.692, 0.02, 0.32]} />
        <meshStandardMaterial color={frameColor} metalness={0.85} roughness={0.24} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0, -0.142, 0]}>
        <boxGeometry args={[0.692, 0.02, 0.32]} />
        <meshStandardMaterial color={frameColor} metalness={0.85} roughness={0.24} envMapIntensity={1.5} />
      </mesh>
      <mesh position={[0, 0, 0.163]}>
        <planeGeometry args={[0.37, 0.21]} />
        <meshStandardMaterial map={textures.cargoLabelMap} roughness={0.44} metalness={0.06} envMapIntensity={1.1} />
      </mesh>
    </group>
  );
}

/**
 * Stage 05: Import Export — Blue-Green Earth Globe + Orbiting Cargo Ship & Aeroplane +
 * Glowing International Trade Routes & Animated Arrows + Orange & Blue Containers + Kraft Parcels with Packaging Tape
 */
export function ImportExportDiorama({
  textures,
  globeTextures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
  sphereSegments = [28, 22],
}: {
  textures: EmpireTextures;
  globeTextures: GlobeTextureSet;
  animated: boolean;
  accent?: SceneAccentTokens;
  sphereSegments?: [number, number];
}) {
  const globeWrapRef = useRef<THREE.Group>(null!);
  const shipRef = useRef<THREE.Group>(null!);
  const planeRef = useRef<THREE.Group>(null!);
  const orangeContainerRef = useRef<THREE.Group>(null!);
  const blueContainerRef = useRef<THREE.Group>(null!);
  const parcelMainRef = useRef<THREE.Group>(null!);
  const parcelSmallRef = useRef<THREE.Group>(null!);
  const exportArrow1Ref = useRef<THREE.Group>(null!);
  const exportArrow2Ref = useRef<THREE.Group>(null!);
  const importArrow1Ref = useRef<THREE.Group>(null!);
  const importArrow2Ref = useRef<THREE.Group>(null!);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);

  const geos = useMemo(() => {
    const containerBody = createRoundedBoxGeo(0.68, 0.29, 0.31, 0.014, 0.0045, 3, 8);
    const rib = new THREE.BoxGeometry(0.015, 0.248, 0.322);

    const parcelMain = createRoundedBoxGeo(0.38, 0.3, 0.34, 0.012, 0.004, 3, 8);
    const parcelSmall = createRoundedBoxGeo(0.25, 0.18, 0.23, 0.01, 0.0035, 3, 8);

    // Tapered beveled miniature cargo ship hull (bow pointing +Z)
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.026, -0.072);
    hullShape.lineTo(0.026, -0.072);
    hullShape.lineTo(0.028, 0.032);
    hullShape.quadraticCurveTo(0.022, 0.068, 0, 0.088);
    hullShape.quadraticCurveTo(-0.022, 0.068, -0.028, 0.032);
    hullShape.closePath();
    const shipHull = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    shipHull.rotateX(Math.PI / 2);
    shipHull.center();

    // Swept miniature aeroplane wings & tail stabilizer (pointing +Z)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.026);
    wingShape.lineTo(0.082, -0.026);
    wingShape.lineTo(0.082, -0.04);
    wingShape.lineTo(0, -0.008);
    wingShape.lineTo(-0.082, -0.04);
    wingShape.lineTo(-0.082, -0.026);
    wingShape.closePath();
    const planeWing = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.0012,
      bevelSize: 0.0012,
      bevelSegments: 2,
    });
    planeWing.rotateX(Math.PI / 2);
    planeWing.center();

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0.01);
    tailShape.lineTo(0.032, -0.012);
    tailShape.lineTo(0.032, -0.02);
    tailShape.lineTo(0, -0.006);
    tailShape.lineTo(-0.032, -0.02);
    tailShape.lineTo(-0.032, -0.012);
    tailShape.closePath();
    const planeTail = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.003,
      bevelEnabled: true,
      bevelThickness: 0.001,
      bevelSize: 0.001,
      bevelSegments: 2,
    });
    planeTail.rotateX(Math.PI / 2);
    planeTail.center();

    // Glowing Export & Import International Trade Route Curves
    const expCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, -0.02, 0.2),
      new THREE.Vector3(-0.24, 0.48, 0.26),
      new THREE.Vector3(0.02, 0.74, 0.22),
      new THREE.Vector3(0.44, 0.14, 0.24),
    ]);
    const impCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, 0.02, -0.02),
      new THREE.Vector3(0.24, 0.42, 0.32),
      new THREE.Vector3(-0.04, 0.56, 0.38),
      new THREE.Vector3(-0.42, 0.14, 0.18),
    ]);
    const expArc = new THREE.TubeGeometry(expCurve, 44, 0.0075, 10, false);
    const impArc = new THREE.TubeGeometry(impCurve, 44, 0.007, 10, false);

    // Directional Arrow Head & Shaft (pointing +Z for lookAt alignment)
    const arrowHead = new THREE.ConeGeometry(0.024, 0.056, 12);
    arrowHead.rotateX(Math.PI / 2);
    const arrowShaft = new THREE.CylinderGeometry(0.008, 0.008, 0.034, 10);
    arrowShaft.rotateX(Math.PI / 2);

    return {
      containerBody,
      rib,
      parcelMain,
      parcelSmall,
      shipHull,
      planeWing,
      planeTail,
      expCurve,
      impCurve,
      expArc,
      impArc,
      arrowHead,
      arrowShaft,
    };
  }, []);

  useEffect(() => () => {
    geos.containerBody.dispose();
    geos.rib.dispose();
    geos.parcelMain.dispose();
    geos.parcelSmall.dispose();
    geos.shipHull.dispose();
    geos.planeWing.dispose();
    geos.planeTail.dispose();
    geos.expArc.dispose();
    geos.impArc.dispose();
    geos.arrowHead.dispose();
    geos.arrowShaft.dispose();
  }, [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;

    // 1. Globe & Armillary gentle independent float
    if (globeWrapRef.current) {
      globeWrapRef.current.position.y = 0.34 + Math.sin(t * 0.85) * 0.026;
      globeWrapRef.current.rotation.z = Math.sin(t * 0.45) * 0.025;
    }

    // 2. Orbiting Miniature Cargo Ship
    if (shipRef.current) {
      const shipAngle = t * 0.52;
      const shipR = 0.445;
      shipRef.current.position.set(Math.cos(shipAngle) * shipR, 0, Math.sin(shipAngle) * shipR);
      shipRef.current.rotation.y = -shipAngle;
      shipRef.current.rotation.x = Math.sin(t * 2.6) * 0.05;
    }

    // 3. Orbiting Miniature Commercial Cargo Aeroplane
    if (planeRef.current) {
      const planeAngle = t * 0.78 + 2.2;
      const planeR = 0.485;
      planeRef.current.position.set(Math.cos(planeAngle) * planeR, 0, Math.sin(planeAngle) * planeR);
      planeRef.current.rotation.y = -planeAngle;
      planeRef.current.rotation.z = 0.26;
    }

    // 4. Independent smooth floating animations for Containers & Kraft Parcels
    if (orangeContainerRef.current) {
      orangeContainerRef.current.position.y = -0.4 + Math.sin(t * 1.05 + 0.6) * 0.024;
      orangeContainerRef.current.rotation.z = Math.sin(t * 0.7 + 0.3) * 0.022;
    }
    if (blueContainerRef.current) {
      blueContainerRef.current.position.y = -0.09 + Math.sin(t * 1.18 + 2.1) * 0.026;
      blueContainerRef.current.rotation.z = -0.03 + Math.cos(t * 0.78 + 1.4) * 0.024;
    }
    if (parcelMainRef.current) {
      parcelMainRef.current.position.y = -0.38 + Math.sin(t * 0.96 + 1.4) * 0.025;
      parcelMainRef.current.rotation.z = Math.cos(t * 0.68 + 0.8) * 0.022;
    }
    if (parcelSmallRef.current) {
      parcelSmallRef.current.position.y = -0.11 + Math.sin(t * 1.26 + 3.0) * 0.028;
      parcelSmallRef.current.rotation.y = -0.56 + Math.sin(t * 0.82 + 1.7) * 0.05;
    }

    // 5. Animated Export & Import Directional Arrows gliding along trade arcs
    const updateArrow = (
      arrowGrp: THREE.Group | null,
      curve: THREE.CatmullRomCurve3,
      uRaw: number,
    ) => {
      if (!arrowGrp) return;
      const u = ((uRaw % 1) + 1) % 1;
      curve.getPointAt(u, tmpPos);
      curve.getTangentAt(u, tmpTan);
      arrowGrp.position.copy(tmpPos);
      tmpTarget.copy(tmpPos).add(tmpTan);
      arrowGrp.lookAt(tmpTarget);
      const fadeIn = THREE.MathUtils.smoothstep(u, 0.0, 0.1);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(u, 0.9, 1.0);
      arrowGrp.scale.setScalar(Math.max(0.01, fadeIn * fadeOut));
    };

    updateArrow(exportArrow1Ref.current, geos.expCurve, t * 0.28);
    updateArrow(exportArrow2Ref.current, geos.expCurve, t * 0.28 + 0.5);
    updateArrow(importArrow1Ref.current, geos.impCurve, t * 0.25 + 0.2);
    updateArrow(importArrow2Ref.current, geos.impCurve, t * 0.25 + 0.7);
  });

  // Static fallback transforms for non-animated / demand frameloop
  const staticExp1Pos = useMemo(() => geos.expCurve.getPointAt(0.36), [geos]);
  const staticExp1Quat = useMemo(() => {
    const p = geos.expCurve.getPointAt(0.36);
    const dir = geos.expCurve.getTangentAt(0.36);
    const m = new THREE.Matrix4().lookAt(p.clone().add(dir), p, new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [geos]);
  const staticImp1Pos = useMemo(() => geos.impCurve.getPointAt(0.58), [geos]);
  const staticImp1Quat = useMemo(() => {
    const p = geos.impCurve.getPointAt(0.58);
    const dir = geos.impCurve.getTangentAt(0.58);
    const m = new THREE.Matrix4().lookAt(p.clone().add(dir), p, new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [geos]);

  return (
    <group position={[0, -0.04, 0]}>
      {/* Balanced Neutral Studio Lighting local to IEC Stage (preserves natural colours across all themes) */}
      <pointLight position={[-0.75, 0.95, 1.55]} intensity={1.35} distance={4.2} color="#FFFBF2" />
      <pointLight position={[0.95, -0.25, 1.35]} intensity={0.85} distance={3.8} color="#E6F2FF" />
      <pointLight position={[0.05, 1.05, -0.6]} intensity={0.72} distance={3.4} color="#FFFFFF" />

      {/* Rotating Blue-Green Earth Globe, Brushed-Silver Armillary + Orbiting Cargo Ship & Aeroplane */}
      <group ref={globeWrapRef} position={[0, 0.34, 0.04]} scale={1.12}>
        <InternationalTradeArmillary
          globeTextures={globeTextures}
          animated={animated}
          sphereSegments={sphereSegments}
        />

        {/* Orbiting Miniature Cargo Ship */}
        <group rotation={[0.24, 0.08, -0.18]}>
          <group ref={shipRef} position={[0.445 * Math.cos(0.75), 0, 0.445 * Math.sin(0.75)]} rotation={[0, -0.75, 0]}>
            {/* Red-Oxide Tapered Hull */}
            <mesh geometry={geos.shipHull}>
              <meshPhysicalMaterial color="#C23026" roughness={0.32} metalness={0.14} clearcoat={0.5} envMapIntensity={1.4} />
            </mesh>
            {/* White Main Deck */}
            <mesh position={[0, 0.012, -0.004]}>
              <boxGeometry args={[0.044, 0.006, 0.112]} />
              <meshStandardMaterial color="#F4F7FA" roughness={0.4} metalness={0.08} />
            </mesh>
            {/* Stern Bridge Superstructure & Smokestack */}
            <mesh position={[0, 0.025, -0.044]}>
              <boxGeometry args={[0.036, 0.024, 0.024]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.029, -0.031]}>
              <boxGeometry args={[0.032, 0.007, 0.004]} />
              <meshStandardMaterial color="#1E2E3E" roughness={0.15} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.041, -0.052]}>
              <cylinderGeometry args={[0.0055, 0.007, 0.016, 10]} />
              <meshStandardMaterial color="#EB5E16" roughness={0.35} />
            </mesh>
            {/* Miniature Deck Cargo Containers (Orange, Blue, Green) */}
            <mesh position={[-0.009, 0.022, 0.016]}>
              <boxGeometry args={[0.016, 0.014, 0.032]} />
              <meshStandardMaterial color="#F26419" roughness={0.38} />
            </mesh>
            <mesh position={[0.009, 0.022, 0.016]}>
              <boxGeometry args={[0.016, 0.014, 0.032]} />
              <meshStandardMaterial color="#1668C4" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.035, 0.018]}>
              <boxGeometry args={[0.018, 0.013, 0.028]} />
              <meshStandardMaterial color="#149E5A" roughness={0.38} />
            </mesh>
          </group>
        </group>

        {/* Orbiting Miniature Commercial Cargo Aeroplane */}
        <group rotation={[-0.36, 0.22, 0.34]}>
          <group ref={planeRef} position={[0.485 * Math.cos(2.2), 0, 0.485 * Math.sin(2.2)]} rotation={[0, -2.2, 0.26]}>
            {/* Glossy White Fuselage */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.01, 0.115, 14]} />
              <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} clearcoat={0.8} envMapIntensity={1.5} />
            </mesh>
            {/* Aerodynamic Nose Cone */}
            <mesh position={[0, 0, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.012, 0.024, 14]} />
              <meshStandardMaterial color="#1662C4" roughness={0.26} metalness={0.16} />
            </mesh>
            {/* Vibrant Orange Fuselage Accent Stripe */}
            <mesh position={[0, -0.003, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0124, 0.0104, 0.088, 14]} />
              <meshStandardMaterial color="#F26419" roughness={0.28} />
            </mesh>
            {/* Swept Main Wings & Tail Stabilizers */}
            <mesh geometry={geos.planeWing} position={[0, 0, 0.002]}>
              <meshPhysicalMaterial color="#F8FAFC" roughness={0.22} metalness={0.15} clearcoat={0.7} />
            </mesh>
            <mesh geometry={geos.planeTail} position={[0, 0.002, -0.05]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.25} metalness={0.15} />
            </mesh>
            {/* Royal-Blue Vertical Tail Fin */}
            <mesh position={[0, 0.018, -0.048]} rotation={[-0.32, 0, 0]}>
              <boxGeometry args={[0.004, 0.028, 0.022]} />
              <meshStandardMaterial color="#1662C4" roughness={0.28} />
            </mesh>
            {/* Twin Under-Wing Jet Turbines */}
            <mesh position={[-0.032, -0.008, 0.006]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.005, 0.0045, 0.022, 10]} />
              <meshStandardMaterial color="#CFD8E3" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0.032, -0.008, 0.006]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.005, 0.0045, 0.022, 10]} />
              <meshStandardMaterial color="#CFD8E3" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Glowing International Trade Routes & Animated Import / Export Directional Arrows */}
      <group>
        {/* Export Route Arc (Luminous Emerald-Teal) */}
        <mesh geometry={geos.expArc}>
          <meshStandardMaterial
            color="#2EE6A8"
            emissive="#12C488"
            emissiveIntensity={0.88}
            metalness={0.18}
            roughness={0.18}
          />
        </mesh>
        {/* Import Route Arc (Luminous Sky-Cyan) */}
        <mesh geometry={geos.impArc}>
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0EA5E9"
            emissiveIntensity={0.88}
            metalness={0.18}
            roughness={0.18}
          />
        </mesh>

        {/* Export Directional Arrows (2 smoothly spaced arrows) */}
        <group ref={exportArrow1Ref} position={staticExp1Pos} quaternion={staticExp1Quat}>
          <mesh geometry={geos.arrowHead} position={[0, 0, 0.018]}>
            <meshStandardMaterial color="#9EFFDF" emissive="#2EE6A8" emissiveIntensity={1.15} roughness={0.15} />
          </mesh>
          <mesh geometry={geos.arrowShaft} position={[0, 0, -0.022]}>
            <meshStandardMaterial color="#5CF5C3" emissive="#12C488" emissiveIntensity={0.95} roughness={0.18} />
          </mesh>
        </group>
        <group ref={exportArrow2Ref} visible={animated}>
          <mesh geometry={geos.arrowHead} position={[0, 0, 0.018]}>
            <meshStandardMaterial color="#9EFFDF" emissive="#2EE6A8" emissiveIntensity={1.15} roughness={0.15} />
          </mesh>
          <mesh geometry={geos.arrowShaft} position={[0, 0, -0.022]}>
            <meshStandardMaterial color="#5CF5C3" emissive="#12C488" emissiveIntensity={0.95} roughness={0.18} />
          </mesh>
        </group>

        {/* Import Directional Arrows (2 smoothly spaced arrows) */}
        <group ref={importArrow1Ref} position={staticImp1Pos} quaternion={staticImp1Quat}>
          <mesh geometry={geos.arrowHead} position={[0, 0, 0.018]}>
            <meshStandardMaterial color="#C2EEFF" emissive="#38BDF8" emissiveIntensity={1.15} roughness={0.15} />
          </mesh>
          <mesh geometry={geos.arrowShaft} position={[0, 0, -0.022]}>
            <meshStandardMaterial color="#7DD3FC" emissive="#0EA5E9" emissiveIntensity={0.95} roughness={0.18} />
          </mesh>
        </group>
        <group ref={importArrow2Ref} visible={animated}>
          <mesh geometry={geos.arrowHead} position={[0, 0, 0.018]}>
            <meshStandardMaterial color="#C2EEFF" emissive="#38BDF8" emissiveIntensity={1.15} roughness={0.15} />
          </mesh>
          <mesh geometry={geos.arrowShaft} position={[0, 0, -0.022]}>
            <meshStandardMaterial color="#7DD3FC" emissive="#0EA5E9" emissiveIntensity={0.95} roughness={0.18} />
          </mesh>
        </group>
      </group>

      {/* Vibrant Orange Corrugated Shipping Container (Bottom-Left) */}
      <group ref={orangeContainerRef} position={[-0.36, -0.4, 0.24]} rotation={[0.1, 0.34, 0]}>
        <CorrugatedShippingContainer
          containerBodyGeo={geos.containerBody}
          ribGeo={geos.rib}
          textures={textures}
          bodyColor="#EA5A12"
          ribColor="#C84608"
          frameColor="#D2DBE6"
        />
      </group>

      {/* Cobalt-Blue Corrugated Shipping Container (Upper-Left) */}
      <group ref={blueContainerRef} position={[-0.46, -0.09, 0.1]} rotation={[0.08, 0.22, -0.03]} scale={0.86}>
        <CorrugatedShippingContainer
          containerBodyGeo={geos.containerBody}
          ribGeo={geos.rib}
          textures={textures}
          bodyColor="#1662C4"
          ribColor="#104C9A"
          frameColor="#D2DBE6"
        />
      </group>

      {/* Primary Kraft Cardboard Parcel with Realistic Glossy Packaging Tape (Bottom-Right) */}
      <group ref={parcelMainRef} position={[0.42, -0.38, 0.3]} rotation={[0.11, -0.36, 0]}>
        <mesh geometry={geos.parcelMain}>
          <meshStandardMaterial
            map={textures.kraftCardboardMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.0032}
            roughness={0.84}
            metalness={0.02}
            envMapIntensity={0.95}
          />
        </mesh>
        {/* Top Center Seam Glossy Packaging Tape */}
        <mesh position={[0, 0.151, 0]}>
          <boxGeometry args={[0.068, 0.005, 0.346]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.82}
            envMapIntensity={1.75}
          />
        </mesh>
        {/* Front & Back Folded Packaging Tape Flaps */}
        <mesh position={[0, 0.094, 0.171]}>
          <boxGeometry args={[0.068, 0.116, 0.005]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.82}
            envMapIntensity={1.75}
          />
        </mesh>
        <mesh position={[0, 0.094, -0.171]}>
          <boxGeometry args={[0.068, 0.116, 0.005]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.82}
            envMapIntensity={1.75}
          />
        </mesh>
        {/* Cross-Seam Top Packaging Tape */}
        <mesh position={[0, 0.152, 0]}>
          <boxGeometry args={[0.384, 0.0045, 0.054]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.78}
            envMapIntensity={1.75}
          />
        </mesh>
      </group>

      {/* Secondary Stacked Kraft Cardboard Parcel with Glossy Packaging Tape */}
      <group ref={parcelSmallRef} position={[0.46, -0.11, 0.22]} rotation={[0.09, -0.56, 0.03]}>
        <mesh geometry={geos.parcelSmall}>
          <meshStandardMaterial
            map={textures.kraftCardboardMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.003}
            roughness={0.84}
            metalness={0.02}
            envMapIntensity={0.95}
          />
        </mesh>
        {/* Glossy Packaging Tape Across Top & Sides */}
        <mesh position={[0, 0.091, 0]}>
          <boxGeometry args={[0.052, 0.0045, 0.234]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.82}
            envMapIntensity={1.75}
          />
        </mesh>
        <mesh position={[0, 0.052, 0.116]}>
          <boxGeometry args={[0.052, 0.08, 0.0045]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.82}
            envMapIntensity={1.75}
          />
        </mesh>
        <mesh position={[0, 0.052, -0.116]}>
          <boxGeometry args={[0.052, 0.08, 0.0045]} />
          <meshPhysicalMaterial
            color="#DFBE84"
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.92}
            clearcoatRoughness={0.09}
            transparent
            opacity={0.82}
            envMapIntensity={1.75}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 06: Swiggy & Zomato Onboarding — Silver Smartphone with Bright Progressing UI,
 * Original Swiggy Orange & Zomato Red App Icons, Orbiting Delivery Scooter, Takeaway Packaging & Green Progress Indicators
 */
export function SwiggyZomatoDiorama({
  textures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const swiggyRef = useRef<THREE.Group>(null!);
  const zomatoRef = useRef<THREE.Group>(null!);
  const pillRef = useRef<THREE.Group>(null!);
  const packagingRef = useRef<THREE.Group>(null!);
  const scooterRef = useRef<THREE.Group>(null!);
  const progressFillRef = useRef<THREE.Mesh>(null!);
  const stepDot0Ref = useRef<THREE.Mesh>(null!);
  const stepDot1Ref = useRef<THREE.Mesh>(null!);
  const stepDot2Ref = useRef<THREE.Mesh>(null!);

  const geos = useMemo(() => {
    const phoneBody = createRoundedBoxGeo(0.46, 0.9, 0.028, 0.054, 0.006, 4, 12);
    const phoneBezel = createRoundedBoxGeo(0.432, 0.868, 0.006, 0.044, 0.002, 2, 10);
    const tileBezel = createRoundedBoxGeo(0.405, 0.405, 0.024, 0.088, 0.006, 4, 12);
    const tileFace = createRoundedBoxGeo(0.372, 0.372, 0.028, 0.076, 0.004, 3, 12);
    const pillBezel = createRoundedBoxGeo(0.472, 0.138, 0.016, 0.042, 0.004, 3, 10);
    const pillCard = createRoundedBoxGeo(0.45, 0.118, 0.02, 0.036, 0.004, 3, 10);
    const bagBody = createRoundedBoxGeo(0.24, 0.27, 0.14, 0.012, 0.004, 3, 8);
    const bagCuff = createRoundedBoxGeo(0.248, 0.036, 0.148, 0.008, 0.003, 2, 8);
    const mealBox = createRoundedBoxGeo(0.145, 0.068, 0.12, 0.012, 0.0035, 3, 8);
    const scooterBody = createRoundedBoxGeo(0.064, 0.052, 0.145, 0.018, 0.005, 3, 8);
    const deliveryBox = createRoundedBoxGeo(0.066, 0.062, 0.072, 0.01, 0.003, 3, 8);
    return {
      phoneBody,
      phoneBezel,
      tileBezel,
      tileFace,
      pillBezel,
      pillCard,
      bagBody,
      bagCuff,
      mealBox,
      scooterBody,
      deliveryBox,
    };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;

    // 1. Independent floating & gentle tilt for Swiggy & Zomato app icons
    if (swiggyRef.current) {
      swiggyRef.current.position.y = 0.28 + Math.sin(t * 1.18 + 0.4) * 0.038;
      swiggyRef.current.rotation.y = 0.26 + Math.sin(t * 0.62 + 0.2) * 0.085;
      swiggyRef.current.rotation.z = -0.05 + Math.cos(t * 0.95) * 0.025;
    }
    if (zomatoRef.current) {
      zomatoRef.current.position.y = 0.26 + Math.sin(t * 1.34 + 2.3) * 0.04;
      zomatoRef.current.rotation.y = -0.26 + Math.cos(t * 0.58 + 1.5) * 0.085;
      zomatoRef.current.rotation.z = 0.05 + Math.sin(t * 1.05 + 1.1) * 0.025;
    }

    // 2. Green onboarding progress pill & takeaway packaging subtle float
    if (pillRef.current) {
      pillRef.current.position.y = -0.22 + Math.sin(t * 1.24 + 1.1) * 0.024;
      pillRef.current.rotation.z = -0.03 + Math.sin(t * 0.72) * 0.015;
    }
    if (packagingRef.current) {
      packagingRef.current.position.y = -0.25 + Math.sin(t * 1.08 + 2.0) * 0.02;
      packagingRef.current.rotation.y = -0.28 + Math.cos(t * 0.65 + 0.9) * 0.03;
    }

    // 3. Progressing 3-step green onboarding animation on smartphone screen
    const cycle = (t % 5.4) / 5.4;
    const progress =
      cycle < 0.78
        ? THREE.MathUtils.smoothstep(cycle, 0.04, 0.72)
        : 1 - THREE.MathUtils.smoothstep(cycle, 0.86, 0.98) * 0.88;

    if (progressFillRef.current) {
      const w = Math.max(0.02, progress * 0.312);
      progressFillRef.current.scale.x = w / 0.312;
      progressFillRef.current.position.x = -0.156 + w * 0.5;
    }

    const updateStepDot = (dot: THREE.Mesh | null, threshold: number) => {
      if (!dot) return;
      const active = progress >= threshold;
      const mat = dot.material as THREE.MeshStandardMaterial;
      mat.color.setHex(active ? 0x16b864 : 0xcbd5e1);
      mat.emissive.setHex(active ? 0x129e54 : 0x000000);
      mat.emissiveIntensity = active ? 0.45 : 0;
      const pop = active ? 1 + 0.18 * Math.exp(-Math.abs(progress - threshold) * 14) : 0.88;
      dot.scale.setScalar(pop);
    };
    updateStepDot(stepDot0Ref.current, 0.12);
    updateStepDot(stepDot1Ref.current, 0.5);
    updateStepDot(stepDot2Ref.current, 0.88);

    // 4. Gently orbiting miniature food delivery scooter
    if (scooterRef.current) {
      const a = t * 0.56;
      const rx = 0.72;
      const rz = 0.44;
      const x = Math.cos(a) * rx;
      const z = 0.16 + Math.sin(a) * rz;
      const vx = -rx * Math.sin(a);
      const vz = rz * Math.cos(a);
      scooterRef.current.position.set(x, -0.49 + Math.sin(t * 2.2) * 0.01, z);
      scooterRef.current.rotation.y = Math.atan2(vx, vz);
      scooterRef.current.rotation.z = 0.06;
    }
  });

  return (
    <group position={[0, -0.02, 0]}>
      {/* Bright Neutral Studio Lighting local to Stage 06 (preserves original brand & packaging colours across all themes) */}
      <pointLight position={[-0.7, 0.95, 1.55]} intensity={1.45} distance={4.2} color="#FFFBF2" />
      <pointLight position={[0.95, -0.2, 1.4]} intensity={0.95} distance={3.8} color="#E6F2FF" />
      <pointLight position={[0.0, 1.05, -0.55]} intensity={0.78} distance={3.4} color="#FFFFFF" />

      {/* Central Realistic Brushed-Silver Smartphone with Bright Food-Delivery Onboarding UI */}
      <group position={[0, 0.02, 0.12]} rotation={[-0.06, 0.05, 0]}>
        <mesh geometry={geos.phoneBody}>
          <meshStandardMaterial
            color="#DCE3EC"
            metalness={0.86}
            roughness={0.2}
            roughnessMap={textures.metalBrushRoughness}
            envMapIntensity={1.75}
          />
        </mesh>
        {/* Polished Silver Side Hardware Buttons */}
        <mesh position={[0.233, 0.12, 0]}>
          <boxGeometry args={[0.008, 0.09, 0.01]} />
          <meshStandardMaterial color="#E8EEF5" metalness={0.9} roughness={0.16} />
        </mesh>
        <mesh position={[-0.233, 0.16, 0]}>
          <boxGeometry args={[0.008, 0.065, 0.01]} />
          <meshStandardMaterial color="#E8EEF5" metalness={0.9} roughness={0.16} />
        </mesh>
        <mesh position={[-0.233, 0.07, 0]}>
          <boxGeometry args={[0.008, 0.065, 0.01]} />
          <meshStandardMaterial color="#E8EEF5" metalness={0.9} roughness={0.16} />
        </mesh>
        {/* Rear Camera Module (for 360° turnaround) */}
        <mesh position={[-0.12, 0.3, -0.017]}>
          <boxGeometry args={[0.13, 0.14, 0.01]} />
          <meshStandardMaterial color="#C8D2DF" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[-0.145, 0.33, -0.023]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.005, 16]} />
          <meshStandardMaterial color="#1A2230" metalness={0.6} roughness={0.14} />
        </mesh>
        <mesh position={[-0.095, 0.27, -0.023]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.005, 16]} />
          <meshStandardMaterial color="#1A2230" metalness={0.6} roughness={0.14} />
        </mesh>

        {/* Slim Protective Display Bezel */}
        <mesh geometry={geos.phoneBezel} position={[0, 0, 0.013]}>
          <meshStandardMaterial color="#1A212D" roughness={0.28} metalness={0.35} />
        </mesh>

        {/* Bright Food-Delivery Interface Screen */}
        <mesh position={[0, 0, 0.0162]}>
          <planeGeometry args={[0.415, 0.84]} />
          <meshStandardMaterial
            map={textures.onboardingPhoneMap}
            emissive="#FFFFFF"
            emissiveMap={textures.onboardingPhoneMap}
            emissiveIntensity={0.44}
            roughness={0.08}
          />
        </mesh>

        {/* Animated Green Onboarding Progress Bar & Step Indicators on Screen */}
        <mesh position={[0, -0.131, 0.0168]}>
          <planeGeometry args={[0.312, 0.014]} />
          <meshBasicMaterial color="#E2E8F0" />
        </mesh>
        <mesh ref={progressFillRef} position={[0, -0.131, 0.0171]}>
          <planeGeometry args={[0.312, 0.014]} />
          <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.45} roughness={0.22} />
        </mesh>
        <mesh ref={stepDot0Ref} position={[-0.12, -0.0935, 0.0172]}>
          <circleGeometry args={[0.018, 20]} />
          <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.45} roughness={0.2} />
        </mesh>
        <mesh ref={stepDot1Ref} position={[0, -0.0935, 0.0172]}>
          <circleGeometry args={[0.018, 20]} />
          <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.45} roughness={0.2} />
        </mesh>
        <mesh ref={stepDot2Ref} position={[0.12, -0.0935, 0.0172]}>
          <circleGeometry args={[0.018, 20]} />
          <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.45} roughness={0.2} />
        </mesh>

        {/* Glossy Tempered Glass Reflection Sheet */}
        <mesh position={[0, 0, 0.0178]}>
          <planeGeometry args={[0.418, 0.844]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.06}
            roughness={0.05}
            metalness={0.1}
            clearcoat={0.95}
            envMapIntensity={1.9}
          />
        </mesh>
      </group>

      {/* Floating Glossy Swiggy Orange App Icon (Upper-Left) */}
      <group ref={swiggyRef} position={[-0.53, 0.28, 0.3]} rotation={[0.06, 0.26, -0.05]}>
        <mesh geometry={geos.tileBezel}>
          <meshPhysicalMaterial color="#EEF2F7" metalness={0.48} roughness={0.18} clearcoat={0.75} envMapIntensity={1.6} />
        </mesh>
        <mesh geometry={geos.tileFace} position={[0, 0, 0.003]}>
          <meshPhysicalMaterial
            color="#FC8019"
            roughness={0.16}
            metalness={0.06}
            clearcoat={0.92}
            clearcoatRoughness={0.11}
            envMapIntensity={1.55}
          />
        </mesh>
        <mesh position={[0, 0, 0.0178]}>
          <planeGeometry args={[0.342, 0.342]} />
          <meshStandardMaterial
            map={textures.swiggyTileMap}
            emissive="#FFFFFF"
            emissiveMap={textures.swiggyTileMap}
            emissiveIntensity={0.18}
            roughness={0.14}
          />
        </mesh>
        <mesh position={[0, 0, -0.0145]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.342, 0.342]} />
          <meshStandardMaterial
            map={textures.swiggyTileMap}
            emissive="#FFFFFF"
            emissiveMap={textures.swiggyTileMap}
            emissiveIntensity={0.14}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Floating Glossy Zomato Crimson-Red App Icon (Upper-Right) */}
      <group ref={zomatoRef} position={[0.53, 0.26, 0.3]} rotation={[0.06, -0.26, 0.05]}>
        <mesh geometry={geos.tileBezel}>
          <meshPhysicalMaterial color="#EEF2F7" metalness={0.48} roughness={0.18} clearcoat={0.75} envMapIntensity={1.6} />
        </mesh>
        <mesh geometry={geos.tileFace} position={[0, 0, 0.003]}>
          <meshPhysicalMaterial
            color="#E23744"
            roughness={0.16}
            metalness={0.06}
            clearcoat={0.92}
            clearcoatRoughness={0.11}
            envMapIntensity={1.55}
          />
        </mesh>
        <mesh position={[0, 0, 0.0178]}>
          <planeGeometry args={[0.342, 0.342]} />
          <meshStandardMaterial
            map={textures.zomatoTileMap}
            emissive="#FFFFFF"
            emissiveMap={textures.zomatoTileMap}
            emissiveIntensity={0.18}
            roughness={0.14}
          />
        </mesh>
        <mesh position={[0, 0, -0.0145]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.342, 0.342]} />
          <meshStandardMaterial
            map={textures.zomatoTileMap}
            emissive="#FFFFFF"
            emissiveMap={textures.zomatoTileMap}
            emissiveIntensity={0.14}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Bright Silver & White Green Onboarding Progress Indicator Pill (Lower-Left) */}
      <group ref={pillRef} position={[-0.48, -0.22, 0.3]} rotation={[0.04, 0.2, -0.03]}>
        <mesh geometry={geos.pillBezel} position={[0, 0, -0.003]}>
          <meshStandardMaterial color="#D4DCE6" metalness={0.85} roughness={0.2} envMapIntensity={1.6} />
        </mesh>
        <mesh geometry={geos.pillCard}>
          <meshPhysicalMaterial color="#F8FAFC" roughness={0.22} metalness={0.04} clearcoat={0.72} envMapIntensity={1.3} />
        </mesh>
        {/* 3 Glowing Green Milestone Indicators */}
        {[-0.145, -0.085, -0.025].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 0.016, 0.012]}>
            <circleGeometry args={[0.019, 20]} />
            <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.48} roughness={0.2} />
          </mesh>
        ))}
        {/* Emerald-Green Progress Bar */}
        <mesh position={[0.09, 0.016, 0.0115]}>
          <boxGeometry args={[0.16, 0.018, 0.004]} />
          <meshStandardMaterial color="#16B864" emissive="#129E54" emissiveIntensity={0.35} roughness={0.24} />
        </mesh>
        {/* Clean Slate Sub-bar */}
        <mesh position={[0.01, -0.022, 0.0115]}>
          <boxGeometry args={[0.32, 0.012, 0.004]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.35} />
        </mesh>
      </group>

      {/* Takeaway Packaging: Kraft Carrier Bag, Sealed Meal Box & Beverage Cup (Lower-Right) */}
      <group ref={packagingRef} position={[0.48, -0.25, 0.26]} rotation={[0.06, -0.28, 0]}>
        {/* Soft Contact Shadow */}
        <mesh position={[-0.04, -0.145, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 0.28]} />
          <meshBasicMaterial map={textures.stampShadowMap} transparent opacity={0.14} depthWrite={false} />
        </mesh>

        {/* Kraft Paper Takeaway Bag */}
        <mesh geometry={geos.bagBody}>
          <meshStandardMaterial
            map={textures.kraftCardboardMap}
            bumpMap={textures.paperFiberBump}
            bumpScale={0.003}
            roughness={0.84}
            metalness={0.02}
            envMapIntensity={0.95}
          />
        </mesh>
        {/* Folded Top Cuff */}
        <mesh geometry={geos.bagCuff} position={[0, 0.125, 0]}>
          <meshStandardMaterial color="#C89868" bumpMap={textures.paperFiberBump} bumpScale={0.0025} roughness={0.84} />
        </mesh>
        {/* Twin Kraft Rope Handles */}
        <mesh position={[0, 0.142, 0.036]}>
          <torusGeometry args={[0.046, 0.0055, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#9C7148" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.142, -0.036]}>
          <torusGeometry args={[0.046, 0.0055, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#9C7148" roughness={0.85} />
        </mesh>
        {/* Green Freshness / Tamper-Proof Bag Seal Sticker */}
        <mesh position={[0, 0.118, 0.075]}>
          <boxGeometry args={[0.075, 0.032, 0.004]} />
          <meshStandardMaterial color="#16B864" roughness={0.35} />
        </mesh>

        {/* Sealed Molded Takeaway Meal Box */}
        <group position={[-0.17, -0.1, 0.065]} rotation={[0, 0.22, 0]}>
          <mesh geometry={geos.mealBox}>
            <meshPhysicalMaterial color="#FAF7F0" roughness={0.32} clearcoat={0.45} envMapIntensity={1.2} />
          </mesh>
          <mesh position={[0, 0.004, 0]}>
            <boxGeometry args={[0.044, 0.071, 0.124]} />
            <meshStandardMaterial color="#FC8019" roughness={0.34} />
          </mesh>
        </group>

        {/* Takeaway Beverage Cup with Lid & Orange Sleeve */}
        <group position={[-0.08, -0.085, 0.115]}>
          <mesh>
            <cylinderGeometry args={[0.032, 0.024, 0.096, 18]} />
            <meshStandardMaterial color="#F8F5EE" roughness={0.55} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.0305, 0.0265, 0.042, 18]} />
            <meshStandardMaterial color="#FC8019" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.052, 0]}>
            <cylinderGeometry args={[0.034, 0.034, 0.012, 18]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.22} clearcoat={0.6} />
          </mesh>
        </group>
      </group>

      {/* Gently Orbiting Miniature Food Delivery Scooter */}
      <group ref={scooterRef} position={[0.72 * Math.cos(0.95), -0.49, 0.16 + 0.44 * Math.sin(0.95)]} rotation={[0, Math.atan2(-0.72 * Math.sin(0.95), 0.44 * Math.cos(0.95)), 0.06]}>
        {/* Soft Shadow Disc Under Scooter */}
        <mesh position={[0, -0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.16, 0.24]} />
          <meshBasicMaterial map={textures.stampShadowMap} transparent opacity={0.16} depthWrite={false} />
        </mesh>

        {/* Glossy Pearl-White Scooter Chassis */}
        <mesh geometry={geos.scooterBody}>
          <meshPhysicalMaterial color="#F8FAFC" roughness={0.18} metalness={0.12} clearcoat={0.85} envMapIntensity={1.5} />
        </mesh>
        {/* Vibrant Orange Front Apron & Mudguard */}
        <mesh position={[0, 0.016, 0.062]} rotation={[-0.24, 0, 0]}>
          <boxGeometry args={[0.046, 0.068, 0.02]} />
          <meshPhysicalMaterial color="#FC8019" roughness={0.18} clearcoat={0.85} envMapIntensity={1.5} />
        </mesh>
        {/* Chrome Handlebar Stem & Grips */}
        <mesh position={[0, 0.062, 0.048]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.005, 0.005, 0.072, 10]} />
          <meshStandardMaterial color="#DCE3EE" metalness={0.92} roughness={0.16} />
        </mesh>
        {/* Warm Glowing Circular Headlight */}
        <mesh position={[0, 0.05, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.01, 14]} />
          <meshStandardMaterial color="#FFF6D6" emissive="#FFE18C" emissiveIntensity={0.95} roughness={0.15} />
        </mesh>
        {/* Contoured Charcoal Seat */}
        <mesh position={[0, 0.03, -0.01]}>
          <boxGeometry args={[0.046, 0.016, 0.062]} />
          <meshStandardMaterial color="#252C38" roughness={0.55} />
        </mesh>
        {/* Rear Insulated Food Delivery Box (Zomato Red + White Lid) */}
        <mesh geometry={geos.deliveryBox} position={[0, 0.056, -0.066]}>
          <meshPhysicalMaterial color="#E23744" roughness={0.2} clearcoat={0.82} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0, 0.088, -0.066]}>
          <boxGeometry args={[0.068, 0.01, 0.074]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
        </mesh>
        {/* Front & Rear Wheels with Brushed Silver Hubs */}
        {[0.056, -0.056].map((zWheel, idx) => (
          <group key={idx} position={[0, -0.022, zWheel]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.022, 0.022, 0.018, 16]} />
              <meshStandardMaterial color="#1E242D" roughness={0.65} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.012, 0.012, 0.02, 12]} />
              <meshStandardMaterial color="#DCE3EE" metalness={0.9} roughness={0.18} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Stage 07: Website & Digital Presence — Silver Aluminium Laptop & Smartphone, Graphite Keyboard,
 * Bright Colourful Scrolling Websites, Typing Effect, Animated Analytics Growth & Floating Tech Icons
 */
export function WebsiteDigitalDiorama({
  textures,
  animated,
  accent: _accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const uiCardRef = useRef<THREE.Group>(null!);
  const barRefs = useRef<(THREE.Mesh | null)[]>([]);
  const iconRefs = useRef<(THREE.Group | null)[]>([]);

  const geos = useMemo(() => {
    const uiBezel = createRoundedBoxGeo(0.438, 0.278, 0.012, 0.02, 0.0035, 3, 10);
    const uiCard = createRoundedBoxGeo(0.42, 0.26, 0.014, 0.016, 0.003, 3, 10);
    const barUnit = createRoundedBoxGeo(0.022, 1, 0.008, 0.004, 0.0015, 2, 6);
    const iconRim = createRoundedBoxGeo(0.156, 0.156, 0.016, 0.036, 0.004, 3, 10);
    const iconBody = createRoundedBoxGeo(0.142, 0.142, 0.02, 0.03, 0.0035, 3, 10);
    return { uiBezel, uiCard, barUnit, iconRim, iconBody };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  const chartBars = useMemo(
    () => [
      { x: 0.015, maxH: 0.048, color: '#38BDF8' },
      { x: 0.048, maxH: 0.072, color: '#0EA5E9' },
      { x: 0.081, maxH: 0.092, color: '#14B8A6' },
      { x: 0.114, maxH: 0.116, color: '#16B864' },
      { x: 0.147, maxH: 0.142, color: '#22C55E' },
    ],
    [],
  );

  const floatingIcons = useMemo(
    () => [
      { map: textures.html5IconMap, color: '#E34F26', pos: [-0.54, 0.6, 0.14] as [number, number, number], rot: [0.06, 0.24, -0.06] as [number, number, number], freq: 1.15, phase: 0.3 },
      { map: textures.css3IconMap, color: '#1572B6', pos: [-0.2, 0.56, 0.06] as [number, number, number], rot: [0.08, 0.1, 0.04] as [number, number, number], freq: 1.28, phase: 1.4 },
      { map: textures.jsIconMap, color: '#F7DF1E', pos: [0.16, 0.55, 0.08] as [number, number, number], rot: [0.06, -0.1, -0.04] as [number, number, number], freq: 1.08, phase: 2.5 },
      { map: textures.analyticsIconMap, color: '#F59E0B', pos: [0.5, 0.5, 0.14] as [number, number, number], rot: [0.08, -0.22, 0.05] as [number, number, number], freq: 1.22, phase: 3.6 },
      { map: textures.whatsappIconMap, color: '#25D366', pos: [0.58, 0.2, 0.28] as [number, number, number], rot: [0.04, -0.32, 0.04] as [number, number, number], freq: 1.35, phase: 0.9 },
      { map: textures.seoIconMap, color: '#0EA5E9', pos: [-0.54, -0.02, 0.34] as [number, number, number], rot: [0.04, 0.28, -0.05] as [number, number, number], freq: 1.12, phase: 2.0 },
    ],
    [textures],
  );

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;

    // 1. Floating Analytics Card
    if (uiCardRef.current) {
      uiCardRef.current.position.y = 0.32 + Math.sin(t * 1.05 + 0.5) * 0.024;
      uiCardRef.current.rotation.y = 0.18 + Math.sin(t * 0.55) * 0.045;
    }

    // 2. Animated Analytics Bar Chart Growth
    const growthCycle = (t % 4.4) / 4.4;
    const yBase = -0.072;
    chartBars.forEach((bar, i) => {
      const mesh = barRefs.current[i];
      if (!mesh) return;
      const start = i * 0.09;
      const grow =
        growthCycle < 0.78
          ? THREE.MathUtils.smoothstep(growthCycle, start, start + 0.28)
          : 1 - THREE.MathUtils.smoothstep(growthCycle, 0.84, 0.98) * 0.78;
      const h = Math.max(0.008, bar.maxH * (0.22 + 0.78 * grow));
      mesh.scale.y = h;
      mesh.position.y = yBase + h * 0.5;
    });

    // 3. Independently Floating Digital & Tech Icons
    floatingIcons.forEach((item, i) => {
      const grp = iconRefs.current[i];
      if (!grp) return;
      grp.position.y = item.pos[1] + Math.sin(t * item.freq + item.phase) * 0.032;
      grp.rotation.y = item.rot[1] + Math.sin(t * (item.freq * 0.55) + item.phase) * 0.09;
      grp.rotation.z = item.rot[2] + Math.cos(t * (item.freq * 0.85) + item.phase) * 0.04;
    });
  });

  return (
    <group position={[0, -0.06, 0]} scale={1.16}>
      {/* Balanced Neutral Studio Lighting local to Stage 07 (preserves natural colours across all themes) */}
      <pointLight position={[-0.65, 0.95, 1.55]} intensity={1.45} distance={4.2} color="#FFFBF2" />
      <pointLight position={[0.95, -0.2, 1.4]} intensity={0.95} distance={3.8} color="#E6F2FF" />
      <pointLight position={[0.05, 1.05, -0.55]} intensity={0.78} distance={3.4} color="#FFFFFF" />

      <ExecutiveDigitalDevices textures={textures} animated={animated} />

      {/* Bright Frosted-White Analytics Card with Animated Growing Bar Chart */}
      <group ref={uiCardRef} position={[-0.46, 0.32, 0.24]} rotation={[0.08, 0.18, -0.04]}>
        <mesh geometry={geos.uiBezel} position={[0, 0, -0.002]}>
          <meshStandardMaterial color="#D4DCE6" metalness={0.86} roughness={0.2} envMapIntensity={1.6} />
        </mesh>
        <mesh geometry={geos.uiCard}>
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.2} clearcoat={0.75} envMapIntensity={1.35} />
        </mesh>
        <mesh position={[0, 0, 0.0074]}>
          <planeGeometry args={[0.402, 0.244]} />
          <meshStandardMaterial
            map={textures.digitalCardMap}
            emissive="#FFFFFF"
            emissiveMap={textures.digitalCardMap}
            emissiveIntensity={0.38}
            roughness={0.12}
          />
        </mesh>
        {/* 3D Animated Growth Bars */}
        {chartBars.map((bar, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              barRefs.current[idx] = el;
            }}
            geometry={geos.barUnit}
            position={[bar.x, -0.072 + bar.maxH * 0.5, 0.012]}
            scale={[1, bar.maxH, 1]}
          >
            <meshStandardMaterial color={bar.color} emissive={bar.color} emissiveIntensity={0.22} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* Independently Floating WhatsApp, HTML5, CSS3, JS, SEO & Analytics Icons */}
      {floatingIcons.map((item, idx) => (
        <group
          key={idx}
          ref={(el) => {
            iconRefs.current[idx] = el;
          }}
          position={item.pos}
          rotation={item.rot}
        >
          <mesh geometry={geos.iconRim}>
            <meshPhysicalMaterial color="#EEF2F7" metalness={0.55} roughness={0.18} clearcoat={0.75} envMapIntensity={1.6} />
          </mesh>
          <mesh geometry={geos.iconBody} position={[0, 0, 0.001]}>
            <meshPhysicalMaterial
              color={item.color}
              roughness={0.18}
              metalness={0.06}
              clearcoat={0.9}
              clearcoatRoughness={0.12}
              envMapIntensity={1.55}
            />
          </mesh>
          <mesh position={[0, 0, 0.0115]}>
            <planeGeometry args={[0.126, 0.126]} />
            <meshStandardMaterial
              map={item.map}
              emissive="#FFFFFF"
              emissiveMap={item.map}
              emissiveIntensity={0.2}
              roughness={0.14}
            />
          </mesh>
          <mesh position={[0, 0, -0.0105]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.126, 0.126]} />
            <meshStandardMaterial
              map={item.map}
              emissive="#FFFFFF"
              emissiveMap={item.map}
              emissiveIntensity={0.15}
              roughness={0.18}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}



