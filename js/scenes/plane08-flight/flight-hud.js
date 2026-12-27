// heroin.digital - Plane 08: SKY // Streamlined Visitor-First Drone HUD
// Skinned to heroin.digital design tokens (Space Grotesk + JetBrains Mono, opaque dark obsidian surfaces,
// zero backdrop-filter for Metal 60fps safety, gold/cyan accents).
//
// Design Goals:
// - Immediately understandable to any visitor on Plane 08: SKY:
//     * Clear status ("GUIDED TOUR" vs "FREE-FLY") with one obvious primary button ("FLY DRONE" / "RESUME TOUR")
//     * One-click 6-city jump pills (OC, OSAKA, SICILY, SEOUL, NYC, PARIS)
//     * Plain-English controls hint bar when flying manually
//     * Collapsible "TOOLS" drawer for pro controls (Flight Feel, Global Search, Atmosphere sliders,
//       1080p Lock / PNG Snapshot / WebM Record, Satellite Click-to-Teleport Radar, Google 3D Tiles API)
//     * One-click Clean View [H] that hides HUD + editorial overlay for unobstructed full-screen 3D flight

import { HERO_CITIES } from './city-tour-director.js';
import { lngToTileFloat, latToTileFloat, tileToLng, tileToLat } from './earth-tile-engine.js';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const ESRI_MINIMAP_TILE = (z, y, x) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;

