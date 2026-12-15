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

/** Creates a chamfered/beveled rounded rectangle ExtrudeGeometry */
export function createRoundedBoxGeo(w: number, h: number, d: number, r = 0.04, bevel = 0.008) {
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
    bevelSegments: 2,
    curveSegments: 5,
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

/** Detailed Glass Curtain-Wall Corporate Skyline on Stepped Obsidian Plinth (baseline materials + selective accent trims) */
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
  const crownRingRef = useRef<THREE.Mesh>(null!);
  const finsRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, -0.2),
      new THREE.Vector2(1.36, -0.2),
      new THREE.Vector2(1.3, -0.13),
      new THREE.Vector2(1.12, -0.13),
      new THREE.Vector2(1.06, -0.06),
      new THREE.Vector2(0.88, -0.06),
      new THREE.Vector2(0.85, 0),
      new THREE.Vector2(0, 0),
    ];
    const plinth = new THREE.LatheGeometry(pts, highDetail ? 40 : 28);

    const podium = createRoundedBoxGeo(1.56, 0.15, 0.76, 0.04, 0.008);
    const mainBase = createRoundedBoxGeo(0.58, 1.48, 0.58, 0.03, 0.008);
    const mainMid = createRoundedBoxGeo(0.45, 0.52, 0.45, 0.025, 0.007);
    const mainCrown = createRoundedBoxGeo(0.3, 0.24, 0.3, 0.02, 0.006);
    const sideTowerA = createRoundedBoxGeo(0.44, 1.08, 0.44, 0.028, 0.007);
    const sideTowerASetback = createRoundedBoxGeo(0.33, 0.26, 0.33, 0.02, 0.006);
    const sideTowerB = createRoundedBoxGeo(0.4, 0.88, 0.4, 0.026, 0.007);
    const sideTowerBSetback = createRoundedBoxGeo(0.28, 0.22, 0.28, 0.02, 0.006);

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
      bumpScale: 0.012,
      roughnessMap: textures.facadeRoughness,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveMap: textures.facadeEmissive,
      emissiveIntensity: 0.88,
      metalness: 0.42,
      roughness: 0.26,
      envMapIntensity: 1.8,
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
      [-0.13, -0.13],
      [0.13, -0.13],
      [-0.13, 0.13],
      [0.13, 0.13],
    ];
    coords.forEach(([fx, fz], i) => {
      dummy.position.set(fx, 0.055, fz);
      dummy.scale.set(0.017, 0.2, 0.017);
      dummy.updateMatrix();
      finsRef.current.setMatrixAt(i, dummy.matrix);
    });
    finsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (crownRingRef.current) {
      crownRingRef.current.rotation.z = t * 0.38;
      crownRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.65) * 0.1;
    }
    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.15 + Math.sin(t * 2.4) * 0.4;
    }
  });

  return (
    <group position={[0, -0.78, 0]} scale={scale}>
      {/* Stepped Obsidian Plinth + Selective Platform Accent Ring */}
      <mesh geometry={geos.plinth}>
        <meshStandardMaterial color={PHYSICAL_BASELINE.towerDeep} metalness={0.86} roughness={0.24} envMapIntensity={1.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <circleGeometry args={[0.84, highDetail ? 40 : 28]} />
        <meshStandardMaterial map={textures.plinthMap} metalness={0.62} roughness={0.34} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.056, 0]}>
        <torusGeometry args={[1.08, 0.012, 10, highDetail ? 56 : 40]} />
        <meshStandardMaterial color={accent.ringPrimary} metalness={0.95} roughness={0.16} envMapIntensity={1.6} />
      </mesh>

      {/* Architectural Glass Lobby Podium */}
      <group position={[0, 0.07, 0]}>
        <mesh geometry={geos.podium}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.lobbyPodium} metalness={0.4} roughness={0.16} envMapIntensity={1.6} />
        </mesh>
        {/* Warm Illuminated Lobby Entrance Band */}
        <mesh position={[0, -0.01, 0.358]}>
          <boxGeometry args={[0.42, 0.085, 0.012]} />
          <meshStandardMaterial
            color={PHYSICAL_BASELINE.lobbyBandGlow}
            emissive={PHYSICAL_BASELINE.lobbyBandEmissive}
            emissiveIntensity={0.95}
            roughness={0.2}
          />
        </mesh>
        {/* Entrance Canopy Accent Trim */}
        <mesh position={[0, 0.045, 0.4]}>
          <boxGeometry args={[0.52, 0.014, 0.12]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.18} />
        </mesh>
      </group>

      {/* Central Sovereign Glass Tower */}
      <group position={[0, 0.15, 0]}>
        <group position={[0, 0.74, 0]}>
          <mesh geometry={geos.mainBase} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.58} height={1.48} depth={0.58} cols={4} floors={8} />}
        </group>

        {/* Setback Terrace Collar (Accent Trim) & Glass Parapet */}
        <mesh position={[0, 1.49, 0]}>
          <boxGeometry args={[0.62, 0.03, 0.62]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 1.525, 0]}>
          <boxGeometry args={[0.58, 0.042, 0.58]} />
          <meshStandardMaterial color={PHYSICAL_BASELINE.terraceGlass} transparent opacity={0.38} roughness={0.08} metalness={0.2} />
        </mesh>

        {/* Mid Tier */}
        <group position={[0, 1.76, 0]}>
          <mesh geometry={geos.mainMid} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.45} height={0.52} depth={0.45} cols={3} floors={3} />}
        </group>

        <mesh position={[0, 2.03, 0]}>
          <boxGeometry args={[0.48, 0.026, 0.48]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.16} />
        </mesh>

        {/* Mechanical Penthouse & Architectural Crown Fins */}
        <group position={[0, 2.16, 0]}>
          <mesh geometry={geos.mainCrown}>
            <meshStandardMaterial color={PHYSICAL_BASELINE.penthouse} metalness={0.82} roughness={0.18} envMapIntensity={1.5} />
          </mesh>
          <instancedMesh ref={finsRef} args={[undefined, undefined, 4]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={accent.accentBright} metalness={0.95} roughness={0.15} />
          </instancedMesh>
        </group>

        {/* Tapered Spire, Beacon & Rotating Crown Halo */}
        <mesh position={[0, 2.47, 0]}>
          <cylinderGeometry args={[0.007, 0.024, 0.38, 12]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.12} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 2.68, 0]}>
          <octahedronGeometry args={[0.048, 0]} />
          <meshStandardMaterial color={accent.pulseColor} emissive={accent.accentBright} emissiveIntensity={1.3} metalness={0.6} roughness={0.1} />
        </mesh>
        <mesh ref={crownRingRef} position={[0, 2.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.0085, 8, 36]} />
          <meshStandardMaterial color={accent.accentBright} emissive={accent.ringPrimary} emissiveIntensity={0.45} metalness={0.94} roughness={0.16} />
        </mesh>
      </group>

      {/* Left Wing Corporate Tower */}
      <group position={[-0.6, 0.15, -0.1]} rotation={[0, 0.22, 0]}>
        <group position={[0, 0.54, 0]}>
          <mesh geometry={geos.sideTowerA} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.44} height={1.08} depth={0.44} cols={3} floors={6} color={PHYSICAL_BASELINE.mullionSecondary} />}
        </group>
        <mesh position={[0, 1.09, 0]}>
          <boxGeometry args={[0.46, 0.026, 0.46]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh geometry={geos.sideTowerASetback} position={[0, 1.23, 0]} material={curtainGlassMat} />
        <mesh position={[0, 1.37, 0]}>
          <boxGeometry args={[0.35, 0.02, 0.35]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.94} roughness={0.18} />
        </mesh>
      </group>

      {/* Right Wing Corporate Tower */}
      <group position={[0.59, 0.15, 0.08]} rotation={[0, -0.24, 0]}>
        <group position={[0, 0.44, 0]}>
          <mesh geometry={geos.sideTowerB} material={curtainGlassMat} />
          {showMullions && <TowerMullions width={0.4} height={0.88} depth={0.4} cols={3} floors={5} color={PHYSICAL_BASELINE.mullionSecondary} />}
        </group>
        <mesh position={[0, 0.89, 0]}>
          <boxGeometry args={[0.42, 0.026, 0.42]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh geometry={geos.sideTowerBSetback} position={[0, 1.01, 0]} material={curtainGlassMat} />
        <mesh position={[0, 1.13, 0]}>
          <boxGeometry args={[0.3, 0.02, 0.3]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.94} roughness={0.18} />
        </mesh>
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

/** Realistic Brushed-Aluminum Financial Calculator + Thin Tax Ledger Sheet */
export function FinancialCalculatorAndLedger({
  textures,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  accent?: SceneAccentTokens;
}) {
  const keysRef = useRef<THREE.InstancedMesh>(null!);
  const accentKeysRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const body = createRoundedBoxGeo(0.36, 0.54, 0.028, 0.024, 0.007);
    const bezelTrim = createRoundedBoxGeo(0.368, 0.548, 0.016, 0.026, 0.004);
    const lcdFrame = createRoundedBoxGeo(0.3, 0.132, 0.01, 0.012, 0.003);
    const keycap = createRoundedBoxGeo(0.062, 0.044, 0.012, 0.008, 0.0025);
    const ledgerSheet = createRoundedBoxGeo(0.42, 0.525, 0.0055, 0.008, 0.0018);
    return { body, bezelTrim, lcdFrame, keycap, ledgerSheet };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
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
          keysRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      keysRef.current.instanceMatrix.needsUpdate = true;
    }

    if (accentKeysRef.current) {
      dummy.position.set(startX, startY, 0.017);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      accentKeysRef.current.setMatrixAt(0, dummy.matrix);

      dummy.position.set(startX + 3 * stepX, startY + 3.5 * stepY, 0.017);
      dummy.scale.set(1, 2.15, 1);
      dummy.updateMatrix();
      accentKeysRef.current.setMatrixAt(1, dummy.matrix);
      accentKeysRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      {/* Crisp Thin Tax Computation Ledger behind-right */}
      <group position={[0.24, 0.04, -0.08]} rotation={[0.04, -0.22, -0.06]}>
        <mesh geometry={geos.ledgerSheet}>
          <meshStandardMaterial color="#F5EFE2" roughness={0.82} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0, 0.0032]}>
          <planeGeometry args={[0.408, 0.512]} />
          <meshStandardMaterial
            map={textures.taxLedgerMap}
            bumpMap={textures.certificateBump}
            bumpScale={0.003}
            roughness={0.82}
            metalness={0.02}
          />
        </mesh>
        <mesh position={[0, 0, -0.0032]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.408, 0.512]} />
          <meshStandardMaterial color="#EFE9D8" roughness={0.85} />
        </mesh>
      </group>

      {/* Precision Anodized Financial Calculator front-left */}
      <group position={[-0.14, -0.02, 0.08]} rotation={[-0.16, 0.22, 0.04]}>
        <mesh geometry={geos.bezelTrim} position={[0, 0, -0.003]}>
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.18} envMapIntensity={1.6} />
        </mesh>
        <mesh geometry={geos.body}>
          <meshStandardMaterial
            color={PHYSICAL_BASELINE.calcBody}
            metalness={0.86}
            roughness={0.24}
            envMapIntensity={1.4}
          />
        </mesh>

        <mesh geometry={geos.lcdFrame} position={[0, 0.162, 0.011]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.calcBezel} metalness={0.6} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.162, 0.017]}>
          <planeGeometry args={[0.278, 0.112]} />
          <meshStandardMaterial
            map={textures.calcScreenMap}
            emissive="#FFFFFF"
            emissiveMap={textures.calcScreenMap}
            emissiveIntensity={0.82}
            roughness={0.12}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[0.075, 0.242, 0.0145]}>
          <boxGeometry args={[0.13, 0.022, 0.004]} />
          <meshStandardMaterial color={PHYSICAL_BASELINE.calcSolar} metalness={0.72} roughness={0.12} />
        </mesh>

        <instancedMesh ref={keysRef} args={[geos.keycap, undefined, 17]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.calcKeys} metalness={0.45} roughness={0.34} />
        </instancedMesh>
        <instancedMesh ref={accentKeysRef} args={[geos.keycap, undefined, 2]}>
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} envMapIntensity={1.5} />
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
          roughness={0.14}
          envMapIntensity={1.9}
        />
      </mesh>
      <mesh geometry={geos.inner} position={[0, 0, 0.008]}>
        <meshStandardMaterial
          color={PHYSICAL_BASELINE.shieldBody}
          metalness={0.62}
          roughness={0.16}
          emissive={PHYSICAL_BASELINE.shieldBodyEmissive}
          emissiveIntensity={0.28}
          envMapIntensity={1.85}
        />
      </mesh>
      <mesh geometry={geos.inlay} position={[0, 0, 0.012]}>
        <meshStandardMaterial color={PHYSICAL_BASELINE.shieldInlay} metalness={0.72} roughness={0.22} envMapIntensity={1.4} />
      </mesh>
      <instancedMesh ref={pinsRef} args={[undefined, undefined, 4]}>
        <cylinderGeometry args={[0.01, 0.01, 0.008, 6]} />
        <meshStandardMaterial color={accent.shieldCheck} metalness={0.96} roughness={0.14} />
      </instancedMesh>
      <mesh geometry={geos.checkGeo} position={[0.006, 0.012, 0.036]}>
        <meshStandardMaterial
          color={accent.shieldCheck}
          emissive={accent.shieldRim}
          emissiveIntensity={0.26}
          metalness={0.95}
          roughness={0.14}
          envMapIntensity={1.8}
        />
      </mesh>
    </group>
  );
}

