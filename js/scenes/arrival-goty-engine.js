// heroin.digital v49.0 — Photorealistic Unreal-Style 3D Raymarched Backrooms Desk & Shallow-DOF Lens Engine
// Physically anchors the weathered ProSync P70 / Kanonic 4:3 CRT monitor onto a textured Backrooms desk
// with tangled VGA/power cables, red-LED surge strip, knocked-over bottle, left graffiti wall,
// warm-yellow damp chevron Level-0 corridor & buzzing fluorescent ceiling lights in f/1.8 Vogel-disk bokeh.

const BACKROOMS_DESK_VERT = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const BACKROOMS_DESK_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2  uRes;
uniform float uTime;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += noise2(p) * a;
    p = p * 2.07 + vec2(5.3, 9.1);
    a *= 0.5;
  }
  return v;
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

// Material IDs:
// 1.0 = Gritty Woven Carpeted Backrooms Desk / Workbench Surface
// 2.0 = Left Foreground Scrawled-Graffiti Mustard Wall
// 3.0 = Backrooms Level-0 Damp Yellow Wallpaper Corridor Walls
// 4.0 = Acoustic Drop-Ceiling Grid
// 5.0 = Buzzing Warm-White Fluorescent Ceiling Light Panels
// 6.0 = Tangled Dark Rubber VGA / BNC / AC Cables on Right Desk
// 7.0 = Dark Surge Protector Power Strip
// 8.0 = Glowing Red Rocker-Switch LEDs on Power Strip
// 9.0 = Knocked-Over Translucent Plastic Bottle on Left Desk
// 10.0 = Physical 3D Rear Housing & Stand Shadow Proxy of the ProSync P70 CRT Monitor
vec2 mapBackrooms(vec3 p) {
  vec2 res = vec2(1e5, 0.0);

  // 1. Foreground Textured Carpeted Desk Surface (y = -0.86, extending from camera z=0.5 back to z=-2.65)
  if (p.z > -2.85 && p.y < -0.55) {
    float fiber = (noise2(p.xz * 75.0) - 0.5) * 0.009 + (noise2(p.xz * 22.0) - 0.5) * 0.012;
    float dDesk = sdBox(p - vec3(0.0, -1.16 + fiber, -1.35), vec3(4.2, 0.30, 1.38));
    if (dDesk < res.x) res = vec2(dDesk, 1.0);

    // 6. Tangled Coiled VGA & Power Cables snaking out from behind the CRT monitor across the right desk!
    if (p.x > 0.35 && p.y < -0.70) {
      float w1 = sin(p.x * 4.2 + 0.5) * 0.16 - 1.52;
      float c1 = length(vec2(p.y - (-0.835 + max(0.0, sin(p.x * 7.0)) * 0.025), p.z - w1)) - 0.022;
      float w2 = cos(p.x * 3.6 - 0.8) * 0.22 - 1.36;
      float c2 = length(vec2(p.y - (-0.832 + max(0.0, cos(p.x * 6.2)) * 0.03), p.z - w2)) - 0.019;
      float w3 = sin(p.x * 5.4 + 2.1) * 0.19 - 1.66;
      float c3 = length(vec2(p.y - (-0.838), p.z - w3)) - 0.016;
      float w4 = cos(p.x * 2.7 + 1.4) * 0.25 - 1.18;
      float c4 = length(vec2(p.y - (-0.840), p.z - w4)) - 0.017;
      float dCab = min(min(c1, c2), min(c3, c4));
      if (dCab < res.x) res = vec2(dCab, 6.0);
    }

    // 7 & 8. Right-side Multi-Outlet Power Strip + Glowing Red Rocker LEDs (matching right background of ref!)
    if (p.x > 1.15) {
      vec3 qP = p - vec3(1.88, -0.81, -1.78);
      float dStrip = sdRoundBox(qP, vec3(0.42, 0.045, 0.13), 0.012);
      if (dStrip < res.x) res = vec2(dStrip, 7.0);

      float led1 = length(p - vec3(1.66, -0.755, -1.72)) - 0.022;
      float led2 = length(p - vec3(1.96, -0.755, -1.74)) - 0.020;
      float dLed = min(led1, led2);
      if (dLed < res.x) res = vec2(dLed, 8.0);
    }

    // 9. Left-side Knocked-Over Cylindrical Bottle on Desk (matching left foreground of ref!)
    if (p.x < -0.75) {
      float body = sdCapsule(p, vec3(-1.42, -0.77, -1.36), vec3(-1.88, -0.76, -1.58), 0.088);
      float neck = sdCapsule(p, vec3(-1.35, -0.77, -1.32), vec3(-1.42, -0.77, -1.36), 0.036);
      float dBot = min(body, neck);
      if (dBot < res.x) res = vec2(dBot, 9.0);
    }
  }

  // 10. Physical 3D Rear CRT Shell & Heavy Swivel Pedestal Base planted directly on the desk at z = -1.75!
  // Sits directly behind the HTML ProSync P70 bezel so contact shadows & desk occlusion match 1:1!
  if (abs(p.x) < 1.25 && p.z < -1.45 && p.z > -2.65 && p.y < 1.05) {
    float dBase = sdRoundBox(p - vec3(0.0, -0.80, -1.82), vec3(0.56, 0.06, 0.36), 0.02);
    float dBack = sdRoundBox(p - vec3(0.0, -0.02, -2.02), vec3(0.72, 0.68, 0.38), 0.05);
    float dCrtRear = min(dBase, dBack);
    if (dCrtRear < res.x) res = vec2(dCrtRear, 10.0);
  }

  // 2. Left Midground Dim Ochre Wall with Dark Scrawled Marker Graffiti (x < -0.65, z = -3.35)
  float dLeftWall = sdBox(p - vec3(-2.35, 0.35, -3.35), vec3(1.55, 2.2, 0.22));
  if (dLeftWall < res.x) res = vec2(dLeftWall, 2.0);

  // 3. Backrooms Level 0 Receding Damp Yellow Corridor & Staggered Partition Walls (Right & Deep Center)
  float dCorridorFloor = p.y + 1.85;
  if (p.z <= -2.7 && dCorridorFloor < res.x) res = vec2(dCorridorFloor, 3.0);

  // Acoustic drop-ceiling at y = 2.15
  float dCeil = 2.15 - p.y;
  if (dCeil < res.x) res = vec2(dCeil, 4.0);

  // Buzzing Warm Fluorescent Ceiling Light Panels (creating bright warm bokeh highlights in upper-right!)
  if (p.y > 1.95 && p.z < -2.8) {
    vec3 qFl = p;
    qFl.x = mod(qFl.x + 1.35, 3.4) - 1.7;
    qFl.z = mod(qFl.z + 2.2, 4.4) - 2.2;
    float dPanel = sdBox(qFl - vec3(0.0, 2.13, 0.0), vec3(0.42, 0.04, 0.92));
    if (dPanel < res.x) res = vec2(dPanel, 5.0);
  }

  // Staggered Backrooms Level-0 Partition Pillars & Far Hallway Walls (matching warm lit yellow walls on right of ref!)
  float wMidRight = sdBox(p - vec3(2.85, 0.15, -5.8), vec3(1.15, 2.05, 0.28));
  float wAlcove   = sdBox(p - vec3(0.55, 0.15, -7.8), vec3(1.45, 2.05, 0.28));
  float wFarBack  = sdBox(p - vec3(1.20, 0.15, -12.8), vec3(6.50, 2.15, 0.35));
  float wFarRight = sdBox(p - vec3(4.35, 0.15, -8.5), vec3(0.30, 2.15, 6.50));
  float dWalls = min(min(wMidRight, wAlcove), min(wFarBack, wFarRight));
  if (dWalls < res.x) res = vec2(dWalls, 3.0);

  return res;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.003, 0.0);
  return normalize(vec3(
    mapBackrooms(p + e.xyy).x - mapBackrooms(p - e.xyy).x,
    mapBackrooms(p + e.yxy).x - mapBackrooms(p - e.yxy).x,
    mapBackrooms(p + e.yyx).x - mapBackrooms(p - e.yyx).x
  ));
}

