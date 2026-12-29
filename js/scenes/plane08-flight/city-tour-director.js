// heroin.digital - Plane 08: FLIGHT // 66-Second 6-City Guided Tour Director & Living-City Actors
// - Hero Cities (66s total = 11.0s per city):
//     1. Orange County (Costa Mesa / Newport Coast)
//     2. Osaka (Umeda / Dotonbori)
//     3. Sicily (Taormina / Etna Coast)
//     4. Seoul (Gangnam / Namsan)
//     5. New York (Midtown / Lower Manhattan)
//     6. Paris (Eiffel Tower / Seine)
// - C2-continuous geographic + AGL splines anchored to local DEM elevation (zero terrain clipping, zero NaN)
// - Preserves Plane 08 living-city details: articulated instanced pedestrians, avenue vehicles, and 3D passenger jets

import { THREE } from '../../three-runtime.js?v=67';

const DEG2RAD = Math.PI / 180.0;
const RAD2DEG = 180.0 / Math.PI;
const EARTH_RADIUS = 6378137.0;

export const HERO_CITIES = [
  {
    id: 'oc',
    index: 0,
    code: '01 / 06',
    shortLabel: 'ORANGE COUNTY',
    labelJa: 'オレンジカウンティ',
    subtitle: 'COSTA MESA · NEWPORT COAST',
    centerLat: 33.6189,
    centerLng: -117.9289,
    defaultAltAgl: 145,
    defaultYawDeg: 195,
    timeOfDayHours: 17.15,
    // Waypoints: [lat, lng, aglMeters, lookLat, lookLng, lookAglMeters, fovDeg]
    waypoints: [
      [33.6254, -117.9250, 210, 33.6175, -117.9295, 24, 56],
      [33.6212, -117.9278,  46, 33.6158, -117.9302, 16, 44],
      [33.6174, -117.9296,  28, 33.6115, -117.9312, 14, 42],
      [33.6132, -117.9308,  68, 33.6052, -117.9285, 22, 48],
      [33.6085, -117.9295, 245, 33.6010, -117.9220, 18, 58]
    ]
  },
  {
    id: 'osaka',
    index: 1,
    code: '02 / 06',
    shortLabel: 'OSAKA',
    labelJa: '大阪・梅田/道頓堀',
    subtitle: 'UMEDA · DOTONBORI',
    centerLat: 34.6937,
    centerLng: 135.5023,
    defaultAltAgl: 165,
    defaultYawDeg: 165,
    timeOfDayHours: 18.25,
    waypoints: [
      [34.7042, 135.4935, 235, 34.6960, 135.5005, 45, 56],
      [34.6992, 135.4978,  54, 34.6918, 135.5015, 24, 44],
      [34.6940, 135.5012,  32, 34.6865, 135.5022, 18, 42],
      [34.6872, 135.5018,  64, 34.6788, 135.5015, 20, 47],
      [34.6795, 135.5014, 220, 34.6690, 135.5012, 26, 58]
    ]
  },
  {
    id: 'sicily',
    index: 2,
    code: '03 / 06',
    shortLabel: 'SICILY',
    labelJa: 'シチリア・タオルミーナ',
    subtitle: 'TAORMINA · ETNA COAST',
    centerLat: 37.8516,
    centerLng: 15.2853,
    defaultAltAgl: 175,
    defaultYawDeg: 230,
    timeOfDayHours: 16.55,
    waypoints: [
      [37.8568, 15.2945, 220, 37.8516, 15.2865, 40, 56],
      [37.8540, 15.2906,  56, 37.8505, 15.2845, 24, 45],
      [37.8518, 15.2874,  34, 37.8482, 15.2818, 18, 42],
      [37.8492, 15.2845,  82, 37.8425, 15.2760, 30, 49],
      [37.8458, 15.2820, 260, 37.8350, 15.2650, 60, 59]
    ]
  },
  {
    id: 'seoul',
    index: 3,
    code: '04 / 06',
    shortLabel: 'SEOUL',
    labelJa: 'ソウル・江南/南山',
    subtitle: 'GANGNAM · NAMSAN',
    centerLat: 37.5172,
    centerLng: 127.0473,
    defaultAltAgl: 170,
    defaultYawDeg: 310,
    timeOfDayHours: 18.65,
    waypoints: [
      [37.5082, 127.0585, 240, 37.5152, 127.0490, 46, 56],
      [37.5125, 127.0532,  52, 37.5182, 127.0442, 24, 44],
      [37.5168, 127.0476,  32, 37.5225, 127.0390, 20, 42],
      [37.5208, 127.0422,  76, 37.5320, 127.0220, 36, 48],
      [37.5255, 127.0365, 255, 37.5480, 126.9950, 65, 58]
    ]
  },
  {
    id: 'nyc',
    index: 4,
    code: '05 / 06',
    shortLabel: 'NEW YORK',
    labelJa: 'ニューヨーク・マンハッタン',
    subtitle: 'MIDTOWN · LOWER MANHATTAN',
    centerLat: 40.7128,
    centerLng: -74.0060,
    defaultAltAgl: 190,
    defaultYawDeg: 28,
    timeOfDayHours: 17.65,
    waypoints: [
      [40.7032, -74.0155, 265, 40.7118, -74.0085, 65, 57],
      [40.7082, -74.0118,  64, 40.7155, -74.0055, 34, 45],
      [40.7128, -74.0078,  38, 40.7210, -74.0010, 26, 42],
      [40.7185, -74.0038,  92, 40.7350, -73.9915, 52, 49],
      [40.7248, -73.9992, 290, 40.7520, -73.9840, 85, 59]
    ]
  },
  {
    id: 'paris',
    index: 5,
    code: '06 / 06',
    shortLabel: 'PARIS',
    labelJa: 'パリ・エッフェル塔/セーヌ',
    subtitle: 'EIFFEL TOWER · SEINE',
    centerLat: 48.8584,
    centerLng: 2.2945,
    defaultAltAgl: 165,
    defaultYawDeg: 315,
    timeOfDayHours: 17.35,
    waypoints: [
      [48.8515, 2.3048, 225, 48.8584, 2.2945, 75, 56],
      [48.8548, 2.2998,  48, 48.8584, 2.2945, 42, 44],
      [48.8574, 2.2962,  30, 48.8615, 2.2902, 24, 42],
      [48.8602, 2.2924,  74, 48.8648, 2.2875, 32, 48],
      [48.8636, 2.2885, 240, 48.8584, 2.2945, 60, 58]
    ]
  }
];