/** Precision Engraved Orbital Armillary Meridian + Realistic Etched Earth Globe */
export function InternationalTradeArmillary({
  globeTextures,
  animated,
  accent = DEFAULT_ACCENT,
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

  useEffect(() => {
    if (!ticksRef.current) return;
    const dummy = new THREE.Object3D();
    const count = 36;
    const r = 0.365;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const major = i % 3 === 0;
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(major ? 0.024 : 0.014, 0.005, 0.022);
      dummy.updateMatrix();
      ticksRef.current.setMatrixAt(i, dummy.matrix);
    }
    ticksRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    if (!animated) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) outerRingRef.current.rotation.y += dt * 0.32;
    if (innerRingRef.current) innerRingRef.current.rotation.x -= dt * 0.28;
    if (globeRef.current) globeRef.current.rotation.y += dt * 0.45;
  });

  return (
    <group>
      {/* Precision Outer Engraved Meridian Ring + Degree Ticks (Selective Orbital Ring Theme) */}
      <group ref={outerRingRef} rotation={[0.32, 0.25, 0.1]}>
        <mesh>
          <torusGeometry args={[0.38, 0.013, 10, 48]} />
          <meshStandardMaterial
            color={accent.ringPrimary}
            metalness={0.95}
            roughness={0.16}
            envMapIntensity={1.7}
          />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, 36]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} />
        </instancedMesh>
      </group>

      {/* Tilted Secondary Equatorial Gimbal Ring */}
      <mesh ref={innerRingRef} rotation={[1.18, -0.35, 0.45]}>
        <torusGeometry args={[0.3, 0.01, 10, 44]} />
        <meshStandardMaterial color={accent.ringSecondary} metalness={0.88} roughness={0.18} envMapIntensity={1.5} />
      </mesh>

      {/* Fine Ecliptic Band */}
      <mesh rotation={[0.2, 0.85, 1.15]}>
        <torusGeometry args={[0.25, 0.0065, 8, 40]} />
        <meshStandardMaterial color={accent.accentBright} metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Miniature Etched Earth Globe Core (Authentic Navy & Gold Baseline) */}
      <mesh ref={globeRef} rotation={[0.22, 3.2, -0.08]}>
        <sphereGeometry args={[0.19, sphereSegments[0], sphereSegments[1]]} />
        <meshStandardMaterial
          map={globeTextures.colorMap}
          bumpMap={globeTextures.bumpMap}
          bumpScale={0.018}
          roughnessMap={globeTextures.roughnessMap}
          roughness={0.62}
          metalness={0.5}
          emissive="#FFFFFF"
          emissiveMap={globeTextures.emissiveMap}
          emissiveIntensity={0.65}
          envMapIntensity={1.45}
        />
      </mesh>
    </group>
  );
}

