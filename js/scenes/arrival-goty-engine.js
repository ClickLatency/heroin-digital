// heroin.digital v60.0 - Unified In-Camera 35mm Backrooms & Photorealistic CRT Computer Monitor WebGL2 Engine
// Renders a single-camera 2K 35mm photograph of the Backrooms & vintage beige CRT computer monitor on the desk
// (with dedicated 16:9 landscape and 9:16 mobile portrait film plates), occlusion-aware 3D depth parallax,
// horizontal-deflection CRT electron-beam ignition, in-shader curved-tube P22 phosphor CCTV Gate feed behind
// real ceiling-troffer glass reflections, dynamic desk/bezel phosphor bounce, and idle countdown prefetch.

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
uniform sampler2D uFeedTex;
uniform vec2  uRes;
uniform float uTime;
uniform vec2  uCamVec;
uniform vec2  uParallaxAmt;
uniform vec2  uUvSpan;
uniform vec2  uPhotoAnchor;
uniform vec4  uGlassRect;  // (u0, v0_gl, u1, v1_gl) of inner CRT glass in photoUv space
uniform float uAudioPulse; // [0..1.5] live harmonic F#m11 tone / phase-lock surge
uniform float uScreenLum;  // [0.25..1.15] base CRT screen luminance from volume/power
uniform float uFadeIn;     // [0..1] smooth exposure fade once photography is resident on GPU
uniform float uCrtBoot;    // [0..1] authentic horizontal-deflection CRT tube ignition sweep