function catmullRomScalar(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2.0 * p1) +
    (-p0 + p2) * t +
    (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2 +
    (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
  );
}

function evalWaypoints(waypoints, uRaw) {
  const u = THREE.MathUtils.clamp(uRaw, 0, 1);
  // Smooth C2 quintic blend with linear progression so camera glides organically without stalling
  const q = u * u * u * (u * (u * 6.0 - 15.0) + 10.0);
  const s = THREE.MathUtils.lerp(u, q, 0.36);

  const n = waypoints.length - 1;
  const scaled = s * n;
  const idx = Math.min(n - 1, Math.floor(scaled));
  const f = scaled - idx;

  const w0 = waypoints[Math.max(0, idx - 1)];
  const w1 = waypoints[idx];
  const w2 = waypoints[Math.min(n, idx + 1)];
  const w3 = waypoints[Math.min(n, idx + 2)];

  const out = new Array(7);
  for (let k = 0; k < 7; k++) {
    out[k] = catmullRomScalar(w0[k], w1[k], w2[k], w3[k], f);
  }
  return out;
}

export class CityTourDirector {
  constructor({ parentGroup, earthEngine }) {
    this.parentGroup = parentGroup;
    this.earthEngine = earthEngine;
    this.totalDurationSec = 66.0; // 11.0s per city x 6 cities

    this.actorsGroup = new THREE.Group();
    this.actorsGroup.name = 'Plane08LivingCityActors';
    this.parentGroup.add(this.actorsGroup);

    this._dummy = new THREE.Object3D();
    this._activeCityCache = -1;
    this._smoothLat = HERO_CITIES[0].centerLat;
    this._smoothLng = HERO_CITIES[0].centerLng;
    this._smoothAlt = 180;
    this._smoothYaw = 180;
    this._smoothPitch = -15;
    this._smoothRoll = 0;
    this._smoothFov = 54;

    this._buildLivingActors();
  }

