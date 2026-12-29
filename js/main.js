// heroin.digital v67.0 - Resilient Decoupled ES Module Entrypoint (Instant Arrival CRT Boot + Self-Hosted Three.js r172 + Canvas2D Worlds Fallback)
(function bootHeroinDigital() {
  const w = window.innerWidth || 390;
  const tier = w <= 680 ? 'mobile' : (w <= 1180 ? 'tablet' : 'desktop');
  document.documentElement.setAttribute('data-device', tier);

  const run = () => {
    // 1. Boot the standalone Backrooms + Sony Trinitron CRT engine immediately (WebGL2 with High-DPI 2D Photo Fallback)
    import('./scenes/arrival-goty-engine.js?v=67')
      .then((m) => (m && typeof m.initArrivalGotyEngine === 'function' ? m.initArrivalGotyEngine() : null))
      .catch(() => {});

    // 2. Boot the self-hosted Three.js 8-World core & UI hydration in parallel (zero extra GPU overlay device)
    Promise.all([
      import('./three-runtime.js?v=67'),
      import('./app-core.js?v=67')
    ])
      .then(([threeMod, coreMod]) => {
        if (!window.THREE && threeMod && threeMod.THREE) {
          window.THREE = threeMod.THREE;
        }
        if (coreMod && typeof coreMod.startAppCore === 'function') {
          coreMod.startAppCore();
        }
        document.documentElement.setAttribute('data-app-ready', '1');
      })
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
