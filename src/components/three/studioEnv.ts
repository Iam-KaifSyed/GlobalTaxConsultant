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

  // High-contrast architectural softbox & dark studio reflection strips for realistic glass & brushed metal
  // Primary warm-daylight key softbox (upper right-front)
  addPanel(PHYSICAL_BASELINE.envKey, 5.2, [6.5, 5.4, 5.2], [5.4, 3.6, 0.2]);
  // Crisp narrow architectural strip reflection (creates realistic vertical glints on glass & curved metals)
  addPanel('#FFFFFF', 6.4, [3.2, 4.5, 7.2], [0.9, 9.0, 0.2]);
  addPanel('#E4ECF7', 4.2, [-4.2, 3.8, 6.8], [0.7, 8.2, 0.2]);
  // Overhead diffused studio scrim
  addPanel(PHYSICAL_BASELINE.envOverhead, 3.1, [0, 8.8, 1.2], [11.0, 2.4, 0.2]);
  // Selective subtle rim light wall (left-back)
  addPanel(accent.envRim, 2.6, [-7.4, 2.6, -3.6], [4.8, 6.2, 0.2]);
  // Crisp white architectural glass edge rim (right-back)
  addPanel(PHYSICAL_BASELINE.envEdgeWhite, 3.4, [6.8, 2.0, -5.2], [1.8, 7.4, 0.2]);
  // Subtle lower warm bounce reflector
  addPanel(accent.envBounce, 1.65, [3.2, -5.6, 4.2], [7.8, 2.0, 0.2]);
  // Neutral deep cool horizon fill
  addPanel(PHYSICAL_BASELINE.envHorizonFill, 1.35, [-5.8, -1.2, 5.8], [5.5, 2.8, 0.2]);

  const renderTarget = pmrem.fromScene(envScene, 0.02);

  boxGeo.dispose();
  disposables.forEach((m) => m.dispose());
  pmrem.dispose();

  return renderTarget;
}
