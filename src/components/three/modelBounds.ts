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
  /** Normalized half-extents of the bounding box around (0,0,0) */
  halfExtents: { x: number; y: number; z: number };
  /** Number of meshes measured (used to detect async child mounts like globe/orbit) */
  meshCount: number;
}

export interface NormalizeModelOptions {
  /** Sample actual mesh vertices & instance transforms instead of inflated per-mesh AABB corners */
  tightVertexBounds?: boolean;
  /** Blend 3D radius with frontal XY extent so deeper vs flatter models have consistent visual prominence */
  balanceProminence?: boolean;
  /** Upper uniform scale clamp (default 2.6, or 3.2 when balancing compact models) */
  maxScale?: number;
  /** Outer-to-inner orbital ring ratio (default 1.095) */
  outerRingRatio?: number;
}

const _mat = new THREE.Matrix4();
const _instMat = new THREE.Matrix4();
const _combinedMat = new THREE.Matrix4();
const _box = new THREE.Box3();
const _corner = new THREE.Vector3();
const _v = new THREE.Vector3();
const _size = new THREE.Vector3();

interface MeshBoundsEntry {
  min: THREE.Vector3;
  max: THREE.Vector3;
  matrix: THREE.Matrix4;
  posAttr?: THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
  step?: number;
}

const _zero = new THREE.Vector3();

function collectMeshEntries(
  node: THREE.Object3D,
  parentMat: THREE.Matrix4,
  out: MeshBoundsEntry[],
  tightVertexBounds: boolean,
) {
  node.updateMatrix();
  const mat = parentMat.clone().multiply(node.matrix);

  if ((node as THREE.InstancedMesh).isInstancedMesh) {
    const inst = node as THREE.InstancedMesh;
    if (tightVertexBounds && inst.geometry && inst.count > 0) {
      if (!inst.geometry.boundingBox) inst.geometry.computeBoundingBox();
      const geoBox = inst.geometry.boundingBox;
      if (geoBox && !geoBox.isEmpty()) {
        for (let i = 0; i < inst.count; i++) {
          inst.getMatrixAt(i, _instMat);
          _combinedMat.multiplyMatrices(mat, _instMat);
          out.push({
            min: geoBox.min,
            max: geoBox.max,
            matrix: _combinedMat.clone(),
          });
        }
      }
    } else {
      if (!inst.boundingBox) inst.computeBoundingBox();
      if (inst.boundingBox && !inst.boundingBox.isEmpty()) {
        out.push({
          min: inst.boundingBox.min,
          max: inst.boundingBox.max,
          matrix: mat,
        });
      }
    }
  } else if ((node as THREE.Mesh).isMesh) {
    const mesh = node as THREE.Mesh;
    if (mesh.geometry) {
      const posAttr = mesh.geometry.attributes.position as
        | THREE.BufferAttribute
        | THREE.InterleavedBufferAttribute
        | undefined;
      if (tightVertexBounds && posAttr && posAttr.count > 0) {
        const step = posAttr.count > 2400 ? Math.ceil(posAttr.count / 1200) : 1;
        out.push({
          min: _zero,
          max: _zero,
          matrix: mat,
          posAttr,
          step,
        });
      } else {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        if (mesh.geometry.boundingBox && !mesh.geometry.boundingBox.isEmpty()) {
          out.push({
            min: mesh.geometry.boundingBox.min,
            max: mesh.geometry.boundingBox.max,
            matrix: mat,
          });
        }
      }
    }
  }

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (!child.visible) continue;
    collectMeshEntries(child, mat, out, tightVertexBounds);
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
  options?: NormalizeModelOptions,
): NormalizedModelMetrics | null {
  const tightVertexBounds = Boolean(options?.tightVertexBounds);
  const balanceProminence = Boolean(options?.balanceProminence);
  const maxScale = options?.maxScale ?? 2.6;
  const outerRingRatio = options?.outerRingRatio ?? 1.095;

  const entries: MeshBoundsEntry[] = [];
  _mat.identity();

  for (let i = 0; i < normGroup.children.length; i++) {
    const child = normGroup.children[i];
    if (!child.visible) continue;
    collectMeshEntries(child, _mat, entries, tightVertexBounds);
  }

  if (entries.length === 0) return null;

  _box.makeEmpty();

  for (let i = 0; i < entries.length; i++) {
    const { min, max, matrix, posAttr, step = 1 } = entries[i];
    if (posAttr) {
      for (let vi = 0; vi < posAttr.count; vi += step) {
        _v.fromBufferAttribute(posAttr, vi).applyMatrix4(matrix);
        _box.expandByPoint(_v);
      }
    } else {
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
          }
        }
      }
    }
  }

  if (_box.isEmpty()) return null;

  const center = _box.getCenter(new THREE.Vector3());
  _box.getSize(_size);

  let maxRadius = 0;
  for (let i = 0; i < entries.length; i++) {
    const { min, max, matrix, posAttr, step = 1 } = entries[i];
    if (posAttr) {
      for (let vi = 0; vi < posAttr.count; vi += step) {
        _v.fromBufferAttribute(posAttr, vi).applyMatrix4(matrix);
        const d = _v.distanceTo(center);
        if (d > maxRadius) maxRadius = d;
      }
    } else {
      for (let cx = 0; cx < 2; cx++) {
        for (let cy = 0; cy < 2; cy++) {
          for (let cz = 0; cz < 2; cz++) {
            _corner.set(
              cx === 0 ? min.x : max.x,
              cy === 0 ? min.y : max.y,
              cz === 0 ? min.z : max.z,
            );
            _corner.applyMatrix4(matrix);
            const d = _corner.distanceTo(center);
            if (d > maxRadius) maxRadius = d;
          }
        }
      }
    }
  }

  const frontalHalf = Math.max(_size.x, _size.y) * 0.5;
  const effectiveRadius = balanceProminence
    ? Math.max(0.25, 0.55 * maxRadius + 0.45 * frontalHalf)
    : Math.max(0.25, maxRadius);
  const scale = THREE.MathUtils.clamp(targetRadius / effectiveRadius, 0.45, maxScale);

  normGroup.scale.setScalar(scale);
  normGroup.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  normGroup.updateMatrix();

  const fittedRadius = Math.max(0.25, maxRadius) * scale;
  const innerRingRadius = fittedRadius + ringPadding;
  const outerRingRadius = innerRingRadius * outerRingRatio;

  return {
    scale,
    fittedRadius,
    innerRingRadius,
    outerRingRadius,
    halfExtents: {
      x: _size.x * 0.5 * scale,
      y: _size.y * 0.5 * scale,
      z: _size.z * 0.5 * scale,
    },
    meshCount: entries.length,
  };
}
