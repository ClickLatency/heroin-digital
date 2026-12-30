// heroin.digital v52.2 - Native Three.js r172 WebGPU + TSL Layer & Physically Grounded Flight Atmosphere
// World-Fidelity Visual Architecture:
//   - Multi-component Rayleigh + compressed Henyey-Greenstein Mie (g = 0.86) + Chappuis Ozone Sky Scattering
//   - Non-periodic 4-azimuth FBM Fresnel Ocean at y = 0.0 (zero Cartesian moiré, zero shoreline Z-scalloping,
//     distance-filtered microfacet solar glitter, and exact sky-horizon convergence)
//   - Planetary curvature horizon apron (1.4 km -> 28 km)
//   - Unified Linear-HDR Aerial Perspective shader injection on terrain & 3D buildings with radial 7x7 grid
//     perimeter feathering, satellite path-radiance calibration, coastal water harmonization & cliff rock relief

import { THREE, HERO_THREE_ENGINE, initWebGpuTslBridge } from '../three-runtime.js?v=69';

let _overlayCanvas = null;

export function setWebGpuOverlaySuppressed(suppressed) {
  if (_overlayCanvas) {
    _overlayCanvas.style.display = suppressed ? 'none' : '';
  }
}

function updateLookDevEngineBadge(label) {
  const drawer = document.getElementById('lookdevPanel') || document.getElementById('lookDevDrawer');
  if (!drawer) return;
  let badge = document.getElementById('ldEngineBadge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'ldEngineBadge';
    badge.className = 'mono';
    badge.style.cssText = 'font-size:9px;letter-spacing:0.12em;color:#5efce8;margin:6px 0 8px;padding:4px 7px;border:1px solid rgba(94,252,232,0.28);border-radius:4px;background:rgba(6,12,24,0.72);';
    const headEl = drawer.querySelector('.ld-head');
    if (headEl && headEl.nextSibling) {
      drawer.insertBefore(badge, headEl.nextSibling);
    } else {
      drawer.insertBefore(badge, drawer.firstChild);
    }
  }
  badge.textContent = label;
}

// Shared GLSL physical sky & aerial-perspective functions (linear HDR space, pre-ACES tonemapping)
const GLSL_ATMOSPHERE_COMMON = /* glsl */ `
  uniform vec3 uAtmSunDir;
  uniform vec3 uAtmZenith;
  uniform vec3 uAtmHorizon;
  uniform vec3 uAtmMieTint;
  uniform vec3 uAtmWaterDeep;
  uniform vec3 uAtmWaterShallow;
  uniform float uAtmHaze;
  uniform float uAtmSunElev;
  uniform float uAtmDayAmt;
  uniform float uAtmExtinction;
  uniform vec2 uP8GridCenterXZ;
  uniform vec2 uP8GridFadeRadii;

  float hgPhase(float cosTheta, float g) {
    float g2 = g * g;
    float denom = max(1.0 + g2 - 2.0 * g * cosTheta, 1e-4);
    return (1.0 - g2) / (4.0 * 3.14159265 * pow(denom, 1.5));
  }

  // Evaluates linear HDR sky radiance along unit view ray dir (shared identically by Sky, Ocean & Aerial Perspective)
  vec3 evalAtmosphericSkyLinear(vec3 dir, bool includeSolarDisc) {
    vec3 sunD = normalize(uAtmSunDir);
    float cosTheta = clamp(dot(dir, sunD), -1.0, 1.0);
    float sunPos = max(cosTheta, 0.0);

    // Spherical-shell airmass curve (smooth zenith -> horizon optical depth)
    float upY = max(dir.y, 0.0);
    float airmass = 1.0 / (upY + 0.14 * pow(upY + 0.09, -0.68));
    float horMix = 1.0 - exp(-0.27 * (airmass - 0.85) * (0.80 + uAtmHaze * 0.55));
    horMix = clamp(horMix, 0.0, 1.0);

    // Rayleigh phase (1 + cos^2) + Chappuis ozone zenith deepening
    float rayleighPhase = 0.80 + 0.24 * cosTheta * cosTheta;
    float ozoneDepth = smoothstep(0.08, 0.86, upY) * (1.0 - uAtmDayAmt * 0.30);
    vec3 zenithCol = uAtmZenith * mix(vec3(1.0), vec3(0.74, 0.85, 1.08), ozoneDepth);

    vec3 sky = mix(zenithCol, uAtmHorizon, horMix) * rayleighPhase;

    // Azimuthal golden-hour horizon band localized near the solar horizon
    float twilightFactor = 1.0 - smoothstep(0.02, 0.52, abs(uAtmSunElev));
    float horizonBand = exp(-upY * mix(5.8, 3.4, clamp(uAtmHaze, 0.0, 1.0)));
    float azimGlow = pow(sunPos, 3.4) * horizonBand * (0.22 + 0.56 * twilightFactor + 0.16 * uAtmHaze);
    sky = mix(sky, uAtmMieTint * 0.82, clamp(azimGlow, 0.0, 0.68));

    // Anti-solar Belt of Venus rose-cobalt twilight band opposite low sun
    float antiSun = max(-cosTheta, 0.0);
    float venusBelt = pow(antiSun, 1.9) * exp(-abs(upY - 0.07) * 10.0) * twilightFactor * smoothstep(-0.08, 0.22, uAtmSunElev);
    sky += vec3(0.26, 0.16, 0.32) * venusBelt * 0.42;

    // Tightly focused Henyey-Greenstein Mie solar aureole with soft shoulder compression (never washes out sky)
    float sunVis = smoothstep(-0.08, 0.08, uAtmSunElev);
    float gMie = mix(0.84, 0.90, clamp(uAtmHaze, 0.0, 1.0));
    float rawMie = hgPhase(cosTheta, gMie) * (0.14 + 0.32 * uAtmHaze) * sunVis;
    float compressedMie = rawMie / (1.0 + rawMie * 1.15);
    sky += uAtmMieTint * compressedMie * 0.85;

    if (includeSolarDisc) {
      float corona = pow(sunPos, 340.0) * 0.95;
      float disc = smoothstep(0.99976, 0.99994, cosTheta) * 4.8;
      sky += uAtmMieTint * (corona + disc) * sunVis;
    }

    // Lower-hemisphere atmospheric continuity
    if (dir.y < 0.0) {
      float below = clamp(-dir.y * 6.5, 0.0, 1.0);
      vec3 groundScatter = uAtmHorizon * 0.64 + uAtmZenith * 0.20;
      sky = mix(sky, groundScatter, below * 0.80);
    }

    return max(sky, vec3(0.0));
  }

  // Wavelength-selective Aerial Perspective (transmittance + directional sky-matched in-scattering)
  void evalAerialPerspective(
    vec3 worldPos,
    vec3 camPos,
    float extraOpticalBoost,
    out vec3 transmittance,
    out vec3 inScattering
  ) {
    vec3 toFrag = worldPos - camPos;
    float dist = length(toFrag);
    vec3 viewDir = dist > 1e-3 ? (toFrag / dist) : vec3(0.0, 0.0, -1.0);

    float meanAlt = max(0.0, 0.5 * (max(camPos.y, 0.0) + max(worldPos.y, 0.0)));
    float altDensity = exp(-meanAlt / 2800.0);
    float effDist = max(0.0, dist - 24.0) * (0.38 + 0.62 * altDensity);

    vec3 sigmaExt = vec3(0.75, 0.94, 1.25) * uAtmExtinction;
    transmittance = exp(-sigmaExt * effDist) * clamp(1.0 - extraOpticalBoost, 0.0, 1.0);

    vec3 horizDir = normalize(vec3(viewDir.x, max(viewDir.y * 0.30, 0.016), viewDir.z));
    vec3 scatterRadiance = evalAtmosphericSkyLinear(horizDir, false);

    inScattering = scatterRadiance * (vec3(1.0) - transmittance);
  }
`;

