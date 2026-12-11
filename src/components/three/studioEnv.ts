import * as THREE from 'three';

/**
 * Generates a lightweight procedural studio environment cubemap via PMREMGenerator
 * so metallic navy, champagne gold, and architectural glass surfaces catch soft
 * studio reflections without fetching external HDRI files or importing drei.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#06101E');

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Warm key softbox (upper-right)
  const keyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF0CF').multiplyScalar(4.2) });
  const keyPanel = new THREE.Mesh(boxGeo, keyMat);
  keyPanel.position.set(6, 5, 5);
  keyPanel.scale.set(5, 3.5, 0.2);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  // Cool azure rim panel (left-back)
  const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#5A96E8').multiplyScalar(3.2) });
  const rimPanel = new THREE.Mesh(boxGeo, rimMat);
  rimPanel.position.set(-7, 2.5, -4);
  rimPanel.scale.set(5, 6, 0.2);
  rimPanel.lookAt(0, 0, 0);
  envScene.add(rimPanel);

  // Champagne accent strip (lower-right fill)
  const goldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#D9B16E').multiplyScalar(2.6) });
  const goldPanel = new THREE.Mesh(boxGeo, goldMat);
  goldPanel.position.set(5, -4, 3);
  goldPanel.scale.set(6, 1.8, 0.2);
  goldPanel.lookAt(0, 0, 0);
  envScene.add(goldPanel);

  // Overhead zenith soft strip
  const topMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#CBE0FA').multiplyScalar(1.9) });
  const topPanel = new THREE.Mesh(boxGeo, topMat);
  topPanel.position.set(0, 8, 1);
  topPanel.scale.set(9, 4, 0.2);
  topPanel.lookAt(0, 0, 0);
  envScene.add(topPanel);

  const renderTarget = pmrem.fromScene(envScene, 0.032);

  boxGeo.dispose();
  keyMat.dispose();
  rimMat.dispose();
  goldMat.dispose();
  topMat.dispose();
  pmrem.dispose();

  return renderTarget;
}
