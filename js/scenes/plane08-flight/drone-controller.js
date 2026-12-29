// heroin.digital - Plane 08: FLIGHT // Guided Tour <-> Free-Fly Drone Physics Controller
// - Flight Modes: CINE [1] (ultra-smooth cinema pans), NORMAL [2] (balanced), SPORT [3] (high-speed agile banking)
// - Controls: W/A/S/D horizontal, Space/E ascend, Shift/Q descend, mouse drag or pointer-lock 360 free-look,
//             scroll wheel speed/FOV, 1/2/3 mode switch, R resume guided tour, H clean-feed HUD toggle
// - Physics: Inertia/drag, lateral & yaw roll banking, altitude-adaptive speed scaling,
//            DEM ground-clearance floor via getElevationAt(lat, lng), zero-snap spline <-> manual blending
// - Strict scoping: listeners active ONLY while Plane 08 is mounted and no input/modal is focused

import { THREE } from '../../three-runtime.js?v=67';

const DEG2RAD = Math.PI / 180.0;
const RAD2DEG = 180.0 / Math.PI;
const EARTH_RADIUS = 6378137.0;

export const FLIGHT_MODES = {
  CINE: {
    id: 'CINE',
    label: 'CINE',
    baseSpeedMps: 28,
    verticalSpeedMps: 14,
    accelRate: 2.5,
    dragRate: 3.1,
    maxBankDeg: 6.5,
    bankSmooth: 3.5,
    lookSens: 0.13,
    lookSmooth: 9.0
  },
  NORMAL: {
    id: 'NORMAL',
    label: 'NORMAL',
    baseSpeedMps: 72,
    verticalSpeedMps: 34,
    accelRate: 5.4,
    dragRate: 4.8,
    maxBankDeg: 15.5,
    bankSmooth: 6.5,
    lookSens: 0.18,
    lookSmooth: 15.0
  },
  SPORT: {
    id: 'SPORT',
    label: 'SPORT',
    baseSpeedMps: 195,
    verticalSpeedMps: 85,
    accelRate: 9.6,
    dragRate: 5.6,
    maxBankDeg: 32.0,
    bankSmooth: 10.5,
    lookSens: 0.24,
    lookSmooth: 22.0
  }
};