float calcSoftShadow(vec3 ro, vec3 rd, float mint, float maxt) {
  float res = 1.0;
  float t = mint;
  for (int i = 0; i < 18; i++) {
    float h = mapBackrooms(ro + rd * t).x;
    res = min(res, 6.5 * h / t);
    t += clamp(h, 0.03, 0.28);
    if (res < 0.02 || t > maxt) break;
  }
  return clamp(res, 0.08, 1.0);
}

// Trace a single ray and return linear HDR color + hit distance t
vec4 traceRay(vec3 ro, vec3 rd, float flicker) {
  float t = 0.0;
  float mat = 0.0;
  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    vec2 h = mapBackrooms(p);
    if (h.x < 0.0035) { mat = h.y; break; }
    t += h.x;
    if (t > 20.0) break;
  }

  vec3 bgFog = vec3(0.42, 0.35, 0.14) * flicker;
  if (mat < 0.5) return vec4(bgFog, 20.0);

  vec3 p = ro + rd * t;
  vec3 n = calcNormal(p);

  // Emissive Materials first (Fluorescent Ceiling Lights & Power Strip Red LEDs)
  if (mat == 5.0) {
    return vec4(vec3(2.9, 2.75, 2.05) * flicker, t);
  }
  if (mat == 8.0) {
    return vec4(vec3(3.4, 0.22, 0.08), t);
  }

  // Base Material Albedo
  vec3 alb = vec3(0.32, 0.27, 0.13);
  float rough = 0.85;

  if (mat == 1.0) {
    // Gritty Oatmeal-Brown Woven Backrooms Desk / Carpet Fibers
    float speck1 = noise2(p.xz * 95.0);
    float speck2 = noise2(p.xz * 240.0);
    alb = mix(vec3(0.11, 0.09, 0.045), vec3(0.28, 0.23, 0.12), speck1 * 0.65 + speck2 * 0.35);
    rough = 0.95;
  } else if (mat == 2.0) {
    // Left Dim Mustard Wall + Hand-Scrawled Black Marker Graffiti Glyphs!
    alb = vec3(0.24, 0.19, 0.075);
    vec2 gUv = p.xy * 2.1 + vec2(3.4, 0.6);
    float stroke1 = abs(sin(gUv.x * 3.8 + fbm(gUv * 2.5) * 3.2) - cos(gUv.y * 4.1));
    float stroke2 = abs(fbm(gUv * 4.2) - 0.48);
    float mask = smoothstep(-2.1, -1.0, p.x) * smoothstep(-0.7, 1.3, p.y);
    float ink = (1.0 - smoothstep(0.03, 0.11, stroke1)) + (1.0 - smoothstep(0.015, 0.05, stroke2));
    alb = mix(alb, vec3(0.018, 0.015, 0.01), clamp(ink * mask * 0.88, 0.0, 0.92));
  } else if (mat == 3.0) {
    // Iconic Backrooms Level-0 Damp Yellow-Ochre Ribbed / Chevron Wallpaper + Dark Baseboard!
    float vStripe = sin(p.x * 36.0) * 0.5 + 0.5;
    float chev = sin((p.x * 18.0 + abs(fract(p.x * 4.5) - 0.5) * 6.0) + p.y * 22.0) * 0.5 + 0.5;
    float damp = smoothstep(-1.85, -1.15, p.y);
    alb = vec3(0.56, 0.47, 0.18) * (0.86 + 0.10 * vStripe + 0.08 * chev) * (0.55 + 0.45 * damp);
    if (p.y < -1.72) alb = vec3(0.07, 0.055, 0.025); // Dark rubber baseboard
  } else if (mat == 4.0) {
    // Acoustic Drop-Ceiling Tiles
    vec2 tile = abs(fract(p.xz * 0.85) - 0.5);
    float grid = smoothstep(0.012, 0.026, min(tile.x, tile.y));
    alb = vec3(0.36, 0.32, 0.16) * (0.55 + 0.45 * grid);
  } else if (mat == 6.0) {
    // Coiled Grey / Black VGA & Power Cables
    float cableVar = hash21(floor(p.xz * 6.0));
    alb = cableVar > 0.5 ? vec3(0.14, 0.14, 0.13) : vec3(0.035, 0.035, 0.038);
    rough = 0.38;
  } else if (mat == 7.0) {
    alb = vec3(0.04, 0.04, 0.045);
    rough = 0.45;
  } else if (mat == 9.0) {
    // Translucent Dust-Covered Plastic Bottle on Left Desk
    alb = vec3(0.34, 0.30, 0.20);
    rough = 0.28;
  } else if (mat == 10.0) {
    alb = vec3(0.22, 0.19, 0.13);
  }

  // Lighting:
  // 1) Bright Warm Backrooms Corridor Fluorescent Bounce from Upper-Right (x=1.8, y=2.0, z=-5.2)
  vec3 hallLightPos = vec3(1.9, 1.95, -5.0);
  vec3 lHall = hallLightPos - p;
  float dHall = max(length(lHall), 0.5);
  vec3 lHallDir = lHall / dHall;
  float sh = (p.z > -3.2) ? calcSoftShadow(p + n * 0.015, lHallDir, 0.04, 4.5) : 1.0;
  float diffHall = max(dot(n, lHallDir), 0.0) / (1.0 + dHall * dHall * 0.045);

  // 2) Secondary Deep Corridor Fluorescent Fill (x=0.6, y=2.0, z=-9.5)
  vec3 deepPos = vec3(0.8, 1.95, -9.2);
  vec3 lDeep = deepPos - p;
  float dDeep = max(length(lDeep), 0.8);
  float diffDeep = max(dot(n, lDeep / dDeep), 0.0) / (1.0 + dDeep * dDeep * 0.03);

  // 3) Cobalt-Blue CRT Screen Phosphor Spill onto Foreground Desk & Cables + Orange Power-LED Dot!
  vec3 crtPos = vec3(0.0, -0.05, -1.52);
  vec3 lCrt = crtPos - p;
  float dCrt = max(length(lCrt), 0.25);
  float crtCone = smoothstep(-0.2, 0.65, (p.z - (-1.58)));
  float diffCrt = max(dot(n, lCrt / dCrt), 0.0) * crtCone / (1.0 + dCrt * dCrt * 2.2);

  // Tiny warm orange power-LED bounce right on the desk below the bottom-right bezel!
  vec3 ledPos = vec3(0.14, -0.81, -1.54);
  float dOrange = length(p - ledPos);
  float orangeGlow = exp(-dOrange * dOrange * 55.0) * 0.55;

  // Deep Contact Ambient Occlusion directly underneath the ProSync P70 monitor footprint!
  float monContactAO = 1.0;
  if (mat == 1.0) {
    float boxUnder = max(abs(p.x) - 0.82, abs(p.z + 1.80) - 0.42);
    monContactAO = smoothstep(-0.18, 0.28, boxUnder);
  }

  vec3 col = alb * (
    vec3(1.55, 1.34, 0.66) * diffHall * sh * 2.8 * flicker +
    vec3(1.45, 1.25, 0.60) * diffDeep * 2.2 * flicker +
    vec3(0.14, 0.12, 0.055)
  ) * monContactAO;

  // Add subtle cobalt-blue CRT screen glow & amber LED desk bounce
  col += vec3(0.04, 0.14, 0.95) * diffCrt * 0.55;
  col += vec3(1.0, 0.36, 0.05) * orangeGlow;

  // Specular highlights on cables, bottle & power strip from right hallway light!
  if (rough < 0.6) {
    vec3 hV = normalize(lHallDir - rd);
    float sp = pow(max(dot(n, hV), 0.0), mix(48.0, 10.0, rough));
    col += vec3(1.2, 1.05, 0.65) * sp * 0.38 * sh;
  }

  // Warm atmospheric Backrooms distance haze
  float fog = 1.0 - exp(-max(0.0, t - 2.2) * 0.075);
  col = mix(col, bgFog * 1.15, clamp(fog, 0.0, 0.82));

  return vec4(col, t);
}