const float MON_DEPTH = 0.78;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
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
  vec2 baseUv = (vUv - 0.5) * uUvSpan + uPhotoAnchor;

  // 3-step occlusion-aware depth-map ray refinement (rigid foreground monitor occludes deep Backrooms maze)
  float d0 = texture(uDepthTex, clamp(baseUv, 0.002, 0.998)).r;
  vec2 pUv1 = baseUv - uCamVec * (d0 - 0.30) * uParallaxAmt;
  float d1 = texture(uDepthTex, clamp(pUv1, 0.002, 0.998)).r;
  vec2 pUv2 = baseUv - uCamVec * (max(d0, d1) - 0.30) * uParallaxAmt;
  vec3 ctrl = texture(uDepthTex, clamp(pUv2, 0.002, 0.998)).rgb;
  float depth = ctrl.r;
  float bounceMask = ctrl.g;
  float fluorMask = ctrl.b;

  vec2 finalUv = clamp(baseUv - uCamVec * (depth - 0.30) * uParallaxAmt, 0.002, 0.998);

  // Subtle 35mm prime lens lateral chromatic dispersion toward outer frame edges
  vec2 centered = vUv - 0.5;
  float r2 = dot(centered, centered);
  vec2 caShift = centered * (0.00048 * (0.25 + r2 * 1.45));

  float colR = texture(uEnvTex, clamp(finalUv + caShift, 0.002, 0.998)).r;
  vec3  colG = texture(uEnvTex, finalUv).rgb;
  float colB = texture(uEnvTex, clamp(finalUv - caShift, 0.002, 0.998)).b;
  vec3 linCol = srgbToLinear(vec3(colR, colG.g, colB));

  // Subtle 4000K Backrooms fluorescent ballast micro-hum & occasional distant tube dip
  float lineHum = 0.993 + 0.007 * sin(uTime * 37.7) * cos(uTime * 11.3);
  float rareDip = 1.0 - 0.042 * smoothstep(0.986, 1.0, sin(uTime * 1.73) * sin(uTime * 4.19));
  float ballast = lineHum * rareDip;
  linCol *= mix(1.0, ballast, clamp(fluorMask * 1.2 + (1.0 - depth) * 0.36, 0.0, 1.0));

  // In-Camera Curved CRT Glass Tube: composite live subterranean Gate 01 CCTV phosphor raster
  // UNDERNEATH the real photographed ceiling-troffer glass reflections!
  vec2 monShift = uCamVec * (MON_DEPTH - 0.30) * uParallaxAmt;
  vec2 monPhotoUv = baseUv - monShift;
  vec2 gCenter = 0.5 * (uGlassRect.xy + uGlassRect.zw);
  vec2 gHalf   = max(0.5 * (uGlassRect.zw - uGlassRect.xy), vec2(0.001));
  vec2 g = (monPhotoUv - gCenter) / gHalf;

  // Convex CRT tube superellipse SDF matching the photographed black rubber bezel gasket
  vec2 gBarrel = g * (1.0 + 0.024 * dot(g.yx, g.yx));
  vec2 q = abs(gBarrel) - vec2(0.926, 0.918);
  float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.074;
  float glassMask = 1.0 - smoothstep(-0.014, 0.007, sdf);

  if (glassMask > 0.001) {
    // Convex glass barrel distortion + subtle CCTV camera drift
    vec2 curvedG = g * (1.0 + 0.072 * dot(g, g));
    vec2 cctvDrift = vec2(sin(uTime * 0.27) * 0.006 - uCamVec.x * 0.008, cos(uTime * 0.21) * 0.005 - uCamVec.y * 0.006);
    vec2 feedUv = 0.5 + curvedG * 0.468 + cctvDrift;

    // Analog RGB electron-gun lateral convergence separation near curved corners
    float conv = 0.0020 * (0.30 + dot(g, g));
    float fR = texture(uFeedTex, clamp(feedUv + vec2(conv, 0.0), 0.008, 0.992)).r;
    float fG = texture(uFeedTex, clamp(feedUv, 0.008, 0.992)).g;
    float fB = texture(uFeedTex, clamp(feedUv - vec2(conv, 0.0), 0.008, 0.992)).b;
    vec3 feedLin = srgbToLinear(vec3(fR, fG, fB));

    // Grade live CCTV feed to P22 broadcast phosphor palette with readable OSD contrast center-band
    float luma = dot(feedLin, vec3(0.2126, 0.7152, 0.0722));
    vec3 p22Tint = mix(vec3(luma * 0.82, luma * 1.06, luma * 1.12), feedLin, 0.68);

    // 480i horizontal raster scanlines + Sony Trinitron vertical aperture-grille micro-triads
    float scanline = 0.80 + 0.20 * sin(gl_FragCoord.y * 2.094395);
    int triad = int(mod(gl_FragCoord.x, 3.0));
    vec3 grille = (triad == 0)
      ? vec3(1.10, 0.94, 0.94)
      : ((triad == 1) ? vec3(0.94, 1.09, 0.95) : vec3(0.94, 0.95, 1.10));

    // Subtle rolling AC refresh bar & curved shadow-mask edge falloff into the rubber gasket
    float humBar = 1.0 + 0.045 * exp(-pow(fract(g.y * 0.5 + 0.5 - uTime * 0.09) - 0.5, 2.0) * 85.0);
    float tubeVig = (1.0 - 0.22 * dot(g, g)) * smoothstep(0.010, -0.055, sdf);
    // Keep inner OSD zone gently dimmed so phosphor text stays razor-legible over live video
    float osdContrast = 0.54 + 0.34 * smoothstep(0.35, 0.98, length(g));

    // Horizontal-deflection CRT tube power-on ignition: horizontal scanline expands vertically into 4:3 raster
    float bootExpand = mix(0.014, 1.08, smoothstep(0.10, 1.0, uCrtBoot));
    float bootAperture = 1.0 - smoothstep(bootExpand - 0.038, bootExpand + 0.022, abs(g.y));
    float bootLineFlash = (1.0 - smoothstep(0.18, 0.88, uCrtBoot))
      * exp(-pow(g.y / max(bootExpand * 0.45, 0.018), 2.0) * 3.4)
      * smoothstep(0.01, 0.14, uCrtBoot);

    float beamPower = (0.36 + 0.62 * uScreenLum + 0.34 * uAudioPulse) * humBar;
    vec3 phosphorEmission = p22Tint * grille * scanline * tubeVig * osdContrast * beamPower * bootAperture;
    phosphorEmission += vec3(0.42, 0.96, 0.86) * bootLineFlash * 0.58 * tubeVig;

    // Add electron-beam phosphor emission UNDERNEATH the real photographed ceiling troffer reflections!
    vec3 realGlassSurface = linCol * 1.05;
    linCol = mix(linCol, realGlassSurface + phosphorEmission, glassMask);
  }

  // Real-time CRT phosphor bounce light spilling onto the monitor's inner beige bevel, wooden desk, VGA cable & VHS tapes
  vec2 dDesk = (monPhotoUv - vec2(gCenter.x, uGlassRect.y - 0.03)) / vec2(gHalf.x * 1.85, 0.22);
  float deskSpill = exp(-dot(dDesk, dDesk) * 1.18);
  vec2 dBezel = (monPhotoUv - gCenter) / (gHalf * 1.24);
  float bezelHalo = exp(-dot(dBezel, dBezel) * 1.65) * (1.0 - glassMask);

  float flickerScan = 0.975 + 0.025 * sin(uTime * 19.4 + sin(uTime * 4.2));
  float bounceEnergy = (uScreenLum * 0.58 + uAudioPulse * 0.66) * flickerScan;
  vec3 cyanPhosphorBounce = vec3(0.048, 0.145, 0.175);
  vec3 amberPhosphorBounce = vec3(0.205, 0.135, 0.048);
  vec3 bounceCol = mix(cyanPhosphorBounce, amberPhosphorBounce, clamp(0.24 + uAudioPulse * 0.42, 0.0, 0.78));

  linCol += bounceCol * (deskSpill * 0.34 + bezelHalo * 0.22) * (0.18 + bounceMask * 1.25) * bounceEnergy;

  // Subtle physical airborne dust motes drifting through the Backrooms fluorescent light cones
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 moteSpace = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
  float lightCone = smoothstep(0.18, 0.92, vUv.y) * (1.0 - depth * 0.68);
  for (int layer = 0; layer < 2; layer++) {
    float sc = (layer == 0) ? 28.0 : 44.0;
    vec2 drift = (layer == 0)
      ? vec2(uTime * 0.012, -uTime * 0.018)
      : vec2(-uTime * 0.009, -uTime * 0.014);
    vec2 gridUv = moteSpace * sc + drift + uCamVec * (0.16 * float(layer + 1));
    vec2 cell = floor(gridUv);
    float rnd = hash21(cell + float(layer) * 71.7);
    if (rnd > 0.974) {
      vec2 f = fract(gridUv) - 0.5 - 0.22 * vec2(sin(uTime * 0.7 + rnd * 30.0), cos(uTime * 0.6 + rnd * 24.0));
      float radius = (layer == 0) ? 105.0 : 155.0;
      float mote = exp(-dot(f, f) * radius);
      float shimmer = 0.45 + 0.55 * sin(uTime * 1.5 + rnd * 50.0);
      linCol += vec3(0.24, 0.22, 0.16) * mote * shimmer * lightCone * 0.30;
    }
  }

  // Subtle natural 35mm lens falloff + ACES Filmic grading + fine Kodak Vision3 500T grain
  linCol *= (1.0 - r2 * 0.20) * 1.04;
  vec3 graded = acesFilmic(linCol);
  vec3 outSrgb = pow(graded, vec3(1.0 / 2.2));

  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 17.3) * 131.0) - 0.5) * 0.011;
  outSrgb = clamp(outSrgb + grain, 0.0, 1.0) * uFadeIn;

  fragColor = vec4(outSrgb, 1.0);
}`;

// Exact measured inner CRT glass coordinates (u0, v0_gl, u1, v1_gl) in bottom-up photoUv space
const DESKTOP_PLATE = {
  texAsp: 16.0 / 9.0,
  glassRect: [0.3706, 0.3248, 0.6294, 0.6752],
  anchor: [0.5000, 0.4920],
  parallax: [0.0120, 0.0074]
};

const MOBILE_PLATE = {
  texAsp: 9.0 / 16.0,
  glassRect: [0.3052, 0.4125, 0.7065, 0.5912],
  anchor: [0.5058, 0.5018],
  parallax: [0.0080, 0.0052]
};

const MON_DEPTH = 0.78;

function computePlateProjection(vw, vh, isPortrait) {
  const viewAsp = vw / Math.max(vh, 1.0);
  const plate = isPortrait ? MOBILE_PLATE : DESKTOP_PLATE;
  let spanX, spanY;

  if (!isPortrait) {
    // Frame the Backrooms room + desk + centered CRT monitor with generous glass size and zero UV out-of-bounds
    spanY = 0.74;
    spanX = spanY * (viewAsp / plate.texAsp);
    if (spanX > 0.94) {
      spanX = 0.94;
      spanY = spanX * (plate.texAsp / viewAsp);
    } else if (spanX < 0.44) {
      spanX = 0.44;
      spanY = Math.min(0.94, spanX * (plate.texAsp / viewAsp));
      spanX = spanY * (viewAsp / plate.texAsp);
    }
  } else {
    // Portrait phone: frame full beige CRT monitor bezel (~95% width) + ceiling troffers above + desk below
    spanX = Math.min(0.92, Math.max(0.535, 0.64 * (viewAsp / plate.texAsp)));
    spanY = spanX * (plate.texAsp / viewAsp);
    if (spanY > 0.92) {
      spanY = 0.92;
      spanX = spanY * (viewAsp / plate.texAsp);
    }
  }

  return { plate, spanX, spanY };
}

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

// Live 30fps SMPTE Broadcast Timecode (00:00:14:18) ticking on the CRT status line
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

const COUNTDOWN_PREFETCH_FRAMES = [
  'assets/rev10-01-orbital.webp',
  'assets/rev10-02-fiber.webp',
  'assets/rev10-03-highways.webp',
  'assets/rev10-04-steam.webp',
  'assets/rev10-05-sail.webp',
  'assets/rev10-06-citadel.webp',
  'assets/rev10-07-aqueduct.webp',
  'assets/rev10-08-ziggurat.webp',
  'assets/rev10-09-settlement.webp',
  'assets/rev10-10-primordial.webp'
];

let _countdownPrefetched = false;
function scheduleIdleCountdownPrefetch() {
  if (_countdownPrefetched) return;
  _countdownPrefetched = true;
  const run = () => {
    COUNTDOWN_PREFETCH_FRAMES.forEach((src, idx) => {
      setTimeout(() => {
        const im = new Image();
        im.decoding = 'async';
        im.src = src;
      }, idx * 90);
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 1800 });
  } else {
    setTimeout(run, 650);
  }
}

export async function initArrivalGotyEngine() {
  const gateEl = document.getElementById('arrivalGate');
  const glCanvas = document.getElementById('arrival3dGlslCanvas');
  if (!gateEl || !glCanvas) return;

  startSmpteTimecodeCounter(gateEl);

  let targetMx = 0, targetMy = 0, curMx = 0, curMy = 0;
  const shellEl = gateEl.querySelector('.crt-monitor-shell');
  const cavityEl = gateEl.querySelector('.crt-screen-cavity');
  const volSliderEl = document.getElementById('gateVolSlider');

  window.addEventListener('pointermove', (e) => {
    if (gateEl.classList.contains('hidden')) return;
    targetMx = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 2.0;
    targetMy = -((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2.0;
  }, { passive: true });

  // Project CRT glass coordinates immediately on frame 0 so OSD is aligned before WebGL/images finish loading
  const applyCrtDomProjection = (vw, vh, usePortrait, camVecX, camVecY) => {
    const { plate, spanX, spanY } = computePlateProjection(vw, vh, usePortrait);
    const [pAx, pAy] = plate.anchor;
    const [parX, parY] = plate.parallax;
    const [gu0, gv0, gu1, gv1] = plate.glassRect;
    const monShiftX = camVecX * (MON_DEPTH - 0.30) * parX;
    const monShiftY = camVecY * (MON_DEPTH - 0.30) * parY;
    const vUvX0 = 0.5 + (gu0 + monShiftX - pAx) / spanX;
    const vUvX1 = 0.5 + (gu1 + monShiftX - pAx) / spanX;
    const vUvY0 = 0.5 + (gv0 + monShiftY - pAy) / spanY;
    const vUvY1 = 0.5 + (gv1 + monShiftY - pAy) / spanY;
    const glassLeftPx = vUvX0 * vw;
    const glassWidthPx = Math.max(160, (vUvX1 - vUvX0) * vw);
    const glassTopPx = (1.0 - vUvY1) * vh;
    const glassHeightPx = Math.max(130, (vUvY1 - vUvY0) * vh);
    if (shellEl) {
      shellEl.style.setProperty('--crt-glass-l', `${glassLeftPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-glass-t', `${glassTopPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-glass-w', `${glassWidthPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-glass-h', `${glassHeightPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-osd-sx', (glassWidthPx / 484.0).toFixed(4));
      shellEl.style.setProperty('--crt-osd-sy', (glassHeightPx / 392.0).toFixed(4));
    }
    const glassCenterXPct = ((glassLeftPx + glassWidthPx * 0.5) / vw) * 100.0;
    const glassCenterYPct = ((glassTopPx + glassHeightPx * 0.5) / vh) * 100.0;
    gateEl.style.setProperty('--crt-zoom-ox', `${glassCenterXPct.toFixed(2)}%`);
    gateEl.style.setProperty('--crt-zoom-oy', `${glassCenterYPct.toFixed(2)}%`);
    return { plate, spanX, spanY, pAx, pAy, parX, parY, monShiftX, monShiftY, glassLeftPx, glassTopPx, glassWidthPx, glassHeightPx };
  };

  applyCrtDomProjection(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), (window.innerWidth / Math.max(window.innerHeight, 1)) < 0.90, 0, 0);

  let gl = null;
  try {
    gl = glCanvas.getContext('webgl2', { antialias: false, alpha: false });
  } catch (_) {}

  // Photorealistic High-DPI 2D Canvas Fallback when browser WebGL2 is disabled or context-exhausted
  if (!gl) {
    const fb2d = document.createElement('canvas');
    fb2d.id = 'arrival2dFallbackCanvas';
    fb2d.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;';
    glCanvas.insertAdjacentElement('afterend', fb2d);
    const ctx2d = fb2d.getContext('2d');
    let deskImg = null, mobImg = null, feedImg = null;
    loadImageElement('assets/ue5-arrival-env.webp').then((im) => { deskImg = im; }).catch(() => {});
    loadImageElement('assets/ue5-arrival-env-mobile.webp').then((im) => { mobImg = im; }).catch(() => {});
    loadImageElement('assets/ue5-crt-feed.webp').then((im) => { feedImg = im; }).catch(() => {});
    scheduleIdleCountdownPrefetch();

    const frame2d = (now) => {
      requestAnimationFrame(frame2d);
      if (gateEl.classList.contains('hidden') || !ctx2d) return;
      const tSec = now * 0.001;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const usePortrait = (vw / vh) < 0.90 && Boolean(mobImg);
      curMx += (targetMx - curMx) * 0.055;
      curMy += (targetMy - curMy) * 0.055;
      const breathX = Math.sin(tSec * 0.41) * 0.075 + Math.cos(tSec * 0.23) * 0.035;
      const breathY = Math.cos(tSec * 0.34) * 0.065;
      const camVecX = curMx * 0.88 + breathX;
      const camVecY = curMy * 0.88 + breathY;

      const proj = applyCrtDomProjection(vw, vh, usePortrait, camVecX, camVecY);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
      const W = Math.max(1, Math.floor(vw * dpr));
      const H = Math.max(1, Math.floor(vh * dpr));
      if (fb2d.width !== W || fb2d.height !== H) {
        fb2d.width = W;
        fb2d.height = H;
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.fillStyle = '#120f08';
      ctx2d.fillRect(0, 0, vw, vh);

      const envImg = usePortrait ? mobImg : (deskImg || mobImg);
      if (envImg && envImg.naturalWidth > 0) {
        const iw = envImg.naturalWidth;
        const ih = envImg.naturalHeight;
        const uLeft = Math.max(0, Math.min(1 - proj.spanX, proj.pAx - proj.monShiftX - 0.5 * proj.spanX));
        const vTopGl = proj.pAy - proj.monShiftY + 0.5 * proj.spanY;
        const syTop = Math.max(0, Math.min(ih * (1 - proj.spanY), (1.0 - vTopGl) * ih));
        ctx2d.drawImage(envImg, uLeft * iw, syTop, proj.spanX * iw, proj.spanY * ih, 0, 0, vw, vh);
      }

      // Inner Sony Trinitron curved CRT phosphor glass feed & ceiling-troffer reflection
      ctx2d.save();
      const r = Math.min(proj.glassWidthPx, proj.glassHeightPx) * 0.055;
      ctx2d.beginPath();
      if (typeof ctx2d.roundRect === 'function') {
        ctx2d.roundRect(proj.glassLeftPx, proj.glassTopPx, proj.glassWidthPx, proj.glassHeightPx, r);
      } else {
        ctx2d.rect(proj.glassLeftPx, proj.glassTopPx, proj.glassWidthPx, proj.glassHeightPx);
      }
      ctx2d.clip();
      ctx2d.fillStyle = '#030b0d';
      ctx2d.fillRect(proj.glassLeftPx, proj.glassTopPx, proj.glassWidthPx, proj.glassHeightPx);
      if (feedImg && feedImg.naturalWidth > 0) {
        ctx2d.globalAlpha = 0.42;
        ctx2d.drawImage(feedImg, proj.glassLeftPx, proj.glassTopPx, proj.glassWidthPx, proj.glassHeightPx);
      }
      ctx2d.globalAlpha = 1.0;
      const glare = ctx2d.createRadialGradient(
        proj.glassLeftPx + proj.glassWidthPx * 0.46,
        proj.glassTopPx + proj.glassHeightPx * 0.10,
        4,
        proj.glassLeftPx + proj.glassWidthPx * 0.50,
        proj.glassTopPx + proj.glassHeightPx * 0.36,
        proj.glassWidthPx * 0.65
      );
      glare.addColorStop(0, 'rgba(220, 245, 255, 0.14)');
      glare.addColorStop(1, 'rgba(2, 12, 16, 0.22)');
      ctx2d.fillStyle = glare;
      ctx2d.fillRect(proj.glassLeftPx, proj.glassTopPx, proj.glassWidthPx, proj.glassHeightPx);
      ctx2d.restore();
    };
    requestAnimationFrame(frame2d);
    return;
  }

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[Arrival Backrooms CRT Shader]', gl.getShaderInfoLog(sh));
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

  const uEnvTexLoc      = gl.getUniformLocation(prog, 'uEnvTex');
  const uDepthTexLoc    = gl.getUniformLocation(prog, 'uDepthTex');
  const uFeedTexLoc     = gl.getUniformLocation(prog, 'uFeedTex');
  const uResLoc         = gl.getUniformLocation(prog, 'uRes');
  const uTimeLoc        = gl.getUniformLocation(prog, 'uTime');
  const uCamVecLoc      = gl.getUniformLocation(prog, 'uCamVec');
  const uParallaxAmtLoc = gl.getUniformLocation(prog, 'uParallaxAmt');
  const uUvSpanLoc      = gl.getUniformLocation(prog, 'uUvSpan');
  const uPhotoAnchorLoc = gl.getUniformLocation(prog, 'uPhotoAnchor');
  const uGlassRectLoc   = gl.getUniformLocation(prog, 'uGlassRect');
  const uAudioPulseLoc  = gl.getUniformLocation(prog, 'uAudioPulse');
  const uScreenLumLoc   = gl.getUniformLocation(prog, 'uScreenLum');
  const uFadeInLoc      = gl.getUniformLocation(prog, 'uFadeIn');
  const uCrtBootLoc     = gl.getUniformLocation(prog, 'uCrtBoot');

  let deskEnvTex   = createFallbackTexture(gl, 24, 22, 16);
  let deskDepthTex = createFallbackTexture(gl, 96, 64, 16);
  let mobEnvTex    = deskEnvTex;
  let mobDepthTex  = deskDepthTex;
  let feedTex      = createFallbackTexture(gl, 8, 14, 18);

  let deskReady = false;
  let mobReady = false;
  let fadeVal = 0.0;
  let crtBootVal = 0.0;

  // Load primary plate for current viewport orientation first for fastest first paint
  const bootPortrait = (window.innerWidth / Math.max(window.innerHeight, 1)) < 0.90;

  const loadDesktopSet = () => Promise.all([
    loadImageElement('assets/ue5-arrival-env.webp'),
    loadImageElement('assets/ue5-arrival-depth.webp')
  ]).then(([envImg, depthImg]) => {
    deskEnvTex = createPhotoTexture(gl, envImg);
    deskDepthTex = createPhotoTexture(gl, depthImg);
    deskReady = true;
  });

  const loadMobileSet = () => Promise.all([
    loadImageElement('assets/ue5-arrival-env-mobile.webp'),
    loadImageElement('assets/ue5-arrival-depth-mobile.webp')
  ]).then(([envImg, depthImg]) => {
    mobEnvTex = createPhotoTexture(gl, envImg);
    mobDepthTex = createPhotoTexture(gl, depthImg);
    mobReady = true;
  });

  loadImageElement('assets/ue5-crt-feed.webp').then((feedImg) => {
    feedTex = createPhotoTexture(gl, feedImg);
  }).catch(() => {});

  if (bootPortrait) {
    loadMobileSet().catch(() => { mobReady = true; }).finally(() => {
      scheduleIdleCountdownPrefetch();
      loadDesktopSet().catch(() => { deskReady = true; });
    });
  } else {
    loadDesktopSet().catch(() => { deskReady = true; }).finally(() => {
      scheduleIdleCountdownPrefetch();
      loadMobileSet().catch(() => { mobReady = true; });
    });
  }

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
    const tSec = now * 0.001;

    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const usePortrait = (vw / vh) < 0.90 && mobReady;

    if (usePortrait ? mobReady : deskReady) {
      if (fadeVal < 1.0) fadeVal = Math.min(1.0, fadeVal + dt * 3.0);
      if (crtBootVal < 1.0) crtBootVal = Math.min(1.0, crtBootVal + dt * 1.65);
    }

    // Damped 35mm fluid-head camera inertia + organic handheld micro-breathing
    curMx += (targetMx - curMx) * 0.055;
    curMy += (targetMy - curMy) * 0.055;

    const breathX = Math.sin(tSec * 0.41) * 0.075 + Math.cos(tSec * 0.23) * 0.035;
    const breathY = Math.cos(tSec * 0.34) * 0.065;
    const camVecX = curMx * 0.88 + breathX;
    const camVecY = curMy * 0.88 + breathY;

    const { plate, spanX, spanY } = computePlateProjection(vw, vh, usePortrait);
    const [pAx, pAy] = plate.anchor;
    const [parX, parY] = plate.parallax;
    const [gu0, gv0, gu1, gv1] = plate.glassRect;

    // Exact lockstep DOM projection of the CRT glass opening (0.00px drift against WebGL2 glass tube)
    const monShiftX = camVecX * (MON_DEPTH - 0.30) * parX;
    const monShiftY = camVecY * (MON_DEPTH - 0.30) * parY;

    const vUvX0 = 0.5 + (gu0 + monShiftX - pAx) / spanX;
    const vUvX1 = 0.5 + (gu1 + monShiftX - pAx) / spanX;
    const vUvY0 = 0.5 + (gv0 + monShiftY - pAy) / spanY;
    const vUvY1 = 0.5 + (gv1 + monShiftY - pAy) / spanY;

    const glassLeftPx = vUvX0 * vw;
    const glassWidthPx = Math.max(160, (vUvX1 - vUvX0) * vw);
    const glassTopPx = (1.0 - vUvY1) * vh;
    const glassHeightPx = Math.max(130, (vUvY1 - vUvY0) * vh);

    if (shellEl) {
      shellEl.style.setProperty('--crt-glass-l', `${glassLeftPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-glass-t', `${glassTopPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-glass-w', `${glassWidthPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-glass-h', `${glassHeightPx.toFixed(2)}px`);
      shellEl.style.setProperty('--crt-osd-sx', (glassWidthPx / 484.0).toFixed(4));
      shellEl.style.setProperty('--crt-osd-sy', (glassHeightPx / 392.0).toFixed(4));
    }

    // Center crt-suck-in zoom origin directly on the photographed CRT glass center
    const glassCenterXPct = ((glassLeftPx + glassWidthPx * 0.5) / vw) * 100.0;
    const glassCenterYPct = ((glassTopPx + glassHeightPx * 0.5) / vh) * 100.0;
    gateEl.style.setProperty('--crt-zoom-ox', `${glassCenterXPct.toFixed(2)}%`);
    gateEl.style.setProperty('--crt-zoom-oy', `${glassCenterYPct.toFixed(2)}%`);

    // Smooth decay of harmonic F#m11 soundcheck / syringe drain pulse
    const rawPulse = Number(window.__arrivalAudioPulse || 0);
    if (rawPulse > 0.001) {
      smoothPulse = Math.max(smoothPulse, Math.min(1.4, rawPulse));
      window.__arrivalAudioPulse = Math.max(0, rawPulse - dt * 2.4);
    }
    smoothPulse *= Math.exp(-dt * 3.4);

    const volNorm = volSliderEl ? (Math.max(0, Math.min(100, Number(volSliderEl.value) || 0)) / 100) : 0.65;
    const screenLum = (0.40 + volNorm * 0.60) * (0.25 + 0.75 * crtBootVal);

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
    gl.bindTexture(gl.TEXTURE_2D, usePortrait ? mobEnvTex : deskEnvTex);
    gl.uniform1i(uEnvTexLoc, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, usePortrait ? mobDepthTex : deskDepthTex);
    gl.uniform1i(uDepthTexLoc, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, feedTex);
    gl.uniform1i(uFeedTexLoc, 2);

    gl.uniform2f(uResLoc, W, H);
    gl.uniform1f(uTimeLoc, tSec);
    gl.uniform2f(uCamVecLoc, camVecX, camVecY);
    gl.uniform2f(uParallaxAmtLoc, parX, parY);
    gl.uniform2f(uUvSpanLoc, spanX, spanY);
    gl.uniform2f(uPhotoAnchorLoc, pAx, pAy);
    gl.uniform4f(uGlassRectLoc, gu0, gv0, gu1, gv1);
    gl.uniform1f(uAudioPulseLoc, smoothPulse);
    gl.uniform1f(uScreenLumLoc, screenLum);
    gl.uniform1f(uFadeInLoc, fadeVal);
    gl.uniform1f(uCrtBootLoc, crtBootVal);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  requestAnimationFrame(frame);
}
