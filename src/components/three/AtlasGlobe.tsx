import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { TierConfig } from '../../lib/tier';
import { ARC_CONNECTIONS, GLOBAL_HUBS } from './worldData';
import { createGlobeTextures } from './globeTextures';
import { createStudioEnvironment } from './studioEnv';

const CHAMPAGNE = '#C9A66B';
const GOLD_BRIGHT = '#E6C687';
const ROYAL = '#132A4A';
const IVORY = '#F7F5EF';
const SLATE_INK = '#233B59';

function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

interface FloatProps {
  children: React.ReactNode;
  speed?: number;
  rotationIntensity?: number;
  floatIntensity?: number;
  floatingRange?: [number, number];
  enabled?: boolean;
}

function Float({
  children,
  speed = 1,
  rotationIntensity = 1,
  floatIntensity = 1,
  floatingRange = [-0.08, 0.08],
  enabled = true,
}: FloatProps) {
  const ref = useRef<THREE.Group>(null!);
  const offset = useRef(Math.random() * 1000);

  useFrame((state) => {
    if (!enabled || speed === 0 || !ref.current) return;
    const t = offset.current + state.clock.elapsedTime;
    ref.current.rotation.x = (Math.cos((t / 4) * speed) / 10) * rotationIntensity;
    ref.current.rotation.y = (Math.sin((t / 4) * speed) / 10) * rotationIntensity;
    ref.current.rotation.z = (Math.sin((t / 4) * speed) / 22) * rotationIntensity;
    const rawY = Math.sin((t / 4) * speed) / 10;
    ref.current.position.y =
      THREE.MathUtils.mapLinear(rawY, -0.1, 0.1, floatingRange[0], floatingRange[1]) * floatIntensity;
    ref.current.updateMatrix();
  });

  return (
    <group ref={ref} matrixAutoUpdate={!enabled}>
      {children}
    </group>
  );
}

function DepthParticles({ count, enabled }: { count: number; enabled: boolean }) {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spread across foreground & deep background for clear 3D parallax
      const radius = 2.2 + Math.random() * 3.8;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 3.8;
      positions[i * 3] = Math.cos(angle) * radius * 1.15;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.7 - 0.8;
      sizes[i] = 0.6 + Math.random() * 1.6;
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
          pos.y += sin(uTime * 0.35 + aPhase) * 0.08;
          pos.x += cos(uTime * 0.25 + aPhase) * 0.05;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(aSize * 18.0 * uPixelRatio / max(0.5, -mv.z), 1.5, 18.0);
          vAlpha = 0.35 + 0.35 * sin(uTime * 0.8 + aPhase);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float mask = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(uColor, mask * mask * vAlpha * 0.65);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (!enabled) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = state.viewport.dpr;
  });

  return <points geometry={geometry} material={material} />;
}

