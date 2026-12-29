// heroin.digital v63.0 - ES Module Entrypoint (Three.js r172 + WebGPU/TSL + 35mm Backrooms In-Scene CRT Engine + Live-Motion Cyber Cards & Neo-Tech Bonus Unbox)
import { THREE } from './three-runtime.js';
import { startAppCore } from './app-core.js?v=63';
import { initWebGpuTslLayer } from './scenes/webgpu-tsl-layer.js?v=63';
import { initArrivalGotyEngine } from './scenes/arrival-goty-engine.js?v=63';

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
