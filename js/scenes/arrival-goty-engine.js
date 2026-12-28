// heroin.digital v56.0 - UE5.5 Lumen Photorealistic Corridor, Depth-Parallax & Dynamic Bounce WebGL2 Engine
// Renders the raw 35mm / Quixel Megascans Backrooms concrete corridor & riveted hardwood operator desk
// with occlusion-aware 3D depth-map camera parallax, live Virtual Shadow Map (VSM) / GTAO monitor contact
// shadows, real-time Lumen screen bounce light across wood grain, BNC connectors & broadcast VTR deck,
// subtle fluorescent ballast micro-fluctuation, physical dust motes, and ACES Filmic cinema grading.

const UE5_ARRIVAL_VERT = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const UE5_ARRIVAL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uEnvTex;
uniform sampler2D uDepthTex;
uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;
uniform vec4  uMonRect;    // (centerX, bottomY, halfWidth, height) in bottom-up [0..1] viewport UV
uniform float uAudioPulse; // [0..1.5] live harmonic F#m11 tone / injector surge
uniform float uScreenLum;  // [0.25..1.15] base CRT screen luminance from volume/power
uniform float uFadeIn;     // [0..1] smooth exposure fade once photography is resident on GPU

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Desk-anchored object-fit: cover mapping so the foreground riveted wood workbench
// stays physically aligned under the PVM monitor across 16:9, 16:10, 21:9, and 9:16 viewports.
vec2 viewportToPhotoUv(vec2 uv) {
  float viewAsp = uRes.x / max(uRes.y, 1.0);
  const float texAsp = 16.0 / 9.0;
  vec2 scale = vec2(1.0);
  if (viewAsp > texAsp) {
    scale.y = texAsp / viewAsp;
  } else {
    scale.x = viewAsp / texAsp;
  }
  const vec2 anchor = vec2(0.5, 0.135);
  return (uv - anchor) * scale * 0.966 + anchor;
}

vec3 srgbToLinear(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(2.2));
}

