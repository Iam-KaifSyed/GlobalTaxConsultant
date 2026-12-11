import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { TierConfig } from '../../lib/tier';
import { createStudioEnvironment } from './studioEnv';
import { createEmpireTextures, type EmpireTextures } from './empireTextures';

const CHAMPAGNE = '#C9A66B';
const GOLD_BRIGHT = '#E8CA8C';
const NAVY_STEEL = '#132B4C';
const DEEP_NAVY = '#0A172B';
const IVORY = '#F7F5EF';
const AZURE_ACCENT = '#62A3F5';

/** Creates a chamfered/beveled rounded rectangle ExtrudeGeometry */
function createRoundedBoxGeo(w: number, h: number, d: number, r = 0.04, bevel = 0.014) {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -h / 2);
  shape.lineTo(hw, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
  shape.lineTo(w / 2, hh);
  shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
  shape.lineTo(-hw, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
  shape.lineTo(-w / 2, -hh);
  shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/** Ambient multi-depth golden & azure bokeh motes for genuine foreground/background parallax */
function DepthParticles({ count, enabled }: { count: number; enabled: boolean }) {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const spreadX = layer === 0 ? 5.2 : layer === 1 ? 7.5 : 10.5;
      const zBase = layer === 0 ? 1.8 : layer === 1 ? -0.4 : -3.4;
      positions[i * 3] = (Math.random() - 0.5) * spreadX;
      positions[i * 3 + 1] = (Math.random() - 0.45) * 5.2;
      positions[i * 3 + 2] = zBase + (Math.random() - 0.5) * 1.8;
      sizes[i] = layer === 0 ? 1.4 + Math.random() * 1.2 : 0.7 + Math.random() * 1.2;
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
        uColor: { value: new THREE.Color(GOLD_BRIGHT) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPixelRatio;
        attribute float aSize;
        attribute float aPhase;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.55 + aPhase) * 0.14;
          pos.x += cos(uTime * 0.35 + aPhase) * 0.08;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(aSize * 20.0 * uPixelRatio / max(0.6, -mv.z), 2.0, 22.0);
          vAlpha = 0.3 + 0.45 * sin(uTime * 1.1 + aPhase);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float mask = smoothstep(0.5, 0.04, d);
          gl_FragColor = vec4(uColor, mask * mask * vAlpha * 0.72);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useFrame((state) => {
    if (!enabled) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = state.viewport.dpr;
  });

  return <points geometry={geometry} material={material} />;
}

/** Central Architectural Corporate Skyline on Stepped Lathe Plinth */
function CorporateSkyline({ textures, animated }: { textures: EmpireTextures; animated: boolean }) {
  const beaconRef = useRef<THREE.Mesh>(null!);
  const crownRingRef = useRef<THREE.Mesh>(null!);

  const geometries = useMemo(() => {
    // Stepped chamfered circular plinth via LatheGeometry
    const pts = [
      new THREE.Vector2(0, -0.22),
      new THREE.Vector2(1.48, -0.22),
      new THREE.Vector2(1.42, -0.14),
      new THREE.Vector2(1.22, -0.14),
      new THREE.Vector2(1.16, -0.06),
      new THREE.Vector2(0.95, -0.06),
      new THREE.Vector2(0.92, 0),
      new THREE.Vector2(0, 0),
    ];
    const plinth = new THREE.LatheGeometry(pts, 48);

    // Chamfered architectural tower floorplates
    const mainBase = createRoundedBoxGeo(0.58, 1.55, 0.58, 0.05, 0.016);
    const mainUpper = createRoundedBoxGeo(0.42, 0.52, 0.42, 0.04, 0.014);
    const mainCrown = createRoundedBoxGeo(0.28, 0.24, 0.28, 0.03, 0.01);
    const sideTowerA = createRoundedBoxGeo(0.42, 1.12, 0.42, 0.04, 0.014);
    const sideTowerB = createRoundedBoxGeo(0.38, 0.92, 0.38, 0.04, 0.014);

    return { plinth, mainBase, mainUpper, mainCrown, sideTowerA, sideTowerB };
  }, []);

  useEffect(() => () => {
    Object.values(geometries).forEach((g) => g.dispose());
  }, [geometries]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (crownRingRef.current) {
      crownRingRef.current.rotation.z = t * 0.4;
      crownRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.7) * 0.12;
    }
    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.2 + Math.sin(t * 2.6) * 0.45;
    }
  });

  const facadeMatProps = {
    map: textures.facadeMap,
    emissive: '#FFFFFF',
    emissiveMap: textures.facadeEmissive,
    emissiveIntensity: 0.92,
    metalness: 0.78,
    roughness: 0.22,
    envMapIntensity: 1.4,
  };

  return (
    <group position={[0, -0.78, 0]}>
      {/* Architectural obsidian & gold plinth */}
      <mesh geometry={geometries.plinth}>
        <meshStandardMaterial color={DEEP_NAVY} metalness={0.85} roughness={0.26} envMapIntensity={1.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <circleGeometry args={[0.91, 48]} />
        <meshStandardMaterial map={textures.plinthMap} metalness={0.65} roughness={0.32} />
      </mesh>
      {/* Brushed champagne plinth trim ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.055, 0]}>
        <torusGeometry args={[1.18, 0.014, 12, 72]} />
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.94} roughness={0.18} emissive={CHAMPAGNE} emissiveIntensity={0.25} />
      </mesh>

      {/* Central Sovereign Tower */}
      <group position={[0, 0, 0]}>
        <mesh geometry={geometries.mainBase} position={[0, 0.78, 0]}>
          <meshStandardMaterial {...facadeMatProps} />
        </mesh>
        {/* Gold setback collar */}
        <mesh position={[0, 1.56, 0]}>
          <boxGeometry args={[0.62, 0.035, 0.62]} />
          <meshStandardMaterial color={CHAMPAGNE} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh geometry={geometries.mainUpper} position={[0, 1.84, 0]}>
          <meshStandardMaterial {...facadeMatProps} />
        </mesh>
        <mesh geometry={geometries.mainCrown} position={[0, 2.22, 0]}>
          <meshStandardMaterial color={NAVY_STEEL} metalness={0.88} roughness={0.18} />
        </mesh>
        {/* Spire */}
        <mesh position={[0, 2.52, 0]}>
          <cylinderGeometry args={[0.008, 0.026, 0.42, 16]} />
          <meshStandardMaterial color={GOLD_BRIGHT} metalness={0.95} roughness={0.12} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 2.75, 0]}>
          <octahedronGeometry args={[0.055, 0]} />
          <meshStandardMaterial color="#FFF3D6" emissive={GOLD_BRIGHT} emissiveIntensity={1.4} metalness={0.6} roughness={0.1} />
        </mesh>
        <mesh ref={crownRingRef} position={[0, 2.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.26, 0.009, 10, 48]} />
          <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.5} metalness={0.92} roughness={0.16} />
        </mesh>
      </group>

      {/* Left Wing Corporate Tower */}
      <group position={[-0.64, 0, -0.14]} rotation={[0, 0.22, 0]}>
        <mesh geometry={geometries.sideTowerA} position={[0, 0.56, 0]}>
          <meshStandardMaterial {...facadeMatProps} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <boxGeometry args={[0.45, 0.032, 0.45]} />
          <meshStandardMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.18} />
        </mesh>
      </group>

      {/* Right Wing Corporate Tower */}
      <group position={[0.62, 0, 0.12]} rotation={[0, -0.25, 0]}>
        <mesh geometry={geometries.sideTowerB} position={[0, 0.46, 0]}>
          <meshStandardMaterial {...facadeMatProps} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[0.41, 0.032, 0.41]} />
          <meshStandardMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

