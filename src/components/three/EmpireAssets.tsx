import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EmpireTextures } from './empireTextures';
import type { GlobeTextureSet } from './globeTextures';

export const PALETTE = {
  champagne: '#C9A66B',
  goldBright: '#E8CA8C',
  goldDeep: '#9B7A43',
  navySteel: '#132B4C',
  deepNavy: '#0A172B',
  obsidian: '#08111E',
  ivory: '#F7F5EF',
  azure: '#62A3F5',
} as const;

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
    bevelSegments: 3,
    curveSegments: 8,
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
  color = '#8D7247',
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
        // Front & Back vertical mullions
        dummy.position.set(u * (width - 0.02), 0, offsetZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.011, height - 0.02, 0.012);
        dummy.updateMatrix();
        vertRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(u * (width - 0.02), 0, -offsetZ);
        dummy.updateMatrix();
        vertRef.current.setMatrixAt(idx++, dummy.matrix);

        // Left & Right vertical mullions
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
        <meshStandardMaterial color="#162C4A" metalness={0.88} roughness={0.26} envMapIntensity={1.3} />
      </instancedMesh>
    </group>
  );
}

/** Detailed Glass Curtain-Wall Corporate Skyline on Stepped Obsidian Plinth */
export function GlassCorporateSkyline({
  textures,
  animated,
  scale = 1,
}: {
  textures: EmpireTextures;
  animated: boolean;
  scale?: number;
}) {
  const beaconRef = useRef<THREE.Mesh>(null!);
  const crownRingRef = useRef<THREE.Mesh>(null!);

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
    const plinth = new THREE.LatheGeometry(pts, 48);

    // Architectural podium & stepped glass tower tiers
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
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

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

  const curtainGlassProps = {
    map: textures.facadeMap,
    bumpMap: textures.facadeBump,
    bumpScale: 0.012,
    roughnessMap: textures.facadeRoughness,
    emissive: '#FFFFFF',
    emissiveMap: textures.facadeEmissive,
    emissiveIntensity: 0.88,
    metalness: 0.38,
    roughness: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    reflectivity: 0.95,
    envMapIntensity: 1.75,
  };

  return (
    <group position={[0, -0.78, 0]} scale={scale}>
      {/* Stepped Obsidian & Brushed-Gold Plinth */}
      <mesh geometry={geos.plinth}>
        <meshStandardMaterial color={PALETTE.deepNavy} metalness={0.86} roughness={0.24} envMapIntensity={1.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <circleGeometry args={[0.84, 48]} />
        <meshStandardMaterial map={textures.plinthMap} metalness={0.62} roughness={0.34} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.056, 0]}>
        <torusGeometry args={[1.08, 0.012, 12, 72]} />
        <meshStandardMaterial color={PALETTE.champagne} metalness={0.95} roughness={0.16} envMapIntensity={1.6} />
      </mesh>

      {/* Architectural Glass Lobby Podium */}
      <group position={[0, 0.07, 0]}>
        <mesh geometry={geos.podium}>
          <meshPhysicalMaterial
            color="#0F2540"
            metalness={0.35}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.6}
          />
        </mesh>
        {/* Warm Illuminated Lobby Entrance Band */}
        <mesh position={[0, -0.01, 0.358]}>
          <boxGeometry args={[0.42, 0.085, 0.012]} />
          <meshStandardMaterial color="#FFE6B3" emissive="#D9AE66" emissiveIntensity={0.95} roughness={0.2} />
        </mesh>
        {/* Entrance Canopy */}
        <mesh position={[0, 0.045, 0.4]}>
          <boxGeometry args={[0.52, 0.014, 0.12]} />
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.94} roughness={0.18} />
        </mesh>
      </group>

      {/* Central Sovereign Glass Tower */}
      <group position={[0, 0.15, 0]}>
        <group position={[0, 0.74, 0]}>
          <mesh geometry={geos.mainBase}>
            <meshPhysicalMaterial {...curtainGlassProps} />
          </mesh>
          <TowerMullions width={0.58} height={1.48} depth={0.58} cols={4} floors={8} />
        </group>

        {/* Setback Terrace Collar & Glass Parapet */}
        <mesh position={[0, 1.49, 0]}>
          <boxGeometry args={[0.62, 0.03, 0.62]} />
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 1.525, 0]}>
          <boxGeometry args={[0.58, 0.042, 0.58]} />
          <meshPhysicalMaterial color="#5A8AC2" transparent opacity={0.38} roughness={0.08} clearcoat={1} />
        </mesh>

        {/* Mid Tier */}
        <group position={[0, 1.76, 0]}>
          <mesh geometry={geos.mainMid}>
            <meshPhysicalMaterial {...curtainGlassProps} />
          </mesh>
          <TowerMullions width={0.45} height={0.52} depth={0.45} cols={3} floors={3} />
        </group>

        <mesh position={[0, 2.03, 0]}>
          <boxGeometry args={[0.48, 0.026, 0.48]} />
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.94} roughness={0.16} />
        </mesh>

        {/* Mechanical Penthouse & Architectural Crown Fins */}
        <group position={[0, 2.16, 0]}>
          <mesh geometry={geos.mainCrown}>
            <meshPhysicalMaterial color="#122B4B" metalness={0.82} roughness={0.18} clearcoat={0.8} />
          </mesh>
          {/* Corner architectural crown blades */}
          {[
            [-0.13, -0.13],
            [0.13, -0.13],
            [-0.13, 0.13],
            [0.13, 0.13],
          ].map(([fx, fz], i) => (
            <mesh key={i} position={[fx, 0.055, fz]}>
              <boxGeometry args={[0.017, 0.2, 0.017]} />
              <meshStandardMaterial color={PALETTE.goldBright} metalness={0.95} roughness={0.15} />
            </mesh>
          ))}
        </group>

        {/* Tapered Spire & Beacon */}
        <mesh position={[0, 2.47, 0]}>
          <cylinderGeometry args={[0.007, 0.024, 0.38, 16]} />
          <meshStandardMaterial color={PALETTE.goldBright} metalness={0.96} roughness={0.12} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 2.68, 0]}>
          <octahedronGeometry args={[0.048, 0]} />
          <meshStandardMaterial color="#FFF3D6" emissive={PALETTE.goldBright} emissiveIntensity={1.3} metalness={0.6} roughness={0.1} />
        </mesh>
        <mesh ref={crownRingRef} position={[0, 2.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.0085, 10, 48]} />
          <meshStandardMaterial color={PALETTE.goldBright} emissive={PALETTE.champagne} emissiveIntensity={0.45} metalness={0.94} roughness={0.16} />
        </mesh>
      </group>

      {/* Left Wing Corporate Tower */}
      <group position={[-0.6, 0.15, -0.1]} rotation={[0, 0.22, 0]}>
        <group position={[0, 0.54, 0]}>
          <mesh geometry={geos.sideTowerA}>
            <meshPhysicalMaterial {...curtainGlassProps} />
          </mesh>
          <TowerMullions width={0.44} height={1.08} depth={0.44} cols={3} floors={6} color="#6D86A8" />
        </group>
        <mesh position={[0, 1.09, 0]}>
          <boxGeometry args={[0.46, 0.026, 0.46]} />
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh geometry={geos.sideTowerASetback} position={[0, 1.23, 0]}>
          <meshPhysicalMaterial {...curtainGlassProps} />
        </mesh>
        <mesh position={[0, 1.37, 0]}>
          <boxGeometry args={[0.35, 0.02, 0.35]} />
          <meshStandardMaterial color={PALETTE.goldBright} metalness={0.94} roughness={0.18} />
        </mesh>
      </group>

      {/* Right Wing Corporate Tower */}
      <group position={[0.59, 0.15, 0.08]} rotation={[0, -0.24, 0]}>
        <group position={[0, 0.44, 0]}>
          <mesh geometry={geos.sideTowerB}>
            <meshPhysicalMaterial {...curtainGlassProps} />
          </mesh>
          <TowerMullions width={0.4} height={0.88} depth={0.4} cols={3} floors={5} color="#6D86A8" />
        </group>
        <mesh position={[0, 0.89, 0]}>
          <boxGeometry args={[0.42, 0.026, 0.42]} />
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh geometry={geos.sideTowerBSetback} position={[0, 1.01, 0]}>
          <meshPhysicalMaterial {...curtainGlassProps} />
        </mesh>
        <mesh position={[0, 1.13, 0]}>
          <boxGeometry args={[0.3, 0.02, 0.3]} />
          <meshStandardMaterial color={PALETTE.goldBright} metalness={0.94} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