export function createFlightAtmosphereRig({ renderer } = {}) {
  const eng = HERO_THREE_ENGINE;
  const useTsl = Boolean(
    renderer &&
    renderer.isWebGPURenderer &&
    eng.tslReady &&
    eng.TSL &&
    eng.MeshStandardNodeMaterial
  );

  const state = {
    time: 0,
    sunDir: new THREE.Vector3(0.48, 0.36, -0.80).normalize(),
    sunElevation: 0.36,
    dayAmt: 0.88,
    haze: 0.20,
    zenithColor: new THREE.Color(0x092968),
    horizonColor: new THREE.Color(0x4f84ba),
    mieTintColor: new THREE.Color(0xffcfa0),
    waterDeepColor: new THREE.Color(0x03172b),
    waterShallowColor: new THREE.Color(0x0b4363),
    extinction: 0.000068,
    gridCenterXZ: new THREE.Vector2(0, 0),
    gridFadeRadii: new THREE.Vector2(1400, 1950)
  };

  const sharedUniforms = {
    uAtmSunDir: { value: state.sunDir.clone() },
    uAtmZenith: { value: state.zenithColor.clone() },
    uAtmHorizon: { value: state.horizonColor.clone() },
    uAtmMieTint: { value: state.mieTintColor.clone() },
    uAtmWaterDeep: { value: state.waterDeepColor.clone() },
    uAtmWaterShallow: { value: state.waterShallowColor.clone() },
    uAtmHaze: { value: state.haze },
    uAtmSunElev: { value: state.sunElevation },
    uAtmDayAmt: { value: state.dayAmt },
    uAtmExtinction: { value: state.extinction },
    uP8GridCenterXZ: { value: state.gridCenterXZ.clone() },
    uP8GridFadeRadii: { value: state.gridFadeRadii.clone() }
  };

  let skyMesh = null;
  let waterMesh = null;
  let horizonApronMesh = null;
  let cloudMesh = null;
  let skyUniforms = null;
  let waterUniforms = null;
  let cloudUniforms = null;
  let tslUniforms = null;

  const skyGeo = new THREE.SphereGeometry(28000, 48, 32);
  // Strict planar y=0.0 sea mesh (zero vertex Y oscillation = zero shoreline Z-scalloping!)
  const waterGeo = new THREE.PlaneGeometry(54000, 54000, 4, 4);
  waterGeo.rotateX(-Math.PI / 2);

  const apronGeo = new THREE.RingGeometry(1200, 27500, 72, 8);
  apronGeo.rotateX(-Math.PI / 2);

  const cloudGeo = new THREE.PlaneGeometry(46000, 46000, 1, 1);
  cloudGeo.rotateX(-Math.PI / 2);

  if (useTsl) {
    const TSL = eng.TSL;
    const {
      positionLocal,
      positionWorld,
      normalWorld,
      cameraPosition,
      uv,
      time,
      uniform,
      vec3,
      float,
      sin,
      cos,
      mix,
      clamp,
      pow,
      dot,
      normalize,
      max,
      exp
    } = TSL;

    const uSunDir = uniform ? uniform(state.sunDir) : null;
    const uZenith = uniform ? uniform(state.zenithColor) : null;
    const uHorizon = uniform ? uniform(state.horizonColor) : null;
    const uMieTint = uniform ? uniform(state.mieTintColor) : null;
    const uHaze = uniform ? uniform(state.haze) : null;
    const uWaterDeep = uniform ? uniform(state.waterDeepColor) : null;
    const uWaterShallow = uniform ? uniform(state.waterShallowColor) : null;
    const uGridCenterXZ = uniform ? uniform(state.gridCenterXZ) : null;
    const uGridFadeRadii = uniform ? uniform(state.gridFadeRadii) : null;
    const uExtinction = uniform ? uniform(state.extinction) : null;
    const uDayAmt = uniform ? uniform(state.dayAmt) : null;
    tslUniforms = {
      uSunDir, uZenith, uHorizon, uMieTint, uHaze,
      uWaterDeep, uWaterShallow, uGridCenterXZ, uGridFadeRadii, uExtinction, uDayAmt
    };

    const skyMat = new eng.MeshStandardNodeMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      roughness: 1.0,
      metalness: 0.0
    });
    if (uSunDir && positionLocal && normalize && clamp && mix && pow && dot && max) {
      const dir = normalize(positionLocal);
      const upY = clamp(dir.y, float(0.0), float(1.0));
      const horizonFactor = pow(float(1.0).sub(upY), float(2.6));
      const sunAmt = max(dot(dir, uSunDir), float(0.0));
      const rayleighPhase = float(0.80).add(sunAmt.mul(sunAmt).mul(0.24));
      const mieGlow = pow(sunAmt, float(36.0)).mul(float(0.45));
      const sunWarm = pow(sunAmt, float(3.4)).mul(horizonFactor);
      const baseSky = mix(uZenith, uHorizon, clamp(horizonFactor.add(uHaze.mul(0.18)), float(0.0), float(1.0))).mul(rayleighPhase);
      skyMat.emissiveNode = mix(baseSky, uMieTint, clamp(sunWarm, float(0.0), float(0.68))).add(uMieTint.mul(mieGlow));
      skyMat.colorNode = vec3(0.0, 0.0, 0.0);
    }
    skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -25;

    const waterMat = new eng.MeshStandardNodeMaterial({
      roughness: 0.14,
      metalness: 0.74,
      transparent: true,
      opacity: 0.98
    });
    if (positionWorld && cameraPosition && time && sin && cos && mix && uWaterDeep && uWaterShallow) {
      const p1 = positionWorld.x.mul(0.019).add(positionWorld.z.mul(0.007));
      const p2 = positionWorld.z.mul(0.021).sub(positionWorld.x.mul(0.011));
      const ripple = sin(p1.add(time.mul(0.95))).add(sin(p2.sub(time.mul(0.82)))).mul(0.25).add(0.5);
      const toCam = cameraPosition.sub(positionWorld);
      const viewDir = normalize(toCam);
      const fresnel = pow(clamp(float(1.0).sub(max(dot(normalWorld, viewDir), float(0.0))), float(0.0), float(1.0)), float(4.2));
      const baseWater = mix(uWaterDeep, uWaterShallow, ripple.mul(0.32));
      const reflWater = mix(baseWater, uHorizon, clamp(fresnel.mul(0.86), float(0.04), float(0.94)));
      if (exp) {
        const dist = toCam.length();
        const fogK = float(1.0).sub(exp(dist.mul(-0.000072)));
        waterMat.colorNode = mix(reflWater, uHorizon, clamp(fogK, float(0.0), float(0.98)));
      } else {
        waterMat.colorNode = reflWater;
      }
    }
    waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = 0.0;
    waterMesh.receiveShadow = true;
    waterMesh.renderOrder = -6;

    const apronMat = new eng.MeshStandardNodeMaterial({
      roughness: 0.95,
      metalness: 0.05
    });
    if (uHorizon && uWaterDeep && mix) {
      apronMat.colorNode = mix(uWaterDeep, uHorizon, float(0.65));
    }
    horizonApronMesh = new THREE.Mesh(apronGeo, apronMat);
    horizonApronMesh.position.y = -3.8;
    horizonApronMesh.frustumCulled = false;
    horizonApronMesh.renderOrder = -12;

    const cloudMat = new eng.MeshStandardNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      roughness: 1.0
    });
    if (uv && time && sin && cos && clamp && float) {
      const p = uv().mul(24.0);
      const n = sin(p.x.add(time.mul(0.03))).mul(cos(p.y.sub(time.mul(0.02)))).mul(0.5).add(0.5);
      const n2 = sin(p.x.mul(2.3).sub(time.mul(0.04))).mul(cos(p.y.mul(2.1))).mul(0.5).add(0.5);
      const density = clamp(n.mul(0.6).add(n2.mul(0.4)).sub(0.58).mul(1.9), float(0.0), float(0.24));
      cloudMat.colorNode = mix(uHorizon, vec3(0.96, 0.98, 1.0), float(0.68));
      cloudMat.opacityNode = density;
    }
    cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.position.y = 1950;
    cloudMesh.renderOrder = 4;

    skyUniforms = { uSunDir, uZenith, uHorizon, uMieTint, uHaze, isTsl: true };
    waterUniforms = { uWaterDeep, uWaterShallow, isTsl: true };
    cloudUniforms = { isTsl: true };
  } else {
    // WebGL2 Linear-HDR Physical Atmospheric Shaders
    skyUniforms = { ...sharedUniforms };

    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: true,
      uniforms: skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vLocalDir;
        void main() {
          vLocalDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        ${GLSL_ATMOSPHERE_COMMON}
        varying vec3 vLocalDir;

        float hashStar(vec3 p) {
          p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        void main() {
          vec3 d = normalize(vLocalDir);
          vec3 col = evalAtmosphericSkyLinear(d, true);

          float nightAmt = smoothstep(0.03, -0.14, uAtmSunElev) * smoothstep(0.08, 0.55, max(d.y, 0.0));
          if (nightAmt > 0.01) {
            float st = hashStar(floor(d * 360.0));
            if (st > 0.9968) {
              col += vec3(0.72, 0.85, 1.0) * ((st - 0.9968) * 260.0) * nightAmt;
            }
          }

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -25;

    waterUniforms = {
      ...sharedUniforms,
      uTime: { value: 0 }
    };

    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      toneMapped: true,
      uniforms: waterUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        ${GLSL_ATMOSPHERE_COMMON}
        uniform float uTime;
        varying vec3 vWorldPos;

        float seaHash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float seaNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(seaHash(i), seaHash(i + vec2(1.0, 0.0)), f.x),
            mix(seaHash(i + vec2(0.0, 1.0)), seaHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        // Non-periodic multi-azimuth ocean wave normal (zero Cartesian checkerboard moiré at any altitude!)
        vec3 evalOceanNormal(vec2 xz, float dist, float t) {
          float nearW = 1.0 - smoothstep(90.0, 1100.0, dist);
          float midW = 1.0 - smoothstep(280.0, 3200.0, dist);
          if (midW <= 0.001) return vec3(0.0, 1.0, 0.0);

          // 4 incommensurate rotated wave propagation vectors + organic noise phase warp
          float warp = (seaNoise(xz * 0.0045 + vec2(t * 0.03, -t * 0.02)) - 0.5) * 1.8;

          vec2 d1 = vec2(0.9397, 0.3420);
          vec2 d2 = vec2(-0.5299, 0.8480);
          vec2 d3 = vec2(0.2924, -0.9563);
          vec2 d4 = vec2(0.7771, -0.6293);

          float ph1 = dot(xz, d1) * 0.041 + t * 1.12 + warp;
          float ph2 = dot(xz, d2) * 0.067 - t * 0.94 + warp * 0.7;
          float ph3 = dot(xz, d3) * 0.148 + t * 1.65;
          float ph4 = dot(xz, d4) * 0.273 - t * 2.10;

          vec2 grad = vec2(0.0);
          grad += d1 * cos(ph1) * 0.020 * midW;
          grad += d2 * cos(ph2) * 0.016 * midW;
          grad += d3 * cos(ph3) * 0.012 * nearW;
          grad += d4 * cos(ph4) * 0.008 * nearW;

          // Fine noise micro-ripple gradient at close altitude
          if (nearW > 0.02) {
            float nA = seaNoise(xz * 0.18 + vec2(t * 0.35, 0.0));
            float nB = seaNoise(xz * 0.18 + vec2(0.8, t * 0.35));
            grad += (vec2(nA, nB) - 0.5) * 0.026 * nearW;
          }

          return normalize(vec3(-grad.x, 1.0, -grad.y));
        }

        void main() {
          vec3 toCam = cameraPosition - vWorldPos;
          float dist = length(toCam);
          vec3 vDir = dist > 1e-3 ? (toCam / dist) : vec3(0.0, 1.0, 0.0);

          vec3 n = evalOceanNormal(vWorldPos.xz, dist, uTime);

          // Schlick Fresnel reflection of exact atmospheric sky dome
          float ndotv = clamp(dot(n, vDir), 0.0, 1.0);
          float fresnel = 0.022 + 0.978 * pow(1.0 - ndotv, 4.5);

          vec3 reflDir = reflect(-vDir, n);
          reflDir.y = max(reflDir.y, 0.010);
          vec3 skyRefl = evalAtmosphericSkyLinear(normalize(reflDir), false);

          // Subtle organic bathymetry/current color variation (non-periodic noise)
          float currentVar = seaNoise(vWorldPos.xz * 0.0018);
          vec3 waterBody = mix(uAtmWaterDeep, uAtmWaterShallow, 0.28 + 0.42 * currentVar) * (0.28 + 0.84 * uAtmDayAmt);
          vec3 col = mix(waterBody, skyRefl, clamp(fresnel * 0.88, 0.03, 0.93));

          // Microfacet statistical solar glitter path (smooth broad sun-glint at high altitude, crisp sparkles close up)
          vec3 sunD = normalize(uAtmSunDir);
          vec3 hVec = normalize(sunD + vDir);
          float ndoth = max(dot(n, hVec), 0.0);
          float distRough = smoothstep(180.0, 4800.0, dist);
          float specExp = mix(480.0, 110.0, distRough);
          float specAmp = mix(1.9, 0.42, distRough);
          float spec = pow(ndoth, specExp) * specAmp * smoothstep(-0.04, 0.14, uAtmSunElev);
          col += uAtmMieTint * spec;

          vec3 trans;
          vec3 inScat;
          evalAerialPerspective(vWorldPos, cameraPosition, 0.0, trans, inScat);
          col = col * trans + inScat;

          gl_FragColor = vec4(col, 0.985);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = 0.0;
    waterMesh.frustumCulled = false;
    waterMesh.renderOrder = -6;

    const apronMat = new THREE.ShaderMaterial({
      depthWrite: true,
      toneMapped: true,
      uniforms: {
        ...sharedUniforms
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float r = length(wp.xz - cameraPosition.xz);
          float drop = max(0.0, r - 3500.0);
          wp.y -= (drop * drop) / (2.0 * 6378137.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        ${GLSL_ATMOSPHERE_COMMON}
        varying vec3 vWorldPos;
        void main() {
          vec3 base = uAtmWaterDeep * (0.25 + 0.75 * uAtmDayAmt);
          vec3 trans;
          vec3 inScat;
          evalAerialPerspective(vWorldPos, cameraPosition, 0.0, trans, inScat);
          vec3 col = base * trans + inScat;
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    horizonApronMesh = new THREE.Mesh(apronGeo, apronMat);
    horizonApronMesh.position.y = -3.8;
    horizonApronMesh.frustumCulled = false;
    horizonApronMesh.renderOrder = -12;

    cloudUniforms = {
      ...sharedUniforms,
      uTime: { value: 0 },
      uCloudLit: { value: new THREE.Color(0xf6f9ff) },
      uCloudShadow: { value: new THREE.Color(0x526b8a) }
    };

    const cloudMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: true,
      uniforms: cloudUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        ${GLSL_ATMOSPHERE_COMMON}
        uniform float uTime;
        uniform vec3 uCloudLit;
        uniform vec3 uCloudShadow;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float s = 0.0;
          s += 0.52 * noise2(p);
          s += 0.28 * noise2(p * 2.17 + 4.1);
          s += 0.13 * noise2(p * 4.43 + 9.2);
          s += 0.07 * noise2(p * 8.91 + 2.7);
          return s;
        }

        void main() {
          vec2 p = vWorldPos.xz * 0.00017 + vec2(uTime * 0.0020, -uTime * 0.0012);
          float n = fbm(p);
          float nSun = fbm(p + normalize(uAtmSunDir.xz + vec2(1e-4)) * 0.08);
          float selfLit = clamp(0.55 + (nSun - n) * 2.4, 0.15, 1.0);

          float alpha = smoothstep(0.60, 0.86, n) * 0.22;
          float radialDist = length(vWorldPos.xz - cameraPosition.xz);
          alpha *= smoothstep(23000.0, 5800.0, radialDist);
          alpha *= smoothstep(180.0, 580.0, abs(cameraPosition.y - vWorldPos.y));
          if (alpha < 0.004) discard;

          vec3 viewDir = normalize(vWorldPos - cameraPosition);
          float silverLining = hgPhase(clamp(dot(viewDir, normalize(uAtmSunDir)), -1.0, 1.0), 0.75) * 0.45;

          vec3 cloudCol = mix(uCloudShadow, uCloudLit, selfLit) + uAtmMieTint * min(silverLining, 0.65);
          vec3 trans;
          vec3 inScat;
          evalAerialPerspective(vWorldPos, cameraPosition, 0.0, trans, inScat);
          cloudCol = cloudCol * trans + inScat;

          gl_FragColor = vec4(cloudCol, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.position.y = 1950;
    cloudMesh.frustumCulled = false;
    cloudMesh.renderOrder = 4;
  }

  /**
   * Injects unified linear-HDR Aerial Perspective, radial 7x7 tile-perimeter horizon blending,
   * coastal water harmonization, satellite path-radiance calibration & cliff rock micro-detail.
   */
  function applyAerialPerspectiveToMaterial(material, { isTerrain = false, cacheKey = 'default' } = {}) {
    if (!material) return material;

    if (useTsl) {
      const TSL = eng.TSL;
      if (!TSL || !tslUniforms || !TSL.positionWorld || !TSL.cameraPosition || !TSL.positionLocal) {
        return material;
      }
      const {
        positionLocal,
        positionWorld,
        normalWorld,
        cameraPosition,
        vec2,
        vec3,
        float,
        sin,
        cos,
        abs,
        max,
        mix,
        clamp,
        smoothstep,
        exp,
        dot,
        normalize,
        length,
        texture,
        attribute
      } = TSL;

      const {
        uHorizon,
        uWaterDeep,
        uWaterShallow,
        uGridCenterXZ,
        uGridFadeRadii,
        uExtinction
      } = tslUniforms;

      material.fog = false;

      if (uGridCenterXZ && uGridFadeRadii && length && max && abs && mix && clamp && vec2) {
        const dGrid = vec2(
          positionWorld.x.sub(uGridCenterXZ.x),
          positionWorld.z.sub(uGridCenterXZ.y)
        );
        const rEuclid = length(dGrid);
        const rBox = max(abs(dGrid.x), abs(dGrid.y));
        const rPerim = isTerrain ? mix(rEuclid, rBox, float(0.65)) : rEuclid;
        const fadeInner = isTerrain ? uGridFadeRadii.x : uGridFadeRadii.x.mul(0.85);
        const fadeOuter = isTerrain ? uGridFadeRadii.y : uGridFadeRadii.y.mul(0.95);
        const edgeFade = smoothstep
          ? smoothstep(fadeInner, fadeOuter, rPerim)
          : clamp(rPerim.sub(fadeInner).div(max(fadeOuter.sub(fadeInner), float(1.0))), float(0.0), float(1.0));

        // 1) Terrain radial perimeter vertex tuck (eliminates square 7x7 tile-grid edge on WebGPU)
        if (isTerrain && positionLocal && vec3) {
          const tuck = edgeFade.mul(edgeFade);
          const tuckedY = mix(positionLocal.y, float(-4.5), tuck);
          material.positionNode = vec3(positionLocal.x, tuckedY, positionLocal.z);
        }

        // 2) Wavelength-selective aerial transmittance + directional sky-matched in-scattering
        if (exp && uExtinction && uHorizon && vec3) {
          const toFrag = positionWorld.sub(cameraPosition);
          const dist = length(toFrag);
          const meanAlt = max(float(0.0), cameraPosition.y.add(positionWorld.y).mul(0.5));
          const altDensity = exp(meanAlt.div(float(-2800.0)));
          const effDist = max(float(0.0), dist.sub(float(24.0))).mul(float(0.38).add(altDensity.mul(0.62)));
          const extK = effDist.mul(uExtinction);
          const opticalKeep = clamp(float(1.0).sub(edgeFade.mul(0.82)), float(0.0), float(1.0));
          const trans = vec3(
            exp(extK.mul(-0.75)),
            exp(extK.mul(-0.94)),
            exp(extK.mul(-1.25))
          ).mul(opticalKeep);

          // Resolve base color source (map texture, vertex colors, or material color)
          let baseCol = material.colorNode || vec3(1.0, 1.0, 1.0);
          if (!material.colorNode && material.map && texture) {
            baseCol = texture(material.map);
            if (material.vertexColors && attribute) {
              baseCol = baseCol.mul(attribute('color', 'vec3'));
            }
          } else if (!material.colorNode && material.vertexColors && attribute) {
            baseCol = attribute('color', 'vec3');
          }

          // 3) Terrain steep-slope cliff rock micro-relief & coastal dark-water albedo match
          if (isTerrain && normalWorld && sin && cos) {
            const satLin = max(baseCol.sub(vec3(0.009, 0.013, 0.018)), vec3(0.002)).mul(1.06);
            const satLuma = dot ? dot(satLin, vec3(0.2126, 0.7152, 0.0722)) : satLin.x.mul(0.2126).add(satLin.y.mul(0.7152)).add(satLin.z.mul(0.0722));
            let colMod = mix(vec3(satLuma, satLuma, satLuma), satLin, float(1.10));

            if (uWaterDeep && uWaterShallow) {
              const lowCoastal = float(1.0).sub(clamp(positionWorld.y.sub(0.2).div(4.3), float(0.0), float(1.0)));
              const flatSurf = clamp(abs(normalWorld.y).sub(0.86).div(0.12), float(0.0), float(1.0));
              const wChroma = clamp(colMod.z.mul(0.65).add(colMod.y.mul(0.45)).sub(colMod.x.mul(1.08)).add(0.004).div(0.026), float(0.0), float(1.0));
              const darkW = float(1.0).sub(clamp(satLuma.sub(0.06).div(0.14), float(0.0), float(1.0)));
              const wMask = clamp(lowCoastal.mul(flatSurf).mul(wChroma).mul(darkW), float(0.0), float(0.92));
              const oceanMatch = mix(uWaterDeep, uWaterShallow, float(0.35)).mul(0.48);
              colMod = mix(colMod, oceanMatch, wMask);
            }

            const slopeSteep = clamp(float(1.0).sub(abs(normalWorld.y)).mul(2.35).sub(0.24), float(0.0), float(1.0));
            const strata = sin(positionWorld.x.add(positionWorld.z).mul(0.085).add(positionWorld.y.mul(0.22))).mul(0.5).add(0.5);
            const grain = cos(positionWorld.x.mul(0.38).sub(positionWorld.y.mul(0.32))).mul(0.5).add(0.5);
            const rockMod = mix(float(0.78), float(1.20), strata.mul(0.65).add(grain.mul(0.35)));
            const limestoneTint = mix(colMod, colMod.mul(vec3(1.04, 0.99, 0.93)), float(0.32));
            baseCol = mix(colMod, limestoneTint.mul(rockMod), slopeSteep.mul(0.65));
          }

          material.colorNode = baseCol.mul(trans);
          const inScat = uHorizon.mul(vec3(1.0, 1.0, 1.0).sub(trans));
          material.emissiveNode = material.emissiveNode ? material.emissiveNode.add(inScat) : inScat;
        }
      }

      material.needsUpdate = true;
      return material;
    }

    material.fog = false;
    material.customProgramCacheKey = () => `p8-atm-ap-v3-${isTerrain ? 'terrain' : 'obj'}-${cacheKey}`;

    material.onBeforeCompile = (shader) => {
      shader.uniforms.uAtmSunDir = sharedUniforms.uAtmSunDir;
      shader.uniforms.uAtmZenith = sharedUniforms.uAtmZenith;
      shader.uniforms.uAtmHorizon = sharedUniforms.uAtmHorizon;
      shader.uniforms.uAtmMieTint = sharedUniforms.uAtmMieTint;
      shader.uniforms.uAtmWaterDeep = sharedUniforms.uAtmWaterDeep;
      shader.uniforms.uAtmWaterShallow = sharedUniforms.uAtmWaterShallow;
      shader.uniforms.uAtmHaze = sharedUniforms.uAtmHaze;
      shader.uniforms.uAtmSunElev = sharedUniforms.uAtmSunElev;
      shader.uniforms.uAtmDayAmt = sharedUniforms.uAtmDayAmt;
      shader.uniforms.uAtmExtinction = sharedUniforms.uAtmExtinction;
      shader.uniforms.uP8GridCenterXZ = sharedUniforms.uP8GridCenterXZ;
      shader.uniforms.uP8GridFadeRadii = sharedUniforms.uP8GridFadeRadii;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          uniform vec2 uP8GridCenterXZ;
          uniform vec2 uP8GridFadeRadii;
          varying vec3 vP8WorldPos;
          varying vec3 vP8WorldNormal;
          `
        )
        .replace(
          '#include <worldpos_vertex>',
          /* glsl */ `
          #include <worldpos_vertex>
          vec4 p8Wp = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            p8Wp = instanceMatrix * p8Wp;
          #endif
          p8Wp = modelMatrix * p8Wp;
          ${isTerrain ? `
          // Gently tuck outermost 7x7 perimeter below y=0 ocean/apron plane so zero square tile-grid edge ever shows
          vec2 p8DGridV = p8Wp.xz - uP8GridCenterXZ;
          float p8RPerimV = mix(length(p8DGridV), max(abs(p8DGridV.x), abs(p8DGridV.y)), 0.68);
          float p8RimDrop = smoothstep(uP8GridFadeRadii.x, uP8GridFadeRadii.y, p8RPerimV);
          p8Wp.y = mix(p8Wp.y, -4.5, p8RimDrop * p8RimDrop);
          gl_Position = projectionMatrix * viewMatrix * p8Wp;
          ` : ''}
          vP8WorldPos = p8Wp.xyz;
          vP8WorldNormal = normalize(mat3(modelMatrix) * objectNormal);
          `
        );

      let frag = shader.fragmentShader.replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vP8WorldPos;
        varying vec3 vP8WorldNormal;
        ${GLSL_ATMOSPHERE_COMMON}
        ${isTerrain ? /* glsl */ `
        float p8RockHash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float p8RockNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(p8RockHash(i), p8RockHash(i + vec2(1.0, 0.0)), f.x),
            mix(p8RockHash(i + vec2(0.0, 1.0)), p8RockHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        ` : ''}
        `
      );

      if (isTerrain) {
        frag = frag.replace(
          '#include <map_fragment>',
          /* glsl */ `
          #include <map_fragment>
          #ifdef USE_MAP
            vec3 satLin = max(diffuseColor.rgb - vec3(0.009, 0.013, 0.018), vec3(0.002)) * 1.06;
            float satLuma = dot(satLin, vec3(0.2126, 0.7152, 0.0722));
            satLin = mix(vec3(satLuma), satLin, 1.10);
            satLin = satLin / (vec3(1.0) + satLin * 0.12);

            // Harmonize nearshore/harbor satellite water pixels (where SRTM DEM sits slightly > 0m) with Fresnel ocean
            // while preserving warm golden sandy beaches (where red >= blue)!
            float lowCoastal = 1.0 - smoothstep(0.2, 4.5, vP8WorldPos.y);
            float flatSurface = smoothstep(0.86, 0.98, abs(vP8WorldNormal.y));
            float waterChroma = smoothstep(-0.004, 0.022, (satLin.b * 0.65 + satLin.g * 0.45) - satLin.r * 1.08);
            float darkWater = 1.0 - smoothstep(0.06, 0.20, satLuma);
            float waterMask = clamp(lowCoastal * flatSurface * waterChroma * darkWater, 0.0, 0.92);
            if (waterMask > 0.01) {
              // Depress low-elevation dark-water pixels visually to exact ocean body albedo so PBR lighting matches waterMesh
              vec3 oceanAlbedoMatch = mix(uAtmWaterDeep, uAtmWaterShallow, 0.35) * 0.48;
              satLin = mix(satLin, oceanAlbedoMatch, waterMask);
            }
            diffuseColor.rgb = satLin;
          #endif

          // Steep-slope cliff strata micro-detail (keeps Taormina/mountain cliffs sharp at close/mid range)
          float slopeSteep = clamp((1.0 - abs(vP8WorldNormal.y)) * 2.35 - 0.24, 0.0, 1.0);
          if (slopeSteep > 0.01) {
            float strata = p8RockNoise(vec2(vP8WorldPos.x * 0.085 + vP8WorldPos.z * 0.085, vP8WorldPos.y * 0.22));
            float grain = p8RockNoise(vP8WorldPos.xz * 0.38 + vP8WorldPos.y * 0.32);
            float rockMod = mix(0.78, 1.20, strata * 0.65 + grain * 0.35);
            vec3 limestoneTint = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.04, 0.99, 0.93), 0.32);
            diffuseColor.rgb = mix(diffuseColor.rgb, limestoneTint * rockMod, slopeSteep * 0.65);
          }
          `
        );
      }

      // Linear-HDR Aerial Perspective + smooth circular outer-ring horizon/ocean dissolve
      frag = frag.replace(
        '#include <tonemapping_fragment>',
        /* glsl */ `
        {
          float p8EdgeFade = 0.0;
          ${isTerrain ? /* glsl */ `
          // Circular Chebyshev/Euclidean blend at the outer 7x7 tile perimeter so square tile corners never show
          vec2 dGrid = vP8WorldPos.xz - uP8GridCenterXZ;
          float rEuclid = length(dGrid);
          float rBox = max(abs(dGrid.x), abs(dGrid.y));
          float rPerim = mix(rEuclid, rBox, 0.65);
          p8EdgeFade = smoothstep(uP8GridFadeRadii.x, uP8GridFadeRadii.y, rPerim);

          // Opaque depth-clean perimeter atmospheric dissolve
          ` : /* glsl */ `
          vec2 dGridObj = vP8WorldPos.xz - uP8GridCenterXZ;
          p8EdgeFade = smoothstep(uP8GridFadeRadii.x * 0.85, uP8GridFadeRadii.y * 0.95, length(dGridObj));
          `}

          vec3 p8Trans;
          vec3 p8InScat;
          evalAerialPerspective(vP8WorldPos, cameraPosition, p8EdgeFade * 0.82, p8Trans, p8InScat);
          gl_FragColor.rgb = gl_FragColor.rgb * p8Trans + p8InScat;
        }
        #include <tonemapping_fragment>
        `
      );

      shader.fragmentShader = frag;
    };

    material.needsUpdate = true;
    return material;
  }

  function setGridPerimeter(centerX, centerZ, innerFadeRadiusM, outerFadeRadiusM) {
    state.gridCenterXZ.set(centerX, centerZ);
    state.gridFadeRadii.set(innerFadeRadiusM, outerFadeRadiusM);
    sharedUniforms.uP8GridCenterXZ.value.set(centerX, centerZ);
    sharedUniforms.uP8GridFadeRadii.value.set(innerFadeRadiusM, outerFadeRadiusM);
    if (tslUniforms) {
      if (tslUniforms.uGridCenterXZ) tslUniforms.uGridCenterXZ.value.set(centerX, centerZ);
      if (tslUniforms.uGridFadeRadii) tslUniforms.uGridFadeRadii.value.set(innerFadeRadiusM, outerFadeRadiusM);
    }
  }

  function update({ dt, elapsed, cameraPos, timeOfDayHours = 16.2, haze = 0.20 }) {
    state.time = elapsed;
    state.haze = THREE.MathUtils.clamp(haze, 0.0, 1.0);

    const dayAngle = ((timeOfDayHours - 6.20) / 24.0) * Math.PI * 2.0;
    const sunElev = Math.sin(dayAngle) * 0.86;
    const sunAzim = dayAngle + 0.48;
    const horizR = Math.cos(Math.asin(THREE.MathUtils.clamp(sunElev, -0.95, 0.95)));
    state.sunElevation = sunElev;
    state.sunDir.set(
      Math.cos(sunAzim) * horizR,
      sunElev,
      Math.sin(sunAzim) * horizR
    ).normalize();

    const dayAmt = THREE.MathUtils.smoothstep(sunElev, -0.08, 0.42);
    const goldenAmt = (1.0 - THREE.MathUtils.smoothstep(Math.abs(sunElev - 0.08), 0.0, 0.28))
      * THREE.MathUtils.smoothstep(sunElev, -0.14, 0.04);

    state.dayAmt = dayAmt;

    state.zenithColor.setRGB(
      THREE.MathUtils.lerp(0.004, 0.036, dayAmt) + goldenAmt * 0.012,
      THREE.MathUtils.lerp(0.009, 0.135, dayAmt) + goldenAmt * 0.016,
      THREE.MathUtils.lerp(0.028, 0.450, dayAmt)
    );
    state.horizonColor.setRGB(
      THREE.MathUtils.lerp(0.016, 0.285, dayAmt) + goldenAmt * 0.210,
      THREE.MathUtils.lerp(0.028, 0.455, dayAmt) + goldenAmt * 0.075,
      THREE.MathUtils.lerp(0.062, 0.680, dayAmt) - goldenAmt * 0.040
    );
    state.mieTintColor.setRGB(
      THREE.MathUtils.lerp(0.85, 1.12, dayAmt),
      THREE.MathUtils.lerp(0.36, 0.88, dayAmt) - goldenAmt * 0.14,
      THREE.MathUtils.lerp(0.16, 0.68, dayAmt) - goldenAmt * 0.22
    );
    state.waterDeepColor.setRGB(
      THREE.MathUtils.lerp(0.003, 0.009, dayAmt),
      THREE.MathUtils.lerp(0.010, 0.048, dayAmt),
      THREE.MathUtils.lerp(0.024, 0.112, dayAmt)
    );
    state.waterShallowColor.setRGB(
      THREE.MathUtils.lerp(0.007, 0.022, dayAmt),
      THREE.MathUtils.lerp(0.026, 0.132, dayAmt),
      THREE.MathUtils.lerp(0.046, 0.205, dayAmt)
    );

    state.extinction = 0.000036 + state.haze * 0.000135;

    sharedUniforms.uAtmSunDir.value.copy(state.sunDir);
    sharedUniforms.uAtmZenith.value.copy(state.zenithColor);
    sharedUniforms.uAtmHorizon.value.copy(state.horizonColor);
    sharedUniforms.uAtmMieTint.value.copy(state.mieTintColor);
    sharedUniforms.uAtmWaterDeep.value.copy(state.waterDeepColor);
    sharedUniforms.uAtmWaterShallow.value.copy(state.waterShallowColor);
    sharedUniforms.uAtmHaze.value = state.haze;
    sharedUniforms.uAtmSunElev.value = sunElev;
    sharedUniforms.uAtmDayAmt.value = dayAmt;
    sharedUniforms.uAtmExtinction.value = state.extinction;

    if (cameraPos) {
      skyMesh.position.set(cameraPos.x, 0, cameraPos.z);
      waterMesh.position.set(cameraPos.x, 0, cameraPos.z);
      if (horizonApronMesh) horizonApronMesh.position.set(cameraPos.x, -3.8, cameraPos.z);
      cloudMesh.position.set(cameraPos.x, 1950, cameraPos.z);
    }

    if (!useTsl) {
      waterUniforms.uTime.value = elapsed;
      cloudUniforms.uTime.value = elapsed;
      const cLit = THREE.MathUtils.lerp(0.06, 0.88, dayAmt);
      cloudUniforms.uCloudLit.value.setRGB(
        cLit + goldenAmt * 0.20,
        cLit * 0.97 + goldenAmt * 0.06,
        cLit * 1.01 - goldenAmt * 0.04
      );
      const cShad = THREE.MathUtils.lerp(0.02, 0.28, dayAmt);
      cloudUniforms.uCloudShadow.value.setRGB(
        cShad * 0.88 + goldenAmt * 0.06,
        cShad * 0.96,
        cShad * 1.16
      );
    } else if (tslUniforms) {
      if (tslUniforms.uHaze) tslUniforms.uHaze.value = state.haze;
      if (tslUniforms.uExtinction) tslUniforms.uExtinction.value = state.extinction;
      if (tslUniforms.uDayAmt) tslUniforms.uDayAmt.value = dayAmt;
    }

    return {
      sunDir: state.sunDir,
      sunElevation: sunElev,
      dayAmt,
      goldenAmt,
      nightWindowFactor: 1.0 - THREE.MathUtils.smoothstep(sunElev, -0.05, 0.16),
      fogColor: state.horizonColor,
      zenithColor: state.zenithColor
    };
  }

  function dispose() {
    [skyMesh, waterMesh, horizonApronMesh, cloudMesh].forEach((m) => {
      if (!m) return;
      if (m.parent) m.parent.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (m.material) m.material.dispose();
    });
  }

  return {
    backend: useTsl ? 'webgpu-tsl' : 'webgl2-glsl',
    skyMesh,
    waterMesh,
    horizonApronMesh,
    cloudMesh,
    sharedUniforms,
    state,
    setGridPerimeter,
    applyAerialPerspectiveToMaterial,
    update,
    dispose
  };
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
    _overlayCanvas = canvas;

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
      if (_overlayCanvas && _overlayCanvas.style.display === 'none') return;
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
    _overlayCanvas = null;
    updateLookDevEngineBadge(`ENGINE // THREE r${rev} · WEBGL2 + DRACO`);
    return { active: false, mode: 'webgl2-fallback' };
  }
}