  _buildLivingActors() {
    this.disposables = [];

    // 1. Articulated Instanced Pedestrians (140 walking citizens anchored to street terrain)
    this.pedCount = 140;
    const scale = 1.15;
    const headGeo = new THREE.SphereGeometry(0.16 * scale, 8, 6);
    const torsoGeo = new THREE.CylinderGeometry(0.22 * scale, 0.17 * scale, 0.68 * scale, 7);
    const limbGeo = new THREE.CylinderGeometry(0.075 * scale, 0.06 * scale, 0.72 * scale, 6);
    limbGeo.translate(0, -0.34 * scale, 0);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.05 });

    this.disposables.push(headGeo, torsoGeo, limbGeo, pedMat);

    this.pedHead = new THREE.InstancedMesh(headGeo, pedMat, this.pedCount);
    this.pedTorso = new THREE.InstancedMesh(torsoGeo, pedMat, this.pedCount);
    this.pedArmL = new THREE.InstancedMesh(limbGeo, pedMat, this.pedCount);
    this.pedArmR = new THREE.InstancedMesh(limbGeo, pedMat, this.pedCount);
    this.pedLegL = new THREE.InstancedMesh(limbGeo, pedMat, this.pedCount);
    this.pedLegR = new THREE.InstancedMesh(limbGeo, pedMat, this.pedCount);

    const skins = [0xf5d7be, 0xe5b892, 0xc9936b, 0x9d6844, 0x6b4228];
    const coats = [0x38bdf8, 0xf59e0b, 0xf8fafc, 0xf43f5e, 0x10b981, 0xa78bfa, 0x334155, 0xeab308];
    const pants = [0x1e293b, 0x0f172a, 0x334155, 0x44403c];
    const col = new THREE.Color();

    this.pedData = [];
    for (let i = 0; i < this.pedCount; i++) {
      this.pedHead.setColorAt(i, col.setHex(skins[i % skins.length]));
      const cCol = col.setHex(coats[(i * 3) % coats.length]);
      this.pedTorso.setColorAt(i, cCol);
      this.pedArmL.setColorAt(i, cCol);
      this.pedArmR.setColorAt(i, cCol);
      const pCol = col.setHex(pants[(i * 5) % pants.length]);
      this.pedLegL.setColorAt(i, pCol);
      this.pedLegR.setColorAt(i, pCol);

      const corridor = i % 6;
      const angle = (corridor / 6) * Math.PI;
      this.pedData.push({
        corridorAngle: angle,
        sideOffset: ((i % 2 === 0 ? 1 : -1) * (8.5 + (i % 4) * 1.4)),
        u: (i / this.pedCount),
        dir: i % 2 === 0 ? 1 : -1,
        speedMps: 1.15 + (i % 7) * 0.14,
        phase: (i * 1.37) % (Math.PI * 2),
        scale: 0.92 + (i % 5) * 0.04
      });
    }

    [this.pedHead, this.pedTorso, this.pedArmL, this.pedArmR, this.pedLegL, this.pedLegR].forEach((im) => {
      im.frustumCulled = false;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      this.actorsGroup.add(im);
    });

    // 2. Terrain-Following Boulevard Vehicles (42 cars/taxis with headlights & taillights)
    this.carCount = 42;
    const carBodyGeo = new THREE.BoxGeometry(1.9, 0.85, 4.4);
    const carCabGeo = new THREE.BoxGeometry(1.65, 0.65, 2.2);
    const carLightGeo = new THREE.BoxGeometry(1.55, 0.24, 0.16);
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16, metalness: 0.84 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
    const carPalette = [0xfacc15, 0xf8fafc, 0x38bdf8, 0x94a3b8, 0xf43f5e, 0x34d399];

    this.disposables.push(carBodyGeo, carCabGeo, carLightGeo, cabMat, headMat, tailMat);

    this.cars = [];
    for (let i = 0; i < this.carCount; i++) {
      const grp = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: carPalette[i % carPalette.length],
        metalness: 0.72,
        roughness: 0.24
      });
      this.disposables.push(bodyMat);

      const body = new THREE.Mesh(carBodyGeo, bodyMat);
      body.position.y = 0.55;
      const cab = new THREE.Mesh(carCabGeo, cabMat);
      cab.position.set(0, 1.15, -0.15);
      const hl = new THREE.Mesh(carLightGeo, headMat);
      hl.position.set(0, 0.56, 2.22);
      const tl = new THREE.Mesh(carLightGeo, tailMat);
      tl.position.set(0, 0.58, -2.22);

      grp.add(body, cab, hl, tl);
      this.actorsGroup.add(grp);

      const axisAngle = ((i % 3) / 3) * Math.PI;
      this.cars.push({
        grp,
        axisAngle,
        laneOffset: (i % 2 === 0 ? 1 : -1) * (3.2 + (i % 2) * 3.0),
        dir: i % 2 === 0 ? 1 : -1,
        u: (i * 0.17) % 1.0,
        speedMps: 11.5 + (i % 6) * 2.4
      });
    }

    // 3. Sculpted 3D Passenger Jets Cruising Overhead (6 airliners with swept wings, strobes & contrails)
    this.jets = [];
    const fuseGeo = new THREE.CylinderGeometry(1.7, 1.4, 34, 10);
    fuseGeo.rotateX(Math.PI / 2);
    const wingGeo = new THREE.BoxGeometry(32, 0.45, 5.2);
    const tailFinGeo = new THREE.BoxGeometry(0.45, 6.2, 4.4);
    const contrailGeo = new THREE.PlaneGeometry(2.2, 120);
    contrailGeo.rotateX(-Math.PI / 2);
    contrailGeo.translate(0, 0, -68);

    const jetBodyMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
      metalness: 0.58,
      roughness: 0.25
    });
    const strobeMat = new THREE.MeshBasicMaterial({ color: 0x5efce8 });
    const navRedMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
    const contrailMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const strobeGeo = new THREE.SphereGeometry(0.85, 8, 6);

    this.disposables.push(
      fuseGeo, wingGeo, tailFinGeo, contrailGeo, strobeGeo,
      jetBodyMat, strobeMat, navRedMat, contrailMat
    );

    for (let j = 0; j < 6; j++) {
      const jet = new THREE.Group();
      const fuse = new THREE.Mesh(fuseGeo, jetBodyMat);
      const wing = new THREE.Mesh(wingGeo, jetBodyMat);
      wing.position.set(0, -0.2, 1.5);
      const tail = new THREE.Mesh(tailFinGeo, jetBodyMat);
      tail.position.set(0, 3.2, -14.5);
      const strobe = new THREE.Mesh(strobeGeo, strobeMat);
      strobe.position.set(0, 6.5, -14.5);
      const navL = new THREE.Mesh(strobeGeo, navRedMat);
      navL.scale.setScalar(0.6);
      navL.position.set(-16, 0, 1.2);
      const cL = new THREE.Mesh(contrailGeo, contrailMat);
      cL.position.set(-7.5, -0.5, 0);
      const cR = new THREE.Mesh(contrailGeo, contrailMat);
      cR.position.set(7.5, -0.5, 0);

      jet.add(fuse, wing, tail, strobe, navL, cL, cR);
      this.actorsGroup.add(jet);

      this.jets.push({
        grp: jet,
        strobe,
        angle: (j / 6) * Math.PI * 2,
        omega: (j % 2 === 0 ? 1 : -1) * (0.042 + j * 0.006),
        radiusX: 920 + j * 210,
        radiusZ: 780 + j * 185,
        altAgl: 340 + j * 68,
        phase: j * 0.31
      });
    }
  }

  getCityByIndex(idx) {
    return HERO_CITIES[((idx % HERO_CITIES.length) + HERO_CITIES.length) % HERO_CITIES.length];
  }

  getCityById(id) {
    return HERO_CITIES.find((c) => c.id === id) || HERO_CITIES[0];
  }

  findNearestCity(lat, lng) {
    let best = HERO_CITIES[0];
    let bestDist = Infinity;
    for (let i = 0; i < HERO_CITIES.length; i++) {
      const c = HERO_CITIES[i];
      const d = Math.hypot(lat - c.centerLat, lng - c.centerLng);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return { city: best, degDist: bestDist };
  }

  /**
   * Evaluates the 66-second 6-city guided tour at normalized tourProgress [0..1)
   * and returns exact geographic + attitude camera state with guaranteed DEM ground clearance.
   */
  evaluateTour(tourProgress, dt) {
    const totalCities = HERO_CITIES.length; // 6
    const clampedProg = THREE.MathUtils.clamp(Number.isFinite(tourProgress) ? tourProgress : 0, 0, 0.999999);
    const scaled = clampedProg * totalCities;
    const cityIdx = Math.min(totalCities - 1, Math.floor(scaled));
    const legT = scaled - cityIdx;
    const city = HERO_CITIES[cityIdx];

    const wpNow = evalWaypoints(city.waypoints, legT);
    const eps = 0.008;
    const wpNext = evalWaypoints(city.waypoints, Math.min(1.0, legT + eps));

    const lat = wpNow[0];
    const lng = wpNow[1];
    const rawAgl = wpNow[2];
    const lookLat = wpNow[3];
    const lookLng = wpNow[4];
    const lookAgl = wpNow[5];
    const targetFov = wpNow[6];

    // Query real DEM elevation at camera & look targets; enforce generous street/aerial safety clearance
    const groundElev = Math.max(0, this.earthEngine.getElevationAt(lat, lng));
    const lookGroundElev = Math.max(0, this.earthEngine.getElevationAt(lookLat, lookLng));
    const inStreetPhase = legT > 0.18 && legT < 0.68;
    const minClearance = inStreetPhase ? 16.0 : 28.0;
    const targetAlt = Math.max(groundElev + minClearance, groundElev + rawAgl);
    const targetLookAlt = lookGroundElev + lookAgl;

    // Compute compass yaw & elevation pitch from camera -> look target in physical meters
    const cosLat = Math.max(0.05, Math.cos(lat * DEG2RAD));
    const dNorthM = (lookLat - lat) * DEG2RAD * EARTH_RADIUS;
    const dEastM = (lookLng - lng) * DEG2RAD * EARTH_RADIUS * cosLat;
    const horizDistM = Math.max(1.0, Math.hypot(dEastM, dNorthM));
    const dUpM = targetLookAlt - targetAlt;

    let targetYaw = Math.atan2(dEastM, dNorthM) * RAD2DEG;
    targetYaw = ((targetYaw % 360) + 360) % 360;
    const targetPitch = THREE.MathUtils.clamp(Math.atan2(dUpM, horizDistM) * RAD2DEG, -75, 60);

    // Compute tangential velocity (m/s) & subtle cinema roll bank from spline curvature
    const legDurationSec = this.totalDurationSec / totalCities; // 11.0s
    const dtSpline = eps * legDurationSec;
    const velN = ((wpNext[0] - lat) * DEG2RAD * EARTH_RADIUS) / Math.max(0.02, dtSpline);
    const velE = ((wpNext[1] - lng) * DEG2RAD * EARTH_RADIUS * cosLat) / Math.max(0.02, dtSpline);
    const nextGround = Math.max(0, this.earthEngine.getElevationAt(wpNext[0], wpNext[1]));
    const nextAlt = Math.max(nextGround + minClearance, nextGround + wpNext[2]);
    const velU = (nextAlt - targetAlt) / Math.max(0.02, dtSpline);
    const speedMps = Math.hypot(velE, velN, velU);

    // Snap cleanly when switching between the 6 cities; damp smoothly within each 11s city leg
    if (this._activeCityCache !== cityIdx) {
      this._activeCityCache = cityIdx;
      this.earthEngine.rebaseOrigin(lat, lng, true);
      this.earthEngine.updateStreamingGrid(lat, lng, rawAgl, true);
      this._smoothLat = lat;
      this._smoothLng = lng;
      this._smoothAlt = targetAlt;
      this._smoothYaw = targetYaw;
      this._smoothPitch = targetPitch;
      this._smoothRoll = 0;
      this._smoothFov = targetFov;
    } else {
      const damp = 1.0 - Math.exp(-Math.max(0.001, dt) * 7.2);
      this._smoothLat = THREE.MathUtils.lerp(this._smoothLat, lat, damp);
      this._smoothLng = THREE.MathUtils.lerp(this._smoothLng, lng, damp);
      const curGround = Math.max(0, this.earthEngine.getElevationAt(this._smoothLat, this._smoothLng));
      this._smoothAlt = Math.max(
        curGround + minClearance,
        THREE.MathUtils.lerp(this._smoothAlt, targetAlt, damp)
      );

      // Shortest angular delta for yaw
      let dYaw = ((targetYaw - this._smoothYaw + 540) % 360) - 180;
      this._smoothYaw = ((this._smoothYaw + dYaw * damp) % 360 + 360) % 360;
      this._smoothPitch = THREE.MathUtils.lerp(this._smoothPitch, targetPitch, damp);

      const targetRoll = THREE.MathUtils.clamp(dYaw * 0.22, -8.5, 8.5);
      this._smoothRoll = THREE.MathUtils.lerp(this._smoothRoll, targetRoll, damp);
      this._smoothFov = THREE.MathUtils.lerp(this._smoothFov, targetFov, damp);
    }

    const finalGround = Math.max(0, this.earthEngine.getElevationAt(this._smoothLat, this._smoothLng));
    const finalAgl = Math.max(minClearance, this._smoothAlt - finalGround);

    return {
      city,
      cityIdx,
      legT,
      inStreetPhase,
      lat: this._smoothLat,
      lng: this._smoothLng,
      alt: this._smoothAlt,
      groundElev: finalGround,
      agl: finalAgl,
      yawDeg: this._smoothYaw,
      pitchDeg: this._smoothPitch,
      rollDeg: this._smoothRoll,
      fovDeg: this._smoothFov,
      velE,
      velN,
      velU,
      speedMps
    };
  }

  /**
   * Updates living-city pedestrians, street vehicles, and cruising passenger airliners
   * around the active focus coordinate, anchored directly to local DEM elevation.
   */
  updateLivingActors({ dt, elapsed, anchorLat, anchorLng, paceScale = 1.0 }) {
    const spdK = THREE.MathUtils.clamp(0.85 + Math.abs(paceScale) * 0.15, 0.5, 1.8);
    const cosLat = Math.max(0.05, Math.cos(anchorLat * DEG2RAD));
    const mToLat = RAD2DEG / EARTH_RADIUS;
    const mToLng = RAD2DEG / (EARTH_RADIUS * cosLat);

    // 1. Pedestrians along street corridors (radius 220m around focus)
    const spanPed = 240.0;
    const dummy = this._dummy;

    for (let i = 0; i < this.pedCount; i++) {
      const p = this.pedData[i];
      p.u += (dt * p.speedMps * p.dir * spdK) / spanPed;
      if (p.u > 1.0) { p.u = 1.0; p.dir = -1; }
      else if (p.u < 0.0) { p.u = 0.0; p.dir = 1; }

      const along = (p.u - 0.5) * spanPed;
      const ca = Math.cos(p.corridorAngle);
      const sa = Math.sin(p.corridorAngle);
      const localEast = along * ca - p.sideOffset * sa;
      const localNorth = along * sa + p.sideOffset * ca;

      const pLat = anchorLat + localNorth * mToLat;
      const pLng = anchorLng + localEast * mToLng;
      const groundY = this.earthEngine.getElevationAt(pLat, pLng);

      // Hide pedestrians over water
      if (groundY <= 0.6) {
        dummy.position.set(0, -9999, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        this.pedTorso.setMatrixAt(i, dummy.matrix);
        this.pedHead.setMatrixAt(i, dummy.matrix);
        this.pedArmL.setMatrixAt(i, dummy.matrix);
        this.pedArmR.setMatrixAt(i, dummy.matrix);
        this.pedLegL.setMatrixAt(i, dummy.matrix);
        this.pedLegR.setMatrixAt(i, dummy.matrix);
        continue;
      }

      const wPos = this.earthEngine.latLngToWorldXZ(pLat, pLng);
      const heading = Math.atan2(ca * p.dir, sa * p.dir);
      const cyc = elapsed * 6.8 + p.phase;
      const swing = Math.sin(cyc) * 0.45;
      const bob = Math.abs(Math.sin(cyc)) * 0.06;
      const hs = p.scale;
      const cosH = Math.cos(heading);
      const sinH = Math.sin(heading);

      dummy.position.set(wPos.x, groundY + 1.12 * hs + bob, wPos.z);
      dummy.rotation.set(0, -heading, 0);
      dummy.scale.set(hs, hs, hs);
      dummy.updateMatrix();
      this.pedTorso.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wPos.x, groundY + 1.62 * hs + bob, wPos.z);
      dummy.updateMatrix();
      this.pedHead.setMatrixAt(i, dummy.matrix);

      const shOff = 0.25 * hs;
      dummy.position.set(wPos.x + cosH * shOff, groundY + 1.38 * hs + bob, wPos.z + sinH * shOff);
      dummy.rotation.set(swing * 0.75, -heading, 0);
      dummy.updateMatrix();
      this.pedArmL.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wPos.x - cosH * shOff, groundY + 1.38 * hs + bob, wPos.z - sinH * shOff);
      dummy.rotation.set(-swing * 0.75, -heading, 0);
      dummy.updateMatrix();
      this.pedArmR.setMatrixAt(i, dummy.matrix);

      const hipOff = 0.11 * hs;
      dummy.position.set(wPos.x + cosH * hipOff, groundY + 0.78 * hs + bob * 0.5, wPos.z + sinH * hipOff);
      dummy.rotation.set(-swing, -heading, 0);
      dummy.updateMatrix();
      this.pedLegL.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wPos.x - cosH * hipOff, groundY + 0.78 * hs + bob * 0.5, wPos.z - sinH * hipOff);
      dummy.rotation.set(swing, -heading, 0);
      dummy.updateMatrix();
      this.pedLegR.setMatrixAt(i, dummy.matrix);
    }

    [this.pedHead, this.pedTorso, this.pedArmL, this.pedArmR, this.pedLegL, this.pedLegR].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
    });

    // 2. Terrain-anchored Avenue Vehicles (span 520m)
    const spanCar = 520.0;
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      c.u = (c.u + (dt * c.speedMps * spdK) / spanCar) % 1.0;
      const signedU = c.dir > 0 ? c.u : 1.0 - c.u;
      const along = (signedU - 0.5) * spanCar;
      const ca = Math.cos(c.axisAngle);
      const sa = Math.sin(c.axisAngle);
      const localEast = along * ca - c.laneOffset * sa;
      const localNorth = along * sa + c.laneOffset * ca;

      const cLat = anchorLat + localNorth * mToLat;
      const cLng = anchorLng + localEast * mToLng;
      const groundY = this.earthEngine.getElevationAt(cLat, cLng);
      if (groundY <= 0.6) {
        c.grp.visible = false;
        continue;
      }
      c.grp.visible = true;
      const wPos = this.earthEngine.latLngToWorldXZ(cLat, cLng);
      c.grp.position.set(wPos.x, groundY + 0.12, wPos.z);
      const yaw = Math.atan2(ca * c.dir, sa * c.dir);
      c.grp.rotation.set(0, Math.PI - yaw, 0);
    }

    // 3. Cruising 3D Passenger Jets + Double-Flash Anti-Collision Strobes
    const centerXZ = this.earthEngine.latLngToWorldXZ(anchorLat, anchorLng);
    const baseTerr = Math.max(0, this.earthEngine.getElevationAt(anchorLat, anchorLng));
    for (let j = 0; j < this.jets.length; j++) {
      const ap = this.jets[j];
      ap.angle += ap.omega * dt * spdK;
      const px = centerXZ.x + Math.cos(ap.angle) * ap.radiusX;
      const pz = centerXZ.z + Math.sin(ap.angle) * ap.radiusZ;
      const py = baseTerr + ap.altAgl + Math.sin(ap.angle * 2.0 + ap.phase) * 18.0;
      const vx = -Math.sin(ap.angle) * ap.radiusX * ap.omega;
      const vz = Math.cos(ap.angle) * ap.radiusZ * ap.omega;

      ap.grp.position.set(px, py, pz);
      ap.grp.rotation.set(0, Math.atan2(vx, vz), ap.omega > 0 ? -0.18 : 0.18);

      const sCycle = (elapsed * 1.45 + ap.phase) % 1.0;
      ap.strobe.visible = (sCycle < 0.08) || (sCycle > 0.16 && sCycle < 0.22);
    }
  }

  resetCache() {
    this._activeCityCache = -1;
  }

  dispose() {
    if (this.actorsGroup && this.actorsGroup.parent) {
      this.actorsGroup.parent.remove(this.actorsGroup);
    }
    for (let i = 0; i < this.disposables.length; i++) {
      if (this.disposables[i] && typeof this.disposables[i].dispose === 'function') {
        this.disposables[i].dispose();
      }
    }
    this.disposables = [];
  }
}