/** Realistic Multi-Sheet Cotton-Paper Illustrative Charter Certificate with 3D Embossed Foil Seal */
export function PaperCharterCertificate({ textures }: { textures: EmpireTextures }) {
  const geos = useMemo(() => {
    // Natural paper sheet thickness (~0.006)
    const sheetCard = createRoundedBoxGeo(0.56, 0.7, 0.006, 0.01, 0.002);
    const backingSheet = createRoundedBoxGeo(0.56, 0.7, 0.005, 0.01, 0.0018);

    // 20-point fluted starburst foil seal perimeter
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

    // Raised concentric embossed crest ring
    const embossPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.052, 0),
      new THREE.Vector2(0.054, 0.007),
      new THREE.Vector2(0.044, 0.01),
      new THREE.Vector2(0.038, 0.006),
      new THREE.Vector2(0.032, 0.011),
      new THREE.Vector2(0, 0.011),
    ];
    const sealCrest = new THREE.LatheGeometry(embossPts, 32);

    // Satin ribbon tails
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
      {/* Two subtle offset vellum sheets underneath for realistic paper stack thickness */}
      <mesh geometry={geos.backingSheet} position={[0.018, -0.016, -0.018]} rotation={[0, 0, -0.04]}>
        <meshStandardMaterial color="#E6DEC8" roughness={0.86} metalness={0.02} />
      </mesh>
      <mesh geometry={geos.backingSheet} position={[0.009, -0.008, -0.009]} rotation={[0, 0, -0.02]}>
        <meshStandardMaterial color="#EFE8D5" roughness={0.84} metalness={0.02} />
      </mesh>

      {/* Primary Certificate Cotton Paper Body */}
      <mesh geometry={geos.sheetCard}>
        <meshStandardMaterial color="#F4EFE2" roughness={0.82} metalness={0.02} />
      </mesh>

      {/* Crisp Front Typography & Guilloche Border Texture */}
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

      {/* Rear paper texture so rotation never looks like an untextured slab */}
      <mesh position={[0, 0, -0.0036]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.546, 0.684]} />
        <meshStandardMaterial color="#EFE9D8" bumpMap={textures.certificateBump} bumpScale={0.0025} roughness={0.86} />
      </mesh>

      {/* Embossed Gold Foil Seal + Silk Ribbon Tails (bottom-right of certificate) */}
      <group position={[0.15, -0.21, 0.007]}>
        <mesh geometry={geos.ribbonTail} position={[-0.018, -0.068, -0.002]} rotation={[0, 0, -0.24]}>
          <meshStandardMaterial color="#153258" roughness={0.42} metalness={0.25} />
        </mesh>
        <mesh geometry={geos.ribbonTail} position={[0.018, -0.068, -0.001]} rotation={[0, 0, 0.22]}>
          <meshStandardMaterial color={PALETTE.goldDeep} roughness={0.36} metalness={0.65} />
        </mesh>
        <mesh geometry={geos.sealBase} position={[0, 0, 0.003]}>
          <meshPhysicalMaterial
            color={PALETTE.goldBright}
            metalness={0.96}
            roughness={0.16}
            clearcoat={0.55}
            emissive={PALETTE.champagne}
            emissiveIntensity={0.16}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh geometry={geos.sealCrest} position={[0, 0, 0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <meshPhysicalMaterial
            color="#F0D496"
            metalness={0.97}
            roughness={0.13}
            clearcoat={0.7}
            envMapIntensity={1.8}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Realistic Brushed-Aluminum Financial Calculator + Thin Tax Ledger Sheet */
export function FinancialCalculatorAndLedger({ textures }: { textures: EmpireTextures }) {
  const keysRef = useRef<THREE.InstancedMesh>(null!);
  const accentKeysRef = useRef<THREE.InstancedMesh>(null!);

  const geos = useMemo(() => {
    const body = createRoundedBoxGeo(0.36, 0.54, 0.028, 0.024, 0.007);
    const bezelTrim = createRoundedBoxGeo(0.368, 0.548, 0.016, 0.026, 0.004);
    const lcdFrame = createRoundedBoxGeo(0.3, 0.132, 0.01, 0.012, 0.003);
    const keycap = createRoundedBoxGeo(0.062, 0.044, 0.012, 0.008, 0.0025);
    const tallKey = createRoundedBoxGeo(0.062, 0.098, 0.012, 0.008, 0.0025);
    const ledgerSheet = createRoundedBoxGeo(0.42, 0.525, 0.0055, 0.008, 0.0018);
    return { body, bezelTrim, lcdFrame, keycap, tallKey, ledgerSheet };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  // Populate 4x5 executive keycap layout (18 dark keys + 2 gold accent keys)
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
          // Reserve (r=0,c=0) for AC/TAX gold accent and (r=3..4,c=3) for tall '=' gold accent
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
      // Gold TAX/AC key at top-left
      dummy.position.set(startX, startY, 0.017);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      accentKeysRef.current.setMatrixAt(0, dummy.matrix);

      // Gold '=' key at bottom-right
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
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.94} roughness={0.18} envMapIntensity={1.6} />
        </mesh>
        <mesh geometry={geos.body}>
          <meshPhysicalMaterial
            color="#13263E"
            metalness={0.84}
            roughness={0.26}
            clearcoat={0.45}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Recessed LCD Bezel + Backlit Display + Glass Cover */}
        <mesh geometry={geos.lcdFrame} position={[0, 0.162, 0.011]}>
          <meshStandardMaterial color="#07111D" metalness={0.6} roughness={0.22} />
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
        {/* Subtle Solar Cell Strip above LCD */}
        <mesh position={[0.075, 0.242, 0.0145]}>
          <boxGeometry args={[0.13, 0.022, 0.004]} />
          <meshPhysicalMaterial color="#1A120D" metalness={0.7} roughness={0.12} clearcoat={1} />
        </mesh>

        {/* Sculpted 3D Keycaps */}
        <instancedMesh ref={keysRef} args={[geos.keycap, undefined, 17]}>
          <meshPhysicalMaterial color="#1D3656" metalness={0.45} roughness={0.34} clearcoat={0.25} />
        </instancedMesh>
        <instancedMesh ref={accentKeysRef} args={[geos.keycap, undefined, 2]}>
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.92} roughness={0.2} envMapIntensity={1.5} />
        </instancedMesh>
      </group>
    </group>
  );
}

