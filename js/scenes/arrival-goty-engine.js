// heroin.digital v55.0 - Ray-Traced PBR Backrooms Desk, 1990s VHS Deck & Chromatic-Bokeh Cinema Lens Engine
// Physically anchors the weathered ProSync P70 / Kanonic 4:3 CRT monitor onto a carpeted Backrooms desk
// with Cook-Torrance microfacet PBR materials, 1-bounce ray-traced reflections, SDF ambient occlusion,
// volumetric fluorescent corridor haze, stacked T-120 VHS tapes, VCR VFD deck edge, coiled RCA/VGA cables,
// red-LED surge strip, clearcoat glass bottle, and wavelength-dispersed f/1.4 Vogel-disk chromatic bokeh.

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
uniform vec2  uMouse;

const float PI = 3.14159265359;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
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
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += noise2(p) * a;
    p = rot * p * 2.04 + vec2(5.3, 9.1);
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

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Material IDs:
// 1.0  = Gritty Woven Carpeted Backrooms Desk (with damp glossy stain patches)
// 2.0  = Left Foreground Scrawled-Graffiti Mustard Wall
// 3.0  = Backrooms Level-0 Damp Yellow Chevron Wallpaper Corridor Walls & Baseboard
// 4.0  = Perforated Acoustic Drop-Ceiling Grid
// 5.0  = Buzzing Warm-White Fluorescent Ceiling Light Panels (Emissive)
// 6.0  = Coiled Braided Rubber VGA / Composite Cables + Gold RCA Plugs
// 7.0  = Glossy Dark Surge Protector Power Strip
// 8.0  = Glowing Red Rocker-Switch LEDs on Power Strip (Emissive)
// 9.0  = Knocked-Over Clearcoat Glass/Plastic Bottle on Left Desk
// 10.0 = Physical 3D Rear Housing & Stand Proxy of the ProSync P70 CRT Monitor
// 11.0 = Stacked 1990s T-120 VHS Videocassettes on Left Foreground Desk
// 12.0 = Brushed-Metal 1990s Hi-Fi VCR Deck Chassis on Right Desk
// 13.0 = Glowing Emerald-Cyan VCR VFD Timecode Strip (Emissive)
vec2 mapBackrooms(vec3 p) {
  vec2 res = vec2(1e5, 0.0);

  // Foreground Desk Surface & Props (y = -0.86, z in [-2.85, 0.5])
  if (p.z > -2.85 && p.y < -0.35) {
    float fiber = (noise2(p.xz * 78.0) - 0.5) * 0.007 + (noise2(p.xz * 22.0) - 0.5) * 0.010;
    float dDesk = sdBox(p - vec3(0.0, -1.16 + fiber, -1.35), vec3(4.4, 0.30, 1.40));
    if (dDesk < res.x) res = vec2(dDesk, 1.0);

    // 6. Coiled VGA & RCA Composite Cables snaking across the right desk
    if (p.x > 0.32 && p.y < -0.68) {
      float w1 = sin(p.x * 4.2 + 0.5) * 0.16 - 1.50;
      float c1 = length(vec2(p.y - (-0.835 + max(0.0, sin(p.x * 7.0)) * 0.025), p.z - w1)) - 0.021;
      float w2 = cos(p.x * 3.6 - 0.8) * 0.22 - 1.32;
      float c2 = length(vec2(p.y - (-0.832 + max(0.0, cos(p.x * 6.2)) * 0.03), p.z - w2)) - 0.018;
      float w3 = sin(p.x * 5.4 + 2.1) * 0.19 - 1.66;
      float c3 = length(vec2(p.y - (-0.838), p.z - w3)) - 0.015;
      float w4 = cos(p.x * 2.7 + 1.4) * 0.24 - 1.14;
      float c4 = length(vec2(p.y - (-0.840), p.z - w4)) - 0.016;
      float dCab = min(min(c1, c2), min(c3, c4));
      if (dCab < res.x) res = vec2(dCab, 6.0);
    }

    // 7 & 8. Multi-Outlet Surge Strip + Glowing Red Rocker LEDs
    if (p.x > 1.15) {
      vec3 qP = p - vec3(1.92, -0.81, -1.82);
      float dStrip = sdRoundBox(qP, vec3(0.42, 0.045, 0.13), 0.012);
      if (dStrip < res.x) res = vec2(dStrip, 7.0);

      float led1 = length(p - vec3(1.70, -0.756, -1.76)) - 0.022;
      float led2 = length(p - vec3(2.00, -0.756, -1.78)) - 0.020;
      float dLed = min(led1, led2);
      if (dLed < res.x) res = vec2(dLed, 8.0);
    }

    // 12 & 13. 1990s Hi-Fi VCR Deck Edge peeking on right desk + Emerald VFD Display
    if (p.x > 0.72 && p.z < -1.15 && p.z > -2.35) {
      vec3 qV = p - vec3(1.56, -0.70, -1.42);
      qV.xz *= rot2(-0.18);
      float dVcr = sdRoundBox(qV, vec3(0.48, 0.15, 0.28), 0.014);
      // Recessed cassette slot
      float dSlot = sdBox(qV - vec3(-0.08, 0.04, 0.27), vec3(0.24, 0.032, 0.03));
      dVcr = max(dVcr, -dSlot);
      if (dVcr < res.x) res = vec2(dVcr, 12.0);

      // Glowing emerald-cyan VFD digital display strip
      float dVfd = sdBox(qV - vec3(0.22, 0.02, 0.282), vec3(0.11, 0.026, 0.008));
      if (dVfd < res.x) res = vec2(dVfd, 13.0);
    }

    // 9. Left-side Knocked-Over Clearcoat Bottle on Desk
    if (p.x < -0.72) {
      float body = sdCapsule(p, vec3(-1.54, -0.77, -1.52), vec3(-2.02, -0.76, -1.72), 0.088);
      float neck = sdCapsule(p, vec3(-1.46, -0.77, -1.48), vec3(-1.54, -0.77, -1.52), 0.036);
      float dBot = min(body, neck);
      if (dBot < res.x) res = vec2(dBot, 9.0);
    }

    // 11. Stacked 1990s T-120 VHS Videocassettes on Left Foreground Desk
    if (p.x < -0.62 && p.z > -1.85 && p.z < -0.82) {
      vec3 qT1 = p - vec3(-1.18, -0.815, -1.24);
      qT1.xz *= rot2(0.28);
      float tape1 = sdRoundBox(qT1, vec3(0.24, 0.036, 0.14), 0.006);

      vec3 qT2 = p - vec3(-1.22, -0.742, -1.26);
      qT2.xz *= rot2(0.12);
      float tape2 = sdRoundBox(qT2, vec3(0.24, 0.036, 0.14), 0.006);

      float dTapes = min(tape1, tape2);
      if (dTapes < res.x) res = vec2(dTapes, 11.0);
    }
  }

  // 10. Physical 3D Rear CRT Shell & Heavy Swivel Pedestal Base planted directly on the desk at z = -1.75
  if (abs(p.x) < 1.25 && p.z < -1.45 && p.z > -2.65 && p.y < 1.05) {
    float dBase = sdRoundBox(p - vec3(0.0, -0.80, -1.82), vec3(0.56, 0.06, 0.36), 0.02);
    float dBack = sdRoundBox(p - vec3(0.0, -0.02, -2.02), vec3(0.72, 0.68, 0.38), 0.05);
    float dCrtRear = min(dBase, dBack);
    if (dCrtRear < res.x) res = vec2(dCrtRear, 10.0);
  }

  // 2. Left Midground Dim Ochre Wall with Dark Scrawled Marker Graffiti
  float dLeftWall = sdBox(p - vec3(-2.35, 0.35, -3.35), vec3(1.55, 2.2, 0.22));
  if (dLeftWall < res.x) res = vec2(dLeftWall, 2.0);

  // 3. Backrooms Level-0 Receding Damp Yellow Corridor & Partition Walls
  float dCorridorFloor = p.y + 1.85;
  if (p.z <= -2.7 && dCorridorFloor < res.x) res = vec2(dCorridorFloor, 3.0);

  // 4. Acoustic Drop-Ceiling at y = 2.15
  float dCeil = 2.15 - p.y;
  if (dCeil < res.x) res = vec2(dCeil, 4.0);

  // 5. Buzzing Warm Fluorescent Ceiling Light Panels
  if (p.y > 1.95 && p.z < -2.8) {
    vec3 qFl = p;
    qFl.x = mod(qFl.x + 1.35, 3.4) - 1.7;
    qFl.z = mod(qFl.z + 2.2, 4.4) - 2.2;
    float dPanel = sdBox(qFl - vec3(0.0, 2.13, 0.0), vec3(0.42, 0.04, 0.92));
    if (dPanel < res.x) res = vec2(dPanel, 5.0);
  }

  // Staggered Level-0 Partition Pillars & Far Hallway Walls
  float wMidRight = sdBox(p - vec3(2.85, 0.15, -5.8), vec3(1.15, 2.05, 0.28));
  float wAlcove   = sdBox(p - vec3(0.55, 0.15, -7.8), vec3(1.45, 2.05, 0.28));
  float wFarBack  = sdBox(p - vec3(1.20, 0.15, -12.8), vec3(6.50, 2.15, 0.35));
  float wFarRight = sdBox(p - vec3(4.35, 0.15, -8.5), vec3(0.30, 2.15, 6.50));
  float dWalls = min(min(wMidRight, wAlcove), min(wFarBack, wFarRight));
  if (dWalls < res.x) res = vec2(dWalls, 3.0);

  return res;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0028, 0.0);
  return normalize(vec3(
    mapBackrooms(p + e.xyy).x - mapBackrooms(p - e.xyy).x,
    mapBackrooms(p + e.yxy).x - mapBackrooms(p - e.yxy).x,
    mapBackrooms(p + e.yyx).x - mapBackrooms(p - e.yyx).x
  ));
}

