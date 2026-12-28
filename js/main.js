// heroin.digital v58.0 - ES Module Entrypoint (Three.js r172 + WebGPU/TSL + UE5.5 Arrival Engine + HSR/Genshin Cyber Warp Cards)
import { THREE } from './three-runtime.js';
import { startAppCore } from './app-core.js?v=58';
import { initWebGpuTslLayer } from './scenes/webgpu-tsl-layer.js?v=58';
import { initArrivalGotyEngine } from './scenes/arrival-goty-engine.js?v=58';

(function bootHeroinDigital() {
  const w = window.innerWidth || 390;
  const tier = w <= 680 ? 'mobile' : (w <= 1180 ? 'tablet' : 'desktop');
  document.documentElement.setAttribute('data-device', tier);

  if (!window.THREE && THREE) {
    window.THREE = THREE;
  }

  const run = () => {
    startAppCore();
    initArrivalGotyEngine().catch(() => {});
    initWebGpuTslLayer().catch(() => {});
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();