/** Unibody Anodized Executive Laptop (56 Individual Backlit Keys) + Titanium Smartphone */
export function ExecutiveDigitalDevices({
  textures,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  accent?: SceneAccentTokens;
}) {
  const keysRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const base = createRoundedBoxGeo(0.64, 0.02, 0.43, 0.024, 0.005);
    const lid = createRoundedBoxGeo(0.64, 0.41, 0.012, 0.024, 0.004);
    const trackpad = createRoundedBoxGeo(0.2, 0.003, 0.125, 0.01, 0.001);
    const keycap = createRoundedBoxGeo(0.032, 0.004, 0.028, 0.003, 0.0008);
    const phoneBody = createRoundedBoxGeo(0.195, 0.38, 0.014, 0.028, 0.004);
    const camBump = createRoundedBoxGeo(0.068, 0.068, 0.006, 0.014, 0.002);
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
        dummy.position.set(x, 0.011, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        keysRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    keysRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group rotation={[0.14, -0.24, 0.03]}>
      {/* Laptop Unibody Base (Realistic Anodized Metal) */}
      <group position={[-0.06, -0.15, 0.12]}>
        <mesh geometry={geos.base}>
          <meshStandardMaterial
            color={PHYSICAL_BASELINE.hardwareDark}
            metalness={0.9}
            roughness={0.22}
            envMapIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, 0.009, -0.005]}>
          <boxGeometry args={[0.555, 0.003, 0.16]} />
          <meshStandardMaterial color={PHYSICAL_BASELINE.hardwareWell} emissive="#4870A6" emissiveIntensity={0.22} roughness={0.5} />
        </mesh>
        <instancedMesh ref={keysRef} args={[geos.keycap, undefined, 56]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.hardwareKeys} roughness={0.35} metalness={0.3} />
        </instancedMesh>
        <mesh geometry={geos.trackpad} position={[0, 0.01, 0.138]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.hardwareTrackpad} metalness={0.7} roughness={0.14} />
        </mesh>
        {/* Front Thumb-Notch Accent Trim */}
        <mesh position={[0, 0.004, 0.214]}>
          <boxGeometry args={[0.1, 0.006, 0.006]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      <mesh position={[-0.06, -0.14, -0.092]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 0.44, 12]} />
        <meshStandardMaterial color="#0D1C30" metalness={0.88} roughness={0.24} />
      </mesh>

      {/* Ultra-Thin Hinged Display Lid */}
      <group position={[-0.06, -0.135, -0.095]} rotation={[-0.24, 0, 0]}>
        <group position={[0, 0.205, 0]}>
          <mesh geometry={geos.lid}>
            <meshStandardMaterial
              color={PHYSICAL_BASELINE.hardwareDark}
              metalness={0.92}
              roughness={0.2}
              envMapIntensity={1.65}
            />
          </mesh>
          {/* Rear Brushed Accent Emblem */}
          <mesh position={[0, 0, -0.007]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.002, 18]} />
            <meshStandardMaterial color={accent.ringPrimary} metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0, 0.0065]}>
            <planeGeometry args={[0.606, 0.378]} />
            <meshStandardMaterial color="#050B14" roughness={0.08} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, 0.0075]}>
            <planeGeometry args={[0.576, 0.36]} />
            <meshStandardMaterial
              map={textures.laptopScreenMap}
              emissive="#FFFFFF"
              emissiveMap={textures.laptopScreenMap}
              emissiveIntensity={0.86}
              roughness={0.1}
            />
          </mesh>
          <mesh position={[0, 0.184, 0.0078]}>
            <circleGeometry args={[0.004, 10]} />
            <meshStandardMaterial color="#274E82" metalness={0.8} roughness={0.1} />
          </mesh>
        </group>
      </group>

      {/* Companion Brushed-Titanium Smartphone */}
      <group position={[0.42, -0.02, 0.16]} rotation={[-0.1, -0.28, 0.06]}>
        <mesh geometry={geos.phoneBody}>
          <meshStandardMaterial
            color="#C9A66B"
            metalness={0.95}
            roughness={0.16}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh position={[0, 0, 0.0078]}>
          <planeGeometry args={[0.172, 0.352]} />
          <meshStandardMaterial
            map={textures.phoneScreenMap}
            emissive="#FFFFFF"
            emissiveMap={textures.phoneScreenMap}
            emissiveIntensity={0.84}
            roughness={0.08}
          />
        </mesh>
        <mesh geometry={geos.camBump} position={[-0.042, 0.125, -0.009]}>
          <meshStandardMaterial color={PHYSICAL_BASELINE.hardwareCamera} metalness={0.82} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

