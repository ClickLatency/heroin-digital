// heroin.digital v66.0 - Resilient Decoupled ES Module Entrypoint (Instant Arrival CRT Boot + Self-Hosted Three.js r172 + Live VIP Casino Salon)
(function bootHeroinDigital() {
  const w = window.innerWidth || 390;
  const tier = w <= 680 ? 'mobile' : (w <= 1180 ? 'tablet' : 'desktop');
  document.documentElement.setAttribute('data-device', tier);

  const run = () => {
    // 1. Boot the standalone WebGL2 Backrooms + Sony Trinitron CRT engine immediately (zero Three.js dependency)
    import('./scenes/arrival-goty-engine.js?v=66')
      .then((m) => (m && typeof m.initArrivalGotyEngine === 'function' ? m.initArrivalGotyEngine() : null))
      .catch(() => {});

    // 2. Boot the self-hosted Three.js 8-World core & UI hydration in parallel
    Promise.all([
      import('./three-runtime.js?v=66'),
      import('./app-core.js?v=66')
    ])
      .then(([threeMod, coreMod]) => {
        if (!window.THREE && threeMod && threeMod.THREE) {
          window.THREE = threeMod.THREE;
        }
        if (coreMod && typeof coreMod.startAppCore === 'function') {
          coreMod.startAppCore();
        }
        document.documentElement.setAttribute('data-app-ready', '1');
        return import('./scenes/webgpu-tsl-layer.js?v=66');
      })
      .then((wgpuMod) => (wgpuMod && typeof wgpuMod.initWebGpuTslLayer === 'function' ? wgpuMod.initWebGpuTslLayer() : null))
      .catch((err) => {
        console.error('[heroin.digital] Core boot recovery:', err);
        document.documentElement.setAttribute('data-app-ready', '1');
      });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();