function shortestAngleDiffDeg(fromDeg, toDeg) {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

function isTextInputOrModalActive() {
  const ae = document.activeElement;
  if (ae) {
    const tag = (ae.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || ae.isContentEditable) {
      return true;
    }
  }
  // Respect any open heroin.digital or Google 3D API modal
  const openModal = document.querySelector(
    '.about-backdrop.open, .koan-backdrop.open, .p8-api-modal-backdrop.open, #arrivalGate:not(.hidden)'
  );
  return Boolean(openModal);
}

export class DroneController {
  constructor({ camera, interactionElement, earthEngine, tourDirector, onToggleHud, onStateChange }) {
    this.camera = camera;
    this.interactionElement = interactionElement;
    this.earthEngine = earthEngine;
    this.tourDirector = tourDirector;
    this.onToggleHud = onToggleHud;
    this.onStateChange = onStateChange;

    this.mounted = false;
    this.keys = new Set();

    // Shared droneState (drives BOTH Three.js PerspectiveCamera and CesiumJS Google 3D Tiles camera)
    this.state = {
      controlMode: 'TOUR', // 'TOUR' | 'FREE' | 'FLYTO' | 'RESUMING'
      flightMode: 'NORMAL', // 'CINE' | 'NORMAL' | 'SPORT'
      lat: 33.6189,
      lng: -117.9289,
      alt: 185,
      groundElev: 8,
      agl: 177,
      yawDeg: 195,
      pitchDeg: -14,
      rollDeg: 0,
      fovDeg: 54,
      velE: 0,
      velN: 0,
      velU: 0,
      speedMps: 0,
      speedMultiplier: 1.0,
      activeCityId: 'oc',
      activeLocationLabel: 'ORANGE COUNTY · COSTA MESA / NEWPORT COAST',
      pointerLocked: false
    };

    this._targetYawDeg = 195;
    this._targetPitchDeg = -14;
    this._tourLookYawOffset = 0;
    this._tourLookPitchOffset = 0;
    this._tourLookTargetYaw = 0;
    this._tourLookTargetPitch = 0;

    this._dragging = false;
    this._lastPointerX = 0;
    this._lastPointerY = 0;
    this._prevYawForBank = 195;

    // Smooth fly-to & tour-resume interpolation state
    this._flyAnim = null;
    this._resumeBlend = null;

    // Bound DOM handlers for clean removal on unmount()
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onWheel = this._handleWheel.bind(this);
    this._onPointerLockChange = this._handlePointerLockChange.bind(this);
    this._onWindowBlur = this._handleWindowBlur.bind(this);
  }

  mount(initialTourSample = null) {
    if (this.mounted) return;
    this.mounted = true;
    this.keys.clear();
    this._flyAnim = null;
    this._resumeBlend = null;
    this._tourLookYawOffset = 0;
    this._tourLookPitchOffset = 0;
    this._tourLookTargetYaw = 0;
    this._tourLookTargetPitch = 0;

    this.state.controlMode = 'TOUR';
    if (initialTourSample) {
      this._copySampleIntoState(initialTourSample);
    }

    // Use capture phase on keydown so Plane 08's 1/2/3, S, R, H, Space, WASD are cleanly scoped
    // while mounted and never trigger Plane 01-07 shortcuts or page scroll
    window.addEventListener('keydown', this._onKeyDown, true);
    window.addEventListener('keyup', this._onKeyUp, true);
    window.addEventListener('pointerdown', this._onPointerDown, { passive: true });
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerup', this._onPointerUp, { passive: true });
    window.addEventListener('wheel', this._onWheel, { passive: false, capture: true });
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
    window.addEventListener('blur', this._onWindowBlur);
  }

  unmount() {
    if (!this.mounted) return;
    this.mounted = false;
    this.keys.clear();
    this._dragging = false;
    this._flyAnim = null;
    this._resumeBlend = null;

    if (document.pointerLockElement) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this.state.pointerLocked = false;

    window.removeEventListener('keydown', this._onKeyDown, true);
    window.removeEventListener('keyup', this._onKeyUp, true);
    window.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('wheel', this._onWheel, true);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    window.removeEventListener('blur', this._onWindowBlur);
  }

  _copySampleIntoState(sample) {
    this.state.lat = sample.lat;
    this.state.lng = sample.lng;
    this.state.alt = sample.alt;
    this.state.groundElev = sample.groundElev;
    this.state.agl = sample.agl;
    this.state.yawDeg = sample.yawDeg;
    this.state.pitchDeg = sample.pitchDeg;
    this.state.rollDeg = sample.rollDeg;
    this.state.fovDeg = sample.fovDeg;
    this.state.velE = sample.velE || 0;
    this.state.velN = sample.velN || 0;
    this.state.velU = sample.velU || 0;
    this.state.speedMps = sample.speedMps || 0;
    if (sample.city) {
      this.state.activeCityId = sample.city.id;
      this.state.activeLocationLabel = `${sample.city.shortLabel} · ${sample.city.subtitle}`;
    }
    this._targetYawDeg = this.state.yawDeg;
    this._targetPitchDeg = this.state.pitchDeg;
    this._prevYawForBank = this.state.yawDeg;
  }

  /**
   * Seamless handoff from Guided Tour spline into Free-Fly drone physics with zero camera snap!
   */
  takeControl() {
    if (this.state.controlMode === 'FREE') return;
    // Absorb any temporary tour free-look offset directly into drone attitude so view does not jump 1 pixel
    this.state.yawDeg = ((this.state.yawDeg + this._tourLookYawOffset) % 360 + 360) % 360;
    this.state.pitchDeg = THREE.MathUtils.clamp(this.state.pitchDeg + this._tourLookPitchOffset, -85, 82);
    this._tourLookYawOffset = 0;
    this._tourLookPitchOffset = 0;
    this._tourLookTargetYaw = 0;
    this._tourLookTargetPitch = 0;

    this._targetYawDeg = this.state.yawDeg;
    this._targetPitchDeg = this.state.pitchDeg;
    this._prevYawForBank = this.state.yawDeg;
    this._flyAnim = null;
    this._resumeBlend = null;
    this.state.controlMode = 'FREE';
    this._emitStateChange();
  }

  /**
   * Smoothly blends back from Free-Fly onto the 66-second Guided Tour spline (`R` shortcut or HUD toggle).
   */
  resumeGuidedTour() {
    if (this.state.controlMode === 'TOUR') return;
    if (document.pointerLockElement) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this.keys.clear();
    this._flyAnim = null;
    this._tourLookYawOffset = 0;
    this._tourLookPitchOffset = 0;
    this._tourLookTargetYaw = 0;
    this._tourLookTargetPitch = 0;

    this._resumeBlend = {
      elapsed: 0,
      duration: 0.9,
      fromLat: this.state.lat,
      fromLng: this.state.lng,
      fromAlt: this.state.alt,
      fromYaw: this.state.yawDeg,
      fromPitch: this.state.pitchDeg,
      fromRoll: this.state.rollDeg,
      fromFov: this.state.fovDeg
    };
    this.state.controlMode = 'RESUMING';
    this._emitStateChange();
  }

  setFlightMode(modeId) {
    if (!FLIGHT_MODES[modeId]) return;
    this.state.flightMode = modeId;
    this._emitStateChange();
  }

  requestPointerLock() {
    const el = this.interactionElement || document.getElementById('planeCanvas');
    if (!el || !el.requestPointerLock) return;
    if (this.state.controlMode === 'TOUR') this.takeControl();
    try { el.requestPointerLock(); } catch (_) {}
  }

  /**
   * Smooth fly-to transition for 6-city presets, Nominatim global search, and mini-map click-to-teleport.
   */
  flyTo({ lat, lng, altAgl = 155, yawDeg = null, pitchDeg = -18, cityId = null, label = '' }) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    if (document.pointerLockElement) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this._resumeBlend = null;

    const degDist = Math.hypot(lat - this.state.lat, lng - this.state.lng);
    if (cityId) this.state.activeCityId = cityId;
    else {
      const nearest = this.tourDirector.findNearestCity(lat, lng);
      this.state.activeCityId = nearest.degDist < 0.35 ? nearest.city.id : 'custom';
    }
    if (label) this.state.activeLocationLabel = label.toUpperCase();

    // Long-distance intercontinental jump (> 0.25 deg ~ 28 km): rebase 5x5 tile grid cleanly
    // and execute a crisp descending orbital drop-in over the destination!
    if (degDist > 0.25) {
      this.earthEngine.rebaseOrigin(lat, lng, true);
      this.earthEngine.updateStreamingGrid(lat, lng, altAgl, true);
      const destGround = Math.max(0, this.earthEngine.getElevationAt(lat, lng));
      const destAlt = destGround + Math.max(18, altAgl);
      const targetYaw = yawDeg !== null ? ((yawDeg % 360) + 360) % 360 : this.state.yawDeg;

      // Start 480m back and 190m higher for a cinematic 1.1s arrival glide
      const backRad = ((targetYaw + 180) % 360) * DEG2RAD;
      const cosLat = Math.max(0.05, Math.cos(lat * DEG2RAD));
      const startLat = lat + (Math.cos(backRad) * 420 / EARTH_RADIUS) * RAD2DEG;
      const startLng = lng + (Math.sin(backRad) * 420 / (EARTH_RADIUS * cosLat)) * RAD2DEG;

      this._flyAnim = {
        elapsed: 0,
        duration: 1.1,
        fromLat: startLat,
        fromLng: startLng,
        fromAlt: destAlt + 180,
        fromYaw: targetYaw,
        fromPitch: -26,
        toLat: lat,
        toLng: lng,
        toAltAgl: Math.max(18, altAgl),
        toYaw: targetYaw,
        toPitch: pitchDeg
      };
    } else {
      // Regional fly-to arc (e.g. mini-map click or nearby neighborhood search)
      const cosLat = Math.max(0.05, Math.cos(lat * DEG2RAD));
      const dN = (lat - this.state.lat) * DEG2RAD * EARTH_RADIUS;
      const dE = (lng - this.state.lng) * DEG2RAD * EARTH_RADIUS * cosLat;
      const autoYaw = Math.hypot(dE, dN) > 15
        ? ((Math.atan2(dE, dN) * RAD2DEG) % 360 + 360) % 360
        : this.state.yawDeg;
      const targetYaw = yawDeg !== null ? ((yawDeg % 360) + 360) % 360 : autoYaw;

      this._flyAnim = {
        elapsed: 0,
        duration: 1.15,
        fromLat: this.state.lat,
        fromLng: this.state.lng,
        fromAlt: this.state.alt,
        fromYaw: this.state.yawDeg,
        fromPitch: this.state.pitchDeg,
        toLat: lat,
        toLng: lng,
        toAltAgl: Math.max(18, altAgl),
        toYaw: targetYaw,
        toPitch: pitchDeg
      };
    }

    this.state.velE = 0;
    this.state.velN = 0;
    this.state.velU = 0;
    this.state.controlMode = 'FLYTO';
    this._emitStateChange();
  }

  _handleKeyDown(e) {
    if (!this.mounted) return;
    if (e.metaKey || e.ctrlKey) return;
    if (isTextInputOrModalActive()) return;

    const code = e.code || '';
    const keyLower = (e.key || '').toLowerCase();

    // Flight mode selection [1 / 2 / 3]
    if (code === 'Digit1' || e.key === '1') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.setFlightMode('CINE');
      return;
    }
    if (code === 'Digit2' || e.key === '2') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.setFlightMode('NORMAL');
      return;
    }
    if (code === 'Digit3' || e.key === '3') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.setFlightMode('SPORT');
      return;
    }

    // [H] Toggle Clean-Feed HUD
    if (code === 'KeyH' || keyLower === 'h') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof this.onToggleHud === 'function') this.onToggleHud();
      return;
    }

    // [R] Resume 66-second Guided Tour
    if (code === 'KeyR' || keyLower === 'r') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.resumeGuidedTour();
      return;
    }

    // Movement inputs -> instant smooth takeover into Free-Fly physics!
    const flightCodes = new Set([
      'KeyW', 'KeyA', 'KeyS', 'KeyD',
      'Space', 'KeyE', 'KeyQ', 'ShiftLeft', 'ShiftRight',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
    ]);

    if (flightCodes.has(code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (this.state.controlMode === 'TOUR' || this.state.controlMode === 'RESUMING' || this.state.controlMode === 'FLYTO') {
        this.takeControl();
      }
      this.keys.add(code);
    }
  }

  _handleKeyUp(e) {
    if (!this.mounted) return;
    if (e.code) this.keys.delete(e.code);
  }

  _isInteractiveUiTarget(target) {
    if (!target || !target.closest) return false;
    return Boolean(target.closest(
      '.p8-flight-hud, .control-dock, #storyStage, footer, .about-modal, .koan-modal, #lookdevPanel, #lookdevToggleBtn, .holo-dock, .example-popup, .sources-popover, .values-ticker-wrap'
    ));
  }

  _handlePointerDown(e) {
    if (!this.mounted || e.button !== 0) return;
    if (isTextInputOrModalActive() || this._isInteractiveUiTarget(e.target)) return;
    this._dragging = true;
    this._lastPointerX = e.clientX;
    this._lastPointerY = e.clientY;
  }

  _handlePointerMove(e) {
    if (!this.mounted) return;
    const modeCfg = FLIGHT_MODES[this.state.flightMode] || FLIGHT_MODES.NORMAL;

    if (this.state.pointerLocked) {
      const dx = e.movementX || 0;
      const dy = e.movementY || 0;
      this._targetYawDeg = ((this._targetYawDeg + dx * modeCfg.lookSens) % 360 + 360) % 360;
      this._targetPitchDeg = THREE.MathUtils.clamp(this._targetPitchDeg - dy * modeCfg.lookSens * 0.85, -85, 82);
      return;
    }

    if (!this._dragging) return;
    const dx = e.clientX - this._lastPointerX;
    const dy = e.clientY - this._lastPointerY;
    this._lastPointerX = e.clientX;
    this._lastPointerY = e.clientY;

    if (this.state.controlMode === 'TOUR') {
      // Allow smooth 360 look-around offset while riding the guided tour (or takeover on WASD)
      this._tourLookTargetYaw = THREE.MathUtils.clamp(this._tourLookTargetYaw + dx * 0.18, -165, 165);
      this._tourLookTargetPitch = THREE.MathUtils.clamp(this._tourLookTargetPitch - dy * 0.15, -55, 50);
    } else {
      if (this.state.controlMode === 'FLYTO') this.takeControl();
      this._targetYawDeg = ((this._targetYawDeg + dx * modeCfg.lookSens * 1.15) % 360 + 360) % 360;
      this._targetPitchDeg = THREE.MathUtils.clamp(this._targetPitchDeg - dy * modeCfg.lookSens, -85, 82);
    }
  }

  _handlePointerUp() {
    this._dragging = false;
  }

  _handleWheel(e) {
    if (!this.mounted || isTextInputOrModalActive()) return;
    if (this._isInteractiveUiTarget(e.target)) return;

    // On Plane 08, scroll wheel adjusts drone speed multiplier (or FOV when Alt is held)
    e.preventDefault();
    e.stopImmediatePropagation();

    const delta = THREE.MathUtils.clamp(e.deltaY, -160, 160);
    if (e.altKey) {
      this.state.fovDeg = THREE.MathUtils.clamp(this.state.fovDeg + delta * 0.04, 28, 78);
    } else {
      const factor = Math.exp(-delta * 0.0018);
      this.state.speedMultiplier = THREE.MathUtils.clamp(this.state.speedMultiplier * factor, 0.25, 3.8);
    }
  }

  _handlePointerLockChange() {
    const el = this.interactionElement || document.getElementById('planeCanvas');
    this.state.pointerLocked = Boolean(el && document.pointerLockElement === el);
    this._emitStateChange();
  }

  _handleWindowBlur() {
    this.keys.clear();
    this._dragging = false;
  }

  update(dt, tourProgress) {
    if (!this.mounted) return this.state;
    const safeDt = Math.max(0.001, Math.min(0.05, dt));

    if (this.state.controlMode === 'TOUR') {
      const sample = this.tourDirector.evaluateTour(tourProgress, safeDt);
      this._copySampleIntoState(sample);

      // Smoothly damp any user mouse-drag look offset during guided tour
      const lookDamp = 1.0 - Math.exp(-safeDt * 8.0);
      this._tourLookYawOffset = THREE.MathUtils.lerp(this._tourLookYawOffset, this._tourLookTargetYaw, lookDamp);
      this._tourLookPitchOffset = THREE.MathUtils.lerp(this._tourLookPitchOffset, this._tourLookTargetPitch, lookDamp);
      if (!this._dragging) {
        this._tourLookTargetYaw *= Math.exp(-safeDt * 0.85);
        this._tourLookTargetPitch *= Math.exp(-safeDt * 0.85);
      }

      this._applyStateToThreeCamera(
        this.state.yawDeg + this._tourLookYawOffset,
        THREE.MathUtils.clamp(this.state.pitchDeg + this._tourLookPitchOffset, -85, 82),
        this.state.rollDeg
      );
      return this.state;
    }

    if (this.state.controlMode === 'RESUMING' && this._resumeBlend) {
      const sample = this.tourDirector.evaluateTour(tourProgress, safeDt);
      const rb = this._resumeBlend;
      rb.elapsed += safeDt;
      const u = THREE.MathUtils.clamp(rb.elapsed / rb.duration, 0, 1);
      const ease = u * u * (3.0 - 2.0 * u);

      // If switching back across a distant city boundary, jump origin at midpoint cleanly
      const degDist = Math.hypot(sample.lat - rb.fromLat, sample.lng - rb.fromLng);
      if (degDist > 0.35 && u >= 0.45) {
        this._resumeBlend = null;
        this.state.controlMode = 'TOUR';
        this._copySampleIntoState(sample);
      } else {
        this.state.lat = THREE.MathUtils.lerp(rb.fromLat, sample.lat, ease);
        this.state.lng = THREE.MathUtils.lerp(rb.fromLng, sample.lng, ease);
        const gElev = Math.max(0, this.earthEngine.getElevationAt(this.state.lat, this.state.lng));
        this.state.groundElev = gElev;
        this.state.alt = Math.max(gElev + 12.0, THREE.MathUtils.lerp(rb.fromAlt, sample.alt, ease));
        this.state.agl = Math.max(12.0, this.state.alt - gElev);
        this.state.yawDeg = ((rb.fromYaw + shortestAngleDiffDeg(rb.fromYaw, sample.yawDeg) * ease) % 360 + 360) % 360;
        this.state.pitchDeg = THREE.MathUtils.lerp(rb.fromPitch, sample.pitchDeg, ease);
        this.state.rollDeg = THREE.MathUtils.lerp(rb.fromRoll, sample.rollDeg, ease);
        this.state.fovDeg = THREE.MathUtils.lerp(rb.fromFov, sample.fovDeg, ease);
        this.state.speedMps = sample.speedMps * ease;
        if (sample.city) {
          this.state.activeCityId = sample.city.id;
          this.state.activeLocationLabel = `${sample.city.shortLabel} · ${sample.city.subtitle}`;
        }
        if (u >= 1.0) {
          this._resumeBlend = null;
          this.state.controlMode = 'TOUR';
          this._emitStateChange();
        }
      }

      this._applyStateToThreeCamera(this.state.yawDeg, this.state.pitchDeg, this.state.rollDeg);
      return this.state;
    }

    if (this.state.controlMode === 'FLYTO' && this._flyAnim) {
      const fa = this._flyAnim;
      fa.elapsed += safeDt;
      const u = THREE.MathUtils.clamp(fa.elapsed / fa.duration, 0, 1);
      const q = u * u * u * (u * (u * 6.0 - 15.0) + 10.0);

      const prevLat = this.state.lat;
      const prevLng = this.state.lng;
      this.state.lat = THREE.MathUtils.lerp(fa.fromLat, fa.toLat, q);
      this.state.lng = THREE.MathUtils.lerp(fa.fromLng, fa.toLng, q);

      const gElev = Math.max(0, this.earthEngine.getElevationAt(this.state.lat, this.state.lng));
      const destAlt = gElev + fa.toAltAgl;
      const arcBoost = Math.sin(u * Math.PI) * 38.0;
      this.state.groundElev = gElev;
      this.state.alt = Math.max(gElev + 12.0, THREE.MathUtils.lerp(fa.fromAlt, destAlt, q) + arcBoost);
      this.state.agl = this.state.alt - gElev;

      const dYaw = shortestAngleDiffDeg(fa.fromYaw, fa.toYaw);
      this.state.yawDeg = ((fa.fromYaw + dYaw * q) % 360 + 360) % 360;
      this.state.pitchDeg = THREE.MathUtils.lerp(fa.fromPitch, fa.toPitch, q);
      this.state.rollDeg = THREE.MathUtils.clamp(dYaw * 0.12 * Math.sin(u * Math.PI), -14, 14);

      const cosLat = Math.max(0.05, Math.cos(this.state.lat * DEG2RAD));
      const dN = (this.state.lat - prevLat) * DEG2RAD * EARTH_RADIUS;
      const dE = (this.state.lng - prevLng) * DEG2RAD * EARTH_RADIUS * cosLat;
      this.state.speedMps = Math.hypot(dE, dN) / safeDt;

      if (u >= 1.0) {
        this._flyAnim = null;
        this._targetYawDeg = this.state.yawDeg;
        this._targetPitchDeg = this.state.pitchDeg;
        this._prevYawForBank = this.state.yawDeg;
        this.state.rollDeg = 0;
        this.state.speedMps = 0;
        this.state.controlMode = 'FREE';
        this._emitStateChange();
      }

      this._applyStateToThreeCamera(this.state.yawDeg, this.state.pitchDeg, this.state.rollDeg);
      return this.state;
    }

    // =========================================================================
    // FREE-FLY DRONE PHYSICS (CINE / NORMAL / SPORT)
    // =========================================================================
    const cfg = FLIGHT_MODES[this.state.flightMode] || FLIGHT_MODES.NORMAL;

    // Optional arrow-key look rotation
    if (this.keys.has('ArrowLeft')) this._targetYawDeg = ((this._targetYawDeg - 58 * safeDt) % 360 + 360) % 360;
    if (this.keys.has('ArrowRight')) this._targetYawDeg = ((this._targetYawDeg + 58 * safeDt) % 360 + 360) % 360;
    if (this.keys.has('ArrowUp')) this._targetPitchDeg = THREE.MathUtils.clamp(this._targetPitchDeg + 42 * safeDt, -85, 82);
    if (this.keys.has('ArrowDown')) this._targetPitchDeg = THREE.MathUtils.clamp(this._targetPitchDeg - 42 * safeDt, -85, 82);

    const lookAlpha = 1.0 - Math.exp(-safeDt * cfg.lookSmooth);
    const yawDiff = shortestAngleDiffDeg(this.state.yawDeg, this._targetYawDeg);
    this.state.yawDeg = ((this.state.yawDeg + yawDiff * lookAlpha) % 360 + 360) % 360;
    this.state.pitchDeg = THREE.MathUtils.lerp(this.state.pitchDeg, this._targetPitchDeg, lookAlpha);

    // Input axes: forward (+1 = W), strafe (+1 = D right), vertical (+1 = Space/E ascend, -1 = Shift/Q descend)
    const fwdIn = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const rightIn = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const upIn = (this.keys.has('Space') || this.keys.has('KeyE') ? 1 : 0) -
                 (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyQ') ? 1 : 0);

    // Altitude-adaptive speed scaling: surgical street precision near ground, fast coverage at altitude
    const currentAgl = Math.max(4.0, this.state.agl);
    const altScale = THREE.MathUtils.clamp(0.36 + Math.pow(currentAgl / 145.0, 0.56), 0.36, 4.6);
    const maxHorizSpeed = cfg.baseSpeedMps * altScale * this.state.speedMultiplier;
    const maxVertSpeed = cfg.verticalSpeedMps * THREE.MathUtils.clamp(altScale * 0.85, 0.45, 3.6) * this.state.speedMultiplier;

    const yawRad = this.state.yawDeg * DEG2RAD;
    const fwdEast = Math.sin(yawRad);
    const fwdNorth = Math.cos(yawRad);
    const rightEast = Math.cos(yawRad);
    const rightNorth = -Math.sin(yawRad);

    let wishE = fwdEast * fwdIn + rightEast * rightIn;
    let wishN = fwdNorth * fwdIn + rightNorth * rightIn;
    const wishLen = Math.hypot(wishE, wishN);
    if (wishLen > 1.0) {
      wishE /= wishLen;
      wishN /= wishLen;
    }

    const targetVelE = wishE * maxHorizSpeed;
    const targetVelN = wishN * maxHorizSpeed;
    const targetVelU = upIn * maxVertSpeed;

    // Inertia & exponential drag
    const hasHorizInput = Math.abs(fwdIn) > 0 || Math.abs(rightIn) > 0;
    const hRate = hasHorizInput ? cfg.accelRate : cfg.dragRate;
    const vRate = Math.abs(upIn) > 0 ? cfg.accelRate : cfg.dragRate;
    const hAlpha = 1.0 - Math.exp(-safeDt * hRate);
    const vAlpha = 1.0 - Math.exp(-safeDt * vRate);

    this.state.velE = THREE.MathUtils.lerp(this.state.velE, targetVelE, hAlpha);
    this.state.velN = THREE.MathUtils.lerp(this.state.velN, targetVelN, hAlpha);
    this.state.velU = THREE.MathUtils.lerp(this.state.velU, targetVelU, vAlpha);

    // Integrate geographic coordinates
    const cosLat = Math.max(0.05, Math.cos(this.state.lat * DEG2RAD));
    this.state.lat = THREE.MathUtils.clamp(
      this.state.lat + ((this.state.velN * safeDt) / EARTH_RADIUS) * RAD2DEG,
      -84.5,
      84.5
    );
    const nextLng = this.state.lng + ((this.state.velE * safeDt) / (EARTH_RADIUS * cosLat)) * RAD2DEG;
    this.state.lng = ((((nextLng + 180.0) % 360.0) + 360.0) % 360.0) - 180.0;
    this.state.alt += this.state.velU * safeDt;

    // Enforce DEM Ground-Clearance Floor (minimum 5.5m AGL)
    const groundElev = Math.max(0, this.earthEngine.getElevationAt(this.state.lat, this.state.lng));
    const minAlt = groundElev + 5.5;
    if (this.state.alt < minAlt) {
      this.state.alt = minAlt;
      if (this.state.velU < 0) this.state.velU = 0;
    }
    if (this.state.alt > 9500) {
      this.state.alt = 9500;
      if (this.state.velU > 0) this.state.velU = 0;
    }

    this.state.groundElev = groundElev;
    this.state.agl = Math.max(5.5, this.state.alt - groundElev);
    this.state.speedMps = Math.hypot(this.state.velE, this.state.velN, this.state.velU);

    // Lateral strafe + yaw-rate roll banking
    const yawRateDegPerSec = shortestAngleDiffDeg(this._prevYawForBank, this.state.yawDeg) / safeDt;
    this._prevYawForBank = this.state.yawDeg;
    const lateralSpeedRatio = (this.state.velE * rightEast + this.state.velN * rightNorth) / Math.max(10, maxHorizSpeed);
    const desiredBank = THREE.MathUtils.clamp(
      lateralSpeedRatio * cfg.maxBankDeg * 0.72 + (yawRateDegPerSec * 0.085) * (cfg.maxBankDeg / 16.0),
      -cfg.maxBankDeg,
      cfg.maxBankDeg
    );
    const bankAlpha = 1.0 - Math.exp(-safeDt * cfg.bankSmooth);
    this.state.rollDeg = THREE.MathUtils.lerp(this.state.rollDeg, desiredBank, bankAlpha);

    // Dynamic subtle FOV speed push in SPORT mode
    const baseFov = this.state.flightMode === 'CINE' ? 46 : (this.state.flightMode === 'SPORT' ? 62 : 54);
    const speedRatio = THREE.MathUtils.clamp(this.state.speedMps / Math.max(1, maxHorizSpeed), 0, 1);
    const targetFov = baseFov + (this.state.flightMode === 'SPORT' ? speedRatio * 7.5 : speedRatio * 2.5);
    if (!this.keys.has('AltLeft') && !this.keys.has('AltRight')) {
      this.state.fovDeg = THREE.MathUtils.lerp(this.state.fovDeg, targetFov, 1.0 - Math.exp(-safeDt * 4.0));
    }

    this._applyStateToThreeCamera(this.state.yawDeg, this.state.pitchDeg, this.state.rollDeg);
    return this.state;
  }

  _applyStateToThreeCamera(yawDeg, pitchDeg, rollDeg) {
    if (!this.camera) return;
    const worldXZ = this.earthEngine.latLngToWorldXZ(this.state.lat, this.state.lng);
    const safeY = Number.isFinite(this.state.alt) ? this.state.alt : 80;

    this.camera.position.set(
      Number.isFinite(worldXZ.x) ? worldXZ.x : 0,
      safeY,
      Number.isFinite(worldXZ.z) ? worldXZ.z : 0
    );

    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = -(Number.isFinite(yawDeg) ? yawDeg : 0) * DEG2RAD;
    this.camera.rotation.x = (Number.isFinite(pitchDeg) ? pitchDeg : 0) * DEG2RAD;
    this.camera.rotation.z = -(Number.isFinite(rollDeg) ? rollDeg : 0) * DEG2RAD;

    const fov = Number.isFinite(this.state.fovDeg) ? this.state.fovDeg : 54;
    if (Math.abs(this.camera.fov - fov) > 0.04) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  _emitStateChange() {
    if (typeof this.onStateChange === 'function') {
      this.onStateChange(this.state);
    }
  }

  dispose() {
    this.unmount();
  }
}