// Procedural PBR Normal Bump Perturbation per Material
vec3 perturbNormal(vec3 p, vec3 n, float mat) {
  if (mat == 1.0) {
    // Carpet loop-pile micro-relief
    float e = 0.012;
    float h0 = noise2(p.xz * 120.0);
    float hx = noise2((p.xz + vec2(e, 0.0)) * 120.0);
    float hz = noise2((p.xz + vec2(0.0, e)) * 120.0);
    return normalize(n + vec3(h0 - hx, 0.0, h0 - hz) * 0.42);
  } else if (mat == 3.0 || mat == 2.0) {
    // Ribbed wallpaper vertical texture + damp plaster warp
    float w = sin(p.x * 42.0) * 0.06 + (noise2(p.xy * 18.0) - 0.5) * 0.08;
    return normalize(n + vec3(w, w * 0.4, 0.0));
  } else if (mat == 12.0) {
    // Brushed aluminum horizontal streaks on VCR deck
    float b = (noise2(vec2(p.x * 16.0, p.y * 240.0)) - 0.5) * 0.12;
    return normalize(n + vec3(0.0, b, 0.0));
  }
  return n;
}

// 5-Step SDF Ambient Occlusion for crisp crevice contact shadows
float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.02 + 0.09 * float(i);
    float d = mapBackrooms(pos + h * nor).x;
    occ += (h - d) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.4 * occ, 0.18, 1.0);
}

