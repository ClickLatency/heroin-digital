// heroin.digital - Plane 08: FLIGHT // High-Fidelity Zero-Key Photorealistic 3D Earth Engine (v52.1)
// World-Fidelity Architecture:
// - 7x7 adaptive multi-ring Web Mercator streaming grid (z14-z16 with hysteresis & parent underlay retention)
// - Exact spherical Web Mercator per-vertex projection (1:1 orthophoto & DEM alignment, zero North-South drift)
// - Sub-texel bilinear 256x256 AWS Terrarium DEM decoding into 129x129 canonical heightfields:
//   elevation = (R * 256 + G + B / 256) - 32768
// - Crack-free mixed-LOD T-junction boundary snapping (128x128 <-> 64x64 <-> 32x32) + cross-tile C1 analytical
//   DEM surface normals + normal-matched -55m perimeter skirts
// - 4x sharpness 512x512 (2x2 z+1) Esri World Imagery super-tiles on inner ring, max hardware anisotropy (16x),
//   sRGB linear-HDR reflectance calibration, steep-cliff rock micro-detail, and 3-tier graceful fallback
// - Texel-snapped 2048x2048 PCFSoft directional sun shadows + vertex-colored PBR architectural 3D buildings
//   with unified linear-HDR Aerial Perspective

import { THREE } from '../../three-runtime.js?v=66';
import { createFlightAtmosphereRig } from '../webgpu-tsl-layer.js?v=66';

const EARTH_RADIUS = 6378137.0;
const DEG2RAD = Math.PI / 180.0;
const RAD2DEG = 180.0 / Math.PI;
const CANONICAL_DEM_SIZE = 129; // 128 intervals: cleanly divisible by 128, 64, 32, 16

