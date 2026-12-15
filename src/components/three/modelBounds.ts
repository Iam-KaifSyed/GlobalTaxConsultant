import * as THREE from 'three';

export interface NormalizedModelMetrics {
  /** Uniform scale applied to the inner model group */
  scale: number;
  /** Enclosing 3D bounding radius around origin (0,0,0) after normalization */
  fittedRadius: number;
  /** Fitted inner orbital ring radius with consistent padding */
  innerRingRadius: number;
  /** Fitted outer orbital ring radius preserving ring ratio */
  outerRingRadius: number;
  /** Number of meshes measured (used to detect async child mounts like globe/orbit) */
  meshCount: number;
}

const _mat = new THREE.Matrix4();
const _box = new THREE.Box3();
const _corner = new THREE.Vector3();

interface MeshBoundsEntry {
  min: THREE.Vector3;
  max: THREE.Vector3;
  matrix: THREE.Matrix4;
}

function collectMeshEntries(
  node: THREE.Object3D,
  parentMat: THREE.Matrix4,
  out: MeshBoundsEntry[],
) {
  node.updateMatrix();
  const mat = parentMat.clone().multiply(node.matrix);

  if ((node as THREE.InstancedMesh).isInstancedMesh) {
    const inst = node as THREE.InstancedMesh;
    if (!inst.boundingBox) inst.computeBoundingBox();
    if (inst.boundingBox && !inst.boundingBox.isEmpty()) {
      out.push({
        min: inst.boundingBox.min.clone(),
        max: inst.boundingBox.max.clone(),
        matrix: mat,
      });
    }
  } else if ((node as THREE.Mesh).isMesh) {
    const mesh = node as THREE.Mesh;
    if (mesh.geometry) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox && !mesh.geometry.boundingBox.isEmpty()) {
        out.push({
          min: mesh.geometry.boundingBox.min.clone(),
          max: mesh.geometry.boundingBox.max.clone(),
          matrix: mat,
        });
      }
    }
  }

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (!child.visible) continue;
    collectMeshEntries(child, mat, out);
  }
}

/**
 * Measures all descendant meshes in `normGroup` local space (independent of any ancestor transforms),
 * centers `normGroup` around its geometric bounding-box center at (0, 0, 0), and scales it uniformly
 * so its enclosing 3D radius matches `targetRadius`. Returns fitted orbital ring radii with consistent padding.
 */
export function normalizeModelByBounds(
  normGroup: THREE.Group,
  targetRadius: number,
  ringPadding = 0.24,
): NormalizedModelMetrics | null {
  const entries: MeshBoundsEntry[] = [];
  _mat.identity();

  for (let i = 0; i < normGroup.children.length; i++) {
    const child = normGroup.children[i];
    if (!child.visible) continue;
    collectMeshEntries(child, _mat, entries);
  }

  if (entries.length === 0) return null;

  _box.makeEmpty();
  const corners: THREE.Vector3[] = [];

  for (let i = 0; i < entries.length; i++) {
    const { min, max, matrix } = entries[i];
    for (let cx = 0; cx < 2; cx++) {
      for (let cy = 0; cy < 2; cy++) {
        for (let cz = 0; cz < 2; cz++) {
          _corner.set(
            cx === 0 ? min.x : max.x,
            cy === 0 ? min.y : max.y,
            cz === 0 ? min.z : max.z,
          );
          _corner.applyMatrix4(matrix);
          _box.expandByPoint(_corner);
          corners.push(_corner.clone());
        }
      }
    }
  }

  if (_box.isEmpty()) return null;

  const center = _box.getCenter(new THREE.Vector3());
  let maxRadius = 0;
  for (let i = 0; i < corners.length; i++) {
    const d = corners[i].distanceTo(center);
    if (d > maxRadius) maxRadius = d;
  }

  const rawRadius = Math.max(0.25, maxRadius);
  const scale = THREE.MathUtils.clamp(targetRadius / rawRadius, 0.5, 2.6);

  normGroup.scale.setScalar(scale);
  normGroup.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  normGroup.updateMatrix();

  const fittedRadius = rawRadius * scale;
  const innerRingRadius = fittedRadius + ringPadding;
  const outerRingRadius = innerRingRadius * 1.095;

  return {
    scale,
    fittedRadius,
    innerRingRadius,
    outerRingRadius,
    meshCount: entries.length,
  };
}