float calcSoftShadow(vec3 ro, vec3 rd, float mint, float maxt) {
  float res = 1.0;
  float t = mint;
  for (int i = 0; i < 16; i++) {
    float h = mapBackrooms(ro + rd * t).x;
    res = min(res, 6.8 * h / t);
    t += clamp(h, 0.03, 0.30);
    if (res < 0.02 || t > maxt) break;
  }
  return clamp(res, 0.08, 1.0);
}

// Cook-Torrance Microfacet PBR BRDF (GGX + Schlick Fresnel + Smith Geometry)
vec3 evalPBR(vec3 n, vec3 v, vec3 l, vec3 albedo, float rough, float metal, vec3 lightCol) {
  vec3 h = normalize(v + l);
  float ndl = max(dot(n, l), 0.0);
  float ndv = max(dot(n, v), 0.001);
  float ndh = max(dot(n, h), 0.0);
  float hdv = max(dot(h, v), 0.0);

  vec3 f0 = mix(vec3(0.04), albedo, metal);
  vec3 F = f0 + (1.0 - f0) * pow(1.0 - hdv, 5.0);

  float a = max(rough * rough, 0.008);
  float a2 = a * a;
  float denom = ndh * ndh * (a2 - 1.0) + 1.0;
  float D = a2 / (PI * denom * denom);

  float k = (rough + 1.0);
  k = (k * k) * 0.125;
  float gv = ndv / (ndv * (1.0 - k) + k);
  float gl = ndl / (ndl * (1.0 - k) + k);
  float G = gv * gl;

  vec3 spec = (D * F * G) / max(4.0 * ndv * ndl, 0.001);
  vec3 kD = (1.0 - F) * (1.0 - metal);
  return (kD * albedo / PI + spec) * lightCol * ndl;
}

