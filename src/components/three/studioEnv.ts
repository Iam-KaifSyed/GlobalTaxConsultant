import * as THREE from 'three';

/**
 * Generates a high-contrast procedural studio softbox environment cubemap via PMREMGenerator
 * so brushed titanium, champagne gold, anodized slate, and architectural curtain-wall glass
 * catch crisp product-render studio reflections without external HDRI fetches.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#050D1A');

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const disposables: THREE.Material[] = [];

  const addPanel = (
    color: string,
    intensity: number,
    pos: [number, number, number],
    scale: [number, number, number],
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
    });
    disposables.push(mat);
    const panel = new THREE.Mesh(boxGeo, mat);
    panel.position.set(...pos);
    panel.scale.set(...scale);
    panel.lookAt(0, 0, 0);
    envScene.add(panel);
  };

  // Primary warm-ivory key softbox (upper-right front)
  addPanel('#FFF3DA', 4.6, [6.2, 5.2, 5.5], [5.2, 3.8, 0.2]);
  // Crisp overhead specular strip (catches laptop edges, bevelled shields & roofs)
  addPanel('#E4EEFF', 3.4, [0, 8.5, 1.5], [10.5, 2.2, 0.2]);
  // Cool sapphire rim light wall (left-back)
  addPanel('#5B97E8', 3.6, [-7.2, 2.8, -3.5], [5.5, 6.5, 0.2]);
  // Secondary crisp white edge rim (right-back for architectural glass edges)
  addPanel('#DCEBFF', 2.8, [6.5, 1.8, -5.5], [2.4, 6.8, 0.2]);
  // Warm champagne lower bounce card (illuminates undersides of bevels & seals)
  addPanel('#DFB671', 2.4, [3.5, -5.2, 4.0], [7.5, 2.2, 0.2]);
  // Subtle cool horizon fill (front-left soft fill so dark metals retain readable gradients)
  addPanel('#2B568E', 1.7, [-5.5, -1.0, 5.8], [5.5, 3.2, 0.2]);

  const renderTarget = pmrem.fromScene(envScene, 0.026);

  boxGeo.dispose();
  disposables.forEach((m) => m.dispose());
  pmrem.dispose();

  return renderTarget;
}