type LetterGlyph = 'G' | 'S' | 'T' | 'M' | 'R';

function createLetterGeo(letter: LetterGlyph, depth = 0.06, scale = 0.2): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const pt = (x: number, y: number): [number, number] => [x * scale, y * scale];

  const trace = (pts: [number, number][]) => {
    s.moveTo(...pt(pts[0][0], pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
      s.lineTo(...pt(pts[i][0], pts[i][1]));
    }
    s.closePath();
  };

  if (letter === 'T') {
    trace([
      [-0.46, 0.6],
      [0.46, 0.6],
      [0.46, 0.36],
      [0.12, 0.36],
      [0.12, -0.6],
      [-0.12, -0.6],
      [-0.12, 0.36],
      [-0.46, 0.36],
    ]);
  } else if (letter === 'M') {
    trace([
      [-0.52, -0.6],
      [-0.52, 0.6],
      [-0.28, 0.6],
      [0, 0.08],
      [0.28, 0.6],
      [0.52, 0.6],
      [0.52, -0.6],
      [0.3, -0.6],
      [0.3, 0.24],
      [0.08, -0.22],
      [-0.08, -0.22],
      [-0.3, 0.24],
      [-0.3, -0.6],
    ]);
  } else if (letter === 'G') {
    trace([
      [0.42, 0.6],
      [-0.44, 0.6],
      [-0.44, -0.6],
      [0.44, -0.6],
      [0.44, 0.06],
      [0.0, 0.06],
      [0.0, -0.15],
      [0.22, -0.15],
      [0.22, -0.38],
      [-0.22, -0.38],
      [-0.22, 0.38],
      [0.42, 0.38],
    ]);
  } else if (letter === 'S') {
    trace([
      [0.42, 0.6],
      [-0.42, 0.6],
      [-0.42, -0.1],
      [0.2, -0.1],
      [0.2, -0.38],
      [-0.42, -0.38],
      [-0.42, -0.6],
      [0.42, -0.6],
      [0.42, 0.11],
      [-0.2, 0.11],
      [-0.2, 0.38],
      [0.42, 0.38],
    ]);
  } else {
    trace([
      [-0.42, -0.6],
      [-0.42, 0.6],
      [0.18, 0.6],
      [0.42, 0.42],
      [0.42, 0.1],
      [0.18, -0.06],
      [0.44, -0.6],
      [0.18, -0.6],
      [-0.05, -0.1],
      [-0.19, -0.1],
      [-0.19, -0.6],
    ]);
    const hole = new THREE.Path();
    hole.moveTo(...pt(-0.19, 0.11));
    hole.lineTo(...pt(0.12, 0.11));
    hole.lineTo(...pt(0.19, 0.19));
    hole.lineTo(...pt(0.19, 0.3));
    hole.lineTo(...pt(0.12, 0.38));
    hole.lineTo(...pt(-0.19, 0.38));
    hole.closePath();
    s.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.18,
    bevelSize: scale * 0.035,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * Stage 01: Business Registration — Shop / Storefront & Registered Office Diorama
 */
export function BusinessRegistrationDiorama({
  textures,
  animated,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const badgeRef = useRef<THREE.Group>(null!);
  const awningRefs = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const plinth = createRoundedBoxGeo(1.75, 0.09, 1.18, 0.06, 0.01);
    const step = createRoundedBoxGeo(0.76, 0.035, 0.24, 0.02, 0.005);
    const body = createRoundedBoxGeo(1.38, 0.72, 0.84, 0.035, 0.01);
    const parapet = createRoundedBoxGeo(1.44, 0.06, 0.9, 0.02, 0.008);
    const upperOffice = createRoundedBoxGeo(1.16, 0.32, 0.68, 0.025, 0.008);
    const signBox = createRoundedBoxGeo(1.24, 0.32, 0.08, 0.025, 0.006);
    const frameBar = createRoundedBoxGeo(0.4, 0.42, 0.03, 0.015, 0.004);
    const doorFrame = createRoundedBoxGeo(0.36, 0.48, 0.035, 0.015, 0.004);
    const awningRib = createRoundedBoxGeo(0.12, 0.04, 0.28, 0.015, 0.004);
    const plaque = createRoundedBoxGeo(0.34, 0.42, 0.016, 0.02, 0.004);
    return {
      plinth,
      step,
      body,
      parapet,
      upperOffice,
      signBox,
      frameBar,
      doorFrame,
      awningRib,
      plaque,
    };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useEffect(() => {
    if (!awningRefs.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 9; i++) {
      const x = -0.52 + i * 0.13;
      dummy.position.set(x, 0.145, 0.51);
      dummy.rotation.set(0.36, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      awningRefs.current.setMatrixAt(i, dummy.matrix);
    }
    awningRefs.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated || !badgeRef.current) return;
    const t = state.clock.elapsedTime;
    badgeRef.current.position.y = 0.62 + Math.sin(t * 1.4) * 0.04;
    badgeRef.current.rotation.y = -0.22 + Math.sin(t * 0.7) * 0.08;
  });

  return (
    <group position={[0, -0.18, 0]} rotation={[0.08, -0.26, 0]}>
      {/* Sidewalk Stepped Plinth & Entrance Step */}
      <mesh geometry={geos.plinth} position={[0, -0.39, 0.04]}>
        <meshStandardMaterial color={PHYSICAL_BASELINE.towerDeep} metalness={0.84} roughness={0.28} />
      </mesh>
      <mesh geometry={geos.step} position={[0, -0.33, 0.5]}>
        <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Ground-Floor Storefront Body */}
      <mesh geometry={geos.body} position={[0, 0.01, -0.02]}>
        <meshStandardMaterial color="#122B4B" metalness={0.62} roughness={0.26} envMapIntensity={1.5} />
      </mesh>

      {/* Left & Right Warm Illuminated Display Windows */}
      {[-0.44, 0.44].map((wx) => (
        <group key={wx} position={[wx, -0.04, 0.395]}>
          <mesh geometry={geos.frameBar}>
            <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.33, 0.35]} />
            <meshStandardMaterial
              color="#FFE5AE"
              emissive="#D9A85B"
              emissiveIntensity={0.92}
              roughness={0.14}
              metalness={0.12}
            />
          </mesh>
        </group>
      ))}

      {/* Central Double Glass Entrance Doors + Brass Handles */}
      <group position={[0, -0.07, 0.395]}>
        <mesh geometry={geos.doorFrame}>
          <meshStandardMaterial color={accent.accentBright} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.29, 0.42]} />
          <meshStandardMaterial
            color="#9EC5F2"
            emissive="#4A7BB8"
            emissiveIntensity={0.55}
            roughness={0.1}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[-0.024, -0.02, 0.03]}>
          <boxGeometry args={[0.012, 0.14, 0.016]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh position={[0.024, -0.02, 0.03]}>
          <boxGeometry args={[0.012, 0.14, 0.016]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} />
        </mesh>
      </group>

      {/* Ribbed Storefront Awning Canopy */}
      <instancedMesh ref={awningRefs} args={[geos.awningRib, undefined, 9]}>
        <meshStandardMaterial color={accent.ringPrimary} metalness={0.86} roughness={0.22} envMapIntensity={1.5} />
      </instancedMesh>

      {/* Parapet Cornice + Upper Registered Office Mezzanine */}
      <mesh geometry={geos.parapet} position={[0, 0.38, -0.02]}>
        <meshStandardMaterial color={accent.ringPrimary} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh geometry={geos.upperOffice} position={[0, 0.56, -0.08]}>
        <meshStandardMaterial color="#183861" metalness={0.58} roughness={0.24} />
      </mesh>

      {/* Illuminated Fascia Signboard: "REGISTERED OFFICE • FIRM • COMPANY • MSME • SHOP" */}
      <group position={[0, 0.56, 0.28]}>
        <mesh geometry={geos.signBox}>
          <meshStandardMaterial color="#0A192E" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.043]}>
          <planeGeometry args={[1.18, 0.28]} />
          <meshStandardMaterial
            map={textures.storefrontSignMap}
            emissive="#FFFFFF"
            emissiveMap={textures.storefrontSignMap}
            emissiveIntensity={0.82}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Floating Incorporation Plaque / Charter Mini-Badge */}
      <group ref={badgeRef} position={[0.78, 0.62, 0.36]} rotation={[0.05, -0.22, -0.04]}>
        <mesh geometry={geos.plaque}>
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[0.31, 0.38]} />
          <meshStandardMaterial map={textures.certificateMap} roughness={0.78} metalness={0.04} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 02: GST & Taxation — Prominent Floating 3D "GST" Symbol + Invoices + Calculator + Tax Papers
 */