// Fast 1-Bounce Ray-Traced Reflection Sampler for Glossy / Wet / Metallic Surfaces
vec3 traceReflectionBounce(vec3 ro, vec3 rd, float flicker) {
  float t = 0.02;
  float mat = 0.0;
  for (int i = 0; i < 24; i++) {
    vec2 h = mapBackrooms(ro + rd * t);
    if (h.x < 0.008) { mat = h.y; break; }
    t += h.x;
    if (t > 12.0) break;
  }
  if (mat == 5.0) return vec3(3.4, 3.1, 2.2) * flicker;
  if (mat == 8.0) return vec3(3.8, 0.25, 0.08);
  if (mat == 13.0) return vec3(0.18, 2.6, 1.8);
  if (mat == 3.0) return vec3(0.68, 0.56, 0.22) * flicker;
  if (mat == 4.0) return vec3(0.42, 0.36, 0.18) * flicker;
  if (mat == 10.0) return vec3(0.10, 0.24, 1.35); // CRT blue screen bounce
  // Corridor ambient + CRT blue bounce fallback
  float crtAlign = pow(max(dot(rd, normalize(vec3(0.0, 0.15, -1.0))), 0.0), 4.0);
  return vec3(0.40, 0.34, 0.14) * flicker + vec3(0.06, 0.22, 1.25) * crtAlign * 0.7;
}