void main() {
  vec2 aspectUv = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);

  // Subtle 60Hz fluorescent ballast hum
  float flicker = 0.985 + 0.015 * sin(uTime * 37.0) * sin(uTime * 11.3);

  // Fixed Macro 50mm f/1.8 Cinema Camera Seated Directly at the Backrooms Desk!
  // Zero disconnected camera slide so the ProSync P70 monitor stays 100% bolted to the desk!
  vec3 ro = vec3(0.0, -0.22, 0.42);
  vec3 ta = vec3(0.05, -0.18, -3.5);
  vec3 fwd = normalize(ta - ro);
  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, fwd);

  // True Physical Shallow Depth-of-Field (Vogel Golden-Angle Aperture Disk Sampling!)
  // Focal plane locked right at the ProSync P70 CRT Monitor & Front Desk Edge (focalDist = 2.05m)
  // so foreground bottle/cables AND background yellow Backrooms hallway melt into realistic UE5 bokeh!
  float focalDist = 2.05;
  float aperture = 0.068;

  vec3 centerRd = normalize(fwd * 1.48 + aspectUv.x * right + aspectUv.y * up);
  vec3 focusPt = ro + centerRd * focalDist;

  vec3 accum = vec3(0.0);
  const int SAMPLES = 8;
  float jitter = hash21(gl_FragCoord.xy + fract(uTime) * 17.0) * 6.2831853;

  for (int s = 0; s < SAMPLES; s++) {
    float r = sqrt((float(s) + 0.5) / float(SAMPLES)) * aperture;
    float theta = float(s) * 2.39996323 + jitter;
    vec3 lensOff = (cos(theta) * right + sin(theta) * up) * r;
    vec3 rayOrig = ro + lensOff;
    vec3 rayDir  = normalize(focusPt - rayOrig);
    accum += traceRay(rayOrig, rayDir, flicker).rgb;
  }
  vec3 col = accum / float(SAMPLES);

  // Subtle CRT-era horizontal analog video lines in bright out-of-focus corridor highlights (matching ref!)
  float hallScan = 0.96 + 0.04 * sin(gl_FragCoord.y * 2.1);
  col *= hallScan;

  // ACES Filmic Tone Mapping + Natural Dark Corner Vignette + Fine 35mm Sensor Grain
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col *= 1.0 - dot(aspectUv, aspectUv) * 0.34;
  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 13.7) * 99.0) - 0.5) * 0.026;
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)) + grain;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// Generate a Photorealistic Weathered Beige ABS Plastic Speckle/Grime Texture for the ProSync P70 Bezel
function applyWeatheredBeigePlasticTexture() {
  const shell = document.querySelector('#arrivalGate .crt-monitor-shell');
  if (!shell || shell.dataset.textured === '1') return;
  shell.dataset.textured = '1';

  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const px = (i / 4) % 256;
    const py = Math.floor((i / 4) / 256);
    const h = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
    const rnd = h - Math.floor(h);
    // Fine ABS mold grain + occasional dark dust/scuff speck
    const speck = rnd < 0.025 ? 25 : (rnd > 0.97 ? 175 : 108 + (rnd - 0.5) * 28);
    img.data[i] = speck;
    img.data[i + 1] = speck * 0.91;
    img.data[i + 2] = speck * 0.68;
    img.data[i + 3] = rnd < 0.025 ? 65 : 24;
  }
  ctx.putImageData(img, 0, 0);
  // Subtle aged smudge streaks
  for (let k = 0; k < 18; k++) {
    ctx.fillStyle = 'rgba(28, 22, 10, 0.06)';
    ctx.beginPath();
    ctx.ellipse((k * 53) % 256, (k * 97) % 256, 18 + (k % 4) * 9, 6 + (k % 3) * 4, k * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  shell.style.setProperty('--plastic-grain-url', `url(${cv.toDataURL('image/png')})`);
}

export async function initArrivalGotyEngine() {
  const gateEl = document.getElementById('arrivalGate');
  const glCanvas = document.getElementById('arrival3dGlslCanvas');
  if (!gateEl || !glCanvas) return;

  applyWeatheredBeigePlasticTexture();

  const gl = glCanvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[Backrooms Desk 3D Shader]', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, BACKROOMS_DESK_VERT);
  const fs = compile(gl.FRAGMENT_SHADER, BACKROOMS_DESK_FRAG);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');

  function frame(now) {
    requestAnimationFrame(frame);
    if (gateEl.classList.contains('hidden')) return;

    // Render at crisp 1.15x DPR (8-tap Vogel DOF bokeh looks velvety smooth and locks 60fps!)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const W = Math.max(1, Math.floor(window.innerWidth * dpr));
    const H = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (glCanvas.width !== W || glCanvas.height !== H) {
      glCanvas.width = W;
      glCanvas.height = H;
    }

    gl.viewport(0, 0, W, H);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uTime, now * 0.001);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
}
