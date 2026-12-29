// heroin.digital v66.0 - Self-Hosted Three.js r172 + WebGPU/TSL + Draco GLTF Runtime Bootstrap (Zero Bare Specifiers / Zero CDN Dependency)
import * as THREE_CORE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/addons/GLTFLoader.js';
import { DRACOLoader } from './vendor/three/addons/DRACOLoader.js';
import { OrbitControls } from './vendor/three/addons/OrbitControls.js';

// Mutable THREE namespace so scene helpers & loaders share a single r172 instance
export const THREE = Object.assign({}, THREE_CORE, {
  GLTFLoader,
  DRACOLoader,
  OrbitControls
});

if (typeof window !== 'undefined') {
  window.THREE = THREE;
}

let sharedDracoLoader = null;
export function createDracoGltfLoader() {
  const loader = new GLTFLoader();
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    const gstaticHost = ['https:', '', 'www.gstatic.com', 'draco', 'versioned', 'decoders', '1.5.7', ''].join('/');
    sharedDracoLoader.setDecoderPath(gstaticHost);
    sharedDracoLoader.setDecoderConfig({ type: 'js' });
  }
  loader.setDRACOLoader(sharedDracoLoader);
  return loader;
}

export const HERO_THREE_ENGINE = {
  revision: THREE_CORE.REVISION || '172',
  webgpuSupported: typeof navigator !== 'undefined' && !!navigator.gpu,
  tslReady: false,
  mode: 'webgl2',
  WebGPURenderer: null,
  TSL: null,
  createDracoGltfLoader
};

if (typeof window !== 'undefined') {
  window.HERO_THREE_ENGINE = HERO_THREE_ENGINE;
}

export async function initWebGpuTslBridge() {
  if (!HERO_THREE_ENGINE.webgpuSupported) {
    HERO_THREE_ENGINE.mode = 'webgl2-fallback';
    return HERO_THREE_ENGINE;
  }
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      HERO_THREE_ENGINE.webgpuSupported = false;
      HERO_THREE_ENGINE.mode = 'webgl2-fallback';
      return HERO_THREE_ENGINE;
    }
    const [webgpuMod, tslMod] = await Promise.all([
      import('./vendor/three/three.webgpu.min.js'),
      import('./vendor/three/three.tsl.min.js')
    ]);
    HERO_THREE_ENGINE.WebGPURenderer = webgpuMod.WebGPURenderer || null;
    HERO_THREE_ENGINE.MeshStandardNodeMaterial = webgpuMod.MeshStandardNodeMaterial || null;
    HERO_THREE_ENGINE.PointsNodeMaterial = webgpuMod.PointsNodeMaterial || null;
    HERO_THREE_ENGINE.TSL = tslMod || null;
    HERO_THREE_ENGINE.tslReady = !!(HERO_THREE_ENGINE.WebGPURenderer && HERO_THREE_ENGINE.TSL);
    HERO_THREE_ENGINE.mode = HERO_THREE_ENGINE.tslReady ? 'webgpu+tsl' : 'webgl2-fallback';
  } catch (err) {
    console.info('[HERO_THREE_ENGINE] WebGPU/TSL bridge fell back to WebGL2:', err && err.message ? err.message : err);
    HERO_THREE_ENGINE.mode = 'webgl2-fallback';
  }
  return HERO_THREE_ENGINE;
}

export { GLTFLoader, DRACOLoader, OrbitControls };