// Evaluate PBR Material Properties
void getMaterial(vec3 p, float mat, out vec3 alb, out float rough, out float metal, out float clearcoat) {
  alb = vec3(0.32, 0.27, 0.13);
  rough = 0.85;
  metal = 0.0;
  clearcoat = 0.0;

  if (mat == 1.0) {
    float speck1 = noise2(p.xz * 95.0);
    float speck2 = noise2(p.xz * 240.0);
    float dampPatch = smoothstep(0.56, 0.78, fbm(p.xz * 2.4 + vec2(1.7, 3.1)));
    alb = mix(vec3(0.11, 0.09, 0.045), vec3(0.28, 0.23, 0.12), speck1 * 0.65 + speck2 * 0.35);
    alb *= mix(1.0, 0.68, dampPatch);
    rough = mix(0.92, 0.34, dampPatch); // Damp stains catch real specular reflections!
    clearcoat = dampPatch * 0.35;
  } else if (mat == 2.0) {
    alb = vec3(0.24, 0.19, 0.075);
    vec2 gUv = p.xy * 2.1 + vec2(3.4, 0.6);
    float stroke1 = abs(sin(gUv.x * 3.8 + fbm(gUv * 2.5) * 3.2) - cos(gUv.y * 4.1));
    float stroke2 = abs(fbm(gUv * 4.2) - 0.48);
    float mask = smoothstep(-2.1, -1.0, p.x) * smoothstep(-0.7, 1.3, p.y);
    float ink = (1.0 - smoothstep(0.03, 0.11, stroke1)) + (1.0 - smoothstep(0.015, 0.05, stroke2));
    alb = mix(alb, vec3(0.018, 0.015, 0.01), clamp(ink * mask * 0.88, 0.0, 0.92));
    rough = mix(0.84, 0.42, clamp(ink * mask, 0.0, 1.0));
  } else if (mat == 3.0) {
    float vStripe = sin(p.x * 36.0) * 0.5 + 0.5;
    float chev = sin((p.x * 18.0 + abs(fract(p.x * 4.5) - 0.5) * 6.0) + p.y * 22.0) * 0.5 + 0.5;
    float damp = smoothstep(-1.85, -1.05, p.y);
    float stain = smoothstep(0.55, 0.82, fbm(p.xy * 1.6));
    alb = vec3(0.58, 0.48, 0.18) * (0.86 + 0.10 * vStripe + 0.08 * chev) * (0.55 + 0.45 * damp);
    alb *= mix(1.0, 0.72, stain * 0.5);
    rough = mix(0.82, 0.38, stain * (1.0 - damp * 0.5));
    if (p.y < -1.72) {
      alb = vec3(0.06, 0.05, 0.025);
      rough = 0.36;
    }
  } else if (mat == 4.0) {
    vec2 tile = abs(fract(p.xz * 0.85) - 0.5);
    float grid = smoothstep(0.012, 0.026, min(tile.x, tile.y));
    float perf = noise2(p.xz * 85.0);
    alb = vec3(0.36, 0.32, 0.16) * (0.55 + 0.45 * grid) * (0.9 + 0.1 * perf);
    rough = mix(0.35, 0.92, grid);
  } else if (mat == 6.0) {
    // Coiled braided rubber + occasional colored RCA composite jackets (Yellow/Red/White)
    float seg = hash21(floor(p.xz * 5.0));
    if (seg > 0.86) { alb = vec3(0.75, 0.58, 0.06); rough = 0.28; }
    else if (seg > 0.74) { alb = vec3(0.65, 0.08, 0.06); rough = 0.28; }
    else if (seg > 0.45) { alb = vec3(0.14, 0.14, 0.13); rough = 0.34; }
    else { alb = vec3(0.03, 0.03, 0.035); rough = 0.30; }
    clearcoat = 0.35;
  } else if (mat == 7.0) {
    alb = vec3(0.035, 0.035, 0.04);
    rough = 0.28;
    clearcoat = 0.45;
  } else if (mat == 9.0) {
    // Clearcoat Translucent Bottle
    alb = vec3(0.36, 0.34, 0.24);
    rough = 0.12;
    metal = 0.08;
    clearcoat = 0.95;
  } else if (mat == 10.0) {
    alb = vec3(0.24, 0.21, 0.14);
    rough = 0.58;
  } else if (mat == 11.0) {
    // 1990s T-120 VHS Videocassette (matte black ABS + white/red spine label)
    float spineLabel = smoothstep(-0.79, -0.77, p.y) * smoothstep(-0.72, -0.74, p.y);
    float redStripe = step(0.62, fract(p.x * 9.0));
    alb = mix(vec3(0.04, 0.04, 0.045), mix(vec3(0.82, 0.78, 0.68), vec3(0.72, 0.12, 0.08), redStripe), spineLabel * 0.85);
    rough = mix(0.42, 0.24, spineLabel);
    clearcoat = 0.32;
  } else if (mat == 12.0) {
    // Brushed Dark-Gunmetal 1990s Hi-Fi VCR Deck
    alb = vec3(0.085, 0.088, 0.095);
    rough = 0.28;
    metal = 0.72;
    clearcoat = 0.40;
  }
}