/** Sweeping 3D Golden Growth Trajectory Ribbon + Traveling Light Packets */
function GrowthTrajectory({ animated }: { animated: boolean }) {
  const pulse1Ref = useRef<THREE.Mesh>(null!);
  const pulse2Ref = useRef<THREE.Mesh>(null!);

  const { curve, tubeGeo, barGeo } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, -0.7, 0.72),
      new THREE.Vector3(-0.75, -0.2, 1.05),
      new THREE.Vector3(0.05, 0.35, 0.98),
      new THREE.Vector3(0.88, 0.85, 0.52),
      new THREE.Vector3(1.32, 1.55, -0.15),
    ]);
    const tube = new THREE.TubeGeometry(c, 72, 0.024, 12, false);
    const bar = createRoundedBoxGeo(0.11, 1, 0.11, 0.02, 0.008);
    return { curve: c, tubeGeo: tube, barGeo: bar };
  }, []);

  useEffect(() => () => {
    tubeGeo.dispose();
    barGeo.dispose();
  }, [tubeGeo, barGeo]);

  useFrame((state) => {
    if (!animated) return;
    const t = state.clock.elapsedTime;
    if (pulse1Ref.current) curve.getPointAt((t * 0.24) % 1, pulse1Ref.current.position);
    if (pulse2Ref.current) curve.getPointAt((t * 0.24 + 0.5) % 1, pulse2Ref.current.position);
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={GOLD_BRIGHT}
          emissive={CHAMPAGNE}
          emissiveIntensity={0.48}
          metalness={0.92}
          roughness={0.16}
          envMapIntensity={1.6}
        />
      </mesh>
      {/* Traveling light nodes */}
      <mesh ref={pulse1Ref}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#FFF6DE" />
      </mesh>
      <mesh ref={pulse2Ref}>
        <sphereGeometry args={[0.04, 14, 14]} />
        <meshBasicMaterial color={GOLD_BRIGHT} />
      </mesh>
      {/* Ascending Financial Growth Columns */}
      <group position={[0.92, -0.68, 0.68]} rotation={[0, -0.4, 0]}>
        {[0.24, 0.38, 0.54, 0.72].map((h, idx) => (
          <group key={idx} position={[(idx - 1.5) * 0.15, h / 2, 0]}>
            <mesh geometry={barGeo} scale={[1, h, 1]}>
              <meshPhysicalMaterial
                color={idx === 3 ? CHAMPAGNE : '#1F487A'}
                metalness={idx === 3 ? 0.92 : 0.4}
                roughness={0.18}
                clearcoat={0.85}
                emissive={idx === 3 ? CHAMPAGNE : '#13325A'}
                emissiveIntensity={idx === 3 ? 0.35 : 0.2}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Beveled Incorporation Charter & Tax Dossier with Embossed Gold Seal */
function CharterDossier({ textures }: { textures: EmpireTextures }) {
  const { frameGeo, sheetGeo, sealGeo } = useMemo(() => {
    const frame = createRoundedBoxGeo(0.7, 0.92, 0.036, 0.05, 0.015);
    const sheet = createRoundedBoxGeo(0.58, 0.78, 0.02, 0.03, 0.008);
    // Fluted seal profile via LatheGeometry
    const sealPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.125, 0.015),
      new THREE.Vector2(0.105, 0.03),
      new THREE.Vector2(0.08, 0.024),
      new THREE.Vector2(0.075, 0.038),
      new THREE.Vector2(0, 0.038),
    ];
    const seal = new THREE.LatheGeometry(sealPts, 28);
    return { frameGeo: frame, sheetGeo: sheet, sealGeo: seal };
  }, []);

  useEffect(() => () => {
    frameGeo.dispose();
    sheetGeo.dispose();
    sealGeo.dispose();
  }, [frameGeo, sheetGeo, sealGeo]);

  return (
    <group rotation={[0.18, 0.42, -0.1]}>
      <mesh geometry={frameGeo} position={[0, 0, -0.02]}>
        <meshStandardMaterial color={NAVY_STEEL} metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh geometry={sheetGeo} position={[0.02, 0.02, 0.018]}>
        <meshStandardMaterial map={textures.documentMap} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh geometry={sealGeo} position={[0.16, -0.22, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={GOLD_BRIGHT} metalness={0.95} roughness={0.14} emissive={CHAMPAGNE} emissiveIntensity={0.28} />
      </mesh>
      {/* Backside brushed gold crest trim so rear angles still gleam */}
      <mesh position={[0, 0, -0.044]}>
        <boxGeometry args={[0.48, 0.68, 0.01]} />
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  );
}

/** Sculpted Beveled Metallic Compliance Shield */
function ComplianceShield() {
  const { outerGeo, innerGeo } = useMemo(() => {
    const makeShield = (s: number) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.42 * s);
      sh.lineTo(0.32 * s, 0.3 * s);
      sh.quadraticCurveTo(0.33 * s, -0.08 * s, 0, -0.44 * s);
      sh.quadraticCurveTo(-0.33 * s, -0.08 * s, -0.32 * s, 0.3 * s);
      sh.closePath();
      return sh;
    };
    const outer = new THREE.ExtrudeGeometry(makeShield(1), {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    outer.center();
    const inner = new THREE.ExtrudeGeometry(makeShield(0.82), {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    inner.center();
    return { outerGeo: outer, innerGeo: inner };
  }, []);

  useEffect(() => () => {
    outerGeo.dispose();
    innerGeo.dispose();
  }, [outerGeo, innerGeo]);

  return (
    <group rotation={[-0.1, -0.45, 0.06]}>
      <mesh geometry={outerGeo}>
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.94} roughness={0.16} envMapIntensity={1.6} />
      </mesh>
      <mesh geometry={innerGeo} position={[0, 0, 0.014]}>
        <meshPhysicalMaterial color="#143258" metalness={0.45} roughness={0.15} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      {/* Check crest */}
      <mesh position={[-0.035, -0.015, 0.046]} rotation={[0, 0, -0.7]}>
        <boxGeometry args={[0.11, 0.03, 0.022]} />
        <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.35} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0.05, 0.03, 0.046]} rotation={[0, 0, 0.78]}>
        <boxGeometry args={[0.2, 0.03, 0.022]} />
        <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.35} metalness={0.92} roughness={0.18} />
      </mesh>
    </group>
  );
}

/** Executive Armillary Trade Meridian (International Expansion) */
function TradeMeridian({ animated }: { animated: boolean }) {
  const ring1 = useRef<THREE.Mesh>(null!);
  const ring2 = useRef<THREE.Mesh>(null!);
  const core = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (!animated) return;
    const dt = Math.min(delta, 0.05);
    if (ring1.current) ring1.current.rotation.y += dt * 0.45;
    if (ring2.current) ring2.current.rotation.x -= dt * 0.35;
    if (core.current) core.current.rotation.y -= dt * 0.6;
  });

  return (
    <group>
      <mesh ref={ring1} rotation={[0.45, 0.3, 0]}>
        <torusGeometry args={[0.42, 0.016, 16, 72]} />
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.94} roughness={0.16} emissive={CHAMPAGNE} emissiveIntensity={0.22} />
      </mesh>
      <mesh ref={ring2} rotation={[1.25, -0.4, 0.5]}>
        <torusGeometry args={[0.34, 0.011, 14, 64]} />
        <meshStandardMaterial color="#8BB8EE" metalness={0.85} roughness={0.2} emissive={AZURE_ACCENT} emissiveIntensity={0.28} />
      </mesh>
      <mesh rotation={[0.1, 0.8, 1.1]}>
        <torusGeometry args={[0.26, 0.008, 12, 48]} />
        <meshStandardMaterial color={IVORY} metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh ref={core}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshPhysicalMaterial
          color={GOLD_BRIGHT}
          metalness={0.9}
          roughness={0.12}
          clearcoat={1}
          emissive={CHAMPAGNE}
          emissiveIntensity={0.45}
        />
      </mesh>
    </group>
  );
}