export function GstTaxationDiorama({
  textures,
  animated,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const gstBadgeRef = useRef<THREE.Group>(null!);
  const checkSealRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const gGeo = createLetterGeo('G', 0.07, 0.21);
    const sGeo = createLetterGeo('S', 0.07, 0.21);
    const tGeo = createLetterGeo('T', 0.07, 0.21);
    const badgeBack = createRoundedBoxGeo(0.92, 0.38, 0.045, 0.14, 0.012);
    const invoiceSheet = createRoundedBoxGeo(0.56, 0.7, 0.01, 0.014, 0.003);
    const chk = new THREE.Shape();
    chk.moveTo(-0.08, 0.01);
    chk.lineTo(-0.055, 0.035);
    chk.lineTo(-0.015, -0.01);
    chk.lineTo(0.07, 0.08);
    chk.lineTo(0.095, 0.055);
    chk.lineTo(-0.015, -0.06);
    chk.closePath();
    const checkGeo = new THREE.ExtrudeGeometry(chk, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    checkGeo.center();
    return { gGeo, sGeo, tGeo, badgeBack, invoiceSheet, checkGeo };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (gstBadgeRef.current) {
      gstBadgeRef.current.position.y = 0.56 + Math.sin(t * 1.3) * 0.045;
      gstBadgeRef.current.rotation.y = Math.sin(t * 0.65) * 0.12;
    }
    if (checkSealRef.current) {
      checkSealRef.current.position.y = 0.22 + Math.cos(t * 1.5) * 0.035;
      checkSealRef.current.rotation.z = Math.sin(t * 0.9) * 0.08;
    }
  });

  return (
    <group position={[0, -0.06, 0]}>
      {/* Primary Floating Hero Icon: Extruded 3D "GST" Emblem */}
      <group ref={gstBadgeRef} position={[-0.02, 0.56, 0.34]}>
        <mesh geometry={geos.badgeBack}>
          <meshStandardMaterial color="#0A1B32" metalness={0.82} roughness={0.22} envMapIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0, -0.005]}>
          <torusGeometry args={[0.56, 0.01, 10, 48]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh geometry={geos.gGeo} position={[-0.25, 0, 0.055]}>
          <meshStandardMaterial
            color={accent.accentBright}
            emissive={accent.ringPrimary}
            emissiveIntensity={0.24}
            metalness={0.95}
            roughness={0.14}
            envMapIntensity={1.8}
          />
        </mesh>
        <mesh geometry={geos.sGeo} position={[0, 0, 0.055]}>
          <meshStandardMaterial
            color={accent.accentBright}
            emissive={accent.ringPrimary}
            emissiveIntensity={0.24}
            metalness={0.95}
            roughness={0.14}
            envMapIntensity={1.8}
          />
        </mesh>
        <mesh geometry={geos.tGeo} position={[0.25, 0, 0.055]}>
          <meshStandardMaterial
            color={accent.accentBright}
            emissive={accent.ringPrimary}
            emissiveIntensity={0.24}
            metalness={0.95}
            roughness={0.14}
            envMapIntensity={1.8}
          />
        </mesh>
      </group>

      {/* Supporting Financial Calculator + Tax Ledger */}
      <group position={[-0.2, -0.26, 0.08]} scale={0.96}>
        <FinancialCalculatorAndLedger textures={textures} accent={accent} />
      </group>

      {/* Crisp GST Tax Invoice Sheet angled on Right */}
      <group position={[0.42, -0.14, 0.24]} rotation={[0.06, -0.26, -0.05]}>
        <mesh geometry={geos.invoiceSheet}>
          <meshStandardMaterial color="#FBF8EF" roughness={0.82} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0, 0.007]}>
          <planeGeometry args={[0.535, 0.675]} />
          <meshStandardMaterial map={textures.gstInvoiceMap} roughness={0.8} metalness={0.03} />
        </mesh>
      </group>

      {/* Floating Compliance Checkmark Medallion */}
      <group ref={checkSealRef} position={[0.72, 0.22, 0.42]} rotation={[0.05, -0.22, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.025, 28]} />
          <meshStandardMaterial color="#0D223D" metalness={0.84} roughness={0.2} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.14, 0.012, 10, 32]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh geometry={geos.checkGeo} position={[0, 0, 0.018]}>
          <meshStandardMaterial color={accent.accentBright} metalness={0.95} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 03: Licences & Permits — Licence Papers, Permit Documents & 3D Approval Stamp
 */