// Trace primary ray with PBR + AO + Soft Shadow + 1-Bounce Ray-Traced Reflection + Volumetric Dust
vec4 traceRay(vec3 ro, vec3 rd, float flicker, float time) {
  float t = 0.0;
  float mat = 0.0;
  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    vec2 h = mapBackrooms(p);
    if (h.x < 0.0032) { mat = h.y; break; }
    t += h.x;
    if (t > 20.0) break;
  }

  vec3 bgFog = vec3(0.42, 0.35, 0.14) * flicker;
  if (mat < 0.5) return vec4(bgFog, 20.0);

  vec3 p = ro + rd * t;
  vec3 n = calcNormal(p);

  // Emissive Materials
  if (mat == 5.0) return vec4(vec3(3.4, 3.15, 2.25) * flicker, t);
  if (mat == 8.0) return vec4(vec3(4.2, 0.24, 0.08), t);
  if (mat == 13.0) {
    // Pulsing 1990s VCR Emerald-Cyan VFD Timecode Segment Flicker
    float seg = 0.82 + 0.18 * step(0.4, fract(p.x * 48.0));
    return vec4(vec3(0.16, 2.85, 1.95) * seg, t);
  }

  vec3 alb;
  float rough, metal, clearcoat;
  getMaterial(p, mat, alb, rough, metal, clearcoat);
  n = perturbNormal(p, n, mat);

  vec3 v = -rd;
  float ao = calcAO(p, n);

  // Deep Contact Ambient Occlusion directly underneath the CRT footprint
  if (mat == 1.0) {
    float boxUnder = max(abs(p.x) - 0.84, abs(p.z + 1.80) - 0.44);
    ao *= smoothstep(-0.18, 0.30, boxUnder);
  }

  // Light 1: Warm Overhead Backrooms Corridor Fluorescent Bank
  vec3 hallLightPos = vec3(1.9, 1.95, -5.0);
  vec3 lHall = hallLightPos - p;
  float dHall = max(length(lHall), 0.5);
  vec3 lHallDir = lHall / dHall;
  float sh = (p.z > -3.4) ? calcSoftShadow(p + n * 0.015, lHallDir, 0.04, 4.6) : 1.0;
  vec3 hallCol = vec3(1.75, 1.48, 0.72) * (3.6 * flicker / (1.0 + dHall * dHall * 0.042)) * sh;

  // Light 2: Deep Corridor Fluorescent Fill
  vec3 deepPos = vec3(0.8, 1.95, -9.2);
  vec3 lDeep = deepPos - p;
  float dDeep = max(length(lDeep), 0.8);
  vec3 deepCol = vec3(1.55, 1.32, 0.62) * (2.7 * flicker / (1.0 + dDeep * dDeep * 0.032));

  // Light 3: Cobalt-Blue 1990s VHS Menu CRT Screen Phosphor Spill
  vec3 crtPos = vec3(0.0, -0.02, -1.48);
  vec3 lCrt = crtPos - p;
  float dCrt = max(length(lCrt), 0.25);
  float crtCone = smoothstep(-0.22, 0.68, (p.z - (-1.58)));
  float crtPulse = 0.94 + 0.06 * sin(time * 24.0 + sin(time * 3.7));
  vec3 crtCol = vec3(0.10, 0.32, 2.25) * (crtCone * crtPulse / (1.0 + dCrt * dCrt * 1.95));

  // Direct Cook-Torrance PBR Lighting
  vec3 col = vec3(0.0);
  col += evalPBR(n, v, lHallDir, alb, rough, metal, hallCol);
  col += evalPBR(n, v, lDeep / dDeep, alb, rough, metal, deepCol);
  col += evalPBR(n, v, lCrt / dCrt, alb, rough, metal, crtCol);

  // Ambient bounce + contact AO
  col += alb * vec3(0.15, 0.13, 0.06) * ao;

  // Warm amber CRT power-LED & emerald VCR VFD local desk bounce
  float dOrange = length(p - vec3(0.14, -0.81, -1.54));
  col += vec3(1.2, 0.42, 0.06) * exp(-dOrange * dOrange * 52.0) * 0.58;
  float dVfdGlow = length(p - vec3(1.62, -0.78, -1.16));
  col += vec3(0.08, 1.15, 0.78) * exp(-dVfdGlow * dVfdGlow * 28.0) * 0.36;

  // 1-Bounce Ray-Traced Specular Reflection on Glossy / Wet / Metallic Surfaces!
  if (rough < 0.46 || clearcoat > 0.25) {
    vec3 reflDir = reflect(rd, n);
    float ndv = max(dot(n, v), 0.001);
    float fresnel = mix(0.04, 1.0, pow(1.0 - ndv, 5.0));
    vec3 envRefl = traceReflectionBounce(p + n * 0.014, reflDir, flicker);
    float reflStrength = clamp((1.0 - rough) * 0.65 + clearcoat * 0.55 + metal * 0.45, 0.0, 1.0);
    col += envRefl * mix(vec3(fresnel), alb, metal) * reflStrength * ao;
  }

  // Subtle Volumetric Fluorescent Corridor Haze + Foreground CRT Dust Scatter
  float fog = 1.0 - exp(-max(0.0, t - 2.1) * 0.072);
  float beam = pow(max(dot(rd, normalize(hallLightPos - ro)), 0.0), 6.0) * smoothstep(2.0, 9.0, t);
  col += vec3(1.25, 1.06, 0.52) * beam * 0.14 * flicker;
  col = mix(col, bgFog * 1.18, clamp(fog, 0.0, 0.82));

  return vec4(col, t);
}

