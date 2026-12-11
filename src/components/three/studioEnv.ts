import * as THREE from 'three';
import {
  DEFAULT_THEME_ID,
  PHYSICAL_BASELINE,
  THEMES,
  type SceneAccentTokens,
} from '../../lib/config/themes';

/**
 * Generates a neutral studio softbox environment cubemap via PMREMGenerator
 * with subtle theme-matched rim & bounce accents, preserving realistic metallic
 * and glass reflections across all themes.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  accent: SceneAccentTokens = THEMES[DEFAULT_THEME_ID].scene,
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(PHYSICAL_BASELINE.envBg);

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

  // Neutral studio key & overhead softboxes (constant across themes)
  addPanel(PHYSICAL_BASELINE.envKey, 4.6, [6.2, 5.2, 5.5], [5.2, 3.8, 0.2]);
  addPanel(PHYSICAL_BASELINE.envOverhead, 3.4, [0, 8.5, 1.5], [10.5, 2.2, 0.2]);
  // Selective subtle rim light wall (left-back)
  addPanel(accent.envRim, 3.3, [-7.2, 2.8, -3.5], [5.5, 6.5, 0.2]);
  // Crisp white architectural glass edge rim (right-back)
  addPanel(PHYSICAL_BASELINE.envEdgeWhite, 2.8, [6.5, 1.8, -5.5], [2.4, 6.8, 0.2]);
  // Selective subtle lower bounce card
  addPanel(accent.envBounce, 2.1, [3.5, -5.2, 4.0], [7.5, 2.2, 0.2]);
  // Neutral cool horizon fill
  addPanel(PHYSICAL_BASELINE.envHorizonFill, 1.7, [-5.5, -1.0, 5.8], [5.5, 3.2, 0.2]);

  const renderTarget = pmrem.fromScene(envScene, 0.026);

  boxGeo.dispose();
  disposables.forEach((m) => m.dispose());
  pmrem.dispose();

  return renderTarget;
}
