// heroin.digital v69.0 - Resilient ES Module Entrypoint (Self-Hosted Three.js r172 + WebGPU/TSL + 35mm Backrooms In-Scene CRT Engine + Live VIP Casino Salon & Neo-Tech Bonus Unbox)
import { initArrivalGotyEngine } from './scenes/arrival-goty-engine.js?v=69';

(function bootHeroinDigital() {
  const w = window.innerWidth || 390;
  const tier = w <= 680 ? 'mobile' : (w <= 1180 ? 'tablet' : 'desktop');
  document.documentElement.setAttribute('data-device', tier);

  const run = async () => {
    // Start the Backrooms + Sony Trinitron CRT engine immediately on frame 0 without waiting on 3D world modules
    initArrivalGotyEngine().catch((err) => {
      console.warn('[ArrivalEngine] non-fatal fallback:', err);
    });

    try {
      const [{ THREE }, { startAppCore }, { initWebGpuTslLayer }] = await Promise.all([
        import('./three-runtime.js?v=69'),
        import('./app-core.js?v=69'),
        import('./scenes/webgpu-tsl-layer.js?v=69')
      ]);
      if (!window.THREE && THREE) {
        window.THREE = THREE;
      }
      startAppCore();
      initWebGpuTslLayer().catch(() => {});
    } catch (err) {
      console.error('[HeroinDigital Boot Error]', err);
      // Emergency interactive fallback if an unexpected browser quirk throws during core startup
      const gateEl = document.getElementById('arrivalGate');
      const enterBtn = document.getElementById('gateEnterBtn');
      if (gateEl && enterBtn && !enterBtn.dataset.emergencyWired) {
        enterBtn.dataset.emergencyWired = '1';
        gateEl.classList.remove('hidden');
        enterBtn.addEventListener('click', () => {
          gateEl.classList.add('hidden');
          document.documentElement.setAttribute('data-skip-arrival', '1');
        });
      }
    } finally {
      document.documentElement.setAttribute('data-app-ready', '1');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();
