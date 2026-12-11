import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { TierConfig } from '../../lib/tier';

const CHAMPAGNE = '#C9A66B';
const NAVY = '#10243E';
const ROYAL = '#1B3654';

function latLonToVec3(lat: number, lon: number, r: number): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return [
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  ];
}

function Arc({ config, index }: { config: TierConfig; index: number }) {
  const curve = useMemo(() => {
    const pairs: [ [number, number], [number, number] ][] = [
      [[28, 77], [51, 4]],    // India → Europe
      [[19, 73], [1, 103]],   // Mumbai → Singapore
      [[13, 80], [25, 55]],   // Chennai → UAE
      [[22, 88], [35, 139]],  // Kolkata → Japan
      [[28, 77], [37, -122]], // India → US West
      [[19, 73], [-33, 151]], // Mumbai → Sydney
      [[13, 80], [40, -74]],  // Chennai → US East
    ];
    const [a, b] = pairs[index % pairs.length];
    const start = new THREE.Vector3(...latLonToVec3(a[0], a[1], 1.02));
    const end = new THREE.Vector3(...latLonToVec3(b[0], b[1], 1.02));
    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1.45);
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [index]);

  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.006, 6, false), [curve]);

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial color={CHAMPAGNE} transparent opacity={0.75} />
    </mesh>
  );
}

function Graticule({ segments }: { segments: [number, number] }) {
  const groupRef = useRef<THREE.Group>(null!);
  const lineGeometries = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    const R = 1.005;
    for (let lat = -60; lat <= 60; lat += 20) {
      const pts: THREE.Vector3[] = [];
      for (let lon = -180; lon <= 180; lon += 6) {
        pts.push(new THREE.Vector3(...latLonToVec3(lat, lon, R)));
      }
      geos.push(new THREE.BufferGeometry().setFromPoints(pts));
    }
    for (let lon = -180; lon < 180; lon += 20) {
      const pts: THREE.Vector3[] = [];
      for (let lat = -85; lat <= 85; lat += 6) {
        pts.push(new THREE.Vector3(...latLonToVec3(lat, lon, R)));
      }
      geos.push(new THREE.BufferGeometry().setFromPoints(pts));
    }
    void segments;
    return geos;
  }, [segments]);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.02;
  });

  return (
    <group ref={groupRef}>
      {lineGeometries.map((geo, i) => (
        <line key={i} geometry={geo}>
          <lineBasicMaterial color="#7FA6C9" transparent opacity={0.18} />
        </line>
      ))}
    </group>
  );
}

interface GlobeProps { config: TierConfig; progress: number }

export default function AtlasGlobe({ config, progress }: GlobeProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);

  const points = useMemo(() => {
    if (config.pointsCount === 0) return null;
    const arr = new Float32Array(config.pointsCount * 3);
    const R = 1.01;
    for (let i = 0; i < config.pointsCount; i++) {
      // Bias points toward land-ish latitudes for a refined look
      const lat = (Math.random() - 0.5) * 130;
      const lon = Math.random() * 360 - 180;
      const [x, y, z] = latLonToVec3(lat, lon, R);
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return geo;
  }, [config.pointsCount]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    // Scroll progress: gentle extra rotation + ring emphasis
    groupRef.current.rotation.y += delta * 0.05 + progress * 0.002;
    groupRef.current.position.y = Math.sin(t * 0.4) * (config.enableFloat ? 0.04 : 0.01);
    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.6 + progress * 1.2;
    }
  });

  const globe = (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1, config.sphereSegments[0], config.sphereSegments[1]]} />
        <meshStandardMaterial
          color={NAVY}
          roughness={0.35}
          metalness={0.55}
          emissive={ROYAL}
          emissiveIntensity={0.08}
        />
      </mesh>
      <Graticule segments={config.sphereSegments} />
      {points && (
        <points geometry={points}>
          <pointsMaterial color={CHAMPAGNE} size={0.014} sizeAttenuation transparent opacity={0.9} />
        </points>
      )}
      {Array.from({ length: config.arcs }).map((_, i) => (
        <Arc key={i} config={config} index={i} />
      ))}
      {/* Orbital ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0, 0.35]}>
        <torusGeometry args={[1.45, 0.008, 8, 120]} />
        <meshStandardMaterial color={CHAMPAGNE} roughness={0.25} metalness={0.85} emissive={CHAMPAGNE} emissiveIntensity={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2.1, 0.4, 0]}>
        <torusGeometry args={[1.32, 0.004, 8, 120]} />
        <meshBasicMaterial color="#8FB4D6" transparent opacity={0.35} />
      </mesh>
    </group>
  );

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 3, 4]} intensity={1.4} color="#FFF3D6" />
      <directionalLight position={[-4, -2, -3]} intensity={0.5} color="#7FA6FF" />
      <pointLight position={[0, 0, 3]} intensity={0.4} color={CHAMPAGNE} />
      {config.enableFloat ? <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.25}>{globe}</Float> : globe}
      {config.enableSparkles && (
        <Sparkles count={70} scale={[6, 4, 2]} size={2.2} speed={0.25} color={CHAMPAGNE} opacity={0.5} />
      )}
      {/* Floating abstract document forms */}
      {config.tier !== 'LOW' && config.tier !== 'FALLBACK' && (
        <>
          <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.6}>
            <mesh position={[-1.7, 0.7, -0.6]} rotation={[0.2, 0.6, 0.1]}>
              <boxGeometry args={[0.5, 0.68, 0.03]} />
              <meshStandardMaterial color="#F7F5EF" roughness={0.6} metalness={0.1} />
            </mesh>
          </Float>
          <Float speed={1.8} rotationIntensity={0.5} floatIntensity={0.5}>
            <mesh position={[1.8, -0.8, -0.8]} rotation={[-0.15, -0.5, 0.2]}>
              <boxGeometry args={[0.46, 0.62, 0.03]} />
              <meshStandardMaterial color="#E9DFC8" roughness={0.55} metalness={0.15} />
            </mesh>
          </Float>
          {config.tier === 'ULTRA' && (
            <Float speed={1.3} rotationIntensity={0.3} floatIntensity={0.7}>
              <mesh position={[-1.4, -1.0, -1]}>
                <octahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial color={CHAMPAGNE} roughness={0.2} metalness={0.9} emissive={CHAMPAGNE} emissiveIntensity={0.25} />
              </mesh>
            </Float>
          )}
        </>
      )}
    </>
  );
}