vec3 acesFilmic(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 baseUv = viewportToPhotoUv(vUv);

  // Subtle handheld 35mm CineCamera breathing + damped pointer parallax
  vec2 breath = vec2(
    sin(uTime * 0.41) * 0.08 + cos(uTime * 0.23) * 0.04,
    cos(uTime * 0.34) * 0.07
  );
  vec2 camVec = uMouse * 0.88 + breath;
  vec2 parallaxAmt = vec2(0.0135, 0.0085);

  // 3-step occlusion-aware depth-map ray refinement (foreground props occlude background corridor cleanly)
  float d0 = texture(uDepthTex, clamp(baseUv, 0.002, 0.998)).r;
  vec2 pUv1 = baseUv - camVec * (d0 - 0.30) * parallaxAmt;
  float d1 = texture(uDepthTex, clamp(pUv1, 0.002, 0.998)).r;
  vec2 pUv2 = baseUv - camVec * (max(d0, d1) - 0.30) * parallaxAmt;
  vec3 ctrl = texture(uDepthTex, clamp(pUv2, 0.002, 0.998)).rgb;
  float depth = ctrl.r;
  float bounceMask = ctrl.g;
  float fluorMask = ctrl.b;

  vec2 finalUv = clamp(baseUv - camVec * (depth - 0.30) * parallaxAmt, 0.002, 0.998);

  // Subtle vintage anamorphic prime lateral chromatic dispersion toward frame edges
  vec2 centered = vUv - 0.5;
  float r2 = dot(centered, centered);
  vec2 caShift = centered * (0.00065 * (0.35 + r2 * 1.65));

  float colR = texture(uEnvTex, clamp(finalUv + caShift, 0.002, 0.998)).r;
  vec3  colG = texture(uEnvTex, finalUv).rgb;
  float colB = texture(uEnvTex, clamp(finalUv - caShift, 0.002, 0.998)).b;
  vec3 linCol = srgbToLinear(vec3(colR, colG.g, colB));

  // Subtle 4000K overhead linear fluorescent ballast micro-fluctuation (realistic industrial power hum)
  float lineHum = 0.992 + 0.008 * sin(uTime * 37.7) * cos(uTime * 11.3);
  float rareDip = 1.0 - 0.045 * smoothstep(0.985, 1.0, sin(uTime * 1.73) * sin(uTime * 4.19));
  float ballast = lineHum * rareDip;
  linCol *= mix(1.0, ballast, clamp(fluorMask * 1.25 + (1.0 - depth) * 0.42, 0.0, 1.0));

  // Live UE5 Virtual Shadow Map (VSM) & GTAO Contact Shadow under the photographed PVM CRT chassis
  float monCx = uMonRect.x;
  float monBy = uMonRect.y;
  float monHw = max(uMonRect.z, 0.08);
  float monH  = max(uMonRect.w, 0.12);

  // Tight physical contact crease directly beneath the monitor bezel base & rubber feet
  vec2 footDelta = vec2((vUv.x - monCx) / (monHw * 0.96), (vUv.y - (monBy + 0.006)) / 0.024);
  float tightCrease = exp(-dot(footDelta, footDelta) * 1.85);

  // Broad soft overhead-troffer occlusion penumbra cast forward and outward across the wood workbench
  vec2 penDelta = vec2((vUv.x - monCx) / (monHw * 1.32), (vUv.y - (monBy - 0.012)) / 0.085);
  float softUmbra = exp(-dot(penDelta, penDelta) * 1.25);

  // Rear occlusion behind monitor silhouette so no bright halo leaks around the chassis perimeter
  vec2 bodyDelta = vec2(
    max(abs(vUv.x - monCx) - monHw * 0.86, 0.0) / 0.055,
    max(abs(vUv.y - (monBy + monH * 0.48)) - monH * 0.44, 0.0) / 0.055
  );
  float rearOcc = exp(-dot(bodyDelta, bodyDelta) * 1.4) * 0.36;

  float deskPresence = smoothstep(0.32, 0.62, depth);
  float shadowFactor = 1.0 - clamp(tightCrease * 0.86 + softUmbra * 0.54, 0.0, 0.92) * deskPresence;
  shadowFactor *= (1.0 - rearOcc);
  linCol *= shadowFactor;

  // Real-Time UE5 Lumen Screen-Space & Desk Specular Bounce Light from the PVM CRT Glass
  // Combines subterranean Gate cyan-slate phosphor emission + warm tungsten floodlight bounce
  vec2 scrCenter = vec2(monCx, monBy + monH * 0.54);
  vec2 dScr = vec2((vUv.x - scrCenter.x) / (monHw * 1.65), (vUv.y - (monBy - 0.02)) / 0.24);
  float deskSpill = exp(-dot(dScr, dScr) * 1.15) * smoothstep(monBy + 0.06, monBy - 0.14, vUv.y + 0.06);
  float propRim = exp(-pow((vUv.x - scrCenter.x) / (monHw * 1.95), 2.0) - pow((vUv.y - (monBy + monH * 0.28)) / (monH * 0.85), 2.0));

  float flickerScan = 0.97 + 0.03 * sin(uTime * 19.4 + sin(uTime * 4.2));
  float bounceEnergy = (uScreenLum * 0.72 + uAudioPulse * 0.68) * flickerScan;
  vec3 gateCyanBounce = vec3(0.055, 0.165, 0.265);
  vec3 gateAmberBounce = vec3(0.245, 0.135, 0.045);
  vec3 bounceTint = mix(gateCyanBounce, gateAmberBounce, clamp(0.28 + uAudioPulse * 0.38, 0.0, 0.75));

  // Modulate bounce by photographed wood/metal/VTR specular receptivity (ctrl.g)
  float specReceptivity = 0.22 + bounceMask * 1.35;
  linCol += bounceTint * (deskSpill * 0.42 + propRim * 0.16) * specReceptivity * bounceEnergy * (0.4 + 0.6 * shadowFactor);

  // Local warm amber monitor power-LED reflection pinpoint on the varnished wood desk (bottom-right of bezel)
  vec2 ledPos = vec2(monCx + monHw * 0.68, monBy - 0.012);
  vec2 dLed = (vUv - ledPos) / vec2(0.055, 0.022);
  float ledGlow = exp(-dot(dLed, dLed) * 1.6) * deskPresence;
  linCol += vec3(0.34, 0.11, 0.015) * ledGlow * (0.55 + 0.45 * bounceMask);

  // Subtle physical airborne dust motes drifting inside the overhead fluorescent corridor light cones
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 moteSpace = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
  float lightCone = smoothstep(0.18, 0.86, vUv.y) * (1.0 - depth * 0.65);
  for (int layer = 0; layer < 2; layer++) {
    float sc = (layer == 0) ? 26.0 : 42.0;
    vec2 drift = (layer == 0)
      ? vec2(uTime * 0.014, -uTime * 0.021)
      : vec2(-uTime * 0.011, -uTime * 0.016);
    vec2 gridUv = moteSpace * sc + drift + camVec * (0.18 * float(layer + 1));
    vec2 cell = floor(gridUv);
    float rnd = hash21(cell + float(layer) * 71.7);
    if (rnd > 0.972) {
      vec2 f = fract(gridUv) - 0.5 - 0.22 * vec2(sin(uTime * 0.7 + rnd * 30.0), cos(uTime * 0.6 + rnd * 24.0));
      float radius = (layer == 0) ? 95.0 : 145.0;
      float mote = exp(-dot(f, f) * radius);
      float shimmer = 0.45 + 0.55 * sin(uTime * 1.6 + rnd * 50.0);
      linCol += vec3(0.26, 0.23, 0.16) * mote * shimmer * lightCone * 0.35;
    }
  }

  // Subtle optical 35mm anamorphic vignette + ACES Filmic tone mapping + fine Kodak 5219 film grain
  linCol *= (1.0 - r2 * 0.28) * 1.08;
  vec3 graded = acesFilmic(linCol);
  vec3 outSrgb = pow(graded, vec3(1.0 / 2.2));

  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 17.3) * 131.0) - 0.5) * 0.013;
  outSrgb = clamp(outSrgb + grain, 0.0, 1.0) * uFadeIn;

  fragColor = vec4(outSrgb, 1.0);
}`;

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function createPhotoTexture(gl, img) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

function createFallbackTexture(gl, r, g, b) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255]));
  return tex;
}

// Live 30fps SMPTE Broadcast Timecode (00:00:14:00) ticking on the PVM SDI status bar
function startSmpteTimecodeCounter(gateEl) {
  const counterEl = document.getElementById('vhsTapeCounter');
  if (!counterEl || counterEl.dataset.wired === '1') return;
  counterEl.dataset.wired = '1';

  let totalFrames = 14 * 30 + 18;
  const fmt = (n) => String(n).padStart(2, '0');
  const render = () => {
    const f = totalFrames % 30;
    const totalSecs = Math.floor(totalFrames / 30);
    const s = totalSecs % 60;
    const m = Math.floor(totalSecs / 60) % 60;
    const h = Math.floor(totalSecs / 3600) % 24;
    counterEl.textContent = `${fmt(h)}:${fmt(m)}:${fmt(s)}:${fmt(f)}`;
  };
  render();
  setInterval(() => {
    if (gateEl.classList.contains('hidden')) return;
    totalFrames += 3;
    render();
  }, 100);
}

export async function initArrivalGotyEngine() {
  const gateEl = document.getElementById('arrivalGate');
  const glCanvas = document.getElementById('arrival3dGlslCanvas');
  if (!gateEl || !glCanvas) return;

  startSmpteTimecodeCounter(gateEl);

  let targetMx = 0, targetMy = 0, curMx = 0, curMy = 0;
  const shellEl = gateEl.querySelector('.crt-monitor-shell');
  const liveFeedEl = gateEl.querySelector('.ue5-crt-live-feed');
  const volSliderEl = document.getElementById('gateVolSlider');

  window.addEventListener('pointermove', (e) => {
    if (gateEl.classList.contains('hidden')) return;
    targetMx = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 2.0;
    targetMy = -((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2.0;
  }, { passive: true });

  const gl = glCanvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance'
  });
  if (!gl) return;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[UE5 Arrival Lumen Shader]', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, UE5_ARRIVAL_VERT);
  const fs = compile(gl.FRAGMENT_SHADER, UE5_ARRIVAL_FRAG);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const uEnvTexLoc     = gl.getUniformLocation(prog, 'uEnvTex');
  const uDepthTexLoc   = gl.getUniformLocation(prog, 'uDepthTex');
  const uResLoc        = gl.getUniformLocation(prog, 'uRes');
  const uTimeLoc       = gl.getUniformLocation(prog, 'uTime');
  const uMouseLoc      = gl.getUniformLocation(prog, 'uMouse');
  const uMonRectLoc    = gl.getUniformLocation(prog, 'uMonRect');
  const uAudioPulseLoc = gl.getUniformLocation(prog, 'uAudioPulse');
  const uScreenLumLoc  = gl.getUniformLocation(prog, 'uScreenLum');
  const uFadeInLoc     = gl.getUniformLocation(prog, 'uFadeIn');

  let envTex = createFallbackTexture(gl, 10, 11, 13);
  let depthTex = createFallbackTexture(gl, 96, 64, 16);
  let photosReady = false;
  let fadeVal = 0.0;

  Promise.all([
    loadImageElement('assets/ue5-arrival-env.webp'),
    loadImageElement('assets/ue5-arrival-depth.webp')
  ]).then(([envImg, depthImg]) => {
    const nextEnv = createPhotoTexture(gl, envImg);
    const nextDepth = createPhotoTexture(gl, depthImg);
    gl.deleteTexture(envTex);
    gl.deleteTexture(depthTex);
    envTex = nextEnv;
    depthTex = nextDepth;
    photosReady = true;
  }).catch((err) => {
    console.warn('[UE5 Arrival Assets]', err);
    photosReady = true;
  });

  let smoothPulse = 0.0;
  let lastTs = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (gateEl.classList.contains('hidden')) {
      lastTs = now;
      return;
    }

    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001)) : 0.016;
    lastTs = now;

    if (photosReady && fadeVal < 1.0) {
      fadeVal = Math.min(1.0, fadeVal + dt * 2.8);
    }

    // Damped cinema tripod fluid-head inertia
    curMx += (targetMx - curMx) * 0.055;
    curMy += (targetMy - curMy) * 0.055;

    if (shellEl) {
      shellEl.style.setProperty('--crt-glare-x', `${(46.0 + curMx * 5.2).toFixed(2)}%`);
      shellEl.style.setProperty('--crt-glare-y', `${(8.0 - curMy * 3.4).toFixed(2)}%`);
    }
    if (liveFeedEl) {
      // Subtle counter-parallax inside the subterranean 01 · GATE camera feed
      liveFeedEl.style.transform = `scale(1.055) translate3d(${(-curMx * 4.5).toFixed(2)}px, ${(curMy * 3.2).toFixed(2)}px, 0)`;
    }

    // Decay audio / harmonic soundcheck pulse smoothly for Lumen desk bounce
    const rawPulse = Number(window.__arrivalAudioPulse || 0);
    if (rawPulse > 0.001) {
      smoothPulse = Math.max(smoothPulse, Math.min(1.4, rawPulse));
      window.__arrivalAudioPulse = Math.max(0, rawPulse - dt * 2.4);
    }
    smoothPulse *= Math.exp(-dt * 3.4);

    const volNorm = volSliderEl ? (Math.max(0, Math.min(100, Number(volSliderEl.value) || 0)) / 100) : 0.65;
    const screenLum = 0.42 + volNorm * 0.58;

    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    let monCx = 0.5, monBy = 0.085, monHw = 0.24, monH = 0.66;
    if (shellEl) {
      const r = shellEl.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) {
        monCx = (r.left + r.width * 0.5) / vw;
        monBy = 1.0 - (r.bottom / vh);
        monHw = (r.width * 0.5) / vw;
        monH  = r.height / vh;
      }
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const W = Math.max(1, Math.floor(vw * dpr));
    const H = Math.max(1, Math.floor(vh * dpr));
    if (glCanvas.width !== W || glCanvas.height !== H) {
      glCanvas.width = W;
      glCanvas.height = H;
    }

    gl.viewport(0, 0, W, H);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, envTex);
    gl.uniform1i(uEnvTexLoc, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, depthTex);
    gl.uniform1i(uDepthTexLoc, 1);

    gl.uniform2f(uResLoc, W, H);
    gl.uniform1f(uTimeLoc, now * 0.001);
    gl.uniform2f(uMouseLoc, curMx, curMy);
    gl.uniform4f(uMonRectLoc, monCx, monBy, monHw, monH);
    gl.uniform1f(uAudioPulseLoc, smoothPulse);
    gl.uniform1f(uScreenLumLoc, screenLum);
    gl.uniform1f(uFadeInLoc, fadeVal);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  requestAnimationFrame(frame);
}
