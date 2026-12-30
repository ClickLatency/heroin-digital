// heroin.digital - Plane 08: SKY // Unified Lifecycle Controller (mount / update / resize / unmount / dispose)
// Combines:
//   - EarthTileEngine (7x7 crack-free DEM + 512x512 super-ortho + bundled OSM & Overpass 3D buildings + TSL/GLSL sky)
//   - Google3DTilesBridge (On-Demand CesiumJS + Google Photorealistic 3D Tiles @ SSE 4.0 + EGM96 geoid alignment)
//   - DroneController & CityTourDirector (66s 6-City Guided Tour <-> Instant Free-Fly Drone takeover)
//   - Capture1080pController (True 1920x1080 render-buffer lock, PNG snapshot & 60fps WebM recording)
//   - FlightHud (Streamlined visitor-first Plane 08: SKY flight bar & collapsible Pro Tools drawer)

import { THREE } from '../../three-runtime.js?v=69';
import { EarthTileEngine } from './earth-tile-engine.js?v=69';
import { Google3DTilesBridge } from './google-3dtiles-bridge.js?v=69';
import { CityTourDirector, HERO_CITIES } from './city-tour-director.js?v=69';
import { DroneController } from './drone-controller.js?v=69';
import { Capture1080pController } from './capture-1080p.js?v=69';
import { FlightHud } from './flight-hud.js?v=69';
import { fetchLiveWeather } from './live-weather.js?v=69';
import { setWebGpuOverlaySuppressed } from '../webgpu-tsl-layer.js?v=69';

const DEG2RAD = Math.PI / 180.0;