export function LicencesPermitsDiorama({
  textures,
  animated,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const stampRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const mainDoc = createRoundedBoxGeo(0.72, 0.9, 0.012, 0.018, 0.003);
    const backDoc = createRoundedBoxGeo(0.72, 0.9, 0.01, 0.018, 0.003);
    const stampBlock = createRoundedBoxGeo(0.38, 0.08, 0.22, 0.03, 0.008);
    const stampPad = createRoundedBoxGeo(0.36, 0.025, 0.2, 0.02, 0.005);

    const handlePts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.068, 0),
      new THREE.Vector2(0.05, 0.05),
      new THREE.Vector2(0.036, 0.11),
      new THREE.Vector2(0.064, 0.21),
      new THREE.Vector2(0.068, 0.27),
      new THREE.Vector2(0.044, 0.31),
      new THREE.Vector2(0, 0.315),
    ];
    const handle = new THREE.LatheGeometry(handlePts, 24);
    return { mainDoc, backDoc, stampBlock, stampPad, handle };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated || !stampRef.current) return;
    const t = state.clock.elapsedTime;
    stampRef.current.position.y = -0.02 + Math.sin(t * 1.45) * 0.055;
    stampRef.current.rotation.z = -0.24 + Math.sin(t * 1.1) * 0.05;
  });

  return (
    <group position={[0, -0.04, 0]} rotation={[0.08, -0.14, 0]}>
      {/* Stacked Secondary Permit Documents */}
      <mesh geometry={geos.backDoc} position={[-0.14, 0.06, -0.09]} rotation={[0, 0.06, 0.08]}>
        <meshStandardMaterial color="#DCE5F1" roughness={0.82} metalness={0.04} />
      </mesh>
      <mesh geometry={geos.backDoc} position={[-0.07, 0.03, -0.045]} rotation={[0, 0.03, 0.04]}>
        <meshStandardMaterial color="#EAF0F8" roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Primary Official Licence & Permit Document */}
      <group position={[-0.08, 0, 0.02]}>
        <mesh geometry={geos.mainDoc}>
          <meshStandardMaterial color="#F7F9FC" roughness={0.8} metalness={0.03} />
        </mesh>
        <mesh position={[0, 0, 0.008]}>
          <planeGeometry args={[0.69, 0.87]} />
          <meshStandardMaterial map={textures.licencePermitMap} roughness={0.78} metalness={0.03} />
        </mesh>
      </group>

      {/* 3D Official Approval Stamp hovering dynamically over the Permit */}
      <group ref={stampRef} position={[0.38, -0.02, 0.36]} rotation={[0.34, -0.22, -0.24]}>
        {/* Turned Navy Lacquer Handle */}
        <mesh geometry={geos.handle} position={[0, 0.07, 0]}>
          <meshStandardMaterial color="#0F2645" metalness={0.55} roughness={0.24} envMapIntensity={1.5} />
        </mesh>
        {/* Brushed Gold Collar Ferrule */}
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.076, 0.082, 0.038, 24]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} envMapIntensity={1.8} />
        </mesh>
        {/* Metallic Stamp Block Base */}
        <mesh geometry={geos.stampBlock} position={[0, 0.015, 0]}>
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.18} envMapIntensity={1.7} />
        </mesh>
        {/* Emerald-Teal Approval Die Pad */}
        <mesh geometry={geos.stampPad} position={[0, -0.03, 0]}>
          <meshStandardMaterial color="#0F766E" emissive="#14B8A6" emissiveIntensity={0.35} roughness={0.42} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 04: Trademark — Primary Floating 3D ® & ™ Symbols + Shield + Seal + Certificate
 */
export function TrademarkDiorama({
  textures,
  animated,
  accent = DEFAULT_ACCENT,
  highDetail = true,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
  highDetail?: boolean;
}) {
  const regMarkRef = useRef<THREE.Group>(null!);
  const tmBadgeRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const rGeo = createLetterGeo('R', 0.075, 0.34);
    const tGeo = createLetterGeo('T', 0.055, 0.14);
    const mGeo = createLetterGeo('M', 0.055, 0.14);
    const tmPlaque = createRoundedBoxGeo(0.42, 0.24, 0.04, 0.05, 0.01);
    const certCard = createRoundedBoxGeo(0.56, 0.7, 0.01, 0.014, 0.003);
    return { rGeo, tGeo, mGeo, tmPlaque, certCard };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (regMarkRef.current) {
      regMarkRef.current.position.y = 0.12 + Math.sin(t * 1.25) * 0.045;
      regMarkRef.current.rotation.y = Math.sin(t * 0.7) * 0.14;
    }
    if (tmBadgeRef.current) {
      tmBadgeRef.current.position.y = 0.54 + Math.cos(t * 1.45) * 0.04;
      tmBadgeRef.current.rotation.y = -0.18 + Math.sin(t * 0.85) * 0.08;
    }
  });

  return (
    <group position={[0, -0.04, 0]}>
      {/* Supporting Metallic Brand Protection Shield (left-rear) */}
      <group position={[-0.46, -0.08, -0.18]} scale={0.96} rotation={[0, 0.24, 0.06]}>
        <MetallicComplianceShield accent={accent} highDetail={highDetail} />
      </group>

      {/* Supporting Trademark Registration Certificate (right-rear) */}
      <group position={[0.46, -0.08, -0.14]} rotation={[0.04, -0.26, -0.05]}>
        <mesh geometry={geos.certCard}>
          <meshStandardMaterial color="#F7F1E2" roughness={0.82} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0, 0.007]}>
          <planeGeometry args={[0.535, 0.675]} />
          <meshStandardMaterial map={textures.trademarkCertMap} roughness={0.8} metalness={0.03} />
        </mesh>
      </group>

      {/* Primary Floating Hero Visual: Sculpted 3D ® Medallion */}
      <group ref={regMarkRef} position={[-0.04, 0.12, 0.34]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.045, 40]} />
          <meshStandardMaterial color="#0A1A30" metalness={0.78} roughness={0.2} envMapIntensity={1.6} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.38, 0.038, 16, 48]} />
          <meshStandardMaterial
            color={accent.accentBright}
            emissive={accent.ringPrimary}
            emissiveIntensity={0.22}
            metalness={0.96}
            roughness={0.14}
            envMapIntensity={1.9}
          />
        </mesh>
        <mesh geometry={geos.rGeo} position={[0, 0, 0.045]}>
          <meshStandardMaterial
            color={accent.accentBright}
            emissive={accent.ringPrimary}
            emissiveIntensity={0.25}
            metalness={0.96}
            roughness={0.13}
            envMapIntensity={1.9}
          />
        </mesh>
      </group>

      {/* Floating 3D ™ Badge */}
      <group ref={tmBadgeRef} position={[0.42, 0.54, 0.46]} rotation={[0.06, -0.18, 0.04]}>
        <mesh geometry={geos.tmPlaque}>
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.16} envMapIntensity={1.7} />
        </mesh>
        <mesh position={[0, 0, 0.006]}>
          <boxGeometry args={[0.37, 0.19, 0.036]} />
          <meshStandardMaterial color="#0A1B32" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh geometry={geos.tGeo} position={[-0.085, 0, 0.038]}>
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh geometry={geos.mGeo} position={[0.085, 0, 0.038]}>
          <meshStandardMaterial color={accent.accentBright} metalness={0.96} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 05: Import Export — Globe + Cargo Box + Corrugated Shipping Container + Directional Arrows
 */