/** Digital Commerce: Beveled Executive Laptop + Floating Smartphone */
function DigitalCommerce({ textures }: { textures: EmpireTextures }) {
  const { baseGeo, lidGeo, phoneGeo } = useMemo(() => {
    const base = createRoundedBoxGeo(0.68, 0.032, 0.46, 0.03, 0.008);
    const lid = createRoundedBoxGeo(0.68, 0.44, 0.024, 0.03, 0.008);
    const phone = createRoundedBoxGeo(0.22, 0.4, 0.024, 0.03, 0.008);
    return { baseGeo: base, lidGeo: lid, phoneGeo: phone };
  }, []);

  useEffect(() => () => {
    baseGeo.dispose();
    lidGeo.dispose();
    phoneGeo.dispose();
  }, [baseGeo, lidGeo, phoneGeo]);

  return (
    <group rotation={[0.18, -0.42, 0.05]}>
      {/* Laptop Base */}
      <mesh geometry={baseGeo} position={[0, -0.18, 0.14]}>
        <meshStandardMaterial color="#183254" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Keyboard depression */}
      <mesh position={[0, -0.158, 0.11]}>
        <boxGeometry args={[0.56, 0.008, 0.24]} />
        <meshStandardMaterial color="#091526" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Hinged Display Lid */}
      <group position={[0, 0.02, -0.09]} rotation={[-0.22, 0, 0]}>
        <mesh geometry={lidGeo}>
          <meshStandardMaterial color="#183254" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.6, 0.36]} />
          <meshStandardMaterial
            map={textures.screenMap}
            emissive="#FFFFFF"
            emissiveMap={textures.screenMap}
            emissiveIntensity={0.85}
            roughness={0.18}
          />
        </mesh>
      </group>
      {/* Companion Smartphone */}
      <group position={[0.48, -0.02, 0.22]} rotation={[-0.12, -0.35, 0.08]}>
        <mesh geometry={phoneGeo}>
          <meshStandardMaterial color={CHAMPAGNE} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.18, 0.34]} />
          <meshStandardMaterial
            map={textures.screenMap}
            emissive="#FFFFFF"
            emissiveMap={textures.screenMap}
            emissiveIntensity={0.8}
            roughness={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Foreground & Background Chamfered Prisms for genuine layered depth */
function DepthPrisms({ animated }: { animated: boolean }) {
  const groupRef = useRef<THREE.Group>(null!);
  const prismGeo = useMemo(() => createRoundedBoxGeo(0.16, 0.16, 0.16, 0.03, 0.01), []);
  useEffect(() => () => prismGeo.dispose(), [prismGeo]);

  const items = useMemo(
    () => [
      { pos: [-2.6, 1.3, 1.4] as [number, number, number], rot: [0.4, 0.8, 0.2] as [number, number, number], s: 0.75, gold: true },
      { pos: [2.7, -0.9, 1.5] as [number, number, number], rot: [0.8, 0.3, 0.6] as [number, number, number], s: 0.85, gold: false },
      { pos: [-2.9, -1.2, -1.6] as [number, number, number], rot: [0.2, 0.5, 0.9] as [number, number, number], s: 1.15, gold: false },
      { pos: [2.9, 1.4, -2.0] as [number, number, number], rot: [0.7, 0.2, 0.4] as [number, number, number], s: 1.3, gold: true },
    ],
    [],
  );

  useFrame((state) => {
    if (!animated || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      child.rotation.x += 0.004 * (i % 2 === 0 ? 1 : -1);
      child.rotation.y += 0.005;
      child.position.y = items[i].pos[1] + Math.sin(t * 0.8 + i * 1.4) * 0.16;
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item, i) => (
        <mesh key={i} geometry={prismGeo} position={item.pos} rotation={item.rot} scale={item.s}>
          <meshStandardMaterial
            color={item.gold ? CHAMPAGNE : '#224776'}
            metalness={0.9}
            roughness={0.18}
            emissive={item.gold ? CHAMPAGNE : '#15325B'}
            emissiveIntensity={0.18}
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
}

interface Props {
  config: TierConfig;
  stateRef: React.MutableRefObject<EmpireSceneState>;
  onReady?: () => void;
}

export default function BusinessEmpireScene({ config, stateRef, onReady }: Props) {
  const { gl, scene, camera, size } = useThree();
  const worldRef = useRef<THREE.Group>(null!);
  const skylineWrapRef = useRef<THREE.Group>(null!);
  const charterRef = useRef<THREE.Group>(null!);
  const shieldRef = useRef<THREE.Group>(null!);
  const meridianRef = useRef<THREE.Group>(null!);
  const digitalRef = useRef<THREE.Group>(null!);
  const sweepLightRef = useRef<THREE.PointLight>(null!);
  const readyFiredRef = useRef(false);
  const readyRafRef = useRef<number | null>(null);
  const firstFrameRef = useRef(false);
  const mountTimeRef = useRef<number | null>(null);

  const isAnimated = config.frameloop === 'always';
  const motionScale = config.reducedMotion ? 0.55 : 1;
  const isDesktop = size.width >= 1024;
  const isTablet = size.width >= 768 && size.width < 1024;
  const aspect = size.width / Math.max(1, size.height);

  const textures = useMemo(() => createEmpireTextures(config.textureRes), [config.textureRes]);
  useEffect(() => () => textures.dispose(), [textures]);

  useEffect(() => {
    if (!config.enableEnv) {
      scene.environment = null;
      return;
    }
    const rt = createStudioEnvironment(gl);
    scene.environment = rt.texture;
    return () => {
      scene.environment = null;
      rt.dispose();
    };
  }, [gl, scene, config.enableEnv]);

  useEffect(() => {
    return () => {
      if (readyRafRef.current !== null) cancelAnimationFrame(readyRafRef.current);
    };
  }, []);

  // Initial camera setup for dramatic entry dolly (snap directly to stage if static/demand)
  useEffect(() => {
    if (isAnimated && stateRef.current.stage < 0) {
      camera.position.set(0, 1.35, 9.2);
    }
  }, [camera, isAnimated, stateRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { stage, pointerX, pointerY } = stateRef.current;

    const isFirstFrame = !firstFrameRef.current;
    if (isFirstFrame) {
      firstFrameRef.current = true;
      mountTimeRef.current = stage >= 0 || !isAnimated ? t - 2 : t;
      // Confirm the actual first WebGL render pass completed with a valid drawing buffer before revealing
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
    const introEase = !isAnimated || stage >= 0 ? 1 : Math.min(1, elapsedSinceMount / 1.8);
    const snap = !isAnimated || (isFirstFrame && stage >= 0);
    const step = (curr: number, target: number, lambda: number) =>
      snap ? target : THREE.MathUtils.damp(curr, target, lambda, dt);

    // Target camera & world composition per stage (-1=Hero, 0..6=Chapters 1..7, 7=Final CTA)
    let targetWorldX = 0;
    let targetWorldY = isDesktop ? -0.15 : -0.1;
    let targetWorldRotY = isAnimated ? Math.sin(t * 0.22) * 0.16 : 0.12;
    let targetCamX = 0;
    let targetCamY = 0.22;
    let targetCamZ = isDesktop ? 6.8 : isTablet ? 7.6 : 8.8;

    if (stage >= 0 && stage <= 6) {
      // 7-Chapter Journey: shift cluster cleanly into right open space without clipping right or vertical edges
      targetWorldX = isDesktop ? Math.min(1.42, Math.max(1.05, aspect * 0.82)) : 0;
      targetWorldY = isDesktop ? -0.14 : 0.05;
      targetCamZ = isDesktop ? 6.85 : isTablet ? 8.0 : 9.0;

      // Keep world within a clean showcase arc so rear faces never block the foreground
      const stageAngles = [
        0.12,   // 01 Business Creation — Skyline frontal
        0.18,   // 02 Company & Firm Registration — Charter Dossier forward
        -0.38,  // 03 Taxation & Financial Compliance — Growth Bars & Ledger
        -0.18,  // 04 Licences & Permits — Compliance Shield forward
        0.24,   // 05 International Expansion — Trade Meridian forward
        -0.16,  // 06 Digital Commerce — Laptop & Smartphone forward
        0.04,   // 07 Expert Consultation — Full Balanced Empire
      ];
      const stageCamY = [0.34, 0.24, 0.18, 0.28, 0.4, 0.2, 0.28];
      targetWorldRotY = stageAngles[stage] + (isAnimated ? Math.sin(t * 0.35) * 0.06 : 0);
      targetCamY = stageCamY[stage];
    } else if (stage === 7) {
      // Final CTA wide low-angle heroic vista
      targetWorldX = 0;
      targetWorldY = -0.22;
      targetCamY = -0.08;
      targetCamZ = isDesktop ? 6.6 : isTablet ? 7.9 : 8.8;
      targetWorldRotY = isAnimated ? Math.sin(t * 0.3) * 0.28 : 0.16;
    }

    // Apply pointer parallax (subtle & smooth on desktop)
    const pX = isAnimated ? pointerX * (isDesktop ? 0.36 : 0.15) * motionScale : 0;
    const pY = isAnimated ? pointerY * (isDesktop ? 0.22 : 0.1) * motionScale : 0;

    // Intro push-in blend
    const startZ = 9.2;
    const desiredCamZ = THREE.MathUtils.lerp(startZ, targetCamZ, 1 - Math.pow(1 - introEase, 3));

    camera.position.x = step(camera.position.x, targetCamX + pX * 0.6, 3.8);
    camera.position.y = step(camera.position.y, targetCamY - pY * 0.4, 3.8);
    camera.position.z = step(camera.position.z, desiredCamZ, 3.8);
    camera.lookAt(targetWorldX * 0.18, targetWorldY * 0.2, 0);

    if (worldRef.current) {
      worldRef.current.position.x = step(worldRef.current.position.x, targetWorldX, 3.5);
      worldRef.current.position.y = step(
        worldRef.current.position.y,
        targetWorldY + (isAnimated ? Math.sin(t * 0.7) * 0.04 : 0),
        3.5,
      );
      worldRef.current.rotation.y = step(
        worldRef.current.rotation.y,
        targetWorldRotY + pX * 0.22,
        3.2,
      );
      worldRef.current.rotation.x = step(worldRef.current.rotation.x, -pY * 0.1, 3.5);
    }

    // Individual orbiting satellite animations + balanced foreground spotlighting per active chapter
    if (charterRef.current) {
      const active = stage === 1;
      const recessed = stage === 4 || stage === 5 || stage === 3;
      const targetX = active ? -0.42 : recessed ? -1.68 : -1.46;
      const targetZ = active ? 1.24 : recessed ? -0.58 : 0.52;
      const targetY = (active ? 0.34 : 0.56) + (isAnimated ? Math.sin(t * 0.9 + 0.5) * 0.07 : 0);
      charterRef.current.position.x = step(charterRef.current.position.x, targetX, 4.5);
      charterRef.current.position.y = step(charterRef.current.position.y, targetY, 4.5);
      charterRef.current.position.z = step(charterRef.current.position.z, targetZ, 4.5);
      charterRef.current.rotation.y = (active ? 0.02 : 0.35) + (isAnimated ? Math.sin(t * 0.45) * 0.1 : 0);
      const s = active ? 1.12 : recessed ? 0.8 : 0.88;
      charterRef.current.scale.setScalar(step(charterRef.current.scale.x, s, 4.5));
    }
    if (shieldRef.current) {
      const active = stage === 3;
      const recessed = stage === 1 || stage === 5;
      const targetX = active ? 0.4 : recessed ? 1.68 : 1.44;
      const targetZ = active ? 1.24 : recessed ? -0.5 : 0.58;
      const targetY = (active ? 0.32 : 0.34) + (isAnimated ? Math.sin(t * 1.05 + 2.1) * 0.07 : 0);
      shieldRef.current.position.x = step(shieldRef.current.position.x, targetX, 4.5);
      shieldRef.current.position.y = step(shieldRef.current.position.y, targetY, 4.5);
      shieldRef.current.position.z = step(shieldRef.current.position.z, targetZ, 4.5);
      shieldRef.current.rotation.y = (active ? -0.02 : -0.35) + (isAnimated ? Math.cos(t * 0.5) * 0.1 : 0);
      const s = active ? 1.14 : recessed ? 0.82 : 0.9;
      shieldRef.current.scale.setScalar(step(shieldRef.current.scale.x, s, 4.5));
    }
    if (meridianRef.current) {
      const active = stage === 4;
      const recessed = stage === 5 || stage === 1 || stage === 3;
      const targetX = active ? -0.32 : -1.26;
      const targetZ = active ? 1.24 : recessed ? -1.05 : -0.78;
      const targetY = (active ? 0.5 : 0.98) + (isAnimated ? Math.sin(t * 0.8 + 3.4) * 0.06 : 0);
      meridianRef.current.position.x = step(meridianRef.current.position.x, targetX, 4.5);
      meridianRef.current.position.y = step(meridianRef.current.position.y, targetY, 4.5);
      meridianRef.current.position.z = step(meridianRef.current.position.z, targetZ, 4.5);
      const s = active ? 1.16 : recessed ? 0.82 : 0.88;
      meridianRef.current.scale.setScalar(step(meridianRef.current.scale.x, s, 4.5));
    }
    if (digitalRef.current) {
      const active = stage === 5;
      const targetX = active ? 0.24 : 1.28;
      const targetZ = active ? 1.32 : -0.72;
      const targetY = (active ? 0.26 : -0.38) + (isAnimated ? Math.sin(t * 0.95 + 4.7) * 0.06 : 0);
      digitalRef.current.position.x = step(digitalRef.current.position.x, targetX, 4.5);
      digitalRef.current.position.y = step(digitalRef.current.position.y, targetY, 4.5);
      digitalRef.current.position.z = step(digitalRef.current.position.z, targetZ, 4.5);
      digitalRef.current.rotation.y = (active ? 0.08 : -0.4) + (isAnimated ? Math.sin(t * 0.35) * 0.1 : 0);
      const s = active ? 1.16 : 0.88;
      digitalRef.current.scale.setScalar(step(digitalRef.current.scale.x, s, 4.5));
    }

    // Sweeping specular spotlight orbiting the Business Empire so metallics visibly glint
    if (sweepLightRef.current && isAnimated) {
      sweepLightRef.current.position.set(Math.cos(t * 0.65) * 4.2, 2.2 + Math.sin(t * 0.4) * 0.8, Math.sin(t * 0.65) * 4.2);
    }
  });

  const worldScale = isDesktop ? 0.9 : isTablet ? 0.8 : 0.66;

  return (
    <>
      <ambientLight intensity={0.42} color="#B8D2F0" />
      <directionalLight position={[5, 6, 5]} intensity={1.9} color="#FFF1D0" />
      <directionalLight position={[-6, 2, -4]} intensity={1.05} color="#4B88DF" />
      <directionalLight position={[0, -4, 3]} intensity={0.65} color="#C9A66B" />
      <pointLight ref={sweepLightRef} position={[3.5, 2.4, 3.5]} intensity={1.55} color="#FFE4AC" distance={14} />

      <group ref={worldRef} scale={worldScale}>
        {/* Architectural Backdrop Meridian Halo */}
        <mesh position={[0, 0.25, -0.4]} rotation={[0.18, 0, 0]}>
          <torusGeometry args={[2.15, 0.008, 12, 120]} />
          <meshStandardMaterial color={CHAMPAGNE} metalness={0.9} roughness={0.22} transparent opacity={0.42} />
        </mesh>
        <mesh position={[0, 0.25, -0.4]} rotation={[1.45, 0.3, 0]}>
          <torusGeometry args={[2.45, 0.005, 10, 120]} />
          <meshStandardMaterial color="#73A8E8" metalness={0.8} roughness={0.25} transparent opacity={0.28} />
        </mesh>

        {/* Centerpiece: Corporate Empire Skyline + Plinth */}
        <group ref={skylineWrapRef}>
          <CorporateSkyline textures={textures} animated={isAnimated} />
        </group>

        {/* Tax & Financial Growth Trajectory */}
        <GrowthTrajectory animated={isAnimated} />

        {/* Stage 02 Satellite: Charter & Tax Dossier */}
        <group ref={charterRef} position={[-1.58, 0.62, 0.58]}>
          <CharterDossier textures={textures} />
        </group>

        {/* Stage 04 Satellite: Metallic Compliance Shield */}
        <group ref={shieldRef} position={[1.55, 0.35, 0.65]}>
          <ComplianceShield />
        </group>

        {/* Stage 05 Satellite: International Trade Meridian */}
        <group ref={meridianRef} position={[-1.25, 1.25, -0.85]}>
          <TradeMeridian animated={isAnimated} />
        </group>

        {/* Stage 06 Satellite: Digital Commerce & Devices */}
        <group ref={digitalRef} position={[1.38, -0.45, -0.78]}>
          <DigitalCommerce textures={textures} />
        </group>
      </group>

      {config.enableArtifacts && <DepthPrisms animated={isAnimated} />}
      {config.enableSparkles && <DepthParticles count={config.pointsCount} enabled={isAnimated} />}
    </>
  );
}