export function createPlane08Flight({
  scene,
  camera,
  renderer,
  worldGroup,
  containerEl,
  enableHud = true,
  onPostBufferResize,
  onRequestTourSeek
}) {
  let mounted = false;
  let savedCameraState = null;
  let inspectionPose = null;
  let liveWeatherEnabled = true;
  let lastWeatherCell = '';
  let activeWeather = null;
  let weatherAbort = null;

  function refreshLiveWeatherFor(lat, lng, force = false) {
    if (!mounted || !liveWeatherEnabled) return;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const cell = `${Math.round(lat * 4) / 4},${Math.round(lng * 4) / 4}`;
    if (!force && cell === lastWeatherCell) return;
    lastWeatherCell = cell;
    if (weatherAbort) { try { weatherAbort.abort(); } catch (_) {} }
    weatherAbort = new AbortController();
    fetchLiveWeather(lat, lng, weatherAbort.signal).then((wx) => {
      if (!mounted || !liveWeatherEnabled || !wx) return;
      activeWeather = wx;
      earthEngine.setWeather(wx);
      if (enableHud && hud) hud.syncWeatherState(wx, true);
    }).catch(() => {});
  }

  const earthEngine = new EarthTileEngine({
    renderer,
    scene,
    parentGroup: worldGroup
  });

  const tourDirector = new CityTourDirector({
    parentGroup: worldGroup,
    earthEngine
  });

  let hud = null;
  let capture1080p = null;
  let droneController = null;

  const googleBridge = new Google3DTilesBridge({
    hostContainer: containerEl || document.getElementById('planeCanvas'),
    threeRenderer: renderer,
    onEngineChange: (engineInfo) => {
      setWebGpuOverlaySuppressed(engineInfo.engine === 'GOOGLE_3D_TILES');
      if (enableHud && hud) hud.syncEngineState(engineInfo);
    }
  });

  capture1080p = new Capture1080pController({
    renderer,
    scene,
    camera,
    googleBridge,
    onPostBufferResize,
    onRenderCleanThreeFrame: () => {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    },
    onStateChange: (capState) => {
      if (enableHud && hud) hud.syncCaptureState(capState);
    }
  });

  droneController = new DroneController({
    camera,
    interactionElement: containerEl || (renderer ? renderer.domElement : null),
    earthEngine,
    tourDirector,
    onToggleHud: () => {
      if (enableHud && hud) hud.toggleCleanFeed();
    },
    onStateChange: (st) => {
      if (enableHud && hud) hud.syncControlState(st);
    }
  });

  if (enableHud) {
    hud = new FlightHud({
      onToggleControlMode: () => {
        if (!droneController) return;
        if (droneController.state.controlMode === 'TOUR' || droneController.state.controlMode === 'RESUMING') {
          droneController.takeControl();
        } else {
          droneController.resumeGuidedTour();
        }
      },
      onSelectFlightMode: (modeId) => {
        droneController.setFlightMode(modeId);
      },
      onSelectCity: (cityId) => {
        const city = tourDirector.getCityById(cityId);
        if (!city) return;
        if (droneController.state.controlMode === 'TOUR' && typeof onRequestTourSeek === 'function') {
          onRequestTourSeek((city.index + 0.02) / HERO_CITIES.length);
          tourDirector.resetCache();
        } else {
          droneController.flyTo({
            lat: city.centerLat,
            lng: city.centerLng,
            altAgl: city.defaultAltAgl,
            yawDeg: city.defaultYawDeg,
            pitchDeg: -18,
            cityId: city.id,
            label: `${city.shortLabel} · ${city.subtitle}`
          });
        }
      },
      onFlyToLocation: ({ lat, lng, altAgl, label }) => {
        droneController.flyTo({
          lat,
          lng,
          altAgl: altAgl || 165,
          pitchDeg: -20,
          label: label || 'GLOBAL TELEPORT'
        });
      },
      onToggle1080p: () => capture1080p.toggle1080pLock(),
      onSnapshotPng: () => {
        const slug = droneController.state.activeCityId || 'sky';
        return capture1080p.captureSnapshotPng(slug);
      },
      onToggleRecordWebm: () => {
        const slug = droneController.state.activeCityId || 'sky';
        return capture1080p.toggleRecording(slug);
      },
      onEnvironmentChange: (envState) => {
        liveWeatherEnabled = false;
        earthEngine.setWeather(null);
        earthEngine.setEnvironment(envState);
        if (hud) hud.syncWeatherState(activeWeather, false);
      },
      onToggleLiveWeather: () => {
        liveWeatherEnabled = !liveWeatherEnabled;
        if (liveWeatherEnabled) {
          lastWeatherCell = '';
          const st = droneController ? droneController.state : null;
          if (st) refreshLiveWeatherFor(st.lat, st.lng, true);
          if (hud) hud.syncWeatherState(activeWeather, true);
        } else {
          earthEngine.setWeather(null);
          if (hud) hud.syncWeatherState(activeWeather, false);
        }
      },
      onActivateGoogle3D: async (rawKey, remember) => {
        return googleBridge.activateWithKey(rawKey, remember, droneController.state);
      },
      onDeactivateGoogle3D: () => {
        googleBridge.deactivateToZeroKeyEngine();
      },
      onClearGoogle3DKey: () => {
        googleBridge.clearApiKey();
      },
      getGoogleKeyMeta: () => googleBridge.getKeyMeta()
    });
  }

  function applyInspectionPoseToCamera(pose) {
    const groundElev = Math.max(0, earthEngine.getElevationAt(pose.lat, pose.lng));
    const altMsl = typeof pose.altMsl === 'number'
      ? Math.max(groundElev + 3.0, pose.altMsl)
      : groundElev + Math.max(3.0, Number.isFinite(pose.altAgl) ? pose.altAgl : 120);
    const agl = Math.max(3.0, altMsl - groundElev);

    const worldXZ = earthEngine.latLngToWorldXZ(pose.lat, pose.lng);
    camera.position.set(worldXZ.x, altMsl, worldXZ.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = -(pose.yawDeg || 0) * DEG2RAD;
    camera.rotation.x = (pose.pitchDeg || 0) * DEG2RAD;
    camera.rotation.z = -(pose.rollDeg || 0) * DEG2RAD;

    const fov = pose.fovDeg || 52;
    if (Math.abs(camera.fov - fov) > 0.04) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    return {
      lat: pose.lat,
      lng: pose.lng,
      alt: altMsl,
      groundElev,
      agl,
      yawDeg: pose.yawDeg || 0,
      pitchDeg: pose.pitchDeg || 0,
      rollDeg: pose.rollDeg || 0,
      fovDeg: fov,
      controlMode: 'INSPECT',
      flightMode: 'CINE',
      activeCityId: pose.cityId || 'inspect',
      activeLocationLabel: pose.label || 'WORLD INSPECTION'
    };
  }

  function setInspectionPose(pose) {
    if (!pose || !Number.isFinite(pose.lat) || !Number.isFinite(pose.lng)) {
      inspectionPose = null;
      if (tourDirector && tourDirector.actorsGroup) tourDirector.actorsGroup.visible = true;
      return null;
    }
    inspectionPose = { ...pose };
    if (
      typeof pose.timeOfDayHours === 'number' ||
      typeof pose.haze === 'number' ||
      typeof pose.exposure === 'number'
    ) {
      earthEngine.setEnvironment({
        timeOfDayHours: pose.timeOfDayHours,
        haze: pose.haze,
        exposure: pose.exposure
      });
    }
    if (tourDirector && tourDirector.actorsGroup) {
      tourDirector.actorsGroup.visible = pose.showLivingActors !== false;
    }
    earthEngine.rebaseOrigin(pose.lat, pose.lng, false);
    const aglEst = typeof pose.altAgl === 'number' ? pose.altAgl : 140;
    earthEngine.updateStreamingGrid(pose.lat, pose.lng, aglEst, true);
    return applyInspectionPoseToCamera(inspectionPose);
  }

  function clearInspectionPose() {
    inspectionPose = null;
    if (tourDirector && tourDirector.actorsGroup) tourDirector.actorsGroup.visible = true;
  }

  /**
   * Renders a clean 1920x1080 PNG data URL directly from the active 3D world canvas (zero HUD/DOM chrome)
   * for visual inspection & verification.
   */
  function render1080pFrameDataUrl() {
    const usingCesium = Boolean(googleBridge && googleBridge.active);
    const wasLocked = capture1080p.isLocked();
    try {
      let srcCanvas = null;
      if (usingCesium) {
        if (!wasLocked) googleBridge.apply1080pLock(true);
        if (googleBridge.viewer) googleBridge.viewer.scene.render();
        srcCanvas = googleBridge.getActiveCanvas();
      } else {
        if (!wasLocked) {
          renderer.setPixelRatio(1);
          renderer.setSize(1920, 1080, false);
          camera.aspect = 1920 / 1080;
          camera.updateProjectionMatrix();
        }
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        srcCanvas = renderer.domElement;
      }
      const out = document.createElement('canvas');
      out.width = 1920;
      out.height = 1080;
      const ctx = out.getContext('2d');
      ctx.drawImage(srcCanvas, 0, 0, 1920, 1080);
      return out.toDataURL('image/png');
    } finally {
      if (!wasLocked) {
        capture1080p._applyBufferSizing();
      }
    }
  }

  function mount({ startNearEnd = false } = {}) {
    if (mounted) return;
    mounted = true;

    savedCameraState = {
      near: camera.near,
      far: camera.far,
      fov: camera.fov,
      order: camera.rotation.order,
      exposure: (renderer && 'toneMappingExposure' in renderer) ? renderer.toneMappingExposure : 1.16
    };

    camera.near = 1.0;
    camera.far = 32000;
    camera.updateProjectionMatrix();

    // Suppress ambient screen-space particle overlay while viewing photorealistic Plane 08 Earth
    setWebGpuOverlaySuppressed(true);

    const startCity = startNearEnd ? HERO_CITIES[HERO_CITIES.length - 1] : HERO_CITIES[0];
    tourDirector.resetCache();
    earthEngine.mount(startCity.centerLat, startCity.centerLng);
    googleBridge.mount();

    const initProg = startNearEnd ? 0.88 : 0.0;
    const initialSample = tourDirector.evaluateTour(initProg, 0.016);
    droneController.mount(initialSample);

    if (enableHud && hud) {
      earthEngine.setEnvironment(hud.envState);
      hud.mount();
      hud.syncEngineState({ engine: 'EARTH_3D', loading: false });
      hud.syncWeatherState(activeWeather, liveWeatherEnabled);
      hud.syncCaptureState({
        locked1080p: capture1080p.isLocked(),
        recording: capture1080p.isRecording(),
        recElapsedSec: 0
      });
    }
    lastWeatherCell = '';
    refreshLiveWeatherFor(startCity.centerLat, startCity.centerLng, true);
  }

  function update({ dt, elapsed, tourProgress = 0, paceScale = 1.0 }) {
    if (!mounted) return;

    const st = inspectionPose
      ? applyInspectionPoseToCamera(inspectionPose)
      : droneController.update(dt, tourProgress);

    const envForSync = {
      timeOfDayHours: earthEngine.timeOfDayHours,
      haze: earthEngine.haze,
      exposure: earthEngine.exposure
    };

    if (!inspectionPose && liveWeatherEnabled) {
      refreshLiveWeatherFor(st.lat, st.lng, false);
    }

    if (!googleBridge.active) {
      earthEngine.update({
        dt,
        elapsed,
        droneLat: st.lat,
        droneLng: st.lng,
        droneAgl: st.agl,
        cameraPos: camera.position
      });

      if (!inspectionPose || inspectionPose.showLivingActors !== false) {
        tourDirector.updateLivingActors({
          dt,
          elapsed,
          anchorLat: st.lat,
          anchorLng: st.lng,
          paceScale
        });
      }
    } else {
      googleBridge.syncCamera(st, envForSync);
    }

    if (enableHud && hud) {
      const stats = earthEngine.getStats();
      hud.updateTelemetry(st, stats);
    }

    const cityIdx = HERO_CITIES.findIndex((c) => c.id === st.activeCityId);
    const cityMatch = cityIdx >= 0 ? HERO_CITIES[cityIdx] : null;
    const cityNum = cityIdx >= 0 ? `0${cityIdx + 1} / 0${HERO_CITIES.length}` : 'GLOBAL';
    const modeTag = inspectionPose
      ? 'WORLD FIDELITY'
      : (st.controlMode === 'TOUR' ? 'LIVING STREET' : `${st.flightMode} FREE-FLY`);
    const locTag = cityMatch ? `${cityMatch.shortLabel} · ${cityMatch.subtitle}` : (st.activeLocationLabel || 'GLOBAL');
    window.__w6ActiveScaleTag = `SKY ${cityNum} // ${modeTag} · ${locTag.toUpperCase()} · ${Math.round(st.agl)}M AGL`;
  }

  function resize() {
    if (!mounted) return false;
    return capture1080p.handleViewportResize();
  }

  function isHoldingPlane() {
    if (!mounted) return false;
    if (inspectionPose) return true;
    if (droneController.state.controlMode !== 'TOUR') return true;
    if (capture1080p.isRecording()) return true;
    if (googleBridge.active || googleBridge.loading) return true;
    if (enableHud && hud && hud.apiModalOpen) return true;
    return false;
  }

  function unmount() {
    if (!mounted) return;
    mounted = false;
    inspectionPose = null;
    if (weatherAbort) { try { weatherAbort.abort(); } catch (_) {} weatherAbort = null; }

    setWebGpuOverlaySuppressed(false);
    capture1080p.unmount();
    droneController.unmount();
    googleBridge.unmount();
    earthEngine.unmount();
    if (enableHud && hud) hud.unmount();

    if (savedCameraState) {
      camera.near = savedCameraState.near;
      camera.far = savedCameraState.far;
      camera.fov = savedCameraState.fov;
      camera.rotation.order = savedCameraState.order || 'XYZ';
      camera.updateProjectionMatrix();
      if (renderer && 'toneMappingExposure' in renderer) {
        renderer.toneMappingExposure = savedCameraState.exposure;
      }
      savedCameraState = null;
    }
  }

  function dispose() {
    unmount();
    capture1080p.dispose();
    droneController.dispose();
    googleBridge.dispose();
    tourDirector.dispose();
    earthEngine.dispose();
    if (hud) hud.dispose();
  }

  const api = {
    get isMounted() { return mounted; },
    get state() { return droneController.state; },
    earthEngine,
    googleBridge,
    tourDirector,
    droneController,
    capture1080p,
    hud,
    setInspectionPose,
    clearInspectionPose,
    render1080pFrameDataUrl,
    mount,
    update,
    resize,
    isHoldingPlane,
    unmount,
    dispose
  };

  if (typeof window !== 'undefined') {
    window.__plane08World = api;
  }

  return api;
}