export function ImportExportDiorama({
  textures,
  globeTextures,
  animated,
  accent = DEFAULT_ACCENT,
  sphereSegments = [28, 22],
}: {
  textures: EmpireTextures;
  globeTextures: GlobeTextureSet;
  animated: boolean;
  accent?: SceneAccentTokens;
  sphereSegments?: [number, number];
}) {
  const arrowsRef = useRef<THREE.Group>(null!);
  const ribsRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const containerBody = createRoundedBoxGeo(0.76, 0.36, 0.36, 0.02, 0.006);
    const cargoBox = createRoundedBoxGeo(0.36, 0.32, 0.34, 0.022, 0.006);
    const rib = new THREE.BoxGeometry(0.026, 0.3, 0.38);

    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(-0.22, -0.032);
    arrowShape.lineTo(0.08, -0.032);
    arrowShape.lineTo(0.08, -0.085);
    arrowShape.lineTo(0.24, 0);
    arrowShape.lineTo(0.08, 0.085);
    arrowShape.lineTo(0.08, 0.032);
    arrowShape.lineTo(-0.22, 0.032);
    arrowShape.closePath();

    const arrow = new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    arrow.center();
    return { containerBody, cargoBox, rib, arrow };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useEffect(() => {
    if (!ribsRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 8; i++) {
      dummy.position.set(-0.28 + i * 0.08, 0, 0);
      dummy.updateMatrix();
      ribsRef.current.setMatrixAt(i, dummy.matrix);
    }
    ribsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!animated || !arrowsRef.current) return;
    const t = state.clock.elapsedTime;
    const exportArrow = arrowsRef.current.children[0];
    const importArrow = arrowsRef.current.children[1];
    if (exportArrow) exportArrow.position.x = 0.54 + Math.sin(t * 1.6) * 0.045;
    if (importArrow) importArrow.position.x = -0.54 - Math.sin(t * 1.6) * 0.045;
  });

  return (
    <group position={[0, -0.04, 0]}>
      {/* Earth Globe & Trade Armillary Top-Center */}
      <group position={[0, 0.34, 0.05]} scale={1.12}>
        <InternationalTradeArmillary
          globeTextures={globeTextures}
          animated={animated}
          accent={accent}
          sphereSegments={sphereSegments}
        />
      </group>

      {/* Directional Export & Import 3D Gold Arrows */}
      <group ref={arrowsRef}>
        <mesh geometry={geos.arrow} position={[0.54, 0.56, 0.28]} rotation={[0.1, -0.15, 0.34]}>
          <meshStandardMaterial
            color={accent.accentBright}
            emissive={accent.ringPrimary}
            emissiveIntensity={0.28}
            metalness={0.95}
            roughness={0.14}
            envMapIntensity={1.8}
          />
        </mesh>
        <mesh geometry={geos.arrow} position={[-0.54, 0.56, 0.28]} rotation={[0.1, 0.15, Math.PI + 0.34]}>
          <meshStandardMaterial
            color={accent.ringSecondary}
            emissive={accent.ringSecondary}
            emissiveIntensity={0.22}
            metalness={0.9}
            roughness={0.18}
            envMapIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Corrugated Navy & Gold Shipping Container (Bottom-Left) */}
      <group position={[-0.3, -0.34, 0.26]} rotation={[0.12, 0.34, 0]}>
        <mesh geometry={geos.containerBody}>
          <meshStandardMaterial color="#14325A" metalness={0.78} roughness={0.28} envMapIntensity={1.4} />
        </mesh>
        <instancedMesh ref={ribsRef} args={[geos.rib, undefined, 8]}>
          <meshStandardMaterial color="#0D223F" metalness={0.82} roughness={0.26} />
        </instancedMesh>
        {/* Gold Top & Bottom Container Rails */}
        <mesh position={[0, 0.175, 0]}>
          <boxGeometry args={[0.77, 0.025, 0.37]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.175, 0]}>
          <boxGeometry args={[0.77, 0.025, 0.37]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.194]}>
          <planeGeometry args={[0.42, 0.24]} />
          <meshStandardMaterial map={textures.cargoLabelMap} roughness={0.45} metalness={0.1} />
        </mesh>
      </group>

      {/* Gold-Strapped Cargo Freight Box (Bottom-Right) */}
      <group position={[0.44, -0.34, 0.34]} rotation={[0.12, -0.38, 0]}>
        <mesh geometry={geos.cargoBox}>
          <meshStandardMaterial color="#C89E59" metalness={0.48} roughness={0.44} envMapIntensity={1.3} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.37, 0.055, 0.35]} />
          <meshStandardMaterial color="#0E223D" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.055, 0.33, 0.35]} />
          <meshStandardMaterial color="#0E223D" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.174]}>
          <planeGeometry args={[0.24, 0.16]} />
          <meshStandardMaterial map={textures.cargoLabelMap} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 06: Swiggy & Zomato Onboarding — Floating Swiggy & Zomato App Tiles + Mobile Onboarding UI
 */