/** Precision CNC-Milled Metallic Compliance Shield */
export function MetallicComplianceShield({ scale = 1 }: { scale?: number }) {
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
      bevelSegments: 5,
    });
    outer.center();

    const inner = new THREE.ExtrudeGeometry(makeShield(0.84), {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    inner.center();

    const inlay = new THREE.ExtrudeGeometry(makeShield(0.76), {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    inlay.center();

    // Seamless single-piece sculpted checkmark shape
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
      bevelSegments: 3,
    });
    checkGeo.center();

    return { outer, inner, inlay, checkGeo };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  const pinPositions: [number, number][] = [
    [-0.2, 0.19],
    [0.2, 0.19],
    [-0.14, -0.14],
    [0.14, -0.14],
  ];

  return (
    <group scale={scale} rotation={[-0.06, 0.14, 0.03]}>
      <mesh geometry={geos.outer}>
        <meshPhysicalMaterial
          color={PALETTE.champagne}
          metalness={0.95}
          roughness={0.14}
          clearcoat={0.5}
          envMapIntensity={1.9}
        />
      </mesh>
      <mesh geometry={geos.inner} position={[0, 0, 0.008]}>
        <meshPhysicalMaterial
          color="#1B4378"
          metalness={0.58}
          roughness={0.16}
          clearcoat={1.0}
          clearcoatRoughness={0.07}
          emissive="#0F294D"
          emissiveIntensity={0.28}
          envMapIntensity={1.8}
        />
      </mesh>
      <mesh geometry={geos.inlay} position={[0, 0, 0.012]}>
        <meshStandardMaterial color="#0F2747" metalness={0.72} roughness={0.22} envMapIntensity={1.4} />
      </mesh>
      {/* Precision micro corner hex pins */}
      {pinPositions.map(([px, py], i) => (
        <mesh key={i} position={[px, py, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.008, 6]} />
          <meshStandardMaterial color={PALETTE.goldBright} metalness={0.96} roughness={0.14} />
        </mesh>
      ))}
      {/* Sculpted seamless 3D bevelled checkmark crest */}
      <mesh geometry={geos.checkGeo} position={[0.006, 0.012, 0.036]}>
        <meshPhysicalMaterial
          color={PALETTE.goldBright}
          emissive={PALETTE.champagne}
          emissiveIntensity={0.26}
          metalness={0.95}
          roughness={0.14}
          clearcoat={0.6}
          envMapIntensity={1.8}
        />
      </mesh>
    </group>
  );
}

/** Precision Brass & Etched-Globe Armillary Meridian (International Trade) */
export function InternationalTradeArmillary({
  globeTextures,
  animated,
}: {
  globeTextures: GlobeTextureSet;
  animated: boolean;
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
      {/* Precision Outer Engraved Meridian Ring + Degree Ticks */}
      <group ref={outerRingRef} rotation={[0.32, 0.25, 0.1]}>
        <mesh>
          <torusGeometry args={[0.38, 0.013, 16, 72]} />
          <meshPhysicalMaterial
            color={PALETTE.champagne}
            metalness={0.95}
            roughness={0.16}
            clearcoat={0.4}
            envMapIntensity={1.7}
          />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, 36]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={PALETTE.goldBright} metalness={0.96} roughness={0.14} />
        </instancedMesh>
      </group>

      {/* Tilted Sapphire-Steel Equatorial Gimbal Ring */}
      <mesh ref={innerRingRef} rotation={[1.18, -0.35, 0.45]}>
        <torusGeometry args={[0.3, 0.01, 14, 64]} />
        <meshStandardMaterial color="#83B3EA" metalness={0.88} roughness={0.18} envMapIntensity={1.5} />
      </mesh>

      {/* Fine Ecliptic Gold Band */}
      <mesh rotation={[0.2, 0.85, 1.15]}>
        <torusGeometry args={[0.25, 0.0065, 12, 56]} />
        <meshStandardMaterial color={PALETTE.goldBright} metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Miniature Etched Earth Globe Core */}
      <mesh ref={globeRef} rotation={[0.22, 3.2, -0.08]}>
        <sphereGeometry args={[0.19, 40, 40]} />
        <meshPhysicalMaterial
          map={globeTextures.colorMap}
          bumpMap={globeTextures.bumpMap}
          bumpScale={0.018}
          roughnessMap={globeTextures.roughnessMap}
          roughness={0.7}
          metalness={0.48}
          emissive="#FFFFFF"
          emissiveMap={globeTextures.emissiveMap}
          emissiveIntensity={0.65}
          clearcoat={0.45}
          clearcoatRoughness={0.18}
          envMapIntensity={1.45}
        />
      </mesh>
    </group>
  );
}

