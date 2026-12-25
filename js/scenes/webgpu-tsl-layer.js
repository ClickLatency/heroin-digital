// heroin.digital v34.0 — Native Three.js r172 WebGPU + TSL Ambient GPU Particle Layer
// Mounts ONLY when navigator.gpu + three/webgpu + three/tsl are available (uses a dedicated
// WebGPU context so it never competes with WebGL2 context limits; falls back cleanly otherwise).
import { THREE, HERO_THREE_ENGINE, initWebGpuTslBridge } from '../three-runtime.js';

function updateLookDevEngineBadge(label) {
  const drawer = document.getElementById('lookDevDrawer');
  if (!drawer) return;
  let badge = document.getElementById('ldEngineBadge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'ldEngineBadge';
    badge.className = 'mono';
    badge.style.cssText = 'font-size:9px;letter-spacing:0.12em;color:#5efce8;margin-bottom:8px;padding:4px 7px;border:1px solid rgba(94,252,232,0.28);border-radius:4px;background:rgba(6,12,24,0.72);';
    drawer.insertBefore(badge, drawer.firstChild);
  }
  badge.textContent = label;
}

export async function initWebGpuTslLayer() {
  const eng = await initWebGpuTslBridge();
  const rev = eng.revision || '172';

  if (!eng.tslReady || !eng.WebGPURenderer || !eng.PointsNodeMaterial || !eng.TSL) {
    updateLookDevEngineBadge(`ENGINE // THREE r${rev} · WEBGL2 + DRACO`);
    return { active: false, mode: eng.mode };
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.id = 'webgpuTslOverlay';
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;mix-blend-mode:screen;opacity:0.55;';
    document.body.appendChild(canvas);

    const wgpuRenderer = new eng.WebGPURenderer({ canvas, antialias: true, alpha: true });
    wgpuRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wgpuRenderer.setSize(window.innerWidth, window.innerHeight);
    await wgpuRenderer.init();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 0, 18);

    const COUNT = 2400;
    const positions = new Float32Array(COUNT * 3);
    const phases = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const { positionLocal, attribute, time, sin, cos, vec3, color, mix, float } = eng.TSL;
    const mat = new eng.PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      size: 2.2
    });

    if (positionLocal && attribute && time && sin && cos && vec3) {
      const ph = attribute('aPhase', 'float');
      const t = time.mul(0.35);
      const drift = vec3(
        sin(t.add(ph)).mul(0.45),
        cos(t.mul(0.8).add(ph)).mul(0.38),
        sin(t.mul(0.5).add(ph)).mul(0.28)
      );
      mat.positionNode = positionLocal.add(drift);
    }
    if (color && mix && sin && time) {
      const wave = sin(time.mul(0.6)).mul(0.5).add(0.5);
      mat.colorNode = mix(color(0x5efce8), color(0xf8c471), wave);
    }
    if (float) {
      mat.opacityNode = float(0.42);
    }

    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      wgpuRenderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    wgpuRenderer.setAnimationLoop(() => {
      pts.rotation.y += 0.00055;
      pts.rotation.x += 0.00018;
      wgpuRenderer.render(scene, camera);
    });

    updateLookDevEngineBadge(`ENGINE // THREE r${rev} · WEBGPU + TSL LIVE`);
    return { active: true, mode: 'webgpu+tsl', renderer: wgpuRenderer };
  } catch (err) {
    console.info('[WebGPU/TSL Layer] Disabled, staying on WebGL2:', err && err.message ? err.message : err);
    const orphan = document.getElementById('webgpuTslOverlay');
    if (orphan) orphan.remove();
    updateLookDevEngineBadge(`ENGINE // THREE r${rev} · WEBGL2 + DRACO`);
    return { active: false, mode: 'webgl2-fallback' };
  }
}