function AtmosphereHalo({ radius }: { radius: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uAzure: { value: new THREE.Color('#4B88DC') },
          uGold: { value: new THREE.Color(CHAMPAGNE) },
        },
        side: THREE.BackSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            vNormalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uAzure;
          uniform vec3 uGold;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            vec3 viewDir = normalize(vViewPos);
            float rim = pow(clamp(0.76 - dot(vNormalView, -viewDir), 0.0, 1.0), 2.5);
            float warmBias = clamp(vNormalView.x * 0.4 + vNormalView.y * 0.4 + 0.35, 0.0, 1.0);
            vec3 col = mix(uAzure, uGold, warmBias * 0.45);
            gl_FragColor = vec4(col, rim * 0.74);
          }
        `,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[radius, 48, 48]} />
    </mesh>
  );
}

function GraticuleCage({ radius }: { radius: number }) {
  const geometry = useMemo(() => {
    const positions: number[] = [];
    for (let lat = -60; lat <= 60; lat += 20) {
      for (let lon = -180; lon < 180; lon += 6) {
        const a = latLonToVec3(lat, lon, radius);
        const b = latLonToVec3(lat, lon + 6, radius);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    for (let lon = -180; lon < 180; lon += 20) {
      for (let lat = -84; lat < 84; lat += 6) {
        const a = latLonToVec3(lat, lon, radius);
        const b = latLonToVec3(lat + 6, lon, radius);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#7BA7D4" transparent opacity={0.14} />
    </lineSegments>
  );
}

function HubBeacons({ radius }: { radius: number }) {
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const items = useMemo(() => {
    return GLOBAL_HUBS.map((hub) => {
      const pos = latLonToVec3(hub.lat, hub.lon, radius);
      const normal = pos.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
      return { hub, pos, quat };
    });
  }, [radius, up]);

  return (
    <group>
      {items.map(({ hub, pos, quat }) => {
        const h = hub.primary ? 0.065 : 0.036;
        return (
          <group key={hub.name} position={pos} quaternion={quat}>
            {/* Surface halo ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
              <ringGeometry args={[hub.primary ? 0.018 : 0.012, hub.primary ? 0.032 : 0.02, 24]} />
              <meshBasicMaterial color={GOLD_BRIGHT} transparent opacity={hub.primary ? 0.78 : 0.45} side={THREE.DoubleSide} />
            </mesh>
            {/* Elevated beacon spire */}
            <mesh position={[0, h * 0.5, 0]}>
              <cylinderGeometry args={[0.003, 0.007, h, 8]} />
              <meshStandardMaterial
                color={GOLD_BRIGHT}
                emissive={CHAMPAGNE}
                emissiveIntensity={hub.primary ? 1.1 : 0.5}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
            {/* Beacon crown */}
            <mesh position={[0, h, 0]}>
              <sphereGeometry args={[hub.primary ? 0.014 : 0.009, 12, 12]} />
              <meshStandardMaterial
                color="#FFF2D1"
                emissive={GOLD_BRIGHT}
                emissiveIntensity={hub.primary ? 1.6 : 0.9}
                metalness={0.4}
                roughness={0.15}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function ConnectionArc({
  pairIndex,
  radius,
  animate,
}: {
  pairIndex: number;
  radius: number;
  animate: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null!);
  const [aIdx, bIdx] = ARC_CONNECTIONS[pairIndex % ARC_CONNECTIONS.length];
  const hubA = GLOBAL_HUBS[aIdx];
  const hubB = GLOBAL_HUBS[bIdx];

  const { curve, geometry } = useMemo(() => {
    const start = latLonToVec3(hubA.lat, hubA.lon, radius + 0.01);
    const end = latLonToVec3(hubB.lat, hubB.lon, radius + 0.01);
    const dist = start.distanceTo(end);
    const arcHeight = radius + 0.14 + dist * 0.24;
    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(arcHeight);
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    const g = new THREE.TubeGeometry(c, 52, 0.0075, 8, false);
    return { curve: c, geometry: g };
  }, [hubA, hubB, radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (!animate || !pulseRef.current) return;
    const u = (state.clock.elapsedTime * 0.22 + pairIndex * 0.17) % 1;
    curve.getPointAt(u, pulseRef.current.position);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={CHAMPAGNE}
          emissive={CHAMPAGNE}
          emissiveIntensity={0.45}
          metalness={0.75}
          roughness={0.25}
          transparent
          opacity={0.76}
        />
      </mesh>
      <mesh ref={pulseRef} position={curve.getPointAt((pairIndex * 0.17) % 1)}>
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshBasicMaterial color="#FFF4D8" />
      </mesh>
    </group>
  );
}

function ChronographTickRing({ radius, count = 72 }: { radius: number; count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const major = i % 6 === 0;
      dummy.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(major ? 1.8 : 1, major ? 1.6 : 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [radius, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.022, 0.008, 0.006]} />
      <meshStandardMaterial
        color={GOLD_BRIGHT}
        emissive={CHAMPAGNE}
        emissiveIntensity={0.35}
        metalness={0.9}
        roughness={0.2}
      />
    </instancedMesh>
  );
}

/** Sculpted 3D Tax & Compliance Dossier with bevelled slate backing, ivory ledger & gold seal */
function ComplianceDossierArtifact() {
  return (
    <group rotation={[0.24, 0.52, -0.12]}>
      {/* Dark metallic slate backing */}
      <mesh position={[0, 0, -0.028]}>
        <boxGeometry args={[0.56, 0.72, 0.036]} />
        <meshStandardMaterial color="#0D2038" metalness={0.72} roughness={0.26} />
      </mesh>
      {/* Brushed champagne gold outer frame */}
      <mesh position={[0, 0, -0.042]}>
        <boxGeometry args={[0.6, 0.76, 0.016]} />
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Floating warm ivory ledger sheet */}
      <mesh position={[0.022, 0.018, 0.014]}>
        <boxGeometry args={[0.48, 0.64, 0.02]} />
        <meshStandardMaterial color={IVORY} roughness={0.5} metalness={0.06} />
      </mesh>
      {/* Gold header bar */}
      <mesh position={[-0.015, 0.22, 0.03]}>
        <boxGeometry args={[0.32, 0.045, 0.014]} />
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Ruled ledger lines */}
      {[0.1, 0.01, -0.08, -0.17].map((y, idx) => (
        <mesh key={idx} position={[-0.025 + (idx % 2) * 0.02, y, 0.03]}>
          <boxGeometry args={[idx === 3 ? 0.22 : 0.34, 0.022, 0.01]} />
          <meshStandardMaterial color={SLATE_INK} roughness={0.45} metalness={0.2} />
        </mesh>
      ))}
      {/* Embossed circular compliance seal */}
      <mesh position={[0.135, -0.19, 0.038]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.068, 0.068, 0.022, 28]} />
        <meshStandardMaterial
          color={GOLD_BRIGHT}
          emissive={CHAMPAGNE}
          emissiveIntensity={0.22}
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
}

/** Precision Gold Charter Coin / Seal Node in upper-right orbital depth */
function CharterSealArtifact() {
  return (
    <group rotation={[0.42, -0.58, 0.24]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.038, 36]} />
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.18} envMapIntensity={1.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.005]}>
        <cylinderGeometry args={[0.145, 0.145, 0.044, 32]} />
        <meshStandardMaterial
          color="#1B3E6B"
          emissive="#10294A"
          emissiveIntensity={0.45}
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.165, 0.012, 12, 48]} />
        <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.3} metalness={0.94} roughness={0.16} />
      </mesh>
      <mesh position={[0, 0, 0.03]} rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.062, 0]} />
        <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.38} metalness={0.92} roughness={0.18} />
      </mesh>
    </group>
  );
}

/** Extruded 3D Beveled Shield symbolizing regulatory & trademark protection */
function ComplianceShieldArtifact() {
  const { outerGeo, innerGeo } = useMemo(() => {
    const makeShieldShape = (s: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.34 * s);
      shape.lineTo(0.25 * s, 0.24 * s);
      shape.quadraticCurveTo(0.26 * s, -0.08 * s, 0, -0.34 * s);
      shape.quadraticCurveTo(-0.26 * s, -0.08 * s, -0.25 * s, 0.24 * s);
      shape.closePath();
      return shape;
    };

    const outer = new THREE.ExtrudeGeometry(makeShieldShape(1), {
      depth: 0.028,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    });
    outer.center();

    const inner = new THREE.ExtrudeGeometry(makeShieldShape(0.84), {
      depth: 0.032,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    });
    inner.center();

    return { outerGeo: outer, innerGeo: inner };
  }, []);

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      innerGeo.dispose();
    };
  }, [outerGeo, innerGeo]);

  return (
    <group rotation={[-0.12, -0.42, 0.08]}>
      <mesh geometry={outerGeo}>
        <meshStandardMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.18} envMapIntensity={1.5} />
      </mesh>
      <mesh geometry={innerGeo} position={[0, 0, 0.012]}>
        <meshStandardMaterial
          color="#1B3E6B"
          emissive="#10294A"
          emissiveIntensity={0.45}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>
      {/* Check emblem */}
      <mesh position={[-0.03, -0.01, 0.036]} rotation={[0, 0, -0.7]}>
        <boxGeometry args={[0.09, 0.024, 0.016]} />
        <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.3} metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.04, 0.025, 0.036]} rotation={[0, 0, 0.78]}>
        <boxGeometry args={[0.16, 0.024, 0.016]} />
        <meshStandardMaterial color={GOLD_BRIGHT} emissive={CHAMPAGNE} emissiveIntensity={0.3} metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

/** Stepped architectural business monolith cluster (incorporation & growth) */
function BusinessMonolithArtifact() {
  return (
    <group rotation={[0.14, 0.55, -0.05]}>
      {[
        { x: -0.09, h: 0.34, w: 0.11 },
        { x: 0.02, h: 0.48, w: 0.12 },
        { x: 0.13, h: 0.26, w: 0.1 },
      ].map((b, idx) => (
        <group key={idx} position={[b.x, b.h * 0.5 - 0.18, idx * 0.03]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#122B4B" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0, b.h * 0.5 + 0.008, 0]}>
            <boxGeometry args={[b.w * 1.06, 0.014, b.w * 1.06]} />
            <meshStandardMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {/* Plinth */}
      <mesh position={[0.02, -0.195, 0.03]}>
        <boxGeometry args={[0.42, 0.026, 0.24]} />
        <meshStandardMaterial color="#0B192C" metalness={0.75} roughness={0.3} />
      </mesh>
    </group>
  );
}

interface GlobeProps {
  config: TierConfig;
  progress: number;
  onReady?: () => void;
}

export default function AtlasGlobe({ config, progress, onReady }: GlobeProps) {
  const { gl, scene, size, pointer } = useThree();
  const clusterRef = useRef<THREE.Group>(null!);
  const earthSpinRef = useRef<THREE.Group>(null!);
  const gyroRingRef = useRef<THREE.Mesh>(null!);
  const tickRingRef = useRef<THREE.Group>(null!);
  const sat1Ref = useRef<THREE.Mesh>(null!);
  const sat2Ref = useRef<THREE.Mesh>(null!);
  const readyFiredRef = useRef(false);

  const isAnimated = !config.reducedMotion && config.frameloop === 'always';
  const isDesktop = size.width >= 768;
  const aspect = size.width / Math.max(1, size.height);

  const textures = useMemo(() => createGlobeTextures(config.textureRes), [config.textureRes]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  // Procedural studio environment for crisp metallic reflections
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

  // Fire onReady once scene mounts and paints
  useFrame(() => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady?.();
    }
  });

  // Base layout framing: desktop keeps clear margin from headline on left and viewport edge on right
  const baseX = isDesktop ? Math.min(1.16, Math.max(0.92, aspect * 0.66)) : 0;
  const baseY = isDesktop ? -0.02 : 0.02;
  const clusterScale = isDesktop ? 0.92 : Math.min(0.78, Math.max(0.64, aspect * 0.54));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (clusterRef.current) {
      const targetRotY = isAnimated && isDesktop ? pointer.x * 0.14 : 0;
      const targetRotX = isAnimated && isDesktop ? -pointer.y * 0.09 : 0;
      clusterRef.current.rotation.y = THREE.MathUtils.damp(clusterRef.current.rotation.y, targetRotY, 4, dt);
      clusterRef.current.rotation.x = THREE.MathUtils.damp(clusterRef.current.rotation.x, targetRotX, 4, dt);
      clusterRef.current.position.y = THREE.MathUtils.damp(
        clusterRef.current.position.y,
        baseY + (isAnimated ? Math.sin(t * 0.55) * 0.04 : 0) + progress * 0.12,
        4,
        dt,
      );
    }

    if (earthSpinRef.current) {
      if (isAnimated) {
        earthSpinRef.current.rotation.y += dt * 0.065;
      }
      // Subtle scroll response
      earthSpinRef.current.rotation.z = -0.08 + progress * 0.08;
    }

    if (tickRingRef.current && isAnimated) {
      tickRingRef.current.rotation.y -= dt * 0.08;
    }

    if (gyroRingRef.current) {
      const mat = gyroRingRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.35 + progress * 0.6;
    }

    if (sat1Ref.current && isAnimated) {
      const a1 = t * 0.42;
      sat1Ref.current.position.set(Math.cos(a1) * 1.52, 0, Math.sin(a1) * 1.52);
    }
    if (sat2Ref.current && isAnimated) {
      const a2 = -t * 0.28 + 1.8;
      sat2Ref.current.position.set(Math.cos(a2) * 1.76, 0, Math.sin(a2) * 1.76);
    }
  });

  const GLOBE_R = 1.04;

  return (
    <>
      {/* Studio key + rim + fill lighting */}
      <ambientLight intensity={0.46} color="#B8D0EE" />
      <directionalLight position={[4.5, 3.5, 4.5]} intensity={1.65} color="#FFF1D4" />
      <directionalLight position={[-5, -1.5, -3]} intensity={0.95} color="#5895EA" />
      <directionalLight position={[4, 1.8, -3.5]} intensity={1.15} color="#82B4F5" />
      <pointLight position={[1.1, 0.1, 3.8]} intensity={0.7} color="#E6C78A" distance={10} />

      <group ref={clusterRef} position={[baseX, baseY, 0]} scale={clusterScale}>
        {/* Primary Earth Globe Assembly (initial rotation frames India + Eurasia + Middle East forward) */}
        <group ref={earthSpinRef} rotation={[0.22, 3.22, -0.08]}>
          <mesh>
            <sphereGeometry args={[GLOBE_R, config.sphereSegments[0], config.sphereSegments[1]]} />
            <meshStandardMaterial
              map={textures.colorMap}
              bumpMap={textures.bumpMap}
              bumpScale={0.048}
              roughnessMap={textures.roughnessMap}
              roughness={0.92}
              metalness={0.42}
              emissive="#FFFFFF"
              emissiveMap={textures.emissiveMap}
              emissiveIntensity={0.72}
              envMapIntensity={1.25}
            />
          </mesh>

          <AtmosphereHalo radius={GLOBE_R * 1.13} />
          <GraticuleCage radius={GLOBE_R + 0.005} />
          <HubBeacons radius={GLOBE_R} />

          {Array.from({ length: config.arcs }).map((_, i) => (
            <ConnectionArc key={i} pairIndex={i} radius={GLOBE_R} animate={isAnimated} />
          ))}
        </group>

        {/* Precision Primary Champagne Gyro Ring + Tick Ring + Satellite */}
        <group rotation={[1.18, 0.26, -0.22]}>
          <mesh ref={gyroRingRef} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.52, 0.011, 16, 160]} />
            <meshStandardMaterial
              color={CHAMPAGNE}
              metalness={0.92}
              roughness={0.2}
              emissive={CHAMPAGNE}
              emissiveIntensity={0.35}
              envMapIntensity={1.5}
            />
          </mesh>
          <group ref={tickRingRef}>
            <ChronographTickRing radius={1.45} />
          </group>
          <mesh ref={sat1Ref} position={[1.52, 0, 0]}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color="#FFF3D4" emissive={GOLD_BRIGHT} emissiveIntensity={1.1} metalness={0.8} roughness={0.15} />
          </mesh>
        </group>

        {/* Secondary Outer Steel-Azure Orbital Ring */}
        <group rotation={[1.82, -0.35, 0.32]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.76, 0.0055, 12, 160]} />
            <meshStandardMaterial color="#7FAAD6" metalness={0.82} roughness={0.25} transparent opacity={0.58} />
          </mesh>
          <mesh ref={sat2Ref} position={[-1.76, 0, 0]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#BFD9F5" emissive="#6BA3E6" emissiveIntensity={0.9} metalness={0.7} roughness={0.2} />
          </mesh>
        </group>

        {/* Sculpted 3D Business, Tax & Compliance Artifacts */}
        {config.enableArtifacts && (
          <>
            <group position={[-1.24, 0.78, 0.45]} scale={0.82}>
              <Float speed={1.25} rotationIntensity={0.2} floatIntensity={0.55} enabled={isAnimated}>
                <ComplianceDossierArtifact />
              </Float>
            </group>

            <group position={[1.02, -0.78, 0.78]} scale={0.86}>
              <Float speed={1.45} rotationIntensity={0.24} floatIntensity={0.6} enabled={isAnimated}>
                <ComplianceShieldArtifact />
              </Float>
            </group>

            <group position={[-1.22, -0.82, -0.2]} scale={0.9}>
              <Float speed={1.1} rotationIntensity={0.18} floatIntensity={0.5} enabled={isAnimated}>
                <BusinessMonolithArtifact />
              </Float>
            </group>

            <group position={[1.18, 0.84, -0.16]} scale={0.9}>
              <Float speed={1.35} rotationIntensity={0.22} floatIntensity={0.5} enabled={isAnimated}>
                <CharterSealArtifact />
              </Float>
            </group>
          </>
        )}
      </group>

      {config.enableSparkles && <DepthParticles count={config.pointsCount} enabled={isAnimated} />}
    </>
  );
}