/** Unibody Anodized Executive Laptop (56 Individual Backlit Keys) + Titanium Smartphone */
export function ExecutiveDigitalDevices({ textures }: { textures: EmpireTextures }) {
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

  // 4 rows x 14 chiclet keys = 56 keys in one InstancedMesh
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
      {/* Laptop Unibody Base */}
      <group position={[-0.06, -0.15, 0.12]}>
        <mesh geometry={geos.base}>
          <meshPhysicalMaterial
            color="#152B48"
            metalness={0.9}
            roughness={0.22}
            clearcoat={0.35}
            envMapIntensity={1.6}
          />
        </mesh>
        {/* Recessed Dark Keyboard Well + Backlit Glow */}
        <mesh position={[0, 0.009, -0.005]}>
          <boxGeometry args={[0.555, 0.003, 0.16]} />
          <meshStandardMaterial color="#091322" emissive="#4870A6" emissiveIntensity={0.22} roughness={0.5} />
        </mesh>
        {/* 56 Individual Backlit Keys */}
        <instancedMesh ref={keysRef} args={[geos.keycap, undefined, 56]}>
          <meshStandardMaterial color="#101F34" roughness={0.35} metalness={0.3} />
        </instancedMesh>
        {/* Precision Glass Trackpad */}
        <mesh geometry={geos.trackpad} position={[0, 0.01, 0.138]}>
          <meshPhysicalMaterial color="#1B365A" metalness={0.7} roughness={0.14} clearcoat={0.9} />
        </mesh>
        {/* Front Thumb-Notch Accent */}
        <mesh position={[0, 0.004, 0.214]}>
          <boxGeometry args={[0.1, 0.006, 0.006]} />
          <meshStandardMaterial color={PALETTE.champagne} metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Cylindrical Metallic Hinge Barrel */}
      <mesh position={[-0.06, -0.14, -0.092]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 0.44, 16]} />
        <meshStandardMaterial color="#0D1C30" metalness={0.88} roughness={0.24} />
      </mesh>

      {/* Ultra-Thin Hinged Display Lid */}
      <group position={[-0.06, -0.135, -0.095]} rotation={[-0.24, 0, 0]}>
        <group position={[0, 0.205, 0]}>
          <mesh geometry={geos.lid}>
            <meshPhysicalMaterial
              color="#152B48"
              metalness={0.92}
              roughness={0.2}
              clearcoat={0.45}
              envMapIntensity={1.65}
            />
          </mesh>
          {/* Rear Brushed Gold Logo Accent */}
          <mesh position={[0, 0, -0.007]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.002, 24]} />
            <meshStandardMaterial color={PALETTE.champagne} metalness={0.95} roughness={0.16} />
          </mesh>
          {/* Black Glass Screen Bezel */}
          <mesh position={[0, 0, 0.0065]}>
            <planeGeometry args={[0.606, 0.378]} />
            <meshPhysicalMaterial color="#050B14" roughness={0.08} metalness={0.1} clearcoat={1} />
          </mesh>
          {/* High-DPI Analytics & Digital Storefront Display */}
          <mesh position={[0, 0, 0.0075]}>
            <planeGeometry args={[0.576, 0.36]} />
            <meshPhysicalMaterial
              map={textures.laptopScreenMap}
              emissive="#FFFFFF"
              emissiveMap={textures.laptopScreenMap}
              emissiveIntensity={0.86}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>
          {/* Webcam Lens Dot */}
          <mesh position={[0, 0.184, 0.0078]}>
            <circleGeometry args={[0.004, 12]} />
            <meshStandardMaterial color="#274E82" metalness={0.8} roughness={0.1} />
          </mesh>
        </group>
      </group>

      {/* Companion Titanium Smartphone */}
      <group position={[0.42, -0.02, 0.16]} rotation={[-0.1, -0.28, 0.06]}>
        <mesh geometry={geos.phoneBody}>
          <meshPhysicalMaterial
            color={PALETTE.champagne}
            metalness={0.95}
            roughness={0.16}
            clearcoat={0.5}
            envMapIntensity={1.7}
          />
        </mesh>
        {/* Front Edge-to-Edge Glass Display */}
        <mesh position={[0, 0, 0.0078]}>
          <planeGeometry args={[0.172, 0.352]} />
          <meshPhysicalMaterial
            map={textures.phoneScreenMap}
            emissive="#FFFFFF"
            emissiveMap={textures.phoneScreenMap}
            emissiveIntensity={0.84}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        </mesh>
        {/* Rear Camera Island */}
        <mesh geometry={geos.camBump} position={[-0.042, 0.125, -0.009]}>
          <meshStandardMaterial color="#10243E" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

/** Precision Gold Charter Coin / Embossed Seal Medallion (used on AtlasGlobe) */
export function EmbossedCharterMedallion() {
  return (
    <group rotation={[0.32, -0.45, 0.18]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.185, 0.185, 0.026, 40]} />
        <meshPhysicalMaterial color={PALETTE.champagne} metalness={0.95} roughness={0.16} clearcoat={0.5} envMapIntensity={1.7} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.004]}>
        <cylinderGeometry args={[0.142, 0.142, 0.03, 36]} />
        <meshPhysicalMaterial color="#153258" metalness={0.62} roughness={0.2} clearcoat={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.014]}>
        <torusGeometry args={[0.158, 0.01, 14, 48]} />
        <meshStandardMaterial color={PALETTE.goldBright} metalness={0.96} roughness={0.14} />
      </mesh>
      <mesh position={[0, 0, 0.022]} rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.048, 0]} />
        <meshStandardMaterial color={PALETTE.goldBright} emissive={PALETTE.champagne} emissiveIntensity={0.28} metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
}