export function SwiggyZomatoDiorama({
  textures,
  animated,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const swiggyRef = useRef<THREE.Group>(null!);
  const zomatoRef = useRef<THREE.Group>(null!);
  const pillRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const phoneBody = createRoundedBoxGeo(0.46, 0.9, 0.032, 0.06, 0.008);
    const tileBezel = createRoundedBoxGeo(0.42, 0.42, 0.044, 0.085, 0.01);
    const tileFace = createRoundedBoxGeo(0.38, 0.38, 0.048, 0.072, 0.004);
    const pillCard = createRoundedBoxGeo(0.46, 0.13, 0.025, 0.045, 0.006);
    return { phoneBody, tileBezel, tileFace, pillCard };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (swiggyRef.current) {
      swiggyRef.current.position.y = 0.24 + Math.sin(t * 1.35) * 0.05;
      swiggyRef.current.rotation.y = 0.26 + Math.sin(t * 0.7) * 0.08;
    }
    if (zomatoRef.current) {
      zomatoRef.current.position.y = 0.22 + Math.cos(t * 1.35) * 0.05;
      zomatoRef.current.rotation.y = -0.26 + Math.cos(t * 0.7) * 0.08;
    }
    if (pillRef.current) {
      pillRef.current.position.y = -0.34 + Math.sin(t * 1.5 + 1.2) * 0.035;
    }
  });

  return (
    <group position={[0, -0.02, 0]}>
      {/* Central Titanium Smartphone with Live Swiggy & Zomato Partner Onboarding UI */}
      <group position={[0, -0.04, 0.16]} rotation={[-0.08, 0.06, 0]}>
        <mesh geometry={geos.phoneBody}>
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.95} roughness={0.16} envMapIntensity={1.8} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.415, 0.84]} />
          <meshStandardMaterial
            map={textures.onboardingPhoneMap}
            emissive="#FFFFFF"
            emissiveMap={textures.onboardingPhoneMap}
            emissiveIntensity={0.86}
            roughness={0.08}
          />
        </mesh>
      </group>

      {/* Floating 3D Swiggy App Icon Tile (Left) */}
      <group ref={swiggyRef} position={[-0.5, 0.24, 0.34]} rotation={[0.06, 0.26, -0.06]}>
        <mesh geometry={geos.tileBezel}>
          <meshStandardMaterial color={accent.accentBright} metalness={0.95} roughness={0.15} envMapIntensity={1.8} />
        </mesh>
        <mesh geometry={geos.tileFace} position={[0, 0, 0.004]}>
          <meshStandardMaterial color="#EA6A0A" roughness={0.28} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.35, 0.35]} />
          <meshStandardMaterial
            map={textures.swiggyTileMap}
            emissive="#FFFFFF"
            emissiveMap={textures.swiggyTileMap}
            emissiveIntensity={0.32}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Floating 3D Zomato App Icon Tile (Right) */}
      <group ref={zomatoRef} position={[0.5, 0.22, 0.34]} rotation={[0.06, -0.26, 0.06]}>
        <mesh geometry={geos.tileBezel}>
          <meshStandardMaterial color={accent.accentBright} metalness={0.95} roughness={0.15} envMapIntensity={1.8} />
        </mesh>
        <mesh geometry={geos.tileFace} position={[0, 0, 0.004]}>
          <meshStandardMaterial color="#CB202D" roughness={0.28} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.35, 0.35]} />
          <meshStandardMaterial
            map={textures.zomatoTileMap}
            emissive="#FFFFFF"
            emissiveMap={textures.zomatoTileMap}
            emissiveIntensity={0.32}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Supporting Floating Onboarding UI Status Pill */}
      <group ref={pillRef} position={[-0.46, -0.34, 0.42]} rotation={[0.04, 0.18, -0.04]}>
        <mesh geometry={geos.pillCard}>
          <meshStandardMaterial color="#0D223F" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[-0.14, 0, 0.016]}>
          <circleGeometry args={[0.032, 18]} />
          <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.05, 0.018, 0.015]}>
          <boxGeometry args={[0.24, 0.02, 0.006]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.02, -0.02, 0.015]}>
          <boxGeometry args={[0.18, 0.014, 0.006]} />
          <meshStandardMaterial color="#9BC2EB" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Stage 07: Website & Digital — Laptop + Website UI + Mobile Screen + Floating UI Card
 */
export function WebsiteDigitalDiorama({
  textures,
  animated,
  accent = DEFAULT_ACCENT,
}: {
  textures: EmpireTextures;
  animated: boolean;
  accent?: SceneAccentTokens;
}) {
  const uiCardRef = useRef<THREE.Group>(null!);

  const geos = useMemo(() => {
    const uiCard = createRoundedBoxGeo(0.46, 0.28, 0.018, 0.025, 0.005);
    return { uiCard };
  }, []);

  useEffect(() => () => geos.uiCard.dispose(), [geos]);

  useFrame((state) => {
    if (!animated || !uiCardRef.current) return;
    const t = state.clock.elapsedTime;
    uiCardRef.current.position.y = 0.44 + Math.sin(t * 1.3) * 0.04;
    uiCardRef.current.rotation.y = 0.16 + Math.sin(t * 0.65) * 0.06;
  });

  return (
    <group position={[0, -0.06, 0]} scale={1.18}>
      <ExecutiveDigitalDevices textures={textures} accent={accent} />

      {/* Floating Responsive Website UI Wireframe Card */}
      <group ref={uiCardRef} position={[-0.36, 0.44, 0.18]} rotation={[0.08, 0.16, -0.04]}>
        <mesh geometry={geos.uiCard}>
          <meshStandardMaterial color="#0D223F" metalness={0.8} roughness={0.22} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0, 0.095, 0.011]}>
          <boxGeometry args={[0.41, 0.04, 0.006]} />
          <meshStandardMaterial color={accent.ringPrimary} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[-0.1, 0.01, 0.011]}>
          <boxGeometry args={[0.18, 0.09, 0.006]} />
          <meshStandardMaterial color="#1E4474" metalness={0.6} roughness={0.24} />
        </mesh>
        <mesh position={[0.1, 0.01, 0.011]}>
          <boxGeometry args={[0.18, 0.09, 0.006]} />
          <meshStandardMaterial color={accent.accentBright} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.075, 0.011]}>
          <boxGeometry args={[0.38, 0.032, 0.006]} />
          <meshStandardMaterial color="#8BB4E3" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}