void main() {
  vec2 aspectUv = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);

  // Subtle 60Hz fluorescent ballast hum + rare micro-voltage dip
  float flicker = 0.985 + 0.015 * sin(uTime * 37.0) * sin(uTime * 11.3);

  // Macro 50mm f/1.4 Cinema Camera Seated at the Backrooms Desk
  // Gentle 2.8cm parallax shift from mouse movement makes ray-traced reflections come alive!
  vec3 camShift = vec3(uMouse.x * 0.032, uMouse.y * 0.018, 0.0);
  vec3 ro = vec3(0.0, -0.22, 0.42) + camShift;
  vec3 ta = vec3(0.05, -0.18, -3.5);
  vec3 fwd = normalize(ta - ro);
  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, fwd);

  // Physical Shallow Depth-of-Field + Wavelength-Dispersed Chromatic Bokeh (10-tap Vogel Disk!)
  float focalDist = 2.05;
  float aperture = 0.074;

  vec3 centerRd = normalize(fwd * 1.48 + aspectUv.x * right + aspectUv.y * up);
  vec3 focusPt = ro + centerRd * focalDist;

  // Radial lens chromatic dispersion factor (stronger toward frame edges like vintage 1990s glass)
  float r2 = dot(aspectUv, aspectUv);
  float caEdge = 0.0045 + r2 * 0.016;

  vec3 accum = vec3(0.0);
  const int SAMPLES = 10;
  float jitter = hash21(gl_FragCoord.xy + fract(uTime) * 17.0) * 6.2831853;

  for (int s = 0; s < SAMPLES; s++) {
    float frac = (float(s) + 0.5) / float(SAMPLES);
    float r = sqrt(frac) * aperture;
    float theta = float(s) * 2.39996323 + jitter;
    vec3 lensOff = (cos(theta) * right + sin(theta) * up) * r;
    vec3 rayOrig = ro + lensOff;

    // Chromatic Dispersion across the aperture: slightly shift focal plane & lateral vector per channel
    // Uses alternating spectral weights so 10 rays yield authentic red/cyan/amber optical bokeh blur at 60fps!
    int ch = s % 3;
    float dispScale = (ch == 0) ? (1.0 + caEdge) : ((ch == 2) ? (1.0 - caEdge) : 1.0);
    vec3 chromaTarget = ro + normalize(fwd * 1.48 + (aspectUv.x * dispScale) * right + (aspectUv.y * dispScale) * up) * (focalDist * (ch == 0 ? 1.015 : (ch == 2 ? 0.985 : 1.0)));
    vec3 rayDir = normalize(chromaTarget - rayOrig);
    vec3 sampleCol = traceRay(rayOrig, rayDir, flicker, uTime).rgb;

    // Spectral tint weights sum symmetrically to balanced white while giving out-of-focus edges real chromatic blur
    vec3 w = (ch == 0) ? vec3(1.42, 0.92, 0.66) : ((ch == 1) ? vec3(0.84, 1.18, 0.98) : vec3(0.74, 0.90, 1.36));
    accum += sampleCol * w;
  }
  vec3 col = accum / float(SAMPLES);

  // Subtle floating dust motes catching CRT blue & fluorescent yellow light
  vec2 dustUv = aspectUv * 14.0 + vec2(uTime * 0.08, -uTime * 0.14);
  float dustCell = hash21(floor(dustUv));
  if (dustCell > 0.965) {
    vec2 f = fract(dustUv) - 0.5;
    float d = exp(-dot(f, f) * 58.0) * (0.4 + 0.6 * sin(uTime * 2.4 + dustCell * 40.0));
    col += mix(vec3(0.85, 0.78, 0.42), vec3(0.35, 0.65, 1.0), smoothstep(0.65, 0.15, length(aspectUv))) * d * 0.28;
  }

  // Subtle analog VHS chroma-bleed scanlines in bright out-of-focus corridor highlights
  float hallScan = 0.965 + 0.035 * sin(gl_FragCoord.y * 2.15);
  col *= hallScan;

  // ACES Filmic Tone Mapping + Vintage 50mm Lens Vignette + Fine 35mm / Hi8 Sensor Grain
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col *= 1.0 - r2 * 0.36;
  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 13.7) * 99.0) - 0.5) * 0.028;
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)) + grain;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// Generate a High-Detail PBR Weathered Beige ABS Plastic Texture (Micro-Grain + Yellowing Patina + Scuffs)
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
    // Fine injection-molded ABS pebble grain + micro dust/scuff specks
    const speck = rnd < 0.028 ? 22 : (rnd > 0.968 ? 192 : 112 + (rnd - 0.5) * 34);
    img.data[i] = speck;
    img.data[i + 1] = speck * 0.90;
    img.data[i + 2] = speck * 0.66;
    img.data[i + 3] = rnd < 0.028 ? 72 : 28;
  }
  ctx.putImageData(img, 0, 0);
  // Subtle aged bromine yellowing & handling smudges
  for (let k = 0; k < 22; k++) {
    ctx.fillStyle = k % 3 === 0 ? 'rgba(42, 32, 12, 0.07)' : 'rgba(210, 192, 138, 0.04)';
    ctx.beginPath();
    ctx.ellipse((k * 53) % 256, (k * 97) % 256, 18 + (k % 4) * 10, 5 + (k % 3) * 4, k * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  shell.style.setProperty('--plastic-grain-url', `url(${cv.toDataURL('image/png')})`);
}

// Live 1990s VCR Tape Counter (00:00:00) ticking while the Arrival CRT is visible
function startVhsTapeCounter(gateEl) {
  const counterEl = document.getElementById('vhsTapeCounter');
  if (!counterEl || counterEl.dataset.wired === '1') return;
  counterEl.dataset.wired = '1';
  let secs = 14; // Start slightly into tape for authentic paused-playback realism
  const fmt = (n) => String(n).padStart(2, '0');
  const render = () => {
    const h = Math.floor(secs / 3600) % 100;
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    counterEl.textContent = `${fmt(h)}:${fmt(m)}:${fmt(s)}`;
  };
  render();
  setInterval(() => {
    if (gateEl.classList.contains('hidden')) return;
    secs += 1;
    render();
  }, 1000);
}

export async function initArrivalGotyEngine() {
  const gateEl = document.getElementById('arrivalGate');
  const glCanvas = document.getElementById('arrival3dGlslCanvas');
  if (!gateEl || !glCanvas) return;

  applyWeatheredBeigePlasticTexture();
  startVhsTapeCounter(gateEl);

  // Subtle pointer parallax for ray-traced reflections & curved CRT glass glare
  let targetMx = 0, targetMy = 0, curMx = 0, curMy = 0;
  const shellEl = gateEl.querySelector('.crt-monitor-shell');
  window.addEventListener('pointermove', (e) => {
    if (gateEl.classList.contains('hidden')) return;
    targetMx = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 2.0;
    targetMy = -((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2.0;
  }, { passive: true });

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
  const uMouse = gl.getUniformLocation(prog, 'uMouse');

  function frame(now) {
    requestAnimationFrame(frame);
    if (gateEl.classList.contains('hidden')) return;

    // Smoothly damp pointer parallax and sync curved CRT glass reflection angle
    curMx += (targetMx - curMx) * 0.06;
    curMy += (targetMy - curMy) * 0.06;
    if (shellEl) {
      shellEl.style.setProperty('--crt-glare-x', `${(48.5 + curMx * 7.5).toFixed(2)}%`);
      shellEl.style.setProperty('--crt-glare-y', `${(6.2 - curMy * 4.5).toFixed(2)}%`);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.2);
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
    gl.uniform2f(uMouse, curMx, curMy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
}