const ESRI_ORTHO_URL = (z, y, x) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const TERRARIUM_DEM_URL = (z, x, y) =>
  `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
];

// Bundled local OSM building caches + hero city orthophoto fallbacks
const LOCAL_CITY_SEEDS = [
  { id: 'oc', lat: 33.6189, lng: -117.9298, radiusDeg: 0.09, osmUrl: 'assets/city-tiles/oc-osm.json', orthoUrl: 'assets/city-tiles/oc-ortho.jpg' },
  { id: 'osaka', lat: 34.6937, lng: 135.5023, radiusDeg: 0.09, osmUrl: 'assets/city-tiles/osaka-osm.json', orthoUrl: 'assets/city-tiles/osaka-ortho.jpg' },
  { id: 'sicily', lat: 37.8516, lng: 15.2853, radiusDeg: 0.09, osmUrl: null, orthoUrl: 'assets/city-tiles/sicily-ortho.jpg' },
  { id: 'seoul', lat: 37.5172, lng: 127.0473, radiusDeg: 0.09, osmUrl: 'assets/city-tiles/seoul-osm.json', orthoUrl: 'assets/city-tiles/seoul-ortho.jpg' },
  { id: 'nyc', lat: 40.7128, lng: -74.0060, radiusDeg: 0.09, osmUrl: null, orthoUrl: 'assets/city-tiles/nyc-ortho.jpg' },
  { id: 'paris', lat: 48.8584, lng: 2.2945, radiusDeg: 0.09, osmUrl: 'assets/city-tiles/paris-osm.json', orthoUrl: 'assets/city-tiles/paris-ortho.jpg' }
];

export function lngToTileFloat(lng, z) {
  return ((lng + 180.0) / 360.0) * Math.pow(2, z);
}

export function latToTileFloat(lat, z) {
  const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const s = Math.sin(clamped * DEG2RAD);
  const y = 0.5 - Math.log((1.0 + s) / (1.0 - s)) / (4.0 * Math.PI);
  return y * Math.pow(2, z);
}

export function tileToLng(x, z) {
  return (x / Math.pow(2, z)) * 360.0 - 180.0;
}

export function tileToLat(y, z) {
  const n = Math.PI - (2.0 * Math.PI * y) / Math.pow(2, z);
  return RAD2DEG * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

function hash2D(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
}

function buildProceduralFacadeTextures(maxAniso = 8) {
  const W = 512, H = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = W;
  diffCanvas.height = H;
  const dCtx = diffCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const eCtx = emCanvas.getContext('2d');

  // Neutral architectural stone/mullion base (tinted per-building via vertex colors)
  dCtx.fillStyle = '#8b939c';
  dCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  const cols = 16;
  const rows = 32;
  const cw = W / cols;
  const rh = H / rows;

  for (let r = 0; r < rows; r++) {
    // Horizontal floor slab & shadow reveal
    dCtx.fillStyle = r % 4 === 0 ? '#68707a' : '#7b848e';
    dCtx.fillRect(0, r * rh, W, 3.5);
    dCtx.fillStyle = '#4c545e';
    dCtx.fillRect(0, r * rh + 3.5, W, 1.2);

    for (let c = 0; c < cols; c++) {
      const h = hash2D(c * 3.7 + 1.3, r * 5.9 + 2.7);
      const px = c * cw + 3.0;
      const py = r * rh + 5.0;
      const pw = cw - 6.0;
      const ph = rh - 7.0;

      // Recessed architectural glazing with subtle sky-reflection variation
      if (h > 0.68) dCtx.fillStyle = '#53687e';
      else if (h > 0.34) dCtx.fillStyle = '#3d4f63';
      else dCtx.fillStyle = '#2c3948';
      dCtx.fillRect(px, py, pw, ph);

      // Subtle vertical mullion highlight
      dCtx.fillStyle = 'rgba(220, 230, 240, 0.22)';
      dCtx.fillRect(px - 1.2, py, 1.0, ph);

      // Warm interior tungsten / soft studio night windows
      if (h > 0.50) {
        if (h > 0.91) eCtx.fillStyle = '#b9e4ff';
        else if (h > 0.72) eCtx.fillStyle = '#ffe0a3';
        else eCtx.fillStyle = '#ffc478';
        eCtx.fillRect(px + 0.8, py + 0.8, pw - 1.6, ph - 1.6);
      }
    }
  }

  const diffTex = new THREE.CanvasTexture(diffCanvas);
  diffTex.wrapS = THREE.RepeatWrapping;
  diffTex.wrapT = THREE.RepeatWrapping;
  diffTex.minFilter = THREE.LinearMipmapLinearFilter;
  diffTex.magFilter = THREE.LinearFilter;
  diffTex.anisotropy = maxAniso;
  if ('colorSpace' in diffTex && THREE.SRGBColorSpace) {
    diffTex.colorSpace = THREE.SRGBColorSpace;
  }

  const emTex = new THREE.CanvasTexture(emCanvas);
  emTex.wrapS = THREE.RepeatWrapping;
  emTex.wrapT = THREE.RepeatWrapping;
  emTex.minFilter = THREE.LinearMipmapLinearFilter;
  emTex.magFilter = THREE.LinearFilter;
  emTex.anisotropy = maxAniso;
  if ('colorSpace' in emTex && THREE.SRGBColorSpace) {
    emTex.colorSpace = THREE.SRGBColorSpace;
  }

  return { diffTex, emTex };
}

function buildInlandWaterNormalTexture(maxAniso = 8) {
  const S = 128;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const d = img.data;
  for (let y = 0; y < S; y++) {
    const v = (y / S) * Math.PI * 2.0;
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2.0;
      const nx = (Math.cos(u * 2.0 + v) * 0.35 + Math.cos(u * 5.0 - v * 3.0) * 0.22 + Math.sin(u * 9.0 + v * 6.0) * 0.12);
      const ny = (Math.sin(v * 2.0 - u) * 0.35 + Math.sin(v * 5.0 + u * 2.0) * 0.22 + Math.cos(v * 8.0 - u * 5.0) * 0.12);
      const len = Math.hypot(nx, ny, 1.0);
      const off = (y * S + x) * 4;
      d[off + 0] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      d[off + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      d[off + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      d[off + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

const EXCLUDED_BUILDING_TYPES = new Set([
  'bridge', 'viaduct', 'roof', 'platform', 'pier', 'embankment', 'tunnel', 'construction'
]);

function isValidBuildingTags(tags) {
  if (!tags || !tags.building) return false;
  const b = String(tags.building).toLowerCase();
  if (EXCLUDED_BUILDING_TYPES.has(b)) return false;
  if (tags.bridge === 'yes') return false;
  if (tags.man_made === 'bridge' || tags.man_made === 'pier' || tags.man_made === 'embankment') return false;
  if (tags.railway === 'viaduct' || tags.railway === 'platform' || tags.railway === 'rail') return false;
  return true;
}

function isWaterPolygonTags(tags) {
  if (!tags) return false;
  return tags.natural === 'water' || tags.waterway === 'riverbank';
}

function stitchWaySegmentsIntoRings(segments) {
  const remaining = segments.map((s) => s.slice()).filter((s) => s.length >= 2);
  const rings = [];
  const closeEnough = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;

  while (remaining.length > 0) {
    const chain = remaining.shift();
    let progressed = true;
    while (progressed && !closeEnough(chain[0], chain[chain.length - 1])) {
      progressed = false;
      const tail = chain[chain.length - 1];
      for (let i = 0; i < remaining.length; i++) {
        const seg = remaining[i];
        if (closeEnough(tail, seg[0])) {
          chain.push(...seg.slice(1));
          remaining.splice(i, 1);
          progressed = true;
          break;
        }
        if (closeEnough(tail, seg[seg.length - 1])) {
          chain.push(...seg.slice(0, -1).reverse());
          remaining.splice(i, 1);
          progressed = true;
          break;
        }
      }
    }
    if (chain.length >= 4 && closeEnough(chain[0], chain[chain.length - 1])) {
      chain.pop();
    }
    if (chain.length >= 3 && chain.length <= 240) {
      rings.push(chain);
    }
  }
  return rings;
}

/**
 * Synthesizes an elevation- and slope-aware natural biome satellite fallback texture
 * when network tiles are unreachable or still streaming with no cached parent.
 */
function buildNaturalBiomeFallbackCanvas(rec) {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const G = rec.demGridSize || CANONICAL_DEM_SIZE;
  const dem = rec.demGrid;

  for (let py = 0; py < S; py++) {
    const v = py / (S - 1);
    const gy = Math.min(G - 1, Math.round(v * (G - 1)));
    for (let px = 0; px < S; px++) {
      const u = px / (S - 1);
      const gx = Math.min(G - 1, Math.round(u * (G - 1)));

      const elev = dem ? dem[gy * G + gx] : 12.0;
      const eR = dem ? dem[gy * G + Math.min(G - 1, gx + 2)] : elev;
      const eD = dem ? dem[Math.min(G - 1, gy + 2) * G + gx] : elev;
      const slope = Math.hypot(eR - elev, eD - elev) * 0.12;

      const wx = (rec.tx + u) * 24.0;
      const wy = (rec.ty + v) * 24.0;
      const n1 = valueNoise2D(wx, wy);
      const n2 = valueNoise2D(wx * 3.7 + 11.3, wy * 3.7 - 5.1);
      const grain = n1 * 0.65 + n2 * 0.35;

      let r, g, b;
      if (elev <= 0.2) {
        // Shallow coastal seabed
        r = 16 + grain * 10;
        g = 48 + grain * 16;
        b = 68 + grain * 18;
      } else if (elev < 3.2) {
        // Warm coastal sand / shoreline
        r = 152 + grain * 26;
        g = 142 + grain * 22;
        b = 118 + grain * 18;
      } else if (slope > 0.65 || elev > 420) {
        // Limestone / granite rock outcrop & scree
        r = 108 + grain * 38;
        g = 103 + grain * 34;
        b = 94 + grain * 30;
      } else {
        // Natural temperate/Mediterranean chaparral, olive canopy & warm earth
        const urbanMix = elev < 95 ? Math.max(0, Math.min(1, (n2 - 0.42) * 1.8)) : 0;
        const vegR = 54 + grain * 32;
        const vegG = 74 + grain * 34;
        const vegB = 48 + grain * 20;
        const urbR = 116 + n1 * 28;
        const urbG = 114 + n1 * 26;
        const urbB = 110 + n1 * 24;
        r = vegR + (urbR - vegR) * urbanMix;
        g = vegG + (urbG - vegG) * urbanMix;
        b = vegB + (urbB - vegB) * urbanMix;
      }

      const off = (py * S + px) * 4;
      data[off + 0] = Math.max(0, Math.min(255, Math.round(r)));
      data[off + 1] = Math.max(0, Math.min(255, Math.round(g)));
      data[off + 2] = Math.max(0, Math.min(255, Math.round(b)));
      data[off + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return c;
}

export class EarthTileEngine {
  constructor({ renderer, scene, parentGroup }) {
    this.renderer = renderer;
    this.scene = scene;
    this.parentGroup = parentGroup;

    this.maxAnisotropy = (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function')
      ? Math.max(4, Math.min(16, renderer.capabilities.getMaxAnisotropy()))
      : 8;

    this.root = new THREE.Group();
    this.root.name = 'Plane08EarthTileRoot';
    this.parentGroup.add(this.root);

    this.tilesGroup = new THREE.Group();
    this.tilesGroup.name = 'Plane08StreamingTiles';
    this.root.add(this.tilesGroup);

    // Local tangent ENU origin (meters: +X = East, +Y = Up MSL, -Z = North, +Z = South)
    this.originLat = 33.6189;
    this.originLng = -117.9298;
    this.cosOriginLat = Math.cos(this.originLat * DEG2RAD);

    this.activeZoom = 16;
    this.centerTileX = 0;
    this.centerTileY = 0;
    this.ringRadius = 3; // 7x7 tile grid (-3..+3 = 49 active tiles)
    this.mounted = false;

    // Tile & Overpass caches
    this.tiles = new Map(); // key `${z}/${x}/${y}` -> tileRecord
    this.maxCachedTiles = 92; // 49 active + 43 warm parent/neighbor buffer for zero-pop transitions
    this.overpassCache = new Map();
    this.waterCache = new Map();
    this.maxOverpassCache = 110;
    this.localOsmCache = new Map();
    this.localOrthoCache = new Map();
    this.rawDemSourceCache = new Map(); // Shared z<=15 decoded 256x256 float32 Terrarium cache for z16 sub-quadrants

    this.overpassInFlight = 0;
    this.maxOverpassConcurrency = 2;
    this.overpassQueue = [];
    this.overpassDebounceTimer = null;
    this.waterInFlight = 0;
    this.waterQueue = [];

    this.orthoSuperInFlight = 0;
    this.maxOrthoSuperConcurrency = 6;
    this.superOrthoQueue = [];

    this.demDecodeCanvas = document.createElement('canvas');
    this.demDecodeCanvas.width = 256;
    this.demDecodeCanvas.height = 256;
    this.demDecodeCtx = this.demDecodeCanvas.getContext('2d', { willReadFrequently: true });

    this.orthoCheckCanvas = document.createElement('canvas');
    this.orthoCheckCanvas.width = 16;
    this.orthoCheckCanvas.height = 16;
    this.orthoCheckCtx = this.orthoCheckCanvas.getContext('2d', { willReadFrequently: true });

    // Physically balanced lighting rig with 2048x2048 texel-snapped PCFSoft shadows
    this.hemiLight = new THREE.HemisphereLight(0xc4e0ff, 0x2a2622, 0.92);
    this.sunLight = new THREE.DirectionalLight(0xfff1dc, 2.85);
    this.sunLight.position.set(700, 1100, -800);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 60;
    this.sunLight.shadow.camera.far = 3600;
    const shadowHalfExtent = 560;
    this.sunLight.shadow.camera.left = -shadowHalfExtent;
    this.sunLight.shadow.camera.right = shadowHalfExtent;
    this.sunLight.shadow.camera.top = shadowHalfExtent;
    this.sunLight.shadow.camera.bottom = -shadowHalfExtent;
    this.sunLight.shadow.bias = -0.00028;
    this.sunLight.shadow.normalBias = 0.55;
    this._shadowExtent = shadowHalfExtent * 2;

    this.rimLight = new THREE.DirectionalLight(0x8ec5ff, 0.34);
    this.rimLight.position.set(-600, 420, 620);

    this.root.add(
      this.hemiLight,
      this.sunLight,
      this.sunLight.target,
      this.rimLight
    );

    // Physical Atmosphere, Reflective Ocean (y=0), Planetary Horizon Apron & Cloud Deck
    this.atmosphere = createFlightAtmosphereRig({ renderer: this.renderer });
    this.root.add(
      this.atmosphere.skyMesh,
      this.atmosphere.waterMesh,
      this.atmosphere.cloudMesh
    );
    if (this.atmosphere.horizonApronMesh) {
      this.root.add(this.atmosphere.horizonApronMesh);
    }

    // Architectural PBR Building Materials (per-building vertex colors + Time-of-Day night windows + Aerial Perspective)
    this.facadeTextures = buildProceduralFacadeTextures(this.maxAnisotropy);
    this.buildingMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: this.facadeTextures.diffTex,
      emissive: new THREE.Color(0xffcfa0),
      emissiveMap: this.facadeTextures.emTex,
      emissiveIntensity: 0.12,
      roughness: 0.44,
      metalness: 0.32
    });
    this.roofMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: false,
      roughness: 0.78,
      metalness: 0.12
    });

    this.inlandWaterNormalTex = buildInlandWaterNormalTexture(this.maxAnisotropy);
    this.inlandWaterMaterial = new THREE.MeshStandardMaterial({
      color: 0x16384d,
      roughness: 0.11,
      metalness: 0.62,
      normalMap: this.inlandWaterNormalTex,
      normalScale: new THREE.Vector2(0.28, 0.28),
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });

    this.atmosphere.applyAerialPerspectiveToMaterial(this.buildingMaterial, {
      isTerrain: false,
      cacheKey: 'bldg-wall-v2'
    });
    this.atmosphere.applyAerialPerspectiveToMaterial(this.roofMaterial, {
      isTerrain: false,
      cacheKey: 'bldg-roof-v3'
    });
    this.atmosphere.applyAerialPerspectiveToMaterial(this.inlandWaterMaterial, {
      isTerrain: false,
      cacheKey: 'inland-water-v1'
    });

    // Clear late-afternoon sun default (16.15h) for crisp terrain relief, real shadows, and vivid satellite colors
    this.timeOfDayHours = 16.15;
    this.haze = 0.22;
    this.exposure = 1.12;
    this.weatherState = null;
    this._precipPoints = null;
    this._precipPos = null;
    this._precipCount = 640;
    this._stormFlash = 0;
    this._lastGridCheckKey = '';
    this._masterAbort = null;
  }

  mount(initialLat = 33.6189, initialLng = -117.9298) {
    this.mounted = true;
    this._masterAbort = new AbortController();
    this.rebaseOrigin(initialLat, initialLng, true);
    this._preloadLocalCityAssets(initialLat, initialLng);
    this.updateStreamingGrid(initialLat, initialLng, 140, true);
    if (this.renderer && 'toneMappingExposure' in this.renderer) {
      this.renderer.toneMappingExposure = this.exposure;
    }
  }

  // Convert geographic (lat, lng) to local Three.js XZ meters (+X East, +Z South / -Z North)
  latLngToWorldXZ(lat, lng) {
    const dLat = (lat - this.originLat) * DEG2RAD;
    const dLng = (lng - this.originLng) * DEG2RAD;
    const northM = dLat * EARTH_RADIUS;
    const eastM = dLng * EARTH_RADIUS * this.cosOriginLat;
    return { x: eastM, z: -northM };
  }

  // Convert local Three.js XZ meters back to geographic (lat, lng)
  worldXZToLatLng(x, z) {
    const northM = -z;
    const eastM = x;
    const lat = this.originLat + (northM / EARTH_RADIUS) * RAD2DEG;
    const lng = this.originLng + (eastM / (EARTH_RADIUS * Math.max(0.05, this.cosOriginLat))) * RAD2DEG;
    return {
      lat: Math.max(-85.0, Math.min(85.0, lat)),
      lng: ((((lng + 180.0) % 360.0) + 360.0) % 360.0) - 180.0
    };
  }

  rebaseOrigin(newLat, newLng, forceClear = false) {
    const distCheck = this.latLngToWorldXZ(newLat, newLng);
    const moveDist = Math.hypot(distCheck.x, distCheck.z);
    if (!forceClear && moveDist < 5500) {
      return { shifted: false, dx: 0, dz: 0 };
    }
    if (moveDist > 25000) {
      forceClear = true;
    }
    const prevToNew = this.latLngToWorldXZ(newLat, newLng);
    const oldCos = this.cosOriginLat;
    this.originLat = newLat;
    this.originLng = newLng;
    this.cosOriginLat = Math.cos(newLat * DEG2RAD);

    if (forceClear) {
      this.clearAllTiles();
    } else {
      const xScaleChanged = Math.abs(this.cosOriginLat - oldCos) > 1e-5;
      this.tiles.forEach((rec) => {
        this._positionTileGroup(rec);
        if (xScaleChanged && rec.terrainMesh) {
          this._reprojectTileXZ(rec);
          this._applyDemToMesh(rec, false);
        }
      });
    }
    return { shifted: true, dx: prevToNew.x, dz: prevToNew.z };
  }

  _positionTileGroup(rec) {
    const nw = this.latLngToWorldXZ(rec.north, rec.west);
    const se = this.latLngToWorldXZ(rec.south, rec.east);
    rec.centerX = (nw.x + se.x) * 0.5;
    rec.centerZ = (nw.z + se.z) * 0.5;
    rec.widthM = Math.max(10, Math.abs(se.x - nw.x));
    rec.depthM = Math.max(10, Math.abs(se.z - nw.z));
    const yOff = rec.underlay ? -0.65 : 0.0;
    rec.group.position.set(rec.centerX, yOff, rec.centerZ);
  }

  setEnvironment({ timeOfDayHours, haze, exposure }) {
    if (typeof timeOfDayHours === 'number' && Number.isFinite(timeOfDayHours)) {
      this.timeOfDayHours = ((timeOfDayHours % 24) + 24) % 24;
    }
    if (typeof haze === 'number' && Number.isFinite(haze)) {
      this.haze = THREE.MathUtils.clamp(haze, 0, 1);
    }
    if (typeof exposure === 'number' && Number.isFinite(exposure)) {
      this.exposure = THREE.MathUtils.clamp(exposure, 0.5, 2.2);
      if (this.renderer && 'toneMappingExposure' in this.renderer) {
        this.renderer.toneMappingExposure = this.exposure;
      }
    }
  }

  setWeather(weather) {
    this.weatherState = weather || null;
    if (!weather) {
      if (this._precipPoints) this._precipPoints.visible = false;
      return;
    }
    this.setEnvironment({
      haze: weather.haze,
      exposure: weather.exposure
    });
    if (weather.precip01 > 0.05) {
      this._ensurePrecipSystem();
      const isSnow = weather.precipType === 'snow';
      this._precipPoints.material.color.setHex(isSnow ? 0xf0f7ff : 0x9fd3ff);
      this._precipPoints.material.size = isSnow ? 2.4 : 1.5;
      this._precipPoints.material.opacity = THREE.MathUtils.clamp(0.22 + weather.precip01 * 0.55, 0.18, 0.78);
      this._precipPoints.visible = true;
    } else if (this._precipPoints) {
      this._precipPoints.visible = false;
    }
  }

  _ensurePrecipSystem() {
    if (this._precipPoints) return;
    const count = this._precipCount;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 180;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 110;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 180;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x9fd3ff,
      size: 1.5,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      sizeAttenuation: true
    });
    this._precipPos = pos;
    this._precipPoints = new THREE.Points(geo, mat);
    this._precipPoints.frustumCulled = false;
    this._precipPoints.visible = false;
    this.root.add(this._precipPoints);
  }

  /**
   * Exact Web Mercator bilinear DEM height query in meters MSL at any (lat, lng).
   * Searches highest-detail loaded tile covering (lat, lng) across z16 -> z15 -> z14.
   */
  getElevationAt(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return 0;

    const zoomOrder = this.activeZoom === 16
      ? [16, 15, 14]
      : (this.activeZoom === 15 ? [15, 16, 14] : [14, 15, 16]);

    for (let zi = 0; zi < zoomOrder.length; zi++) {
      const z = zoomOrder[zi];
      const fx = lngToTileFloat(lng, z);
      const fy = latToTileFloat(lat, z);
      const maxIdx = Math.pow(2, z);
      const tx = ((Math.floor(fx) % maxIdx) + maxIdx) % maxIdx;
      const ty = Math.floor(fy);
      const rec = this.tiles.get(`${z}/${tx}/${ty}`);
      if (rec && rec.demGrid) {
        const u = THREE.MathUtils.clamp(fx - Math.floor(fx), 0, 1);
        const v = THREE.MathUtils.clamp(fy - ty, 0, 1);
        return this._sampleTileDemGrid(rec, u, v);
      }
    }

    return this._proceduralFallbackElevation(lat, lng);
  }

  _sampleTileDemGrid(rec, u, v) {
    const stride = rec.demGridSize; // 129
    const N = stride - 1; // 128
    const gx = THREE.MathUtils.clamp(u, 0, 1) * N;
    const gy = THREE.MathUtils.clamp(v, 0, 1) * N;
    const x0 = Math.min(N, Math.floor(gx));
    const y0 = Math.min(N, Math.floor(gy));
    const x1 = Math.min(N, x0 + 1);
    const y1 = Math.min(N, y0 + 1);
    const txFrac = gx - x0;
    const tyFrac = gy - y0;
    const g = rec.demGrid;
    const h00 = g[y0 * stride + x0];
    const h10 = g[y0 * stride + x1];
    const h01 = g[y1 * stride + x0];
    const h11 = g[y1 * stride + x1];
    const h0 = h00 + (h10 - h00) * txFrac;
    const h1 = h01 + (h11 - h01) * txFrac;
    const h = h0 + (h1 - h0) * tyFrac;
    return Number.isFinite(h) ? h : 0;
  }

  _proceduralFallbackElevation(_lat, _lng) {
    return 0.0;
  }

  _targetSegsForRing(ringDist) {
    if (ringDist <= 1) return 128; // Inner 3x3: ultra-fine 128x128 DEM mesh (~3.8m vertex spacing at z16)
    if (ringDist === 2) return 64; // Mid 5x5 ring: 64x64 DEM mesh
    return 32;                     // Outer 7x7 ring: 32x32 DEM mesh
  }

  updateStreamingGrid(lat, lng, aglMeters = 120, force = false) {
    if (!this.mounted) return;

    this.rebaseOrigin(lat, lng, false);

    // 3-tier adaptive zoom (z16 close/mid, z15 high, z14 orbital/regional) with generous hysteresis
    let nextZoom = this.activeZoom;
    if (this.activeZoom === 16) {
      if (aglMeters > 1520) nextZoom = 14;
      else if (aglMeters > 520) nextZoom = 15;
    } else if (this.activeZoom === 15) {
      if (aglMeters < 370) nextZoom = 16;
      else if (aglMeters > 1560) nextZoom = 14;
    } else {
      if (aglMeters < 360) nextZoom = 16;
      else if (aglMeters < 1180) nextZoom = 15;
    }

    const maxIdx = Math.pow(2, nextZoom);
    const cx = ((Math.floor(lngToTileFloat(lng, nextZoom)) % maxIdx) + maxIdx) % maxIdx;
    const cy = Math.max(0, Math.min(maxIdx - 1, Math.floor(latToTileFloat(lat, nextZoom))));

    const gridKey = `${nextZoom}:${cx}:${cy}`;
    if (!force && gridKey === this._lastGridCheckKey) {
      this._retireCoveredUnderlays();
      return;
    }
    this._lastGridCheckKey = gridKey;

    this.activeZoom = nextZoom;
    this.centerTileX = cx;
    this.centerTileY = cy;

    this._preloadLocalCityAssets(lat, lng);

    // Build 7x7 Web Mercator tile ring sorted outward from drone center
    const R = this.ringRadius; // 3 -> 7x7 = 49 tiles
    const neededKeys = new Set();
    const desiredList = [];
    const now = performance.now();

    for (let dy = -R; dy <= R; dy++) {
      const ty = cy + dy;
      if (ty < 0 || ty >= maxIdx) continue;
      for (let dx = -R; dx <= R; dx++) {
        const tx = ((cx + dx) % maxIdx + maxIdx) % maxIdx;
        const ringDist = Math.max(Math.abs(dx), Math.abs(dy));
        const key = `${nextZoom}/${tx}/${ty}`;
        neededKeys.add(key);
        desiredList.push({ key, z: nextZoom, tx, ty, ringDist, euclid: dx * dx + dy * dy });
      }
    }

    desiredList.sort((a, b) => a.euclid - b.euclid);

    // Spawn or update active 7x7 tiles first so we know which tiles are still streaming
    const lodChangedTiles = [];
    for (let i = 0; i < desiredList.length; i++) {
      const item = desiredList[i];
      let rec = this.tiles.get(item.key);
      const targetSegs = this._targetSegsForRing(item.ringDist);

      if (!rec) {
        rec = this._createTileRecord(item.z, item.tx, item.ty, item.ringDist, targetSegs);
        this.tiles.set(item.key, rec);
        lodChangedTiles.push(rec);
      } else {
        rec.active = true;
        rec.underlay = false;
        rec.lastUsed = now;
        rec.ringDist = item.ringDist;
        rec.group.visible = true;
        rec.group.position.y = 0.0;

        if (rec.segs !== targetSegs) {
          this._rebuildTileGeometryAtSegs(rec, targetSegs);
          lodChangedTiles.push(rec);
        }
        if (item.euclid <= 2 && rec.orthoLoaded && !rec.superOrthoLoaded && !rec.superOrthoAttempted && rec.z <= 16) {
          this._enqueueSuperOrtho(rec);
        }
      }
    }

    // Transition non-active tiles: keep loaded different-zoom overlapping tiles temporarily as underlays
    // until foreground tiles finish loading (eliminates zoom-switch pop-in!)
    const viewNorth = tileToLat(Math.max(0, cy - R), nextZoom);
    const viewSouth = tileToLat(Math.min(maxIdx, cy + R + 1), nextZoom);
    const viewWest = tileToLng(cx - R, nextZoom);
    const viewEast = tileToLng(cx + R + 1, nextZoom);

    this.tiles.forEach((rec, key) => {
      if (neededKeys.has(key)) return;
      rec.active = false;

      const overlapsView =
        rec.z !== nextZoom &&
        rec.orthoLoaded &&
        rec.demLoaded &&
        rec.north > viewSouth &&
        rec.south < viewNorth &&
        rec.east > viewWest &&
        rec.west < viewEast;

      if (overlapsView && this._isUnderlayStillNeeded(rec, nextZoom)) {
        rec.underlay = true;
        rec.group.visible = true;
        rec.group.position.y = -0.65;
        if (rec.buildingsMesh) rec.buildingsMesh.visible = false;
        if (rec.roofMesh) rec.roofMesh.visible = false;
        if (rec.waterMesh) rec.waterMesh.visible = false;
      } else {
        rec.underlay = false;
        rec.group.visible = false;
        if (!rec.demLoaded && !rec.orthoLoaded && rec.abortCtrl) {
          rec.abortCtrl.abort();
        }
      }
    });

    // Re-snap T-junctions & cross-tile normals for all active tiles whose LOD or neighbor topology changed
    if (lodChangedTiles.length > 0) {
      this._restitchActiveGrid();
    }

    // Evict oldest unused non-underlay tiles beyond LRU budget
    this._evictLruTiles(neededKeys);

    // Schedule Overpass 3D buildings for inner tiles
    this._scheduleOverpassForActiveRing(desiredList);
  }

  _isUnderlayStillNeeded(underlayRec, activeZ) {
    const maxIdx = Math.pow(2, activeZ);
    const x0 = Math.max(0, Math.floor(lngToTileFloat(underlayRec.west + 1e-5, activeZ)));
    const x1 = Math.min(maxIdx - 1, Math.floor(lngToTileFloat(underlayRec.east - 1e-5, activeZ)));
    const y0 = Math.max(0, Math.floor(latToTileFloat(underlayRec.north - 1e-5, activeZ)));
    const y1 = Math.min(maxIdx - 1, Math.floor(latToTileFloat(underlayRec.south + 1e-5, activeZ)));

    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const fg = this.tiles.get(`${activeZ}/${tx}/${ty}`);
        if (fg && fg.active && (!fg.orthoLoaded || !fg.demLoaded)) {
          return true;
        }
      }
    }
    return false;
  }

  _retireCoveredUnderlays() {
    this.tiles.forEach((rec) => {
      if (!rec.underlay) return;
      if (!this._isUnderlayStillNeeded(rec, this.activeZoom)) {
        rec.underlay = false;
        rec.group.visible = false;
      }
    });
  }

  _createTileRecord(z, tx, ty, ringDist, segs) {
    const key = `${z}/${tx}/${ty}`;
    const west = tileToLng(tx, z);
    const east = tileToLng(tx + 1, z);
    const north = tileToLat(ty, z);
    const south = tileToLat(ty + 1, z);
    const abortCtrl = new AbortController();

    const group = new THREE.Group();
    group.name = `Tile_${key}`;

    const rec = {
      key,
      z,
      tx,
      ty,
      ringDist,
      segs,
      west,
      east,
      north,
      south,
      centerX: 0,
      centerZ: 0,
      widthM: 500,
      depthM: 500,
      active: true,
      underlay: false,
      lastUsed: performance.now(),
      abortCtrl,
      group,
      terrainMesh: null,
      terrainMat: null,
      orthoTex: null,
      orthoImage: null,
      orthoLoaded: false,
      superOrthoLoaded: false,
      superOrthoAttempted: false,
      buildingsMesh: null,
      roofMesh: null,
      roofMat: null,
      waterMesh: null,
      waterLoaded: false,
      isFallbackSkyline: false,
      buildingsLoaded: false,
      demGridSize: CANONICAL_DEM_SIZE,
      demGrid: null,
      demLoaded: false,
      demInherited: false,
      maxElev: 0,
      avgLandElev: 0,
      landRatio: 0.5
    };

    this._positionTileGroup(rec);

    // Build exact Web Mercator projected skirted geometry
    const geo = this._buildSkirtedTileGeometry(rec, segs);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.90,
      metalness: 0.02
    });
    this.atmosphere.applyAerialPerspectiveToMaterial(mat, {
      isTerrain: true,
      cacheKey: 'terrain-v2'
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.renderOrder = -8;
    rec.terrainMesh = mesh;
    rec.terrainMat = mat;
    group.add(mesh);
    this.tilesGroup.add(group);

    // Tier 0 Zero-Pop Initialization: inherit parent/child DEM & ortho crop on Frame 0 if cached!
    this._inheritAncestorDemAndOrtho(rec);

    // Stream live Esri World Imagery + AWS Terrarium DEM concurrently
    this._streamOrthoTexture(rec);
    this._streamTerrariumDem(rec);

    return rec;
  }

  _rebuildTileGeometryAtSegs(rec, newSegs) {
    if (!rec || !rec.terrainMesh || rec.segs === newSegs) return;
    const oldGeo = rec.terrainMesh.geometry;
    rec.segs = newSegs;
    const nextGeo = this._buildSkirtedTileGeometry(rec, newSegs);
    rec.terrainMesh.geometry = nextGeo;
    if (oldGeo) oldGeo.dispose();
    if (rec.demGrid) {
      this._applyDemToMesh(rec, false);
    }
  }

  /**
   * Projects every vertex (ix, iy) through exact spherical Web Mercator (tileToLng / tileToLat)
   * so UVs align 1:1 with Esri orthophotos and AWS Terrarium DEM texels, and neighboring tile edges
   * coincide to floating-point precision. Appends a 4-side -55m normal-matched vertical skirt.
   */
  _buildSkirtedTileGeometry(rec, segs) {
    const gridCols = segs + 1;
    const gridCount = gridCols * gridCols;
    const skirtVertsCount = gridCols * 4;
    const totalVerts = gridCount + skirtVertsCount;

    const positions = new Float32Array(totalVerts * 3);
    const baseXZ = new Float32Array(gridCount * 2);
    const normals = new Float32Array(totalVerts * 3);
    const uvs = new Float32Array(totalVerts * 2);

    // Precompute exact East X per column and South Z per row using canonical boundary integers
    const colX = new Float32Array(gridCols);
    const rowZ = new Float32Array(gridCols);

    for (let ix = 0; ix <= segs; ix++) {
      const tileX = ix === 0 ? rec.tx : (ix === segs ? rec.tx + 1 : rec.tx + ix / segs);
      const lng = tileToLng(tileX, rec.z);
      colX[ix] = this.latLngToWorldXZ(rec.north, lng).x - rec.centerX;
    }
    for (let iy = 0; iy <= segs; iy++) {
      const tileY = iy === 0 ? rec.ty : (iy === segs ? rec.ty + 1 : rec.ty + iy / segs);
      const lat = tileToLat(tileY, rec.z);
      rowZ[iy] = this.latLngToWorldXZ(lat, rec.west).z - rec.centerZ;
    }

    for (let iy = 0; iy <= segs; iy++) {
      const v = iy / segs;
      const z = rowZ[iy];
      for (let ix = 0; ix <= segs; ix++) {
        const u = ix / segs;
        const x = colX[ix];
        const idx = iy * gridCols + ix;
        positions[idx * 3 + 0] = x;
        positions[idx * 3 + 1] = 0.0;
        positions[idx * 3 + 2] = z;
        baseXZ[idx * 2 + 0] = x;
        baseXZ[idx * 2 + 1] = z;
        normals[idx * 3 + 0] = 0;
        normals[idx * 3 + 1] = 1;
        normals[idx * 3 + 2] = 0;
        uvs[idx * 2 + 0] = u;
        uvs[idx * 2 + 1] = 1.0 - v;
      }
    }

    // 4 perimeter edges in CCW skirt order: North (top), East (right), South (bottom), West (left)
    const edgeTop = [];
    const edgeRight = [];
    const edgeBottom = [];
    const edgeLeft = [];
    for (let i = 0; i <= segs; i++) {
      edgeTop.push(0 * gridCols + i);
      edgeRight.push(i * gridCols + segs);
      edgeBottom.push(segs * gridCols + (segs - i));
      edgeLeft.push((segs - i) * gridCols + 0);
    }
    const allEdges = [edgeTop, edgeRight, edgeBottom, edgeLeft];
    const skirtMap = [];

    let sCursor = gridCount;
    for (let e = 0; e < 4; e++) {
      const edge = allEdges[e];
      const sEdge = [];
      for (let i = 0; i < edge.length; i++) {
        const srcIdx = edge[i];
        positions[sCursor * 3 + 0] = positions[srcIdx * 3 + 0];
        positions[sCursor * 3 + 1] = -55.0;
        positions[sCursor * 3 + 2] = positions[srcIdx * 3 + 2];
        normals[sCursor * 3 + 1] = 1;
        uvs[sCursor * 2 + 0] = uvs[srcIdx * 2 + 0];
        uvs[sCursor * 2 + 1] = uvs[srcIdx * 2 + 1];
        sEdge.push({ srcIdx, skirtIdx: sCursor });
        sCursor++;
      }
      skirtMap.push(sEdge);
    }

    const mainQuadCount = segs * segs;
    const skirtQuadCount = segs * 4;
    const indices = new Uint32Array((mainQuadCount + skirtQuadCount) * 6);
    let ptr = 0;

    for (let iy = 0; iy < segs; iy++) {
      for (let ix = 0; ix < segs; ix++) {
        const a = iy * gridCols + ix;
        const b = a + 1;
        const c = (iy + 1) * gridCols + ix;
        const d = c + 1;
        indices[ptr++] = a;
        indices[ptr++] = c;
        indices[ptr++] = b;
        indices[ptr++] = b;
        indices[ptr++] = c;
        indices[ptr++] = d;
      }
    }

    for (let e = 0; e < 4; e++) {
      const sEdge = skirtMap[e];
      for (let i = 0; i < segs; i++) {
        const t0 = sEdge[i].srcIdx;
        const t1 = sEdge[i + 1].srcIdx;
        const b0 = sEdge[i].skirtIdx;
        const b1 = sEdge[i + 1].skirtIdx;
        indices[ptr++] = t0;
        indices[ptr++] = b0;
        indices[ptr++] = t1;
        indices[ptr++] = t1;
        indices[ptr++] = b0;
        indices[ptr++] = b1;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.userData = { segs, gridCols, gridCount, skirtMap, baseXZ };
    return geo;
  }

  _reprojectTileXZ(rec) {
    if (!rec || !rec.terrainMesh) return;
    const geo = rec.terrainMesh.geometry;
    const { segs, gridCols, baseXZ } = geo.userData;
    const posArr = geo.getAttribute('position').array;

    const colX = new Float32Array(gridCols);
    const rowZ = new Float32Array(gridCols);
    for (let ix = 0; ix <= segs; ix++) {
      const tileX = ix === 0 ? rec.tx : (ix === segs ? rec.tx + 1 : rec.tx + ix / segs);
      colX[ix] = this.latLngToWorldXZ(rec.north, tileToLng(tileX, rec.z)).x - rec.centerX;
    }
    for (let iy = 0; iy <= segs; iy++) {
      const tileY = iy === 0 ? rec.ty : (iy === segs ? rec.ty + 1 : rec.ty + iy / segs);
      rowZ[iy] = this.latLngToWorldXZ(tileToLat(tileY, rec.z), rec.west).z - rec.centerZ;
    }

    for (let iy = 0; iy <= segs; iy++) {
      for (let ix = 0; ix <= segs; ix++) {
        const idx = iy * gridCols + ix;
        baseXZ[idx * 2 + 0] = colX[ix];
        baseXZ[idx * 2 + 1] = rowZ[iy];
        posArr[idx * 3 + 0] = colX[ix];
        posArr[idx * 3 + 2] = rowZ[iy];
      }
    }
  }

  /**
   * Immediately initializes a newly created tile with cropped DEM & orthophoto from any
   * cached ancestor (z-1 or z-2) or local city seed so Frame 0 has zero flat/white pop-in.
   */
  _inheritAncestorDemAndOrtho(rec) {
    for (let dz = 1; dz <= 2; dz++) {
      const pz = rec.z - dz;
      if (pz < 12) break;
      const scale = 1 << dz;
      const ptx = rec.tx >> dz;
      const pty = rec.ty >> dz;
      const parent = this.tiles.get(`${pz}/${ptx}/${pty}`);
      if (!parent) continue;

      const subX = (rec.tx % scale) / scale;
      const subY = (rec.ty % scale) / scale;
      const span = 1.0 / scale;

      if (!rec.demGrid && parent.demGrid) {
        const G = CANONICAL_DEM_SIZE;
        const inherited = new Float32Array(G * G);
        for (let gy = 0; gy < G; gy++) {
          const pv = subY + (gy / (G - 1)) * span;
          for (let gx = 0; gx < G; gx++) {
            const pu = subX + (gx / (G - 1)) * span;
            inherited[gy * G + gx] = this._sampleTileDemGrid(parent, pu, pv);
          }
        }
        rec.demGrid = inherited;
        rec.demInherited = true;
        this._applyDemToMesh(rec, false);
      }

      if (!rec.orthoTex && parent.orthoImage) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');
        const sw = parent.orthoImage.width || 256;
        const sh = parent.orthoImage.height || 256;
        ctx.drawImage(
          parent.orthoImage,
          subX * sw,
          subY * sh,
          span * sw,
          span * sh,
          0,
          0,
          256,
          256
        );
        this._assignOrthoCanvasOrImage(rec, c, false);
      }

      if (rec.demGrid && rec.orthoTex) return;
    }

    // Fallback Frame-0 initial texture before ~60ms network fetch completes
    const localCrop = this._tryBuildLocalHeroOrthoCrop(rec);
    if (localCrop) {
      this._assignOrthoCanvasOrImage(rec, localCrop, false);
    } else {
      const biomeCanvas = buildNaturalBiomeFallbackCanvas(rec);
      this._assignOrthoCanvasOrImage(rec, biomeCanvas, false);
    }
  }

  _configureOrthoTexture(tex) {
    tex.needsUpdate = true;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = this.maxAnisotropy;
    if ('colorSpace' in tex && THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    return tex;
  }

  _assignOrthoCanvasOrImage(rec, imgSource, markOfficialLoaded = true) {
    // CRITICAL WebGL2 Compatibility Fix: WebGL2 ignores UNPACK_FLIP_Y_WEBGL on raw ImageBitmap sources,
    // which would vertically invert 256x256 ImageBitmap tiles relative to 512x512 HTMLCanvasElement super-tiles!
    // Normalizing every tile onto an HTMLCanvasElement guarantees identical top-down North->South orientation everywhere.
    let canvasSource = imgSource;
    if (typeof HTMLCanvasElement !== 'undefined' && !(imgSource instanceof HTMLCanvasElement)) {
      const w = imgSource.width || 256;
      const h = imgSource.height || 256;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(imgSource, 0, 0, w, h);
      if (typeof imgSource.close === 'function') {
        try { imgSource.close(); } catch (_) {}
      }
      canvasSource = c;
    }

    const tex = this._configureOrthoTexture(new THREE.CanvasTexture(canvasSource));
    const prevTex = rec.orthoTex;
    rec.orthoTex = tex;
    rec.orthoImage = canvasSource;
    if (markOfficialLoaded) rec.orthoLoaded = true;
    if (rec.terrainMat) {
      rec.terrainMat.map = tex;
      rec.terrainMat.needsUpdate = true;
    }
    if (rec.roofMat) {
      rec.roofMat.map = tex;
      rec.roofMat.needsUpdate = true;
    }
    if (prevTex && prevTex !== tex) {
      prevTex.dispose();
    }
  }

  /**
   * Detects Esri's uniform gray "Map Data Not Yet Available" placeholder tile at high zoom
   * so we never overwrite real imagery with a gray placeholder tile.
   */
  _isValidSatelliteBitmap(imgSource) {
    try {
      this.orthoCheckCtx.clearRect(0, 0, 16, 16);
      this.orthoCheckCtx.drawImage(imgSource, 0, 0, 16, 16);
      const d = this.orthoCheckCtx.getImageData(0, 0, 16, 16).data;
      let minL = 255, maxL = 0, chromaSum = 0;
      for (let i = 0; i < d.length; i += 16) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        if (l < minL) minL = l;
        if (l > maxL) maxL = l;
        chromaSum += Math.abs(r - g) + Math.abs(g - b);
      }
      // Esri "Map data not yet available" is near-monochrome light gray (~204..228) with tiny variance
      if ((maxL - minL) < 5 && chromaSum < 14 && minL > 180) {
        return false;
      }
      return true;
    } catch (_) {
      return true;
    }
  }

  async _fetchImageBitmap(url, signal, retries = 2) {
    let lastErr = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      if (signal && signal.aborted) throw new DOMException('Aborted', 'AbortError');
      try {
        const resp = await fetch(url, {
          signal,
          mode: 'cors',
          credentials: 'omit'
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const blob = await resp.blob();
        if (signal && signal.aborted) throw new DOMException('Aborted', 'AbortError');
        if (typeof createImageBitmap === 'function') {
          return await createImageBitmap(blob);
        }
        return await this._blobToImage(blob);
      } catch (err) {
        lastErr = err;
        if (err && err.name === 'AbortError') throw err;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 180 * (attempt + 1)));
        }
      }
    }
    throw lastErr || new Error('Image fetch failed');
  }

  async _streamOrthoTexture(rec) {
    const url = ESRI_ORTHO_URL(rec.z, rec.ty, rec.tx);
    try {
      const imgSource = await this._fetchImageBitmap(url, rec.abortCtrl.signal, 3);
      if (!this.mounted || rec.abortCtrl.signal.aborted || !this.tiles.has(rec.key)) {
        if (imgSource && typeof imgSource.close === 'function') imgSource.close();
        return;
      }

      if (this._isValidSatelliteBitmap(imgSource)) {
        this._assignOrthoCanvasOrImage(rec, imgSource, true);
      } else {
        if (imgSource && typeof imgSource.close === 'function') imgSource.close();
        rec.orthoLoaded = true;
      }

      this._retireCoveredUnderlays();

      if (rec.active && (rec.ringDist <= 1) && rec.z <= 16 && !rec.superOrthoAttempted) {
        this._enqueueSuperOrtho(rec);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (!this.mounted || !this.tiles.has(rec.key)) return;
      if (!rec.orthoTex) {
        const fallback = this._tryBuildLocalHeroOrthoCrop(rec) || buildNaturalBiomeFallbackCanvas(rec);
        this._assignOrthoCanvasOrImage(rec, fallback, true);
      } else {
        rec.orthoLoaded = true;
      }
      this._retireCoveredUnderlays();
    }
  }

  /**
   * Composites the 2x2 child (z+1) Esri World Imagery tiles onto a 512x512 canvas
   * for 4x higher ground texel resolution on inner-ring tiles (~0.95m/px at z16->z17).
   */
  _enqueueSuperOrtho(rec) {
    if (!rec || rec.superOrthoAttempted || rec.superOrthoLoaded || rec.z > 16) return;
    if (!this.superOrthoQueue.includes(rec)) {
      this.superOrthoQueue.push(rec);
    }
    this._pumpSuperOrthoQueue();
  }

  _pumpSuperOrthoQueue() {
    if (!this.mounted) return;
    while (this.orthoSuperInFlight < this.maxOrthoSuperConcurrency && this.superOrthoQueue.length > 0) {
      const nextRec = this.superOrthoQueue.shift();
      if (!nextRec || !nextRec.active || nextRec.superOrthoAttempted || nextRec.superOrthoLoaded || !this.tiles.has(nextRec.key)) {
        continue;
      }
      this._upgradeToSuperOrtho(nextRec);
    }
  }

  async _upgradeToSuperOrtho(rec) {
    if (!rec || rec.superOrthoAttempted || rec.superOrthoLoaded || rec.z > 16) return;
    rec.superOrthoAttempted = true;
    this.orthoSuperInFlight++;

    const childZ = rec.z + 1;
    const baseTx = rec.tx * 2;
    const baseTy = rec.ty * 2;

    try {
      const quads = await Promise.all([
        this._fetchImageBitmap(ESRI_ORTHO_URL(childZ, baseTy, baseTx), rec.abortCtrl.signal).catch(() => null),
        this._fetchImageBitmap(ESRI_ORTHO_URL(childZ, baseTy, baseTx + 1), rec.abortCtrl.signal).catch(() => null),
        this._fetchImageBitmap(ESRI_ORTHO_URL(childZ, baseTy + 1, baseTx), rec.abortCtrl.signal).catch(() => null),
        this._fetchImageBitmap(ESRI_ORTHO_URL(childZ, baseTy + 1, baseTx + 1), rec.abortCtrl.signal).catch(() => null)
      ]);

      if (!this.mounted || rec.abortCtrl.signal.aborted || !this.tiles.has(rec.key)) {
        quads.forEach((q) => { if (q && typeof q.close === 'function') q.close(); });
        return;
      }

      const validFlags = quads.map((q) => Boolean(q && this._isValidSatelliteBitmap(q)));
      const validCount = validFlags.filter(Boolean).length;

      if (validCount >= 2) {
        const superCanvas = document.createElement('canvas');
        superCanvas.width = 512;
        superCanvas.height = 512;
        const ctx = superCanvas.getContext('2d');

        // Seed with upscaled z base tile first so any missing quadrant blends seamlessly
        if (rec.orthoImage) {
          ctx.drawImage(rec.orthoImage, 0, 0, 512, 512);
        }

        const offsets = [[0, 0], [256, 0], [0, 256], [256, 256]];
        for (let qi = 0; qi < 4; qi++) {
          if (validFlags[qi] && quads[qi]) {
            ctx.drawImage(quads[qi], offsets[qi][0], offsets[qi][1], 256, 256);
          }
          if (quads[qi] && typeof quads[qi].close === 'function') {
            quads[qi].close();
          }
        }

        // Release old base ImageBitmap if replaceable by 512x512 superCanvas
        if (rec.orthoImage && rec.orthoImage !== superCanvas && typeof rec.orthoImage.close === 'function') {
          try { rec.orthoImage.close(); } catch (_) {}
        }

        this._assignOrthoCanvasOrImage(rec, superCanvas, true);
        rec.superOrthoLoaded = true;
      } else {
        quads.forEach((q) => { if (q && typeof q.close === 'function') q.close(); });
      }
    } finally {
      this.orthoSuperInFlight = Math.max(0, this.orthoSuperInFlight - 1);
      this._pumpSuperOrthoQueue();
    }
  }

  _tryBuildLocalHeroOrthoCrop(_rec) {
    // Disabled non-georeferenced artistic JPEG crop to guarantee 100% Web Mercator alignment across tile borders
    return null;
  }

  async _fetchDecodedTerrarium256(demZ, demTx, demTy) {
    const cacheKey = `${demZ}/${demTx}/${demTy}`;
    if (this.rawDemSourceCache.has(cacheKey)) {
      return this.rawDemSourceCache.get(cacheKey);
    }

    const url = TERRARIUM_DEM_URL(demZ, demTx, demTy);
    const promise = (async () => {
      const bmp = await this._fetchImageBitmap(url, this._masterAbort ? this._masterAbort.signal : undefined);
      this.demDecodeCtx.clearRect(0, 0, 256, 256);
      this.demDecodeCtx.drawImage(bmp, 0, 0, 256, 256);
      if (bmp && typeof bmp.close === 'function') bmp.close();
      const rgba = this.demDecodeCtx.getImageData(0, 0, 256, 256).data;

      // Exact AWS Terrarium formula: elevation = (R * 256 + G + B / 256) - 32768
      const prelim = new Float32Array(256 * 256);
      for (let py = 0; py < 256; py++) {
        for (let px = 0; px < 256; px++) {
          const off = (py * 256 + px) * 4;
          let elev = (rgba[off] * 256.0 + rgba[off + 1] + rgba[off + 2] / 256.0) - 32768.0;
          if (!Number.isFinite(elev) || elev < -450 || elev > 9000) elev = 0;
          prelim[py * 256 + px] = elev;
        }
      }

      // Suppress offshore bicubic Gibbs-ringing ripples (< 3.2m isolated ridges flanked by <= 0.15m open sea)
      // while keeping genuine connected beaches, piers, and peninsulas completely intact
      const raw256 = new Float32Array(256 * 256);
      for (let py = 0; py < 256; py++) {
        for (let px = 0; px < 256; px++) {
          let elev = prelim[py * 256 + px];
          if (elev > 0.15 && elev < 3.6) {
            const xL = Math.max(0, px - 5), xR = Math.min(255, px + 5);
            const yU = Math.max(0, py - 5), yD = Math.min(255, py + 5);
            const seaLR = prelim[py * 256 + xL] <= 0.25 && prelim[py * 256 + xR] <= 0.25;
            const seaUD = prelim[yU * 256 + px] <= 0.25 && prelim[yD * 256 + px] <= 0.25;
            if (seaLR || seaUD) {
              elev = -2.0;
            }
          }
          if (elev <= 1.65) {
            const tSea = THREE.MathUtils.clamp((1.65 - elev) / 1.75, 0.0, 1.0);
            const smoothSea = tSea * tSea * (3.0 - 2.0 * tSea);
            elev = THREE.MathUtils.lerp(elev, -3.0, smoothSea);
          }
          raw256[py * 256 + px] = elev;
        }
      }
      return raw256;
    })();

    if (this.rawDemSourceCache.size >= 64) {
      const oldest = this.rawDemSourceCache.keys().next().value;
      this.rawDemSourceCache.delete(oldest);
    }
    this.rawDemSourceCache.set(cacheKey, promise);
    promise.catch(() => {
      if (this.rawDemSourceCache.get(cacheKey) === promise) {
        this.rawDemSourceCache.delete(cacheKey);
      }
    });
    return promise;
  }

  async _streamTerrariumDem(rec) {
    // AWS Terrarium global max native zoom is z15 (~3.8m/px); overzoom z16+ sub-quadrants cleanly from z15
    const MAX_TERRARIUM_ZOOM = 15;
    const demZ = Math.min(MAX_TERRARIUM_ZOOM, rec.z);
    const shift = rec.z - demZ;
    const scale = 1 << shift;
    const demTx = rec.tx >> shift;
    const demTy = rec.ty >> shift;
    const u0 = (rec.tx % scale) / scale;
    const v0 = (rec.ty % scale) / scale;
    const span = 1.0 / scale;

    try {
      const raw256 = await this._fetchDecodedTerrarium256(demZ, demTx, demTy);
      if (!this.mounted || rec.abortCtrl.signal.aborted || !this.tiles.has(rec.key)) {
        return;
      }

      // Sub-texel bilinear resample of exact [u0..u0+span, v0..v0+span] sub-quadrant onto 129x129 canonical grid
      const G = CANONICAL_DEM_SIZE; // 129
      const demGrid = new Float32Array(G * G);
      let maxElev = -9999;
      let landSum = 0;
      let landSamples = 0;

      for (let gy = 0; gy < G; gy++) {
        const vTex = v0 + (gy / (G - 1)) * span;
        const fy = THREE.MathUtils.clamp(vTex * 255.0, 0.0, 255.0);
        const y0 = Math.min(255, Math.floor(fy));
        const y1 = Math.min(255, y0 + 1);
        const tyF = fy - y0;
        for (let gx = 0; gx < G; gx++) {
          const uTex = u0 + (gx / (G - 1)) * span;
          const fx = THREE.MathUtils.clamp(uTex * 255.0, 0.0, 255.0);
          const x0 = Math.min(255, Math.floor(fx));
          const x1 = Math.min(255, x0 + 1);
          const txF = fx - x0;

          const h00 = raw256[y0 * 256 + x0];
          const h10 = raw256[y0 * 256 + x1];
          const h01 = raw256[y1 * 256 + x0];
          const h11 = raw256[y1 * 256 + x1];
          const h0 = h00 + (h10 - h00) * txF;
          const h1 = h01 + (h11 - h01) * txF;
          const elev = h0 + (h1 - h0) * tyF;

          if (elev > 0.45) {
            landSum += elev;
            landSamples++;
          }
          if (elev > maxElev) maxElev = elev;
          demGrid[gy * G + gx] = elev;
        }
      }

      rec.demGrid = demGrid;
      rec.demLoaded = true;
      rec.demInherited = false;
      rec.maxElev = Math.max(0, maxElev);
      rec.avgLandElev = landSamples > 0 ? landSum / landSamples : 0;
      rec.landRatio = landSamples / (G * G);

      if (!rec.orthoLoaded) {
        const localCrop = this._tryBuildLocalHeroOrthoCrop(rec);
        if (!localCrop) {
          this._assignOrthoCanvasOrImage(rec, buildNaturalBiomeFallbackCanvas(rec), false);
        }
      }

      this._stitchNeighborBorders(rec);
      this._applyDemToMesh(rec, true);
      this._retireCoveredUnderlays();

      if (this.overpassCache.has(rec.key)) {
        this._rebuildTileBuildings(rec, this.overpassCache.get(rec.key), false);
      } else {
        this.localOsmCache.forEach((parsed) => {
          if (rec.buildingsLoaded || !Array.isArray(parsed)) return;
          const hits = this._filterFootprintsInTile(parsed, rec);
          if (hits.length >= 3) {
            this.overpassCache.set(rec.key, hits);
            this._rebuildTileBuildings(rec, hits, false);
          }
        });
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (!this.mounted || !this.tiles.has(rec.key)) return;
      if (!rec.demGrid) {
        const G = CANONICAL_DEM_SIZE;
        const demGrid = new Float32Array(G * G);
        for (let gy = 0; gy < G; gy++) {
          const lat = tileToLat(rec.ty + gy / (G - 1), rec.z);
          for (let gx = 0; gx < G; gx++) {
            const lng = tileToLng(rec.tx + gx / (G - 1), rec.z);
            demGrid[gy * G + gx] = this._proceduralFallbackElevation(lat, lng);
          }
        }
        rec.demGrid = demGrid;
      }
      rec.demLoaded = true;
      rec.landRatio = 0.72;
      this._stitchNeighborBorders(rec);
      this._applyDemToMesh(rec, true);
      this._retireCoveredUnderlays();

    }
  }

  _getNeighbor(rec, dx, dy) {
    const maxIdx = Math.pow(2, rec.z);
    const nty = rec.ty + dy;
    if (nty < 0 || nty >= maxIdx) return null;
    const ntx = ((rec.tx + dx) % maxIdx + maxIdx) % maxIdx;
    return this.tiles.get(`${rec.z}/${ntx}/${nty}`) || null;
  }

  /**
   * Unifies shared border edges AND 4-tile corner junctions across adjacent same-zoom DEM grids
   * so boundary heights are bit-identical before T-junction snapping.
   */
  _stitchNeighborBorders(rec) {
    if (!rec || !rec.demGrid) return;
    const G = rec.demGridSize; // 129
    const last = G - 1;        // 128

    const nW = this._getNeighbor(rec, -1, 0);
    if (nW && nW.demGrid && !nW.demInherited) {
      for (let y = 0; y < G; y++) {
        const avg = 0.5 * (rec.demGrid[y * G + 0] + nW.demGrid[y * G + last]);
        rec.demGrid[y * G + 0] = avg;
        nW.demGrid[y * G + last] = avg;
      }
    }

    const nE = this._getNeighbor(rec, 1, 0);
    if (nE && nE.demGrid && !nE.demInherited) {
      for (let y = 0; y < G; y++) {
        const avg = 0.5 * (rec.demGrid[y * G + last] + nE.demGrid[y * G + 0]);
        rec.demGrid[y * G + last] = avg;
        nE.demGrid[y * G + 0] = avg;
      }
    }

    const nN = this._getNeighbor(rec, 0, -1);
    if (nN && nN.demGrid && !nN.demInherited) {
      for (let x = 0; x < G; x++) {
        const avg = 0.5 * (rec.demGrid[0 * G + x] + nN.demGrid[last * G + x]);
        rec.demGrid[0 * G + x] = avg;
        nN.demGrid[last * G + x] = avg;
      }
    }

    const nS = this._getNeighbor(rec, 0, 1);
    if (nS && nS.demGrid && !nS.demInherited) {
      for (let x = 0; x < G; x++) {
        const avg = 0.5 * (rec.demGrid[last * G + x] + nS.demGrid[0 * G + x]);
        rec.demGrid[last * G + x] = avg;
        nS.demGrid[0 * G + x] = avg;
      }
    }

    // 4-corner junction unification across diagonal + cardinal tiles
    const unifyCorner = (corners) => {
      let sum = 0, count = 0;
      for (let i = 0; i < corners.length; i++) {
        const [tile, idx] = corners[i];
        if (tile && tile.demGrid && !tile.demInherited) {
          sum += tile.demGrid[idx];
          count++;
        }
      }
      if (count > 1) {
        const val = sum / count;
        for (let i = 0; i < corners.length; i++) {
          const [tile, idx] = corners[i];
          if (tile && tile.demGrid) tile.demGrid[idx] = val;
        }
      }
    };

    const nNW = this._getNeighbor(rec, -1, -1);
    const nNE = this._getNeighbor(rec, 1, -1);
    const nSW = this._getNeighbor(rec, -1, 1);
    const nSE = this._getNeighbor(rec, 1, 1);

    unifyCorner([[rec, 0], [nW, last], [nN, last * G], [nNW, last * G + last]]);
    unifyCorner([[rec, last], [nE, 0], [nN, last * G + last], [nNE, last * G]]);
    unifyCorner([[rec, last * G], [nW, last * G + last], [nS, 0], [nSW, last]]);
    unifyCorner([[rec, last * G + last], [nE, last * G], [nS, last], [nSE, 0]]);
  }

  _restitchActiveGrid() {
    this.tiles.forEach((rec) => {
      if (rec.active && rec.demGrid) {
        this._stitchNeighborBorders(rec);
      }
    });
    this.tiles.forEach((rec) => {
      if (rec.active && rec.demGrid) {
        this._applyDemToMesh(rec, false);
      }
    });
  }

  /**
   * Samples unified elevation across tile borders for cross-tile C1 continuous analytical surface normals.
   */
  _sampleUnifiedDemIndex(rec, gx, gy) {
    const G = rec.demGridSize; // 129
    const last = G - 1;        // 128

    if (gx >= 0 && gx <= last && gy >= 0 && gy <= last) {
      return rec.demGrid[gy * G + gx];
    }

    let dx = 0, dy = 0;
    let nx = gx, ny = gy;
    if (gx < 0) { dx = -1; nx = last + gx; }
    else if (gx > last) { dx = 1; nx = gx - last; }

    if (gy < 0) { dy = -1; ny = last + gy; }
    else if (gy > last) { dy = 1; ny = gy - last; }

    const nb = this._getNeighbor(rec, dx, dy);
    if (nb && nb.demGrid) {
      nx = Math.max(0, Math.min(last, nx));
      ny = Math.max(0, Math.min(last, ny));
      return nb.demGrid[ny * G + nx];
    }

    const cx = Math.max(0, Math.min(last, gx));
    const cy = Math.max(0, Math.min(last, gy));
    return rec.demGrid[cy * G + cx];
  }

  /**
   * Displaces tile mesh vertices from canonical 129x129 DEM, computes cross-tile continuous C1 normals,
   * snaps intermediate T-junction vertices along any coarser-LOD neighbor border to collinear 3D segments,
   * and updates normal-matched perimeter skirts.
   */
  _applyDemToMesh(rec, propagateToNeighbors = false) {
    if (!rec || !rec.terrainMesh || !rec.demGrid) return;
    const geo = rec.terrainMesh.geometry;
    const posAttr = geo.getAttribute('position');
    const normAttr = geo.getAttribute('normal');
    const posArr = posAttr.array;
    const normArr = normAttr.array;
    const { segs, gridCols, skirtMap, baseXZ } = geo.userData;

    const G = rec.demGridSize; // 129
    const last = G - 1;        // 128
    const step = last / segs;  // 1 for 128, 2 for 64, 4 for 32

    const dxMeters = Math.max(0.5, (rec.widthM / last) * 2.0);
    const dzMeters = Math.max(0.5, (rec.depthM / last) * 2.0);

    // 1) Restore exact Web Mercator base XZ, set DEM Y, and compute cross-tile analytical normal
    for (let iy = 0; iy <= segs; iy++) {
      const gy = Math.min(last, Math.round(iy * step));
      for (let ix = 0; ix <= segs; ix++) {
        const gx = Math.min(last, Math.round(ix * step));
        const vIdx = iy * gridCols + ix;

        posArr[vIdx * 3 + 0] = baseXZ[vIdx * 2 + 0];
        posArr[vIdx * 3 + 1] = rec.demGrid[gy * G + gx];
        posArr[vIdx * 3 + 2] = baseXZ[vIdx * 2 + 1];

        const hL = this._sampleUnifiedDemIndex(rec, gx - 1, gy);
        const hR = this._sampleUnifiedDemIndex(rec, gx + 1, gy);
        const hN = this._sampleUnifiedDemIndex(rec, gx, gy - 1);
        const hS = this._sampleUnifiedDemIndex(rec, gx, gy + 1);

        const nx = -(hR - hL) / dxMeters;
        const ny = 1.0;
        const nz = -(hS - hN) / dzMeters;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);

        normArr[vIdx * 3 + 0] = nx * invLen;
        normArr[vIdx * 3 + 1] = ny * invLen;
        normArr[vIdx * 3 + 2] = nz * invLen;
      }
    }

    // 2) Crack-free T-junction snapping along borders shared with coarser-LOD active neighbors
    const snapEdgeToCoarser = (neighbor, getVertexIndex) => {
      if (!neighbor || !neighbor.active || neighbor.segs >= segs) return;
      const ratio = Math.round(segs / neighbor.segs);
      if (ratio <= 1) return;

      for (let i = 0; i < segs; i += ratio) {
        const i0 = i;
        const i1 = Math.min(segs, i + ratio);
        const v0 = getVertexIndex(i0);
        const v1 = getVertexIndex(i1);

        const x0 = posArr[v0 * 3 + 0], y0 = posArr[v0 * 3 + 1], z0 = posArr[v0 * 3 + 2];
        const x1 = posArr[v1 * 3 + 0], y1 = posArr[v1 * 3 + 1], z1 = posArr[v1 * 3 + 2];
        const nx0 = normArr[v0 * 3 + 0], ny0 = normArr[v0 * 3 + 1], nz0 = normArr[v0 * 3 + 2];
        const nx1 = normArr[v1 * 3 + 0], ny1 = normArr[v1 * 3 + 1], nz1 = normArr[v1 * 3 + 2];

        for (let k = i0 + 1; k < i1; k++) {
          const t = (k - i0) / (i1 - i0);
          const vk = getVertexIndex(k);
          posArr[vk * 3 + 0] = x0 + (x1 - x0) * t;
          posArr[vk * 3 + 1] = y0 + (y1 - y0) * t;
          posArr[vk * 3 + 2] = z0 + (z1 - z0) * t;

          const mnx = nx0 + (nx1 - nx0) * t;
          const mny = ny0 + (ny1 - ny0) * t;
          const mnz = nz0 + (nz1 - nz0) * t;
          const inv = 1.0 / Math.max(1e-5, Math.hypot(mnx, mny, mnz));
          normArr[vk * 3 + 0] = mnx * inv;
          normArr[vk * 3 + 1] = mny * inv;
          normArr[vk * 3 + 2] = mnz * inv;
        }
      }
    };

    const nN = this._getNeighbor(rec, 0, -1);
    const nS = this._getNeighbor(rec, 0, 1);
    const nW = this._getNeighbor(rec, -1, 0);
    const nE = this._getNeighbor(rec, 1, 0);

    snapEdgeToCoarser(nN, (i) => 0 * gridCols + i);
    snapEdgeToCoarser(nS, (i) => segs * gridCols + i);
    snapEdgeToCoarser(nW, (i) => i * gridCols + 0);
    snapEdgeToCoarser(nE, (i) => i * gridCols + segs);

    // 3) Sync -55m vertical skirt positions & match perimeter surface normals so zero shading seam appears
    for (let e = 0; e < skirtMap.length; e++) {
      const sEdge = skirtMap[e];
      for (let i = 0; i < sEdge.length; i++) {
        const { srcIdx, skirtIdx } = sEdge[i];
        posArr[skirtIdx * 3 + 0] = posArr[srcIdx * 3 + 0];
        posArr[skirtIdx * 3 + 1] = posArr[srcIdx * 3 + 1] - 55.0;
        posArr[skirtIdx * 3 + 2] = posArr[srcIdx * 3 + 2];

        normArr[skirtIdx * 3 + 0] = normArr[srcIdx * 3 + 0];
        normArr[skirtIdx * 3 + 1] = normArr[srcIdx * 3 + 1];
        normArr[skirtIdx * 3 + 2] = normArr[srcIdx * 3 + 2];
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    geo.computeBoundingSphere();

    // Propagate 1 hop so neighbors update their border normals & T-junction snaps with our newly loaded DEM
    if (propagateToNeighbors) {
      [nN, nS, nW, nE].forEach((nb) => {
        if (nb && nb.active && nb.demGrid) {
          this._applyDemToMesh(nb, false);
        }
      });
    }
  }

  async _preloadLocalCityAssets(lat, lng) {
    for (let i = 0; i < LOCAL_CITY_SEEDS.length; i++) {
      const seed = LOCAL_CITY_SEEDS[i];
      if (Math.abs(lat - seed.lat) > seed.radiusDeg || Math.abs(lng - seed.lng) > seed.radiusDeg) continue;

      if (seed.orthoUrl && !this.localOrthoCache.has(seed.id)) {
        this.localOrthoCache.set(seed.id, 'loading');
        this._fetchImageBitmap(seed.orthoUrl, this._masterAbort ? this._masterAbort.signal : undefined)
          .then((bmp) => { this.localOrthoCache.set(seed.id, bmp); })
          .catch(() => { this.localOrthoCache.set(seed.id, null); });
      }

      if (seed.osmUrl && !this.localOsmCache.has(seed.id)) {
        this.localOsmCache.set(seed.id, 'loading');
        fetch(seed.osmUrl, { signal: this._masterAbort ? this._masterAbort.signal : undefined })
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error('no seed'))))
          .then((data) => {
            const parsed = this._parseOverpassJson(data);
            this.localOsmCache.set(seed.id, parsed);
            this.tiles.forEach((rec) => {
              if (!rec.active || rec.buildingsLoaded) return;
              const hits = this._filterFootprintsInTile(parsed, rec);
              if (hits.length >= 4) {
                this.overpassCache.set(rec.key, hits);
                this._rebuildTileBuildings(rec, hits, false);
              }
            });
          })
          .catch(() => { this.localOsmCache.set(seed.id, null); });
      }
    }
  }

  _filterFootprintsInTile(footprints, rec) {
    if (!Array.isArray(footprints)) return [];
    const out = [];
    for (let i = 0; i < footprints.length; i++) {
      const fp = footprints[i];
      if (fp.cLat <= rec.north && fp.cLat >= rec.south && fp.cLng >= rec.west && fp.cLng <= rec.east) {
        out.push(fp);
        if (out.length >= 280) break;
      }
    }
    return out;
  }

  _scheduleOverpassForActiveRing(desiredList) {
    if (this.overpassDebounceTimer) clearTimeout(this.overpassDebounceTimer);
    this.overpassDebounceTimer = setTimeout(() => {
      if (!this.mounted) return;
      this.overpassQueue = [];
      // Only stream 3D building geometry at z15/z16 inner tiles (euclid <= 5)
      if (this.activeZoom < 15) return;

      for (let i = 0; i < desiredList.length; i++) {
        const item = desiredList[i];
        if (item.euclid > 5) continue;
        const rec = this.tiles.get(item.key);
        if (!rec || !rec.active || rec.buildingsLoaded) continue;

        if (this.overpassCache.has(rec.key)) {
          this._rebuildTileBuildings(rec, this.overpassCache.get(rec.key), false);
          if (!rec.waterLoaded) {
            if (this.waterCache.has(rec.key)) {
              this._rebuildTileWater(rec, this.waterCache.get(rec.key));
            } else {
              this.waterQueue.push(rec);
            }
          }
          continue;
        }

        let seeded = false;
        this.localOsmCache.forEach((parsed) => {
          if (seeded || !Array.isArray(parsed)) return;
          const hits = this._filterFootprintsInTile(parsed, rec);
          if (hits.length >= 5) {
            this.overpassCache.set(rec.key, hits);
            this._rebuildTileBuildings(rec, hits, false);
            seeded = true;
          }
        });
        if (seeded) {
          if (!rec.waterLoaded) {
            if (this.waterCache.has(rec.key)) {
              this._rebuildTileWater(rec, this.waterCache.get(rec.key));
            } else {
              this.waterQueue.push(rec);
            }
          }
          continue;
        }

        this.overpassQueue.push(rec);
      }
      this._pumpOverpassQueue();
    }, 200);
  }

  _pumpOverpassQueue() {
    if (!this.mounted) return;
    while (this.overpassInFlight < this.maxOverpassConcurrency && this.overpassQueue.length > 0) {
      const rec = this.overpassQueue.shift();
      if (!rec || !rec.active || rec.buildingsLoaded || !this.tiles.has(rec.key)) continue;
      if (rec.demLoaded && rec.landRatio < 0.04) {
        rec.buildingsLoaded = true;
        continue;
      }
      this._fetchOverpassForTile(rec);
    }
    while (this.waterInFlight < 1 && this.waterQueue.length > 0) {
      const wrec = this.waterQueue.shift();
      if (!wrec || !wrec.active || wrec.waterLoaded || !this.tiles.has(wrec.key)) continue;
      if (this.waterCache.has(wrec.key)) {
        this._rebuildTileWater(wrec, this.waterCache.get(wrec.key));
        continue;
      }
      this._fetchOverpassWaterOnly(wrec);
    }
  }

  async _fetchOverpassWaterOnly(rec) {
    this.waterInFlight++;
    const pad = 0.0012;
    const bbox = `${(rec.south - pad).toFixed(5)},${(rec.west - pad).toFixed(5)},${(rec.north + pad).toFixed(5)},${(rec.east + pad).toFixed(5)}`;
    const query = `[out:json][timeout:6];(way["natural"="water"](${bbox});way["waterway"="riverbank"](${bbox});relation["natural"="water"](${bbox});relation["waterway"="riverbank"](${bbox}););out body;>;out skel qt;`;

    const timeoutCtrl = new AbortController();
    const timer = setTimeout(() => timeoutCtrl.abort(), 6500);
    const onMasterAbort = () => timeoutCtrl.abort();
    if (rec.abortCtrl) rec.abortCtrl.signal.addEventListener('abort', onMasterAbort, { once: true });

    try {
      let json = null;
      for (let ep = 0; ep < OVERPASS_ENDPOINTS.length; ep++) {
        if (timeoutCtrl.signal.aborted) break;
        try {
          const resp = await fetch(OVERPASS_ENDPOINTS[ep], {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: 'data=' + encodeURIComponent(query),
            signal: timeoutCtrl.signal
          });
          if (resp.ok) {
            json = await resp.json();
            break;
          }
        } catch (_) {}
      }
      if (!this.mounted || !this.tiles.has(rec.key)) return;
      const waterPolys = json ? this._parseOverpassWaterJson(json) : [];
      if (this.waterCache.size >= this.maxOverpassCache) {
        const oldestKey = this.waterCache.keys().next().value;
        this.waterCache.delete(oldestKey);
      }
      this.waterCache.set(rec.key, waterPolys);
      this._rebuildTileWater(rec, waterPolys);
    } finally {
      clearTimeout(timer);
      if (rec.abortCtrl) rec.abortCtrl.signal.removeEventListener('abort', onMasterAbort);
      this.waterInFlight = Math.max(0, this.waterInFlight - 1);
      this._pumpOverpassQueue();
    }
  }

  async _fetchOverpassForTile(rec) {
    this.overpassInFlight++;
    const pad = 0.0002;
    const bbox = `${(rec.south - pad).toFixed(5)},${(rec.west - pad).toFixed(5)},${(rec.north + pad).toFixed(5)},${(rec.east + pad).toFixed(5)}`;
    const query = `[out:json][timeout:8];(way["building"](${bbox});relation["building"]["type"="multipolygon"](${bbox});way["natural"="water"](${bbox});way["waterway"="riverbank"](${bbox});relation["natural"="water"](${bbox});relation["waterway"="riverbank"](${bbox}););out body;>;out skel qt;`;

    const timeoutCtrl = new AbortController();
    const timer = setTimeout(() => timeoutCtrl.abort(), 6500);
    const onMasterAbort = () => timeoutCtrl.abort();
    if (rec.abortCtrl) rec.abortCtrl.signal.addEventListener('abort', onMasterAbort, { once: true });

    try {
      let json = null;
      for (let ep = 0; ep < OVERPASS_ENDPOINTS.length; ep++) {
        if (timeoutCtrl.signal.aborted) break;
        try {
          const resp = await fetch(OVERPASS_ENDPOINTS[ep], {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: 'data=' + encodeURIComponent(query),
            signal: timeoutCtrl.signal
          });
          if (resp.ok) {
            json = await resp.json();
            break;
          }
        } catch (_) {}
      }

      if (!this.mounted || !this.tiles.has(rec.key)) return;

      if (json) {
        const waterPolys = this._parseOverpassWaterJson(json);
        if (this.waterCache.size >= this.maxOverpassCache) {
          const oldestKey = this.waterCache.keys().next().value;
          this.waterCache.delete(oldestKey);
        }
        this.waterCache.set(rec.key, waterPolys);
        this._rebuildTileWater(rec, waterPolys);
      }
      const footprints = json ? this._filterFootprintsInTile(this._parseOverpassJson(json), rec) : [];
      if (footprints.length > 0) {
        if (this.overpassCache.size >= this.maxOverpassCache) {
          const oldestKey = this.overpassCache.keys().next().value;
          this.overpassCache.delete(oldestKey);
        }
        this.overpassCache.set(rec.key, footprints);
        this._rebuildTileBuildings(rec, footprints, false);
      } else if (!rec.buildingsMesh && rec.demLoaded && rec.landRatio > 0.55 && rec.maxElev < 85 && rec.ringDist <= 1) {
        this._rebuildTileBuildings(rec, this._generateProceduralSkyline(rec), true);
      } else {
        rec.buildingsLoaded = true;
      }
    } finally {
      clearTimeout(timer);
      if (rec.abortCtrl) rec.abortCtrl.signal.removeEventListener('abort', onMasterAbort);
      this.overpassInFlight = Math.max(0, this.overpassInFlight - 1);
      this._pumpOverpassQueue();
    }
  }

  _extractWayRing(way, nodes) {
    const ring = [];
    if (Array.isArray(way.geometry) && way.geometry.length >= 2) {
      for (let g = 0; g < way.geometry.length; g++) {
        const gp = way.geometry[g];
        if (gp && typeof gp.lat === 'number' && typeof gp.lon === 'number') {
          ring.push([gp.lat, gp.lon]);
        }
      }
    } else if (Array.isArray(way.nodes)) {
      for (let n = 0; n < way.nodes.length; n++) {
        const pt = nodes.get(way.nodes[n]);
        if (pt) ring.push(pt);
      }
    }
    return ring;
  }

  _computeRingCentroid(ring) {
    let sumLat = 0, sumLng = 0;
    for (let i = 0; i < ring.length; i++) {
      sumLat += ring[i][0];
      sumLng += ring[i][1];
    }
    return [sumLat / ring.length, sumLng / ring.length];
  }

  _inferBuildingHeight(tags, cLat, cLng) {
    let heightM = 0;
    if (tags && tags.height) {
      const parsedH = parseFloat(String(tags.height).replace(/[^\d.]/g, ''));
      if (Number.isFinite(parsedH) && parsedH > 2) heightM = parsedH;
    }
    if (!heightM && tags && tags['building:levels']) {
      const lv = parseFloat(tags['building:levels']);
      if (Number.isFinite(lv) && lv > 0) heightM = lv * 3.4;
    }
    if (!heightM) {
      const hSeed = hash2D(cLat * 1000, cLng * 1000);
      const kind = (tags && tags.building) || '';
      if (kind === 'commercial' || kind === 'office' || kind === 'hotel') {
        heightM = 18 + Math.pow(hSeed, 2.3) * 95;
      } else if (kind === 'apartments') {
        heightM = 14 + hSeed * 32;
      } else {
        heightM = 6.8 + Math.pow(hSeed, 3.1) * 38;
      }
    }
    return THREE.MathUtils.clamp(heightM, 4.2, 340);
  }

  _parseOverpassJson(data, maxCount = 4000) {
    if (!data) return [];
    // Fast path for pre-compiled quantized v2 local city OSM bundles
    if (data.v === 2 && Array.isArray(data.o) && Array.isArray(data.b)) {
      const oLat = data.o[0];
      const oLng = data.o[1];
      const invScale = 1e-5;
      const limit = Math.min(data.b.length, maxCount);
      const footprints = new Array(limit);
      let outLen = 0;
      for (let i = 0; i < limit; i++) {
        const entry = data.b[i];
        const heightM = entry[0];
        const flat = entry[1];
        const pts = flat.length >> 1;
        if (pts < 3) continue;
        const ring = new Array(pts);
        let sumLat = 0, sumLng = 0;
        for (let p = 0; p < pts; p++) {
          const lat = oLat + flat[p * 2] * invScale;
          const lng = oLng + flat[p * 2 + 1] * invScale;
          ring[p] = [lat, lng];
          sumLat += lat;
          sumLng += lng;
        }
        footprints[outLen++] = { ring, holes: [], cLat: sumLat / pts, cLng: sumLng / pts, heightM };
      }
      footprints.length = outLen;
      return footprints;
    }
    if (!Array.isArray(data.elements)) return [];
    const nodes = new Map();
    const waysById = new Map();
    const ways = [];
    const relations = [];

    for (let i = 0; i < data.elements.length; i++) {
      const el = data.elements[i];
      if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
        nodes.set(el.id, [el.lat, el.lon]);
      } else if (el.type === 'way') {
        if (el.id !== undefined) waysById.set(el.id, el);
        if (
          (Array.isArray(el.geometry) && el.geometry.length >= 4) ||
          (Array.isArray(el.nodes) && el.nodes.length >= 4)
        ) {
          ways.push(el);
        }
      } else if (el.type === 'relation' && el.tags && el.tags.type === 'multipolygon' && isValidBuildingTags(el.tags)) {
        relations.push(el);
      }
    }

    const footprints = [];
    const usedWayIds = new Set();

    // 1) Parse building multipolygon relations first (preserves inner courtyard holes)
    for (let r = 0; r < relations.length; r++) {
      const rel = relations[r];
      if (!Array.isArray(rel.members)) continue;
      const outerSegs = [];
      const innerSegs = [];

      for (let m = 0; m < rel.members.length; m++) {
        const mem = rel.members[m];
        if (mem.type !== 'way') continue;
        let coords = null;
        if (Array.isArray(mem.geometry) && mem.geometry.length >= 2) {
          coords = mem.geometry.map((gp) => [gp.lat, gp.lon]);
        } else if (mem.ref !== undefined && waysById.has(mem.ref)) {
          coords = this._extractWayRing(waysById.get(mem.ref), nodes);
          usedWayIds.add(mem.ref);
        }
        if (!coords || coords.length < 2) continue;
        if (mem.role === 'inner') innerSegs.push(coords);
        else outerSegs.push(coords);
      }

      const outerRings = stitchWaySegmentsIntoRings(outerSegs);
      const innerRings = stitchWaySegmentsIntoRings(innerSegs);
      if (outerRings.length === 0) continue;

      for (let o = 0; o < outerRings.length; o++) {
        const ring = outerRings[o];
        if (ring.length < 3 || ring.length > 128) continue;
        const [cLat, cLng] = this._computeRingCentroid(ring);
        const heightM = this._inferBuildingHeight(rel.tags, cLat, cLng);
        footprints.push({ ring, holes: o === 0 ? innerRings : [], cLat, cLng, heightM });
        if (footprints.length >= maxCount) return footprints;
      }
    }

    // 2) Parse standalone building ways (skip non-building roads/rail/quays & excluded infrastructure tags)
    for (let w = 0; w < ways.length; w++) {
      const way = ways[w];
      if (way.id !== undefined && usedWayIds.has(way.id)) continue;
      if (!isValidBuildingTags(way.tags)) continue;

      const ring = this._extractWayRing(way, nodes);
      if (ring.length < 4) continue;
      if (
        Math.abs(ring[0][0] - ring[ring.length - 1][0]) < 1e-7 &&
        Math.abs(ring[0][1] - ring[ring.length - 1][1]) < 1e-7
      ) {
        ring.pop();
      }
      if (ring.length < 3 || ring.length > 64) continue;

      const [cLat, cLng] = this._computeRingCentroid(ring);
      const heightM = this._inferBuildingHeight(way.tags, cLat, cLng);
      footprints.push({ ring, holes: [], cLat, cLng, heightM });
      if (footprints.length >= maxCount) break;
    }
    return footprints;
  }

  _parseOverpassWaterJson(data, maxCount = 600) {
    if (!data || !Array.isArray(data.elements)) return [];
    const nodes = new Map();
    const waysById = new Map();
    const ways = [];
    const relations = [];

    for (let i = 0; i < data.elements.length; i++) {
      const el = data.elements[i];
      if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
        nodes.set(el.id, [el.lat, el.lon]);
      } else if (el.type === 'way') {
        if (el.id !== undefined) waysById.set(el.id, el);
        if (isWaterPolygonTags(el.tags)) ways.push(el);
      } else if (el.type === 'relation' && isWaterPolygonTags(el.tags)) {
        relations.push(el);
      }
    }

    const polys = [];
    const usedWayIds = new Set();

    for (let r = 0; r < relations.length; r++) {
      const rel = relations[r];
      if (!Array.isArray(rel.members)) continue;
      const outerSegs = [];
      const innerSegs = [];
      for (let m = 0; m < rel.members.length; m++) {
        const mem = rel.members[m];
        if (mem.type !== 'way') continue;
        let coords = null;
        if (Array.isArray(mem.geometry) && mem.geometry.length >= 2) {
          coords = mem.geometry.map((gp) => [gp.lat, gp.lon]);
        } else if (mem.ref !== undefined && waysById.has(mem.ref)) {
          coords = this._extractWayRing(waysById.get(mem.ref), nodes);
          usedWayIds.add(mem.ref);
        }
        if (!coords || coords.length < 2) continue;
        if (mem.role === 'inner') innerSegs.push(coords);
        else outerSegs.push(coords);
      }
      const outerRings = stitchWaySegmentsIntoRings(outerSegs);
      const innerRings = stitchWaySegmentsIntoRings(innerSegs);
      for (let o = 0; o < outerRings.length; o++) {
        polys.push({ ring: outerRings[o], holes: o === 0 ? innerRings : [] });
        if (polys.length >= maxCount) return polys;
      }
    }

    for (let w = 0; w < ways.length; w++) {
      const way = ways[w];
      if (way.id !== undefined && usedWayIds.has(way.id)) continue;
      const ring = this._extractWayRing(way, nodes);
      if (ring.length < 4) continue;
      if (
        Math.abs(ring[0][0] - ring[ring.length - 1][0]) < 1e-7 &&
        Math.abs(ring[0][1] - ring[ring.length - 1][1]) < 1e-7
      ) {
        ring.pop();
      }
      if (ring.length < 3 || ring.length > 240) continue;
      polys.push({ ring, holes: [] });
      if (polys.length >= maxCount) break;
    }
    return polys;
  }

  _generateProceduralSkyline(rec) {
    const footprints = [];
    const cols = 6;
    const rows = 6;
    const dLat = (rec.north - rec.south) / rows;
    const dLng = (rec.east - rec.west) / cols;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const seed = hash2D(rec.tx * 19 + c * 3.7, rec.ty * 23 + r * 5.1);
        if (seed < 0.42) continue;

        const cLat = rec.north - (r + 0.5) * dLat;
        const cLng = rec.west + (c + 0.5) * dLng;
        const elev = this.getElevationAt(cLat, cLng);
        if (elev <= 1.5 || elev > 420) continue;

        const wFrac = 0.18 + (seed * 0.20);
        const hFrac = 0.18 + (hash2D(c + rec.ty, r + rec.tx) * 0.20);
        const halfLat = dLat * hFrac;
        const halfLng = dLng * wFrac;

        const ring = [
          [cLat - halfLat, cLng - halfLng],
          [cLat - halfLat, cLng + halfLng],
          [cLat + halfLat, cLng + halfLng],
          [cLat + halfLat, cLng - halfLng]
        ];

        const towerChance = hash2D(cLat * 420, cLng * 420);
        const heightM = towerChance > 0.88
          ? 38 + Math.pow(towerChance, 2.2) * 72
          : 8 + towerChance * 24;

        footprints.push({ ring, cLat, cLng, heightM });
      }
    }
    return footprints;
  }

  /**
   * Extrudes tile building footprints with architectural stone/glass/terracotta vertex palettes,
   * real shadow casting/receiving, and multi-vertex hillside foundation seating.
   */
  _rebuildTileBuildings(rec, footprints, isFallback) {
    if (!rec || !this.tiles.has(rec.key)) return;
    this._disposeTileBuildings(rec);
    if (!footprints || footprints.length === 0) {
      if (!isFallback) rec.buildingsLoaded = true;
      return;
    }

    const wallPos = [];
    const wallNorm = [];
    const wallUv = [];
    const wallCol = [];
    const roofPos = [];
    const roofNorm = [];
    const roofUv = [];

    const wallPalettes = [
      [0.86, 0.84, 0.79], // Warm Paris/Mediterranean limestone
      [0.76, 0.79, 0.83], // Architectural precast concrete
      [0.64, 0.71, 0.78], // Modern curtain-wall blue-steel glass
      [0.82, 0.75, 0.67], // Sandstone / travertine
      [0.54, 0.58, 0.63]  // Charcoal anodized mullion tower
    ];

    const tileTileX = rec.tx;
    const tileTileY = rec.ty;
    const tileZ = rec.z;

    const pushWallRing = (ringPts, y0, y1, vRep, wRgb, inward = false) => {
      for (let i = 0; i < ringPts.length; i++) {
        const p0 = ringPts[i];
        const p1 = ringPts[(i + 1) % ringPts.length];
        const dx = p1.x - p0.x;
        const dz = p1.z - p0.z;
        const edgeLen = Math.hypot(dx, dz);
        if (edgeLen < 0.8) continue;

        const sign = inward ? -1.0 : 1.0;
        const nx = (dz / edgeLen) * sign;
        const nz = (-dx / edgeLen) * sign;
        const uRep = Math.max(1, Math.round(edgeLen / 16.0));
        const AO = 0.76;

        if (!inward) {
          wallPos.push(p0.x, y0, p0.z, p0.x, y1, p0.z, p1.x, y1, p1.z);
          wallUv.push(0, 0, 0, vRep, uRep, vRep);
          wallPos.push(p0.x, y0, p0.z, p1.x, y1, p1.z, p1.x, y0, p1.z);
          wallUv.push(0, 0, uRep, vRep, uRep, 0);
        } else {
          wallPos.push(p0.x, y0, p0.z, p1.x, y1, p1.z, p0.x, y1, p0.z);
          wallUv.push(0, 0, uRep, vRep, 0, vRep);
          wallPos.push(p0.x, y0, p0.z, p1.x, y0, p1.z, p1.x, y1, p1.z);
          wallUv.push(0, 0, uRep, 0, uRep, vRep);
        }

        for (let k = 0; k < 6; k++) wallNorm.push(nx, 0, nz);
        if (!inward) {
          wallCol.push(
            wRgb[0] * AO, wRgb[1] * AO, wRgb[2] * (AO + 0.03),
            wRgb[0], wRgb[1], wRgb[2],
            wRgb[0], wRgb[1], wRgb[2],
            wRgb[0] * AO, wRgb[1] * AO, wRgb[2] * (AO + 0.03),
            wRgb[0], wRgb[1], wRgb[2],
            wRgb[0] * AO, wRgb[1] * AO, wRgb[2] * (AO + 0.03)
          );
        } else {
          wallCol.push(
            wRgb[0] * AO, wRgb[1] * AO, wRgb[2] * (AO + 0.03),
            wRgb[0], wRgb[1], wRgb[2],
            wRgb[0], wRgb[1], wRgb[2],
            wRgb[0] * AO, wRgb[1] * AO, wRgb[2] * (AO + 0.03),
            wRgb[0] * AO, wRgb[1] * AO, wRgb[2] * (AO + 0.03),
            wRgb[0], wRgb[1], wRgb[2]
          );
        }
      }
    };

    for (let b = 0; b < footprints.length; b++) {
      const fp = footprints[b];
      const centerElev = this.getElevationAt(fp.cLat, fp.cLng);
      if (centerElev <= 0.55) continue;

      const pts = [];
      let minVertElev = centerElev;
      for (let i = 0; i < fp.ring.length; i++) {
        const vLat = fp.ring[i][0];
        const vLng = fp.ring[i][1];
        const w = this.latLngToWorldXZ(vLat, vLng);
        const u = THREE.MathUtils.clamp(lngToTileFloat(vLng, tileZ) - tileTileX, 0, 1);
        const v = THREE.MathUtils.clamp(latToTileFloat(vLat, tileZ) - tileTileY, 0, 1);
        pts.push({ x: w.x - rec.centerX, z: w.z - rec.centerZ, u, v: 1.0 - v });
        if (i % 2 === 0) {
          const ve = this.getElevationAt(vLat, vLng);
          if (ve > -0.5 && ve < minVertElev) minVertElev = ve;
        }
      }
      if (pts.length < 3) continue;

      let signedArea = 0;
      let perimM = 0;
      let longestLen = 0;
      let axisX = 1, axisZ = 0;
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i];
        const p1 = pts[(i + 1) % pts.length];
        signedArea += (p0.x * p1.z - p1.x * p0.z);
        const dx = p1.x - p0.x;
        const dz = p1.z - p0.z;
        const l = Math.hypot(dx, dz);
        perimM += l;
        if (l > longestLen) {
          longestLen = l;
          axisX = dx / l;
          axisZ = dz / l;
        }
      }
      const areaM2 = 0.5 * Math.abs(signedArea);
      if (areaM2 < 24.0 || (perimM > 0 && (2.0 * areaM2 / perimM) < 3.6)) continue;

      // Filter high-aspect-ratio linear ribbons (elevated rail viaducts, narrow quays, bridge decks)
      let minAlong = Infinity, maxAlong = -Infinity, minAcross = Infinity, maxAcross = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const al = p.x * axisX + p.z * axisZ;
        const ac = -p.x * axisZ + p.z * axisX;
        if (al < minAlong) minAlong = al;
        if (al > maxAlong) maxAlong = al;
        if (ac < minAcross) minAcross = ac;
        if (ac > maxAcross) maxAcross = ac;
      }
      const spanAlong = maxAlong - minAlong;
      const spanAcross = maxAcross - minAcross;
      const majorSpan = Math.max(spanAlong, spanAcross);
      const minorSpan = Math.max(0.1, Math.min(spanAlong, spanAcross));
      if ((majorSpan / minorSpan) > 6.5 && minorSpan < 22.0) continue;

      if (signedArea < 0) pts.reverse();

      const pSeed = hash2D(fp.cLat * 8191.0, fp.cLng * 4093.0);
      const wRgb = fp.heightM > 36
        ? wallPalettes[pSeed > 0.5 ? 2 : 4]
        : wallPalettes[Math.min(wallPalettes.length - 1, Math.floor(pSeed * wallPalettes.length))];

      const y0 = Math.min(centerElev, minVertElev) - 2.4;
      const y1 = centerElev + fp.heightM;
      const vRep = Math.max(1, Math.round(fp.heightM / 13.5));

      // Outer facade walls
      pushWallRing(pts, y0, y1, vRep, wRgb, false);

      // Parse courtyard hole rings (if multipolygon relation)
      const validHoleRings = [];
      const holes2D = [];
      const allRoofPts = pts.slice();
      if (Array.isArray(fp.holes) && fp.holes.length > 0) {
        for (let h = 0; h < fp.holes.length; h++) {
          const hRaw = fp.holes[h];
          if (!Array.isArray(hRaw) || hRaw.length < 3) continue;
          const hPts = [];
          for (let i = 0; i < hRaw.length; i++) {
            const vLat = hRaw[i][0];
            const vLng = hRaw[i][1];
            const w = this.latLngToWorldXZ(vLat, vLng);
            const u = THREE.MathUtils.clamp(lngToTileFloat(vLng, tileZ) - tileTileX, 0, 1);
            const v = THREE.MathUtils.clamp(latToTileFloat(vLat, tileZ) - tileTileY, 0, 1);
            hPts.push({ x: w.x - rec.centerX, z: w.z - rec.centerZ, u, v: 1.0 - v });
          }
          let hArea = 0;
          for (let i = 0; i < hPts.length; i++) {
            const p0 = hPts[i];
            const p1 = hPts[(i + 1) % hPts.length];
            hArea += (p0.x * p1.z - p1.x * p0.z);
          }
          if (Math.abs(hArea) * 0.5 < 10.0) continue;
          // Ensure hole winding matches outer CCW (we reverse normals for inward courtyard walls)
          if (hArea < 0) hPts.reverse();
          validHoleRings.push(hPts);
          holes2D.push(hPts.map((p) => new THREE.Vector2(p.x, -p.z)));
          for (let i = 0; i < hPts.length; i++) allRoofPts.push(hPts[i]);
          // Recessed inner courtyard walls
          pushWallRing(hPts, y0, y1, vRep, [wRgb[0] * 0.88, wRgb[1] * 0.88, wRgb[2] * 0.88], true);
        }
      }

      const contour2D = pts.map((p) => new THREE.Vector2(p.x, -p.z));
      const tris = THREE.ShapeUtils.triangulateShape(contour2D, holes2D);
      for (let t = 0; t < tris.length; t++) {
        const [ia, ib, ic] = tris[t];
        const pa = allRoofPts[ia];
        let pb = allRoofPts[ib], pc = allRoofPts[ic];
        if (!pa || !pb || !pc) continue;
        const crossY = (pb.z - pa.z) * (pc.x - pa.x) - (pb.x - pa.x) * (pc.z - pa.z);
        if (crossY < 0) {
          const tmp = pb; pb = pc; pc = tmp;
        }
        roofPos.push(pa.x, y1, pa.z, pb.x, y1, pb.z, pc.x, y1, pc.z);
        roofNorm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        roofUv.push(pa.u, pa.v, pb.u, pb.v, pc.u, pc.v);
      }
    }

    if (wallPos.length > 0) {
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallPos, 3));
      wGeo.setAttribute('normal', new THREE.Float32BufferAttribute(wallNorm, 3));
      wGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wallUv, 2));
      wGeo.setAttribute('color', new THREE.Float32BufferAttribute(wallCol, 3));
      wGeo.computeBoundingSphere();

      const wMesh = new THREE.Mesh(wGeo, this.buildingMaterial);
      wMesh.castShadow = true;
      wMesh.receiveShadow = true;
      wMesh.visible = !rec.underlay;
      rec.buildingsMesh = wMesh;
      rec.group.add(wMesh);
    }

    if (roofPos.length > 0) {
      if (!rec.roofMat) {
        rec.roofMat = this.roofMaterial.clone();
        rec.roofMat.map = rec.orthoTex || null;
        this.atmosphere.applyAerialPerspectiveToMaterial(rec.roofMat, {
          isTerrain: false,
          cacheKey: 'bldg-roof-v3'
        });
      } else if (rec.orthoTex && rec.roofMat.map !== rec.orthoTex) {
        rec.roofMat.map = rec.orthoTex;
        rec.roofMat.needsUpdate = true;
      }

      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(roofPos, 3));
      rGeo.setAttribute('normal', new THREE.Float32BufferAttribute(roofNorm, 3));
      rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roofUv, 2));
      rGeo.computeBoundingSphere();

      const rMesh = new THREE.Mesh(rGeo, rec.roofMat);
      rMesh.castShadow = true;
      rMesh.receiveShadow = true;
      rMesh.visible = !rec.underlay;
      rec.roofMesh = rMesh;
      rec.group.add(rMesh);
    }

    rec.isFallbackSkyline = Boolean(isFallback);
    if (!isFallback) rec.buildingsLoaded = true;
  }

  _rebuildTileWater(rec, waterPolys) {
    if (!rec || !this.tiles.has(rec.key)) return;
    if (rec.waterMesh) {
      rec.group.remove(rec.waterMesh);
      if (rec.waterMesh.geometry) rec.waterMesh.geometry.dispose();
      rec.waterMesh = null;
    }
    rec.waterLoaded = true;
    if (!waterPolys || waterPolys.length === 0) return;

    const wPos = [];
    const wNorm = [];
    const wUv = [];

    const padX = rec.widthM * 0.55;
    const padZ = rec.depthM * 0.55;

    for (let p = 0; p < waterPolys.length; p++) {
      const wp = waterPolys[p];
      if (!wp.ring || wp.ring.length < 3) continue;

      const pts = [];
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      let elevSum = 0, elevCnt = 0;

      for (let i = 0; i < wp.ring.length; i++) {
        const vLat = wp.ring[i][0];
        const vLng = wp.ring[i][1];
        const w = this.latLngToWorldXZ(vLat, vLng);
        const lx = w.x - rec.centerX;
        const lz = w.z - rec.centerZ;
        pts.push({ x: lx, z: lz });
        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (lz < minZ) minZ = lz;
        if (lz > maxZ) maxZ = lz;
        if (i % 3 === 0) {
          const ev = this.getElevationAt(vLat, vLng);
          if (ev > 1.2) {
            elevSum += ev;
            elevCnt++;
          }
        }
      }

      // Skip sea-level polygons (handled by the global Fresnel ocean plane at y=0) or out-of-tile polygons
      if (maxX < -padX || minX > padX || maxZ < -padZ || minZ > padZ) continue;
      if (elevCnt === 0) continue;
      const waterY = (elevSum / elevCnt) + 0.35;
      if (waterY <= 1.8) continue;

      let signedArea = 0;
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i];
        const p1 = pts[(i + 1) % pts.length];
        signedArea += (p0.x * p1.z - p1.x * p0.z);
      }
      if (Math.abs(signedArea) * 0.5 < 120.0) continue;
      if (signedArea < 0) pts.reverse();

      const holes2D = [];
      const allPts = pts.slice();
      if (Array.isArray(wp.holes)) {
        for (let h = 0; h < wp.holes.length; h++) {
          const hr = wp.holes[h];
          if (!Array.isArray(hr) || hr.length < 3) continue;
          const hPts = hr.map(([lat, lng]) => {
            const w = this.latLngToWorldXZ(lat, lng);
            return { x: w.x - rec.centerX, z: w.z - rec.centerZ };
          });
          holes2D.push(hPts.map((pt) => new THREE.Vector2(pt.x, -pt.z)));
          for (let i = 0; i < hPts.length; i++) allPts.push(hPts[i]);
        }
      }

      const contour2D = pts.map((pt) => new THREE.Vector2(pt.x, -pt.z));
      const tris = THREE.ShapeUtils.triangulateShape(contour2D, holes2D);
      for (let t = 0; t < tris.length; t++) {
        const [ia, ib, ic] = tris[t];
        const pa = allPts[ia];
        let pb = allPts[ib], pc = allPts[ic];
        if (!pa || !pb || !pc) continue;
        const crossY = (pb.z - pa.z) * (pc.x - pa.x) - (pb.x - pa.x) * (pc.z - pa.z);
        if (crossY < 0) {
          const tmp = pb; pb = pc; pc = tmp;
        }
        wPos.push(pa.x, waterY, pa.z, pb.x, waterY, pb.z, pc.x, waterY, pc.z);
        wNorm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        wUv.push(pa.x * 0.015, pa.z * 0.015, pb.x * 0.015, pb.z * 0.015, pc.x * 0.015, pc.z * 0.015);
      }
    }

    if (wPos.length > 0) {
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
      wGeo.setAttribute('normal', new THREE.Float32BufferAttribute(wNorm, 3));
      wGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wUv, 2));
      wGeo.computeBoundingSphere();

      const wMesh = new THREE.Mesh(wGeo, this.inlandWaterMaterial);
      wMesh.receiveShadow = true;
      wMesh.castShadow = false;
      wMesh.visible = !rec.underlay;
      wMesh.renderOrder = -6;
      rec.waterMesh = wMesh;
      rec.group.add(wMesh);
    }
  }

  _disposeTileBuildings(rec) {
    if (rec.buildingsMesh) {
      rec.group.remove(rec.buildingsMesh);
      if (rec.buildingsMesh.geometry) rec.buildingsMesh.geometry.dispose();
      rec.buildingsMesh = null;
    }
    if (rec.roofMesh) {
      rec.group.remove(rec.roofMesh);
      if (rec.roofMesh.geometry) rec.roofMesh.geometry.dispose();
      rec.roofMesh = null;
    }
  }

  _disposeSingleTile(rec) {
    if (!rec) return;
    if (rec.abortCtrl) {
      try { rec.abortCtrl.abort(); } catch (_) {}
    }
    this._disposeTileBuildings(rec);
    if (rec.roofMat) {
      rec.roofMat.dispose();
      rec.roofMat = null;
    }
    if (rec.waterMesh) {
      rec.group.remove(rec.waterMesh);
      if (rec.waterMesh.geometry) rec.waterMesh.geometry.dispose();
      rec.waterMesh = null;
    }
    if (rec.terrainMesh) {
      rec.group.remove(rec.terrainMesh);
      if (rec.terrainMesh.geometry) rec.terrainMesh.geometry.dispose();
      rec.terrainMesh = null;
    }
    if (rec.terrainMat) {
      rec.terrainMat.dispose();
      rec.terrainMat = null;
    }
    if (rec.orthoTex) {
      rec.orthoTex.dispose();
      rec.orthoTex = null;
    }
    if (rec.orthoImage && typeof rec.orthoImage.close === 'function') {
      try { rec.orthoImage.close(); } catch (_) {}
    }
    rec.orthoImage = null;
    if (rec.group && rec.group.parent) {
      rec.group.parent.remove(rec.group);
    }
    rec.demGrid = null;
  }

  _evictLruTiles(protectedKeys) {
    if (this.tiles.size <= this.maxCachedTiles) return;
    const candidates = [];
    this.tiles.forEach((rec, key) => {
      if (!protectedKeys.has(key) && !rec.underlay) candidates.push(rec);
    });
    candidates.sort((a, b) => a.lastUsed - b.lastUsed);
    const excess = this.tiles.size - this.maxCachedTiles;
    for (let i = 0; i < excess && i < candidates.length; i++) {
      const victim = candidates[i];
      this._disposeSingleTile(victim);
      this.tiles.delete(victim.key);
    }
  }

  clearAllTiles() {
    this._lastGridCheckKey = '';
    this.overpassQueue = [];
    this.waterQueue = [];
    this.superOrthoQueue = [];
    if (this.overpassDebounceTimer) {
      clearTimeout(this.overpassDebounceTimer);
      this.overpassDebounceTimer = null;
    }
    this.tiles.forEach((rec) => this._disposeSingleTile(rec));
    this.tiles.clear();
    if (this.rawDemSourceCache) this.rawDemSourceCache.clear();
  }

  _blobToImage(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(e);
      };
      img.src = url;
    });
  }

  update({ dt, elapsed, droneLat, droneLng, droneAgl, cameraPos }) {
    if (!this.mounted) return;

    this.updateStreamingGrid(droneLat, droneLng, droneAgl, false);

    if (typeof this.atmosphere.setGridPerimeter === 'function') {
      const cNorth = tileToLat(this.centerTileY, this.activeZoom);
      const cSouth = tileToLat(this.centerTileY + 1, this.activeZoom);
      const cWest = tileToLng(this.centerTileX, this.activeZoom);
      const cEast = tileToLng(this.centerTileX + 1, this.activeZoom);
      const nw = this.latLngToWorldXZ(cNorth, cWest);
      const se = this.latLngToWorldXZ(cSouth, cEast);
      const gridCx = 0.5 * (nw.x + se.x);
      const gridCz = 0.5 * (nw.z + se.z);
      const tileSpanM = Math.max(200, 0.5 * (Math.abs(se.x - nw.x) + Math.abs(se.z - nw.z)));
      const fullHalfSpan = (this.ringRadius + 0.5) * tileSpanM;
      this.atmosphere.setGridPerimeter(gridCx, gridCz, fullHalfSpan * 0.68, fullHalfSpan * 0.97);
    }

    const wx = this.weatherState;
    const cloud01 = wx ? wx.cloudCover01 : 0;
    const storm01 = wx ? wx.storm01 : 0;
    const precip01 = wx ? wx.precip01 : 0;
    const visM = wx ? wx.visibilityM : 16000;

    const atm = this.atmosphere.update({
      dt,
      elapsed,
      cameraPos,
      timeOfDayHours: this.timeOfDayHours,
      haze: this.haze
    });

    // Occasional lightning pulse during live thunderstorms
    if (storm01 > 0.5) {
      if (this._stormFlash > 0.01) {
        this._stormFlash = Math.max(0, this._stormFlash - dt * 4.5);
      } else if (Math.random() < dt * 0.18) {
        this._stormFlash = 0.75 + Math.random() * 0.35;
      }
    } else {
      this._stormFlash = 0;
    }

    // Texel-snapped directional sun shadow anchor (eliminates shadow swimming while moving)
    const texelWorldSnap = (this._shadowExtent / 2048) * 4.0;
    const anchorX = cameraPos ? Math.round(cameraPos.x / texelWorldSnap) * texelWorldSnap : 0;
    const anchorZ = cameraPos ? Math.round(cameraPos.z / texelWorldSnap) * texelWorldSnap : 0;
    const groundElev = this.getElevationAt(droneLat, droneLng);

    this.sunLight.target.position.set(anchorX, Math.max(0, groundElev), anchorZ);
    this.sunLight.target.updateMatrixWorld();

    this.sunLight.position.set(
      anchorX + atm.sunDir.x * 1650,
      Math.max(0, groundElev) + Math.max(140, atm.sunDir.y * 1650),
      anchorZ + atm.sunDir.z * 1650
    );

    const sunAboveHorizon = THREE.MathUtils.smoothstep(atm.sunElevation, -0.04, 0.16);
    const weatherSunDamp = Math.max(0.28, 1.0 - cloud01 * 0.45 - storm01 * 0.25);
    this.sunLight.intensity = (0.15 + atm.dayAmt * 2.85) * sunAboveHorizon * weatherSunDamp + this._stormFlash * 1.4;
    this.sunLight.color.setRGB(
      1.0,
      THREE.MathUtils.lerp(0.56, 0.96, atm.dayAmt),
      THREE.MathUtils.lerp(0.32, 0.89, atm.dayAmt)
    );
    if (cloud01 > 0.35) {
      this.sunLight.color.lerp(new THREE.Color(0xcbd5e1), (cloud01 - 0.35) * 0.55);
    }

    const overcastTint = new THREE.Color(storm01 > 0.5 ? 0x3b485b : 0x8ea0b5);
    const weatherFogColor = atm.fogColor.clone().lerp(overcastTint, Math.min(0.65, cloud01 * 0.48 + storm01 * 0.28));
    if (this._stormFlash > 0.02) {
      weatherFogColor.lerp(new THREE.Color(0xdbeafe), this._stormFlash * 0.35);
    }

    this.hemiLight.color.copy(weatherFogColor).lerp(new THREE.Color(0xdbeeff), 0.35);
    this.hemiLight.groundColor.setRGB(
      THREE.MathUtils.lerp(0.03, 0.18, atm.dayAmt),
      THREE.MathUtils.lerp(0.03, 0.17, atm.dayAmt),
      THREE.MathUtils.lerp(0.04, 0.16, atm.dayAmt)
    );
    this.hemiLight.intensity = (0.24 + atm.dayAmt * 0.88) * (1.0 - storm01 * 0.22) + this._stormFlash * 0.6;
    this.rimLight.intensity = 0.16 + (1.0 - atm.dayAmt) * 0.36;

    // Reactive PBR night windows on extruded 3D buildings & flowing inland water shimmer
    this.buildingMaterial.emissiveIntensity = 0.03 + Math.max(atm.nightWindowFactor, storm01 * 0.45) * 1.35;
    if (this.inlandWaterNormalTex) {
      this.inlandWaterNormalTex.offset.set(elapsed * 0.012, elapsed * 0.008);
    }
    if (this.inlandWaterMaterial) {
      this.inlandWaterMaterial.opacity = 0.42 + atm.dayAmt * 0.16;
    }

    // Animate 3D rain/snow curtain around camera when live weather has precipitation
    if (this._precipPoints && this._precipPoints.visible && cameraPos) {
      this._precipPoints.position.set(cameraPos.x, cameraPos.y, cameraPos.z);
      const isSnow = wx && wx.precipType === 'snow';
      const fallSpeed = isSnow ? (14 + precip01 * 12) : (68 + precip01 * 48);
      const driftX = (wx ? Math.sin((wx.windDirDeg || 0) * DEG2RAD) * (wx.windSpeedKph || 8) * 0.35 : 4);
      const arr = this._precipPos;
      for (let i = 0; i < this._precipCount; i++) {
        const ix = i * 3;
        arr[ix] += driftX * dt;
        arr[ix + 1] -= fallSpeed * dt;
        if (arr[ix + 1] < -55) arr[ix + 1] = 55;
        if (arr[ix] > 90) arr[ix] -= 180;
        if (arr[ix] < -90) arr[ix] += 180;
      }
      this._precipPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Keep global scene fog synced to real-time visibility meters & haze
    if (this.scene && this.scene.fog) {
      this.scene.fog.color.copy(weatherFogColor);
      const visDensityBoost = wx ? THREE.MathUtils.clamp((16000 - visM) / 16000, 0, 1) * 0.00028 : 0;
      this.scene.fog.density = 0.000038 + this.haze * 0.000145 + visDensityBoost;
    }
  }

  /**
   * Returns true once all currently active inner/mid tiles have resolved both DEM and orthophoto.
   */
  areActiveTilesReady(maxRingDist = 2) {
    let total = 0;
    let ready = 0;
    this.tiles.forEach((rec) => {
      if (!rec.active || rec.ringDist > maxRingDist) return;
      total++;
      if (rec.demLoaded && rec.orthoLoaded) ready++;
    });
    return total > 0 && ready === total;
  }

  getStats() {
    let activeCount = 0;
    let demCount = 0;
    let orthoCount = 0;
    let superOrthoCount = 0;
    let bldgTiles = 0;
    this.tiles.forEach((rec) => {
      if (rec.active) {
        activeCount++;
        if (rec.demLoaded) demCount++;
        if (rec.orthoLoaded) orthoCount++;
        if (rec.superOrthoLoaded) superOrthoCount++;
        if (rec.buildingsMesh) bldgTiles++;
      }
    });
    return {
      zoom: this.activeZoom,
      activeTiles: activeCount,
      cachedTiles: this.tiles.size,
      demTiles: demCount,
      orthoTiles: orthoCount,
      superOrthoTiles: superOrthoCount,
      buildingTiles: bldgTiles,
      orthoSuperInFlight: this.orthoSuperInFlight + this.superOrthoQueue.length,
      overpassInFlight: this.overpassInFlight,
      backend: this.atmosphere.backend
    };
  }

  unmount() {
    this.mounted = false;
    if (this._masterAbort) {
      try { this._masterAbort.abort(); } catch (_) {}
      this._masterAbort = null;
    }
    this.clearAllTiles();
  }

  dispose() {
    this.unmount();
    this.atmosphere.dispose();
    if (this.facadeTextures) {
      this.facadeTextures.diffTex.dispose();
      this.facadeTextures.emTex.dispose();
    }
    if (this.sunLight && this.sunLight.shadow && this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
      this.sunLight.shadow.map = null;
    }
    this.buildingMaterial.dispose();
    this.roofMaterial.dispose();
    if (this.inlandWaterNormalTex) this.inlandWaterNormalTex.dispose();
    if (this.inlandWaterMaterial) this.inlandWaterMaterial.dispose();
    this.localOrthoCache.forEach((bmp) => {
      if (bmp && typeof bmp.close === 'function') {
        try { bmp.close(); } catch (_) {}
      }
    });
    this.localOrthoCache.clear();
    if (this.root && this.root.parent) {
      this.root.parent.remove(this.root);
    }
  }
}