function formatClockTime(hoursFloat) {
  const hNorm = ((hoursFloat % 24) + 24) % 24;
  const hh = Math.floor(hNorm);
  const mm = Math.floor((hNorm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function formatRecTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function cardinalFromDeg(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export class FlightHud {
  constructor({
    onToggleControlMode,
    onSelectFlightMode,
    onSelectCity,
    onFlyToLocation,
    onToggle1080p,
    onSnapshotPng,
    onToggleRecordWebm,
    onEnvironmentChange,
    onToggleLiveWeather,
    onActivateGoogle3D,
    onDeactivateGoogle3D,
    onClearGoogle3DKey,
    getGoogleKeyMeta
  }) {
    this.callbacks = {
      onToggleControlMode,
      onSelectFlightMode,
      onSelectCity,
      onFlyToLocation,
      onToggle1080p,
      onSnapshotPng,
      onToggleRecordWebm,
      onEnvironmentChange,
      onToggleLiveWeather,
      onActivateGoogle3D,
      onDeactivateGoogle3D,
      onClearGoogle3DKey,
      getGoogleKeyMeta
    };

    this.mounted = false;
    this.cleanFeed = false;
    this.toolsOpen = false;
    this.apiModalOpen = false;
    this.liveWeatherEnabled = true;
    this.engineMode = 'EARTH_3D';
    this.engineLoading = false;

    this.envState = {
      timeOfDayHours: 16.85,
      haze: 0.30,
      exposure: 1.16
    };

    this.rootEl = null;
    this.modalEl = null;
    this.els = {};
    this._searchAbort = null;
    this._minimapTileCache = new Map();
    this._lastMinimapRedraw = 0;
    this._lastDroneState = null;

    this._buildDom();
  }

  _buildDom() {
    const hud = document.createElement('div');
    hud.id = 'p8FlightHud';
    hud.className = 'p8-flight-hud hidden';
    hud.setAttribute('aria-label', 'Plane 08 Sky Drone Controls');

    const cityButtonsHtml = HERO_CITIES.map((c, idx) => {
      const label = c.id === 'oc' ? 'OC' : (c.id === 'nyc' ? 'NYC' : c.shortLabel);
      return `<button type="button" class="p8-city-pill${idx === 0 ? ' active' : ''}" data-city-id="${c.id}" title="Fly to ${c.shortLabel} - ${c.subtitle}">${label}</button>`;
    }).join('');

    hud.innerHTML = `
      <!-- Streamlined Top-Center SKY Flight Bar -->
      <div class="p8-sky-bar" role="toolbar" aria-label="Plane 08 Sky Flight Bar">
        <div class="p8-sky-status" id="p8ModeStatus" title="Current flight mode">
          <span class="p8-status-dot" id="p8StatusDot"></span>
          <span class="p8-status-text mono" id="p8StatusText">GUIDED TOUR</span>
        </div>

        <button type="button" class="p8-btn p8-btn-primary mono" id="p8ControlModeBtn" title="Take manual drone control or return to the 6-city guided tour">
          FLY DRONE
        </button>

        <div class="p8-divider" aria-hidden="true"></div>

        <div class="p8-city-strip" role="group" aria-label="Jump to city">
          ${cityButtonsHtml}
        </div>

        <div class="p8-divider p8-hide-sm" aria-hidden="true"></div>

        <div class="p8-mini-telem mono p8-hide-sm" title="Live weather, visibility, altitude, and active 3D engine">
          <span class="p8-engine-pill" id="p8WeatherBadge" title="Real-time weather & visibility at drone coordinates">WX SYNC...</span>
          <span id="p8ValAgl">175m</span>
          <span class="p8-engine-pill" id="p8EngineBadge">EARTH 3D</span>
        </div>

        <div class="p8-divider" aria-hidden="true"></div>

        <button type="button" class="p8-btn mono" id="p8ToolsToggleBtn" aria-expanded="false" title="Open flight speed, global search, atmosphere, 1080p capture & Google 3D Tiles">
          TOOLS ▾
        </button>
        <button type="button" class="p8-btn mono" id="p8CleanFeedBtn" title="Hide interface for pure full-screen view [H]">
          CLEAN [H]
        </button>
      </div>

      <!-- Plain-English Controls Hint (visible in Free-Fly mode) -->
      <div class="p8-controls-banner hidden" id="p8ControlsBanner">
        <div class="p8-mode-group mono" role="group" aria-label="Drone flight speed">
          <button type="button" class="p8-mode-btn" data-fmode="CINE" title="Slow smooth cinema pans [1]">CINE</button>
          <button type="button" class="p8-mode-btn active" data-fmode="NORMAL" title="Balanced drone flight [2]">NORMAL</button>
          <button type="button" class="p8-mode-btn" data-fmode="SPORT" title="Fast agile flight [3]">SPORT</button>
        </div>
        <span class="p8-controls-copy mono">
          <strong>DRAG</strong> look · <strong>WASD</strong> move · <strong>SPACE / SHIFT</strong> up &amp; down · <strong>SCROLL</strong> speed · <strong>[R]</strong> tour
        </span>
      </div>

      <!-- Collapsible Pro Tools Drawer (Search, Atmosphere, 1080p Capture, Radar, Google 3D Tiles) -->
      <aside class="p8-tools-drawer hidden" id="p8ToolsDrawer" aria-label="Plane 08 Sky Tools">
        <div class="p8-drawer-hdr mono">
          <span id="p8ActiveCityReadout">01 / 06 · ORANGE COUNTY</span>
          <button type="button" class="p8-mini-close" id="p8ToolsCloseBtn" aria-label="Close Tools Drawer">×</button>
        </div>

        <!-- Live Compact Telemetry -->
        <div class="p8-telem-grid mono">
          <div><span class="p8-telem-lbl">ALT</span><strong id="p8ValAlt">185m</strong></div>
          <div><span class="p8-telem-lbl">SPD</span><strong id="p8ValSpd">0 kt</strong></div>
          <div><span class="p8-telem-lbl">HDG</span><strong id="p8ValHdg">195° SSW</strong></div>
          <div class="p8-telem-wide"><span class="p8-telem-lbl">POS</span><strong id="p8ValLatLng">33.6189°N, 117.9289°W</strong></div>
        </div>

        <!-- Global Location Search -->
        <div class="p8-section-lbl mono">FLY ANYWHERE ON EARTH</div>
        <form class="p8-search-row" id="p8SearchForm" autocomplete="off">
          <input type="text" id="p8SearchInput" class="p8-search-input mono" placeholder="Search city or landmark (Tokyo, Alps, Miami)..." maxlength="80" aria-label="Global Location Search" />
          <button type="submit" class="p8-search-btn mono" id="p8SearchBtn">GO</button>
        </form>
        <div class="p8-search-results hidden" id="p8SearchResults"></div>

        <!-- Click-to-Teleport Satellite Mini-Map -->
        <div class="p8-minimap-box">
          <canvas id="p8MinimapCanvas" width="260" height="108" class="p8-minimap-canvas" title="Click anywhere on satellite map to fly there"></canvas>
          <div class="p8-minimap-meta mono">
            <span id="p8GridStat">7×7 Z15 · DEM + OSM</span>
            <span>CLICK MAP → FLY</span>
          </div>
        </div>

        <!-- Atmosphere & Lighting Sliders -->
        <div class="p8-section-lbl mono" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <span>ATMOSPHERE &amp; LIVE WEATHER</span>
          <button type="button" class="p8-btn active mono" id="p8LiveWeatherBtn" style="padding:2px 7px;font-size:9px;" title="Sync sky, haze & visibility to real-time weather at the drone's coordinates">LIVE WX: ON</button>
        </div>
        <label class="p8-slider-row mono">
          <span>TIME OF DAY <strong id="p8TodVal">16:51</strong></span>
          <input type="range" id="p8TodSlider" min="0" max="24" step="0.08" value="16.85" />
        </label>
        <label class="p8-slider-row mono">
          <span>HAZE <strong id="p8HazeVal">30%</strong></span>
          <input type="range" id="p8HazeSlider" min="0" max="1" step="0.02" value="0.30" />
        </label>
        <label class="p8-slider-row mono">
          <span>EXPOSURE <strong id="p8ExpVal">1.16</strong></span>
          <input type="range" id="p8ExpSlider" min="0.60" max="1.85" step="0.02" value="1.16" />
        </label>

        <!-- 1080p Capture & Optional Google 3D Tiles -->
        <div class="p8-section-lbl mono">CAPTURE &amp; 3D ENGINE</div>
        <div class="p8-action-row">
          <button type="button" class="p8-btn mono" id="p8Lock1080Btn" title="Lock render buffer to 1920x1080">1080P</button>
          <button type="button" class="p8-btn mono" id="p8SnapPngBtn" title="Save clean 1920x1080 PNG still">SNAP PNG</button>
          <button type="button" class="p8-btn p8-rec-btn mono" id="p8RecWebmBtn" title="Record 1920x1080 WebM video">
            <span class="p8-rec-dot" id="p8RecDot"></span>
            <span id="p8RecLbl">REC</span>
          </button>
        </div>
        <button type="button" class="p8-btn p8-btn-gold p8-btn-full mono" id="p8GoogleApiBtn" title="Optional: connect a Google Maps Platform API key for live Google Photorealistic 3D Tiles">
          UPGRADE TO GOOGLE 3D TILES (OPTIONAL API KEY) ↗
        </button>
      </aside>

      <!-- Subtle floating pill shown ONLY when Clean-Feed [H] hides the UI -->
      <button type="button" class="p8-clean-restore mono hidden" id="p8CleanRestoreBtn" title="Restore Plane 08 Sky interface [H]">
        08 · SKY CLEAN VIEW · PRESS [H] FOR CONTROLS
      </button>
    `;

    // Google Photorealistic 3D Tiles On-Demand API Key Modal
    const modal = document.createElement('div');
    modal.id = 'p8ApiModalBackdrop';
    modal.className = 'p8-api-modal-backdrop hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'p8ApiModalTitle');
    modal.innerHTML = `
      <div class="p8-api-modal">
        <div class="p8-api-modal-top">
          <div>
            <div class="mono text-[9.5px] tracking-[0.16em]" style="color:#F8C471;">OPTIONAL ENGINE UPGRADE // CESIUMJS + GOOGLE MAPS PLATFORM</div>
            <h3 id="p8ApiModalTitle" class="p8-api-modal-title">Live Google Photorealistic 3D Tiles</h3>
          </div>
          <button type="button" class="ex-pop-close" id="p8ApiModalCloseBtn" aria-label="Close Google 3D API Modal">×</button>
        </div>
        <p class="p8-api-modal-copy">
          Plane 08: SKY runs out-of-the-box with no key required using our <strong>Zero-Key 3D Earth Engine</strong> (satellite imagery + real elevation + 3D buildings). Optionally paste a Google Maps Platform <em>Map Tiles API</em> key to stream live Google Photorealistic 3D Tiles synced to the same drone controls.
        </p>
        <div class="p8-api-field">
          <label for="p8ApiKeyInput" class="mono text-[9.5px] tracking-[0.12em]" style="color:#90E0EF;">GOOGLE MAPS PLATFORM API KEY (MEMORY-ONLY BY DEFAULT)</label>
          <input type="password" id="p8ApiKeyInput" class="p8-api-input mono" autocomplete="off" spellcheck="false" placeholder="AIzaSy..." />
        </div>
        <label class="p8-api-check mono">
          <input type="checkbox" id="p8ApiSessionCheck" />
          <span>Remember in <code>sessionStorage</code> for this browser tab only</span>
        </label>
        <div id="p8ApiStatusMsg" class="p8-api-status mono"></div>
        <div class="p8-api-actions">
          <button type="button" class="p8-btn p8-btn-gold mono" id="p8ApiActivateBtn">ACTIVATE GOOGLE 3D TILES ↗</button>
          <button type="button" class="p8-btn mono" id="p8ApiUseZeroKeyBtn">USE ZERO-KEY EARTH 3D</button>
          <button type="button" class="p8-btn p8-btn-danger mono" id="p8ApiClearBtn">CLEAR KEY</button>
        </div>
      </div>
    `;

    document.body.appendChild(hud);
    document.body.appendChild(modal);
    this.rootEl = hud;
    this.modalEl = modal;

    this.els = {
      statusDot: hud.querySelector('#p8StatusDot'),
      statusText: hud.querySelector('#p8StatusText'),
      weatherBadge: hud.querySelector('#p8WeatherBadge'),
      liveWeatherBtn: hud.querySelector('#p8LiveWeatherBtn'),
      engineBadge: hud.querySelector('#p8EngineBadge'),
      controlModeBtn: hud.querySelector('#p8ControlModeBtn'),
      controlsBanner: hud.querySelector('#p8ControlsBanner'),
      modeBtns: Array.from(hud.querySelectorAll('.p8-mode-btn')),
      lock1080Btn: hud.querySelector('#p8Lock1080Btn'),
      snapPngBtn: hud.querySelector('#p8SnapPngBtn'),
      recWebmBtn: hud.querySelector('#p8RecWebmBtn'),
      recDot: hud.querySelector('#p8RecDot'),
      recLbl: hud.querySelector('#p8RecLbl'),
      toolsToggleBtn: hud.querySelector('#p8ToolsToggleBtn'),
      toolsDrawer: hud.querySelector('#p8ToolsDrawer'),
      toolsCloseBtn: hud.querySelector('#p8ToolsCloseBtn'),
      todSlider: hud.querySelector('#p8TodSlider'),
      todVal: hud.querySelector('#p8TodVal'),
      hazeSlider: hud.querySelector('#p8HazeSlider'),
      hazeVal: hud.querySelector('#p8HazeVal'),
      expSlider: hud.querySelector('#p8ExpSlider'),
      expVal: hud.querySelector('#p8ExpVal'),
      googleApiBtn: hud.querySelector('#p8GoogleApiBtn'),
      cleanFeedBtn: hud.querySelector('#p8CleanFeedBtn'),
      cleanRestoreBtn: hud.querySelector('#p8CleanRestoreBtn'),
      valAlt: hud.querySelector('#p8ValAlt'),
      valAgl: hud.querySelector('#p8ValAgl'),
      valSpd: hud.querySelector('#p8ValSpd'),
      valHdg: hud.querySelector('#p8ValHdg'),
      valLatLng: hud.querySelector('#p8ValLatLng'),
      activeCityReadout: hud.querySelector('#p8ActiveCityReadout'),
      cityPills: Array.from(hud.querySelectorAll('.p8-city-pill')),
      searchForm: hud.querySelector('#p8SearchForm'),
      searchInput: hud.querySelector('#p8SearchInput'),
      searchResults: hud.querySelector('#p8SearchResults'),
      minimapCanvas: hud.querySelector('#p8MinimapCanvas'),
      gridStat: hud.querySelector('#p8GridStat'),

      apiModalCloseBtn: modal.querySelector('#p8ApiModalCloseBtn'),
      apiKeyInput: modal.querySelector('#p8ApiKeyInput'),
      apiSessionCheck: modal.querySelector('#p8ApiSessionCheck'),
      apiStatusMsg: modal.querySelector('#p8ApiStatusMsg'),
      apiActivateBtn: modal.querySelector('#p8ApiActivateBtn'),
      apiUseZeroKeyBtn: modal.querySelector('#p8ApiUseZeroKeyBtn'),
      apiClearBtn: modal.querySelector('#p8ApiClearBtn')
    };

    this._bindEvents();
  }

  _bindEvents() {
    const e = this.els;

    e.controlModeBtn.addEventListener('click', () => {
      if (this.callbacks.onToggleControlMode) this.callbacks.onToggleControlMode();
    });

    e.modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-fmode');
        if (m && this.callbacks.onSelectFlightMode) this.callbacks.onSelectFlightMode(m);
      });
    });

    e.lock1080Btn.addEventListener('click', () => {
      if (this.callbacks.onToggle1080p) this.callbacks.onToggle1080p();
    });

    e.snapPngBtn.addEventListener('click', () => {
      if (this.callbacks.onSnapshotPng) this.callbacks.onSnapshotPng();
    });

    e.recWebmBtn.addEventListener('click', () => {
      if (this.callbacks.onToggleRecordWebm) this.callbacks.onToggleRecordWebm();
    });

    e.toolsToggleBtn.addEventListener('click', () => {
      this.setToolsOpen(!this.toolsOpen);
    });

    e.toolsCloseBtn.addEventListener('click', () => {
      this.setToolsOpen(false);
    });

    const emitEnv = () => {
      const tod = parseFloat(e.todSlider.value);
      const haze = parseFloat(e.hazeSlider.value);
      const exp = parseFloat(e.expSlider.value);
      this.envState.timeOfDayHours = Number.isFinite(tod) ? tod : 16.85;
      this.envState.haze = Number.isFinite(haze) ? haze : 0.30;
      this.envState.exposure = Number.isFinite(exp) ? exp : 1.16;
      e.todVal.textContent = formatClockTime(this.envState.timeOfDayHours);
      e.hazeVal.textContent = `${Math.round(this.envState.haze * 100)}%`;
      e.expVal.textContent = this.envState.exposure.toFixed(2);
      if (this.callbacks.onEnvironmentChange) this.callbacks.onEnvironmentChange(this.envState);
    };
    e.todSlider.addEventListener('input', emitEnv);
    e.hazeSlider.addEventListener('input', emitEnv);
    e.expSlider.addEventListener('input', emitEnv);

    if (e.liveWeatherBtn) {
      e.liveWeatherBtn.addEventListener('click', () => {
        if (this.callbacks.onToggleLiveWeather) this.callbacks.onToggleLiveWeather();
      });
    }

    e.cleanFeedBtn.addEventListener('click', () => this.toggleCleanFeed());
    e.cleanRestoreBtn.addEventListener('click', () => this.toggleCleanFeed(false));

    e.cityPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const cid = pill.getAttribute('data-city-id');
        if (cid && this.callbacks.onSelectCity) this.callbacks.onSelectCity(cid);
      });
    });

    // Global Nominatim Geocoder Search
    e.searchForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      this._runNominatimSearch(e.searchInput.value);
    });

    // 2D Satellite Mini-Map Click-to-Teleport
    e.minimapCanvas.addEventListener('click', (ev) => {
      if (!this._lastDroneState) return;
      const rect = e.minimapCanvas.getBoundingClientRect();
      const nx = (ev.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (ev.clientY - rect.top) / Math.max(1, rect.height) - 0.5;

      const z = 14;
      const curFx = lngToTileFloat(this._lastDroneState.lng, z);
      const curFy = latToTileFloat(this._lastDroneState.lat, z);
      const targetFx = curFx + nx * 3.0;
      const targetFy = curFy + ny * 3.0;
      const targetLng = tileToLng(targetFx, z);
      const targetLat = tileToLat(targetFy, z);

      if (this.callbacks.onFlyToLocation) {
        this.callbacks.onFlyToLocation({
          lat: targetLat,
          lng: targetLng,
          altAgl: Math.max(95, Math.min(350, this._lastDroneState.agl || 150)),
          label: `MAP TELEPORT · ${targetLat.toFixed(3)}°, ${targetLng.toFixed(3)}°`
        });
      }
    });

    // Google 3D API Modal
    e.googleApiBtn.addEventListener('click', () => this.openApiModal());
    e.apiModalCloseBtn.addEventListener('click', () => this.closeApiModal());
    this.modalEl.addEventListener('click', (ev) => {
      if (ev.target === this.modalEl) this.closeApiModal();
    });

    e.apiActivateBtn.addEventListener('click', async () => {
      const rawKey = e.apiKeyInput.value.trim();
      const remember = Boolean(e.apiSessionCheck.checked);
      e.apiStatusMsg.style.color = '#90E0EF';
      e.apiStatusMsg.textContent = 'Loading CesiumJS & connecting Google 3D Tiles...';
      e.apiActivateBtn.disabled = true;
      try {
        if (this.callbacks.onActivateGoogle3D) {
          await this.callbacks.onActivateGoogle3D(rawKey, remember);
        }
        e.apiStatusMsg.style.color = '#34D399';
        e.apiStatusMsg.textContent = '✓ LIVE GOOGLE PHOTOREALISTIC 3D TILES ACTIVE';
        e.apiKeyInput.value = '';
        setTimeout(() => {
          if (this.apiModalOpen) this.closeApiModal();
        }, 650);
      } catch (err) {
        e.apiStatusMsg.style.color = '#FB7185';
        e.apiStatusMsg.textContent = `✕ ${err && err.message ? err.message : 'Connection failed - restored Zero-Key Earth 3D.'}`;
      } finally {
        e.apiActivateBtn.disabled = false;
      }
    });

    e.apiUseZeroKeyBtn.addEventListener('click', () => {
      if (this.callbacks.onDeactivateGoogle3D) this.callbacks.onDeactivateGoogle3D();
      e.apiStatusMsg.style.color = '#5EFCE8';
      e.apiStatusMsg.textContent = 'Active Engine: Zero-Key Photorealistic 3D Earth';
      setTimeout(() => this.closeApiModal(), 350);
    });

    e.apiClearBtn.addEventListener('click', () => {
      e.apiKeyInput.value = '';
      e.apiSessionCheck.checked = false;
      if (this.callbacks.onClearGoogle3DKey) this.callbacks.onClearGoogle3DKey();
      e.apiStatusMsg.style.color = '#F8C471';
      e.apiStatusMsg.textContent = 'Cleared key from memory & sessionStorage.';
    });
  }

  setToolsOpen(open) {
    this.toolsOpen = Boolean(open);
    this.els.toolsDrawer.classList.toggle('hidden', !this.toolsOpen);
    this.els.toolsToggleBtn.classList.toggle('active', this.toolsOpen);
    this.els.toolsToggleBtn.setAttribute('aria-expanded', String(this.toolsOpen));
    this.els.toolsToggleBtn.textContent = this.toolsOpen ? 'TOOLS ▴' : 'TOOLS ▾';
    if (this.toolsOpen) {
      this._lastMinimapRedraw = 0;
      if (this._lastDroneState) this._drawSatelliteMinimap(this._lastDroneState);
    }
  }

  async _runNominatimSearch(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) return;
    const resBox = this.els.searchResults;
    resBox.classList.remove('hidden');
    resBox.innerHTML = `<div class="p8-search-msg mono">SEARCHING "${q.replace(/[<>&"]/g, '')}"...</div>`;

    if (this._searchAbort) {
      try { this._searchAbort.abort(); } catch (_) {}
    }
    this._searchAbort = new AbortController();

    try {
      const url = `${NOMINATIM_URL}?format=json&limit=4&addressdetails=0&q=${encodeURIComponent(q)}`;
      const resp = await fetch(url, {
        signal: this._searchAbort.signal,
        headers: { 'Accept-Language': 'en' }
      });
      if (!resp.ok) throw new Error(`Geocoder HTTP ${resp.status}`);
      const items = await resp.json();
      if (!Array.isArray(items) || items.length === 0) {
        resBox.innerHTML = `<div class="p8-search-msg mono">NO MATCHING LOCATION FOUND</div>`;
        return;
      }

      resBox.innerHTML = '';
      items.forEach((item, idx) => {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        const shortName = String(item.display_name || q).split(',').slice(0, 2).join(', ');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'p8-search-item mono';
        btn.textContent = `${shortName} (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;
        btn.addEventListener('click', () => {
          resBox.classList.add('hidden');
          this.els.searchInput.blur();
          if (this.callbacks.onFlyToLocation) {
            this.callbacks.onFlyToLocation({
              lat,
              lng,
              altAgl: 175,
              label: shortName
            });
          }
        });
        resBox.appendChild(btn);
        if (idx === 0 && items.length === 1) btn.click();
      });
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      resBox.innerHTML = `<div class="p8-search-msg mono">SEARCH OFFLINE - USE CITY PILLS OR MAP</div>`;
    }
  }

  openApiModal() {
    this.apiModalOpen = true;
    const meta = this.callbacks.getGoogleKeyMeta ? this.callbacks.getGoogleKeyMeta() : {};
    this.els.apiSessionCheck.checked = Boolean(meta.rememberInSession);
    this.els.apiKeyInput.placeholder = meta.hasKey
      ? `Saved in session (${meta.masked}) - paste new or click Activate`
      : 'Paste Google Maps Platform API Key (AIza...)';
    this.els.apiStatusMsg.style.color = meta.active ? '#34D399' : '#90E0EF';
    this.els.apiStatusMsg.textContent = meta.active
      ? 'Currently active: GOOGLE PHOTOREALISTIC 3D TILES'
      : 'Currently active: ZERO-KEY EARTH 3D ENGINE';
    this.modalEl.classList.remove('hidden');
    this.modalEl.classList.add('open');
  }

  closeApiModal() {
    this.apiModalOpen = false;
    this.modalEl.classList.remove('open');
    this.modalEl.classList.add('hidden');
  }

  toggleCleanFeed(forceState) {
    this.cleanFeed = typeof forceState === 'boolean' ? forceState : !this.cleanFeed;
    this.rootEl.classList.toggle('is-clean-feed', this.cleanFeed);
    this.els.cleanRestoreBtn.classList.toggle('hidden', !this.cleanFeed);
    document.documentElement.toggleAttribute('data-p8-clean-feed', this.cleanFeed);
    if (this.cleanFeed) this.setToolsOpen(false);
    return this.cleanFeed;
  }

  syncCaptureState({ locked1080p, recording, recElapsedSec }) {
    const e = this.els;
    e.lock1080Btn.classList.toggle('active', Boolean(locked1080p));
    e.lock1080Btn.textContent = locked1080p ? '1080P ON' : '1080P';

    e.recWebmBtn.classList.toggle('recording', Boolean(recording));
    if (recording) {
      e.recLbl.textContent = formatRecTimer(recElapsedSec || 0);
    } else {
      e.recLbl.textContent = 'REC';
    }
  }

  syncEngineState({ engine, loading }) {
    this.engineMode = engine || 'EARTH_3D';
    this.engineLoading = Boolean(loading);
    const badge = this.els.engineBadge;
    if (loading) {
      badge.textContent = 'LOADING...';
      badge.classList.add('is-google');
    } else if (this.engineMode === 'GOOGLE_3D_TILES') {
      badge.textContent = 'GOOGLE 3D';
      badge.classList.add('is-google');
      this.els.googleApiBtn.classList.add('active');
    } else {
      badge.textContent = 'EARTH 3D';
      badge.classList.remove('is-google');
      this.els.googleApiBtn.classList.remove('active');
    }
  }

  syncWeatherState(weather, enabled) {
    this.liveWeatherEnabled = Boolean(enabled);
    if (this.els.liveWeatherBtn) {
      this.els.liveWeatherBtn.classList.toggle('active', this.liveWeatherEnabled);
      this.els.liveWeatherBtn.textContent = this.liveWeatherEnabled ? 'LIVE WX: ON' : 'LIVE WX: OFF';
    }
    if (this.els.weatherBadge) {
      if (!this.liveWeatherEnabled) {
        this.els.weatherBadge.textContent = 'WX MANUAL';
      } else if (weather) {
        this.els.weatherBadge.textContent = `${weather.icon} ${weather.tempF}°F · ${weather.visibilityKm}KM`;
        this.els.weatherBadge.title = `Live Weather: ${weather.label} · ${weather.tempF}°F · Cloud ${weather.cloudCover}% · Visibility ${weather.visibilityKm} km`;
      } else {
        this.els.weatherBadge.textContent = 'WX SYNC...';
      }
    }
    if (this.liveWeatherEnabled && weather) {
      this.envState.haze = weather.haze;
      this.envState.exposure = weather.exposure;
      this.els.hazeSlider.value = String(weather.haze.toFixed(2));
      this.els.hazeVal.textContent = `${Math.round(weather.haze * 100)}%`;
      this.els.expSlider.value = String(weather.exposure.toFixed(2));
      this.els.expVal.textContent = weather.exposure.toFixed(2);
    }
  }

  syncControlState(droneState) {
    if (!droneState) return;
    const isTour = droneState.controlMode === 'TOUR' || droneState.controlMode === 'RESUMING';
    this.els.statusText.textContent = isTour ? 'GUIDED TOUR' : 'FREE-FLY';
    this.els.statusDot.classList.toggle('is-free', !isTour);
    this.els.controlModeBtn.textContent = isTour ? 'FLY DRONE' : 'RESUME TOUR';
    this.els.controlModeBtn.classList.toggle('is-free', !isTour);
    this.els.controlsBanner.classList.toggle('hidden', isTour);

    this.els.modeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-fmode') === droneState.flightMode);
    });

    this.els.cityPills.forEach((pill) => {
      pill.classList.toggle('active', pill.getAttribute('data-city-id') === droneState.activeCityId);
    });
  }

  updateTelemetry(droneState, tileStats) {
    if (!this.mounted || !droneState) return;
    this._lastDroneState = droneState;
    this.syncControlState(droneState);

    if (this.cleanFeed) return;

    const e = this.els;
    const altM = Math.round(droneState.alt || 0);
    const aglM = Math.round(droneState.agl || 0);
    const spdMps = (droneState.speedMps || 0);
    const spdKt = Math.round(spdMps * 1.94384);
    const hdg = Math.round(((droneState.yawDeg || 0) % 360 + 360) % 360);
    const latAbs = Math.abs(droneState.lat || 0).toFixed(4);
    const latHemi = (droneState.lat || 0) >= 0 ? 'N' : 'S';
    const lngAbs = Math.abs(droneState.lng || 0).toFixed(4);
    const lngHemi = (droneState.lng || 0) >= 0 ? 'E' : 'W';

    e.valAgl.textContent = `${aglM}m`;

    if (this.toolsOpen) {
      e.valAlt.textContent = `${altM}m`;
      e.valSpd.textContent = `${spdKt} kt`;
      e.valHdg.textContent = `${String(hdg).padStart(3, '0')}° ${cardinalFromDeg(hdg)}`;
      e.valLatLng.textContent = `${latAbs}°${latHemi}, ${lngAbs}°${lngHemi}`;

      const cityMatch = HERO_CITIES.find((c) => c.id === droneState.activeCityId);
      e.activeCityReadout.textContent = cityMatch
        ? `${cityMatch.code} · ${cityMatch.shortLabel}`
        : `FREE · ${(droneState.activeLocationLabel || 'GLOBAL').slice(0, 22)}`;

      if (tileStats) {
        e.gridStat.textContent = this.engineMode === 'GOOGLE_3D_TILES'
          ? 'GOOGLE 3D TILES · LIVE'
          : `7×7 Z${tileStats.zoom} · ${tileStats.demTiles}/${tileStats.activeTiles} DEM`;
      }

      const now = performance.now();
      if (now - this._lastMinimapRedraw > 260) {
        this._lastMinimapRedraw = now;
        this._drawSatelliteMinimap(droneState);
      }
    }
  }

  _drawSatelliteMinimap(droneState) {
    const canvas = this.els.minimapCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = '#07111f';
    ctx.fillRect(0, 0, W, H);

    const z = 14;
    const maxIdx = Math.pow(2, z);
    const fx = lngToTileFloat(droneState.lng, z);
    const fy = latToTileFloat(droneState.lat, z);
    const cxTile = Math.floor(fx);
    const cyTile = Math.floor(fy);
    const subX = fx - cxTile;
    const subY = fy - cyTile;

    const tilePxW = W / 3.0;
    const tilePxH = H / 3.0;
    const centerX = W * 0.5;
    const centerY = H * 0.5;

    for (let dy = -2; dy <= 2; dy++) {
      const ty = cyTile + dy;
      if (ty < 0 || ty >= maxIdx) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const tx = ((cxTile + dx) % maxIdx + maxIdx) % maxIdx;
        const drawX = centerX + (dx - subX) * tilePxW;
        const drawY = centerY + (dy - subY) * tilePxH;
        if (drawX > W || drawX + tilePxW < 0 || drawY > H || drawY + tilePxH < 0) continue;

        const key = `${z}/${tx}/${ty}`;
        let img = this._minimapTileCache.get(key);
        if (!img) {
          img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => { this._lastMinimapRedraw = 0; };
          img.src = ESRI_MINIMAP_TILE(z, ty, tx);
          if (this._minimapTileCache.size > 48) {
            const oldest = this._minimapTileCache.keys().next().value;
            this._minimapTileCache.delete(oldest);
          }
          this._minimapTileCache.set(key, img);
        }
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, drawX, drawY, tilePxW + 0.6, tilePxH + 0.6);
        }
      }
    }

    ctx.fillStyle = 'rgba(4, 10, 22, 0.22)';
    ctx.fillRect(0, 0, W, H);

    const boxW = tilePxW * 1.25;
    const boxH = tilePxH * 1.25;
    ctx.strokeStyle = 'rgba(94, 252, 232, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(centerX - boxW * 0.5, centerY - boxH * 0.5, boxW, boxH);

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(((droneState.yawDeg || 0) * Math.PI) / 180);
    ctx.fillStyle = 'rgba(248, 196, 113, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14, -26);
    ctx.lineTo(14, -26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#F8C471';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  mount() {
    this.mounted = true;
    this.cleanFeed = false;
    this.setToolsOpen(false);
    this.rootEl.classList.remove('hidden', 'is-clean-feed');
    this.els.cleanRestoreBtn.classList.add('hidden');
    document.documentElement.removeAttribute('data-p8-clean-feed');
  }

  unmount() {
    this.mounted = false;
    if (this._searchAbort) {
      try { this._searchAbort.abort(); } catch (_) {}
      this._searchAbort = null;
    }
    this.closeApiModal();
    this.setToolsOpen(false);
    this.els.searchResults.classList.add('hidden');
    this.rootEl.classList.add('hidden');
    this.rootEl.classList.remove('is-clean-feed');
    document.documentElement.removeAttribute('data-p8-clean-feed');
  }

  dispose() {
    this.unmount();
    this._minimapTileCache.clear();
    if (this.rootEl) this.rootEl.remove();
    if (this.modalEl) this.modalEl.remove();
  }
}
