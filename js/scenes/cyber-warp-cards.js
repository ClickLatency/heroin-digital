// heroin.digital v68.0 - Live VIP High-Roller Casino Salon x Cyberpunk Astral 52-Card Draw Engine
// Provides unique 52-card Cyberpunk Arcana artwork + live 60fps per-card motion graphics, brass dealer card-shoe
// dealing choreography, 3D spinning gold/emerald casino chip fountains, and direct table-felt card interaction.

import { playCasinoTableSound } from './casino-salon-pit.js?v=69';

const SUIT_CYBER_THEME = {
  S: {
    sym: '♠',
    name: 'SPADES',
    faction: 'PHANTOM RONIN',
    code: 'SP',
    art: 'assets/cyber-suit-spades.webp',
    red: false,
    accent: '#38BDF8',
    accent2: '#818CF8',
    glow: 'rgba(56, 189, 248, 0.62)',
    trailRgb: [56, 189, 248]
  },
  H: {
    sym: '♥',
    name: 'HEARTS',
    faction: 'CRIMSON VALKYRIE',
    code: 'HR',
    art: 'assets/cyber-suit-hearts.webp',
    red: true,
    accent: '#FB7185',
    accent2: '#F472B6',
    glow: 'rgba(251, 113, 133, 0.65)',
    trailRgb: [251, 113, 133]
  },
  D: {
    sym: '♦',
    name: 'DIAMONDS',
    faction: 'SOLAR SINGULARITY',
    code: 'DM',
    art: 'assets/cyber-suit-diamonds.webp',
    red: true,
    accent: '#FBBF24',
    accent2: '#38BDF8',
    glow: 'rgba(251, 191, 36, 0.66)',
    trailRgb: [251, 191, 36]
  },
  C: {
    sym: '♣',
    name: 'CLUBS',
    faction: 'BIO-FORGE ALCHEMIST',
    code: 'CL',
    art: 'assets/cyber-suit-clubs.webp',
    red: false,
    accent: '#34D399',
    accent2: '#5EEAD4',
    glow: 'rgba(52, 211, 153, 0.64)',
    trailRgb: [52, 211, 153]
  }
};

const RANK_LABELS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// Unique per-rank Cyberpunk Arcana designation, star rarity, and focal framing so all 52 cards are distinct
const RANK_ARCANA = {
  1:  { title: 'APEX SINGULARITY', stars: 5, zoom: 1.12, posX: 50, posY: 28, hue: 0 },
  2:  { title: 'BINARY DIPOLE',    stars: 4, zoom: 1.05, posX: 46, posY: 36, hue: -8 },
  3:  { title: 'TRIAD RELAY',      stars: 4, zoom: 1.07, posX: 54, posY: 40, hue: 6 },
  4:  { title: 'QUADRA AEGIS',     stars: 4, zoom: 1.09, posX: 48, posY: 46, hue: -12 },
  5:  { title: 'QUINTET VECTOR',   stars: 4, zoom: 1.06, posX: 52, posY: 32, hue: 10 },
  6:  { title: 'HEX-CORE ARRAY',   stars: 4, zoom: 1.10, posX: 45, posY: 50, hue: -6 },
  7:  { title: 'LUCKY PROTOCOL',   stars: 4, zoom: 1.08, posX: 55, posY: 35, hue: 14 },
  8:  { title: 'MOBIUS TESSERACT', stars: 4, zoom: 1.11, posX: 50, posY: 44, hue: -10 },
  9:  { title: 'KERR HORIZON',     stars: 4, zoom: 1.08, posX: 50, posY: 38, hue: 4 },
  10: { title: 'OMEGA OVERCLOCK',  stars: 4, zoom: 1.13, posX: 52, posY: 30, hue: 16 },
  11: { title: 'PHANTOM BLADE',    stars: 5, zoom: 1.14, posX: 47, posY: 26, hue: -5 },
  12: { title: 'VALKYRIE CROWN',   stars: 5, zoom: 1.15, posX: 53, posY: 24, hue: 8 },
  13: { title: 'SOVEREIGN ARCHON', stars: 5, zoom: 1.16, posX: 50, posY: 22, hue: 0 }
};

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Generates a unique geometric Cyberpunk / Star-Rail vector sigil for each of the 13 ranks (× 4 suit themes = 52 crests)
function buildRankCyberSigilSvg(rank, suitKey, isSSR) {
  const st = SUIT_CYBER_THEME[suitKey] || SUIT_CYBER_THEME.S;
  const strokeA = isSSR ? '#FFE066' : st.accent;
  const strokeB = isSSR ? '#5EFCE8' : st.accent2;
  const nSides = rank === 1 ? 8 : (rank <= 10 ? rank : (rank === 11 ? 4 : (rank === 12 ? 6 : 12)));
  const rOuter = 36;
  const rInner = rank === 1 ? 15 : 22;

  let polyPts = '';
  let spokes = '';
  for (let i = 0; i < nSides; i++) {
    const a = (i / nSides) * Math.PI * 2 - Math.PI / 2;
    const x = (50 + Math.cos(a) * rOuter).toFixed(1);
    const y = (50 + Math.sin(a) * rOuter).toFixed(1);
    polyPts += `${x},${y} `;
    if (i % (nSides > 8 ? 2 : 1) === 0) {
      const ix = (50 + Math.cos(a) * 11).toFixed(1);
      const iy = (50 + Math.sin(a) * 11).toFixed(1);
      spokes += `<line x1="${ix}" y1="${iy}" x2="${x}" y2="${y}" stroke="${strokeB}" stroke-width="0.85" stroke-opacity="0.72"/>`;
    }
  }

  // Star-polygon inner chord for ranks >= 5 or Royals/Ace
  let starPath = '';
  if (rank === 1 || rank >= 5) {
    const step = rank === 1 ? 3 : (nSides >= 7 ? 3 : 2);
    let d = '';
    for (let k = 0; k <= nSides; k++) {
      const idx = (k * step) % nSides;
      const a = (idx / nSides) * Math.PI * 2 - Math.PI / 2;
      const sx = (50 + Math.cos(a) * (rOuter * 0.86)).toFixed(1);
      const sy = (50 + Math.sin(a) * (rOuter * 0.86)).toFixed(1);
      d += (k === 0 ? 'M' : 'L') + `${sx},${sy} `;
    }
    starPath = `<path d="${d}Z" fill="none" stroke="${strokeA}" stroke-width="0.95" stroke-opacity="0.68"/>`;
  }

  // Royal / Ace / SSR crown accents
  const royalHalo = (rank === 1 || rank >= 11 || isSSR)
    ? `<circle cx="50" cy="50" r="42" fill="none" stroke="${strokeA}" stroke-width="1.1" stroke-dasharray="6 4" class="cyber-sigil-spin-rev"/>
       <polygon points="50,4 54,13 50,10 46,13" fill="${strokeA}"/>
       <polygon points="50,96 54,87 50,90 46,87" fill="${strokeA}"/>`
    : `<circle cx="50" cy="50" r="40" fill="none" stroke="${strokeB}" stroke-width="0.8" stroke-dasharray="3 5" stroke-opacity="0.6"/>`;

  return `<svg class="cyber-card-sigil-svg" viewBox="0 0 100 100" aria-hidden="true">
    ${royalHalo}
    <g class="cyber-sigil-spin">
      <circle cx="50" cy="50" r="${rInner}" fill="none" stroke="${strokeB}" stroke-width="0.9" stroke-opacity="0.78"/>
      ${nSides >= 3 ? `<polygon points="${polyPts.trim()}" fill="none" stroke="${strokeA}" stroke-width="1.25" stroke-linejoin="round"/>` : ''}
      ${starPath}
      ${spokes}
    </g>
    <circle cx="50" cy="50" r="11.5" fill="rgba(5, 9, 18, 0.76)" stroke="${strokeA}" stroke-width="1.2"/>
  </svg>`;
}

export function renderCyberCardMarkup(card, extraCls, label, animIdx = 0) {
  const st = SUIT_CYBER_THEME[card.suit] || SUIT_CYBER_THEME.S;
  const rk = RANK_LABELS[card.rank] || String(card.rank);
  const arc = RANK_ARCANA[card.rank] || RANK_ARCANA[9];
  const clsStr = String(extraCls || '');
  const isWin = clsStr.includes('win-hit');
  const isTarget = clsStr.includes('target-card');
  const starCount = isWin ? 5 : arc.stars;
  const isFiveStar = starCount >= 5 || isTarget;
  const starsStr = '★'.repeat(starCount);
  const hexSerial = `0x${st.code}·${card.rank.toString(16).toUpperCase().padStart(2, '0')}`;
  const delayMs = Math.max(0, animIdx * 185);
  const rarityClass = isWin ? 'rarity-ssr-win' : (isFiveStar ? 'rarity-5star' : 'rarity-4star');
  const sigilSvg = buildRankCyberSigilSvg(card.rank, card.suit, isWin);
  const safeLabel = escapeHtml(label || arc.title);

  return `<div class="flip-card cyber-gacha-card revealed ${st.red ? 'red' : ''} ${rarityClass} ${clsStr}"
    data-suit="${card.suit}" data-rank="${card.rank}"
    style="--suit-accent:${st.accent};--suit-accent2:${st.accent2};--suit-glow:${st.glow};--pull-delay:${delayMs}ms;--art-zoom:${arc.zoom};--art-x:${arc.posX}%;--art-y:${arc.posY}%;--art-hue:${arc.hue}deg;">
    <div class="cyber-card-beam-aura" aria-hidden="true"></div>
    <div class="cyber-incoming-back" aria-hidden="true"><img src="assets/cyber-card-back.webp" alt="" decoding="async" draggable="false" /></div>
    <div class="cyber-card-inner">
      <div class="cyber-card-art-wrap" aria-hidden="true">
        <img class="cyber-card-art-img" src="${st.art}" alt="" decoding="async" draggable="false" />
        <div class="cyber-card-art-vignette"></div>
        <div class="cyber-card-scanlines"></div>
      </div>
      <canvas class="cyber-card-vfx-canvas" width="184" height="276" aria-hidden="true"></canvas>
      <div class="cyber-card-holo-foil" aria-hidden="true"></div>
      <div class="cyber-card-prism-glare" aria-hidden="true"></div>
      <div class="cyber-card-frame-brackets" aria-hidden="true"></div>

      <div class="cyber-card-top-hud">
        <div class="cyber-rank-chip">
          <span class="cyber-rank-txt">${rk}</span>
          <span class="cyber-suit-glyph">${st.sym}</span>
        </div>
        <div class="cyber-meta-col">
          <span class="cyber-stars-pill">${starsStr}</span>
          <span class="cyber-hex-id mono">${hexSerial}</span>
        </div>
      </div>

      <div class="cyber-card-center-emblem">
        ${sigilSvg}
        <span class="cyber-center-suit">${st.sym}</span>
      </div>

      <div class="cyber-card-bottom-hud">
        <div class="cyber-arcana-name mono">${arc.title}</div>
        <div class="cyber-status-banner mono">
          <span class="cyber-status-pip"></span>
          <span>${safeLabel}</span>
        </div>
      </div>

      <div class="cyber-rank-mirror" aria-hidden="true">${rk}${st.sym}</div>
    </div>
  </div>`;
}

export function renderCyberFacedownMarkup(slotNum, isPrimaryTarget = false, isArmed = false) {
  const hexSlot = `WARP·0${slotNum}`;
  return `<div class="flip-card cyber-gacha-card facedown ${isPrimaryTarget ? 'primary-slot' : ''} ${isArmed ? 'is-armed' : ''}" data-slot="${slotNum}">
    <div class="cyber-card-inner">
      <div class="cyber-card-art-wrap" aria-hidden="true">
        <img class="cyber-card-art-img cyber-back-img" src="assets/cyber-card-back.webp" alt="" decoding="async" draggable="false" />
        <div class="cyber-card-art-vignette facedown-vig"></div>
        <div class="cyber-card-scanlines"></div>
      </div>
      <canvas class="cyber-card-vfx-canvas" width="184" height="276" aria-hidden="true"></canvas>
      <div class="cyber-card-holo-foil" aria-hidden="true"></div>
      <div class="cyber-facedown-reticle" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(94,252,232,0.48)" stroke-width="1" stroke-dasharray="5 4" class="cyber-sigil-spin"/>
          <circle cx="50" cy="50" r="24" fill="none" stroke="rgba(248,196,113,0.52)" stroke-width="0.9" stroke-dasharray="3 3" class="cyber-sigil-spin-rev"/>
        </svg>
      </div>
      <div class="cyber-facedown-hud">
        <span class="cyber-fd-top mono">${hexSlot}</span>
        <span class="cyber-fd-mid mono">${isPrimaryTarget ? 'TAP TO DEAL ✦' : (isArmed ? 'TAP TO FLIP ✦' : `CARD ${slotNum}`)}</span>
        <span class="cyber-fd-bot mono">${isPrimaryTarget ? 'DEALER SHOE' : (isArmed ? 'WAGER LOCKED' : 'PLACE SUIT BET')}</span>
      </div>
    </div>
  </div>`;
}

// ============================================================================
// Real-Time 60fps Honkai: Star Rail / Genshin Pull Stage VFX & Web Audio Engine
// ============================================================================
let _stageCanvas = null;
let _stageCtx = null;
let _rafId = 0;
let _lastTs = 0;

const _ambientStars = [];
const _meteors = [];
const _pillars = [];
const _rings = [];
const _shards = [];
const _flyingChips = [];
let _stageFlashAlpha = 0;
let _stageFlashColor = '255, 230, 140';
let _ssrBannerTimer = 0;

function ensureAmbientStars(w, h) {
  if (_ambientStars.length >= 56) return;
  _ambientStars.length = 0;
  const cols = ['#FDE68A', '#F8C471', '#34D399', '#5EFCE8', '#FBBF24'];
  for (let i = 0; i < 60; i++) {
    _ambientStars.push({
      x: Math.random() * Math.max(320, w),
      y: Math.random() * Math.max(260, h),
      z: 0.25 + Math.random() * 0.95,
      r: 0.9 + Math.random() * 2.4,
      col: cols[i % cols.length],
      phase: Math.random() * Math.PI * 2
    });
  }
}

export function spawnCasinoChipFountain(x, y, count = 26) {
  ensureCyberWarpLoop();
  const dims = resizeStageCanvas();
  const cx = typeof x === 'number' ? x : (dims ? dims.w * 0.5 : 420);
  const cy = typeof y === 'number' ? y : (dims ? dims.h * 0.52 : 260);
  const chipPalettes = [
    { body: '#D97706', rim: '#FDE047', inlay: '#FFFBEB' },
    { body: '#059669', rim: '#6EE7B7', inlay: '#ECFDF5' },
    { body: '#1E293B', rim: '#F8C471', inlay: '#FEF3C7' }
  ];
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.95;
    const spd = 190 + Math.random() * 270;
    const pal = chipPalettes[i % chipPalettes.length];
    _flyingChips.push({
      x: cx + (Math.random() - 0.5) * 34,
      y: cy + (Math.random() - 0.5) * 18,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 70,
      r: 9 + Math.random() * 4.5,
      spin: Math.random() * Math.PI * 2,
      vspin: (Math.random() - 0.5) * 13,
      tilt: Math.random() * Math.PI,
      vtilt: 6 + Math.random() * 8,
      pal,
      life: 1.0,
      bounced: false
    });
  }
}

function resizeStageCanvas() {
  if (!_stageCanvas) _stageCanvas = document.getElementById('cyberPullStageCanvas');
  if (!_stageCanvas) return false;
  const host = _stageCanvas.parentElement;
  if (!host) return false;
  const rect = host.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const tw = Math.round(rect.width * dpr);
  const th = Math.round(rect.height * dpr);
  if (_stageCanvas.width !== tw || _stageCanvas.height !== th) {
    _stageCanvas.width = tw;
    _stageCanvas.height = th;
  }
  _stageCtx = _stageCanvas.getContext('2d');
  if (_stageCtx) _stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ensureAmbientStars(rect.width, rect.height);
  return { w: rect.width, h: rect.height };
}

function spawnImpactExplosion(x, y, rarity) {
  const isSSR = rarity === 'ssr';
  const is5 = isSSR || rarity === '5star';
  const mainCol = isSSR ? '255, 224, 102' : (is5 ? '248, 196, 113' : '56, 189, 248');
  const secCol = isSSR ? '52, 211, 153' : (is5 ? '192, 132, 252' : '168, 85, 247');

  // Vertical Genshin/HSR Rarity Sky-Pillar
  _pillars.push({
    x,
    y,
    w: isSSR ? 118 : (is5 ? 86 : 64),
    col: mainCol,
    secCol,
    life: 1.0,
    decay: isSSR ? 0.92 : 1.35,
    isSSR
  });

  // Twin expanding shockwave rings
  _rings.push({ x, y, r: 8, maxR: isSSR ? 195 : 135, col: mainCol, life: 1.0, lw: isSSR ? 3.2 : 2.2 });
  if (is5) {
    _rings.push({ x, y, r: 4, maxR: isSSR ? 260 : 175, col: secCol, life: 0.92, lw: 1.8 });
  }

  // Shattered holographic prism shards
  const shardCount = isSSR ? 38 : (is5 ? 24 : 16);
  const pal = isSSR
    ? ['#FFE066', '#5EFCE8', '#34D399', '#FF6EC7', '#FFFFFF']
    : (is5 ? ['#F8C471', '#5EFCE8', '#C084FC', '#FFFFFF'] : ['#38BDF8', '#A855F7', '#5EFCE8', '#E2E8F0']);

  for (let i = 0; i < shardCount; i++) {
    const ang = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const spd = (isSSR ? 140 : 95) + Math.random() * (isSSR ? 230 : 155);
    _shards.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (30 + Math.random() * 55),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 9,
      len: (isSSR ? 7 : 5) + Math.random() * 9,
      wid: 2.2 + Math.random() * 3.5,
      col: pal[i % pal.length],
      life: 1.0,
      decay: (isSSR ? 0.85 : 1.2) + Math.random() * 0.4
    });
  }

  _stageFlashColor = mainCol;
  _stageFlashAlpha = Math.max(_stageFlashAlpha, isSSR ? 0.42 : (is5 ? 0.24 : 0.14));
}

function playGachaSound(kind, delaySec = 0) {
  try {
    const muteBtn = document.getElementById('audioMuteBtn');
    if (muteBtn && muteBtn.classList.contains('is-muted')) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window.__cyberPullAudioCtx) {
      window.__cyberPullAudioCtx = new AC();
    }
    const ctx = window.__cyberPullAudioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t0 = ctx.currentTime + Math.max(0, delaySec);

    if (kind === 'whoosh') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, t0);
      osc.frequency.exponentialRampToValueAtTime(240, t0 + 0.19);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.045, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.21);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    } else if (kind === 'impact4' || kind === 'impact5') {
      const notes = kind === 'impact5' ? [587.33, 880.0, 1174.66] : [523.25, 783.99];
      notes.forEach((hz, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, t0 + i * 0.028);
        g.gain.setValueAtTime(0.0001, t0 + i * 0.028);
        g.gain.linearRampToValueAtTime(0.052 / (1 + i * 0.35), t0 + i * 0.028 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.028 + 0.42);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0 + i * 0.028);
        osc.stop(t0 + i * 0.028 + 0.45);
      });
    } else if (kind === 'ssr') {
      // Honkai: Star Rail / Genshin 5-Star Golden Pull Fanfare Arpeggio
      const fanfare = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      fanfare.forEach((hz, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        const st = t0 + i * 0.052;
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.068, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.85);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.88);
      });
    }
  } catch (_) {}
}

function renderWarpStageFrame(ts) {
  const backdrop = document.getElementById('arenaBackdrop');
  const panelFlip = document.getElementById('arenaPanel-flip');
  const isVisible = backdrop && backdrop.classList.contains('open') && panelFlip && panelFlip.classList.contains('active');

  if (!isVisible) {
    _rafId = 0;
    return;
  }

  const dims = resizeStageCanvas();
  if (!dims || !_stageCtx) {
    _rafId = requestAnimationFrame(renderWarpStageFrame);
    return;
  }

  const dt = Math.min(0.05, _lastTs ? (ts - _lastTs) / 1000 : 0.016);
  _lastTs = ts;
  const { w, h } = dims;
  const ctx = _stageCtx;
  ctx.clearRect(0, 0, w, h);

  const tSec = ts * 0.001;

  // 1. Live VIP Casino Salon Overhead Chandelier Cones, Gold Table Arcs & Warm Bokeh
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.54;
  const swayX = Math.sin(tSec * 0.55) * 26;
  const spot = ctx.createRadialGradient(cx + swayX, h * 0.12, 10, cx, cy, Math.max(w, h) * 0.62);
  spot.addColorStop(0, 'rgba(253, 224, 138, 0.12)');
  spot.addColorStop(0.42, 'rgba(16, 185, 129, 0.08)');
  spot.addColorStop(1, 'rgba(2, 8, 12, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(248, 196, 113, 0.16)';
  ctx.lineWidth = 1.2;
  for (let r = 0; r < 2; r++) {
    const rx = Math.min(w * 0.44, 460) + r * 44;
    const ry = rx * 0.26;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 36, rx, ry, 0, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();
  }

  for (let i = 0; i < _ambientStars.length; i++) {
    const s = _ambientStars[i];
    s.x += Math.sin(tSec * 0.4 + s.phase) * dt * 8 * s.z;
    s.y -= dt * 7 * s.z;
    if (s.x < -12) s.x = w + 12;
    if (s.x > w + 12) s.x = -12;
    if (s.y < -12) s.y = h + 12;
    const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(tSec * 1.9 + s.phase));
    ctx.globalAlpha = tw * 0.55;
    ctx.fillStyle = s.col;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Vertical Rarity Light Pillars (Genshin / HSR Wish Beams)
  for (let i = _pillars.length - 1; i >= 0; i--) {
    const p = _pillars[i];
    p.life -= dt * p.decay;
    if (p.life <= 0) {
      _pillars.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const alpha = Math.pow(p.life, 1.35);
    const halfW = p.w * (0.55 + 0.45 * p.life);
    const g = ctx.createLinearGradient(p.x - halfW, 0, p.x + halfW, 0);
    g.addColorStop(0, `rgba(${p.col}, 0)`);
    g.addColorStop(0.28, `rgba(${p.secCol}, ${(alpha * 0.24).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(${p.col}, ${(alpha * (p.isSSR ? 0.72 : 0.48)).toFixed(3)})`);
    g.addColorStop(0.72, `rgba(${p.secCol}, ${(alpha * 0.24).toFixed(3)})`);
    g.addColorStop(1, `rgba(${p.col}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(p.x - halfW, 0, halfW * 2, h);

    // Razor core laser line
    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.82).toFixed(3)})`;
    ctx.fillRect(p.x - (p.isSSR ? 3.5 : 2), 0, p.isSSR ? 7 : 4, h);
    ctx.restore();
  }

  // 3. Incoming Genshin / HSR Shooting-Star Pull Meteors (wall-clock synced so slow GPUs never lag)
  const nowMs = performance.now();
  for (let i = _meteors.length - 1; i >= 0; i--) {
    const m = _meteors[i];
    const elapsed = (nowMs - m.bornMs) * 0.001;
    if (elapsed < m.delay) {
      continue;
    }
    if (!m.started) {
      m.started = true;
      playGachaSound('whoosh', 0);
    }
    m.prog = (elapsed - m.delay) / m.dur;
    const u = Math.min(1, Math.max(0, m.prog));
    // Ease-in acceleration into card slot
    const e = u * u * (2.2 - 1.2 * u);
    const curX = m.sx + (m.tx - m.sx) * e;
    const curY = m.sy + (m.ty - m.sy) * e;

    // Classic Genshin/HSR Gold-Flash Rarity Surge mid-flight!
    const goldMorph = m.rarity === 'ssr' ? Math.max(0, Math.min(1, (u - 0.28) / 0.25)) : (m.rarity === '5star' ? 0.8 : 0);
    const headCol = goldMorph > 0.5 ? '255, 226, 112' : '94, 252, 232';
    const tailCol = goldMorph > 0.5 ? '255, 110, 199' : '168, 85, 247';

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tailX = m.sx + (m.tx - m.sx) * Math.max(0, e - 0.34);
    const tailY = m.sy + (m.ty - m.sy) * Math.max(0, e - 0.34);
    const tg = ctx.createLinearGradient(tailX, tailY, curX, curY);
    tg.addColorStop(0, `rgba(${tailCol}, 0)`);
    tg.addColorStop(0.55, `rgba(${tailCol}, 0.55)`);
    tg.addColorStop(1, `rgba(${headCol}, 0.98)`);
    ctx.strokeStyle = tg;
    ctx.lineWidth = m.rarity === 'ssr' ? 6.5 : 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Glowing 4-point astral comet star head
    const starR = m.rarity === 'ssr' ? 22 : 15;
    const hg = ctx.createRadialGradient(curX, curY, 1, curX, curY, starR);
    hg.addColorStop(0, 'rgba(255, 255, 255, 1)');
    hg.addColorStop(0.35, `rgba(${headCol}, 0.92)`);
    hg.addColorStop(1, `rgba(${headCol}, 0)`);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(curX, curY, starR, 0, Math.PI * 2);
    ctx.fill();

    // Cross flare spikes on comet head
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(curX - starR * 1.25, curY);
    ctx.lineTo(curX + starR * 1.25, curY);
    ctx.moveTo(curX, curY - starR * 1.25);
    ctx.lineTo(curX, curY + starR * 1.25);
    ctx.stroke();
    ctx.restore();

    if (m.prog >= 1) {
      spawnImpactExplosion(m.tx, m.ty, m.rarity);
      playGachaSound(m.rarity === 'ssr' ? 'ssr' : (m.rarity === '5star' ? 'impact5' : 'impact4'), 0);
      if (typeof m.onImpact === 'function') m.onImpact();
      _meteors.splice(i, 1);
    }
  }

  // 4. Expanding Shockwave Rings
  for (let i = _rings.length - 1; i >= 0; i--) {
    const rg = _rings[i];
    rg.life -= dt * 1.85;
    if (rg.life <= 0) {
      _rings.splice(i, 1);
      continue;
    }
    rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 8.5);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${rg.col}, ${(rg.life * 0.82).toFixed(3)})`;
    ctx.lineWidth = rg.lw * rg.life;
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Holographic Crystal Shards
  for (let i = _shards.length - 1; i >= 0; i--) {
    const sh = _shards[i];
    sh.life -= dt * sh.decay;
    if (sh.life <= 0) {
      _shards.splice(i, 1);
      continue;
    }
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
    sh.vy += 180 * dt;
    sh.vx *= 0.97;
    sh.rot += sh.vrot * dt;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(sh.x, sh.y);
    ctx.rotate(sh.rot);
    ctx.globalAlpha = Math.max(0, sh.life);
    ctx.fillStyle = sh.col;
    ctx.beginPath();
    ctx.moveTo(0, -sh.len);
    ctx.lineTo(sh.wid, 0);
    ctx.lineTo(0, sh.len);
    ctx.lineTo(-sh.wid, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 6. 3D Spinning VIP Casino Chips Fountain (erupts across felt on Wins & Gold Jackpots)
  for (let i = _flyingChips.length - 1; i >= 0; i--) {
    const ch = _flyingChips[i];
    ch.life -= dt * 0.72;
    if (ch.life <= 0) {
      _flyingChips.splice(i, 1);
      continue;
    }
    ch.x += ch.vx * dt;
    ch.y += ch.vy * dt;
    ch.vy += 640 * dt;
    ch.spin += ch.vspin * dt;
    ch.tilt += ch.vtilt * dt;
    const floorY = h - 34;
    if (!ch.bounced && ch.y >= floorY && ch.vy > 0) {
      ch.bounced = true;
      ch.y = floorY;
      ch.vy *= -0.44;
      ch.vx *= 0.72;
    }
    const squash = Math.max(0.24, Math.abs(Math.cos(ch.tilt)));
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.spin);
    ctx.scale(1, squash);
    ctx.globalAlpha = Math.min(1, ch.life * 1.4);
    ctx.fillStyle = ch.pal.body;
    ctx.strokeStyle = ch.pal.rim;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, ch.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = ch.pal.inlay;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, ch.r * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Brief Stage Impact Flash Veil
  if (_stageFlashAlpha > 0.004) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${_stageFlashColor}, ${_stageFlashAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    _stageFlashAlpha *= Math.pow(0.06, dt);
  } else {
    _stageFlashAlpha = 0;
  }

  // 8. Live 60fps Per-Card Motion Graphics (Rising Plasma Embers, Laser Scan Sweep & Orbiting Energy Arcs)
  renderPerCardLiveMotion(tSec);

  _rafId = requestAnimationFrame(renderWarpStageFrame);
}

function renderPerCardLiveMotion(tSec) {
  const stageEl = document.getElementById('cardsStage');
  if (!stageEl || stageEl.closest('.hidden')) return;
  const canvases = stageEl.querySelectorAll('.cyber-card-vfx-canvas');
  for (let cIdx = 0; cIdx < canvases.length; cIdx++) {
    const cv = canvases[cIdx];
    const cCtx = cv.getContext('2d');
    if (!cCtx) continue;
    const W = cv.width || 184;
    const H = cv.height || 276;
    cCtx.clearRect(0, 0, W, H);

    const cardEl = cv.closest('.cyber-gacha-card');
    const suit = (cardEl && cardEl.getAttribute('data-suit')) || '';
    const isFacedown = cardEl && cardEl.classList.contains('facedown');
    const isArmed = cardEl && cardEl.classList.contains('is-armed');
    const isSSR = cardEl && cardEl.classList.contains('win-hit');
    const isTarget = cardEl && cardEl.classList.contains('target-card');
    const st = SUIT_CYBER_THEME[suit] || null;
    const rgb = isSSR
      ? [253, 224, 71]
      : (st ? st.trailRgb : (isArmed ? [94, 252, 232] : [56, 189, 248]));
    const phase = cIdx * 1.37;

    cCtx.save();
    cCtx.globalCompositeOperation = 'lighter';

    // A. Periodic Holographic Telemetry Laser Scan-Bar Sweeping Vertically
    const scanU = ((tSec * 0.42 + cIdx * 0.27) % 1.35) - 0.17;
    if (scanU >= -0.12 && scanU <= 1.12) {
      const sy = scanU * H;
      const sg = cCtx.createLinearGradient(0, sy - 24, 0, sy + 6);
      sg.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
      sg.addColorStop(0.78, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${isFacedown ? 0.16 : 0.26})`);
      sg.addColorStop(0.96, 'rgba(255, 255, 255, 0.55)');
      sg.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
      cCtx.fillStyle = sg;
      cCtx.fillRect(0, sy - 24, W, 30);
    }

    // B. Continuous Rising Cyber-Plasma Embers & Energy Streamers
    const emberCount = isSSR ? 18 : (isFacedown ? 9 : 14);
    for (let p = 0; p < emberCount; p++) {
      const seed = p * 19.73 + cIdx * 7.1;
      const spd = 0.22 + (p % 5) * 0.065;
      const prog = 1.0 - ((tSec * spd + seed * 0.13) % 1.0);
      const curl = Math.sin(prog * 7.5 + seed + tSec * 1.8) * 14;
      const px = ((seed * 37.0) % (W - 24)) + 12 + curl;
      const py = prog * (H + 16) - 8;
      const alpha = Math.sin(Math.min(1, Math.max(0, prog)) * Math.PI) * (isSSR ? 0.88 : 0.68);
      const rad = 1.2 + (p % 3) * 0.85;

      cCtx.fillStyle = p % 3 === 0
        ? `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`
        : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
      cCtx.beginPath();
      cCtx.arc(px, py, rad, 0, Math.PI * 2);
      cCtx.fill();

      // Vertical motion streak tail
      cCtx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 0.45).toFixed(3)})`;
      cCtx.lineWidth = rad * 0.8;
      cCtx.beginPath();
      cCtx.moveTo(px, py);
      cCtx.lineTo(px - curl * 0.18, py + 9 + (p % 3) * 4);
      cCtx.stroke();
    }

    // C. Orbiting Energy Nodes & Crackling Cyber-Lightning around Center Sigil
    const cx = W * 0.5;
    const cy = H * 0.5;
    const orbitR = isFacedown ? 36 : 42;
    const nodeCount = (isSSR || isTarget) ? 3 : 2;
    for (let n = 0; n < nodeCount; n++) {
      const ang = tSec * (1.85 + n * 0.4) * (n % 2 === 0 ? 1 : -1) + phase + n * 2.1;
      const nx = cx + Math.cos(ang) * orbitR;
      const ny = cy + Math.sin(ang) * orbitR * 0.88;

      // Glowing comet arc tail
      cCtx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.52)`;
      cCtx.lineWidth = 1.6;
      cCtx.beginPath();
      for (let t = 0; t <= 6; t++) {
        const ta = ang - (t * 0.11 * (n % 2 === 0 ? 1 : -1));
        const tx = cx + Math.cos(ta) * orbitR;
        const ty = cy + Math.sin(ta) * orbitR * 0.88;
        if (t === 0) cCtx.moveTo(tx, ty);
        else cCtx.lineTo(tx, ty);
      }
      cCtx.stroke();

      cCtx.fillStyle = '#FFFFFF';
      cCtx.beginPath();
      cCtx.arc(nx, ny, 2.1, 0, Math.PI * 2);
      cCtx.fill();
    }

    // D. Animated Corner Circuit Pulse Bars
    const pulseW = 18 + 14 * (0.5 + 0.5 * Math.sin(tSec * 3.4 + phase));
    cCtx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.55)`;
    cCtx.fillRect(10, 44, pulseW, 1.5);
    cCtx.fillRect(W - 10 - pulseW, H - 52, pulseW, 1.5);

    cCtx.restore();
  }
}

export function ensureCyberWarpLoop() {
  if (!_rafId) {
    _lastTs = 0;
    _rafId = requestAnimationFrame(renderWarpStageFrame);
  }
}

export function hideCyberSsrBanner() {
  const banner = document.getElementById('cyberSsrBanner');
  if (banner) banner.classList.remove('visible');
  if (_ssrBannerTimer) {
    clearTimeout(_ssrBannerTimer);
    _ssrBannerTimer = 0;
  }
}

export function triggerSuitLockPulse(suitKey, selectedCount) {
  ensureCyberWarpLoop();
  playCasinoTableSound('chip', selectedCount);
  document.querySelectorAll('#cardsStage .cyber-gacha-card.facedown').forEach((el, idx) => {
    const armed = selectedCount > 0;
    el.classList.toggle('is-armed', armed);
    const mid = el.querySelector('.cyber-fd-mid');
    const bot = el.querySelector('.cyber-fd-bot');
    const slotN = el.getAttribute('data-slot') || (idx + 2);
    if (mid) mid.textContent = armed ? 'TAP TO FLIP ✦' : `CARD ${slotN}`;
    if (bot) bot.textContent = armed ? 'WAGER LOCKED' : 'PLACE SUIT BET';
  });

  const dims = resizeStageCanvas();
  const st = SUIT_CYBER_THEME[suitKey];
  if (dims && st && selectedCount > 0) {
    _rings.push({
      x: dims.w * 0.5,
      y: dims.h * 0.52,
      r: 18,
      maxR: Math.min(dims.w * 0.44, 290),
      col: st.trailRgb.join(', '),
      life: 0.78,
      lw: 2.2
    });
  }
}

// Fires Honkai: Star Rail / Genshin meteor pull comets into specific card indices inside #cardsStage
export function triggerCyberWarpPull(slotIndices, isOverallWin = false, winRankLabel = '') {
  ensureCyberWarpLoop();
  hideCyberSsrBanner();
  const stageEl = document.getElementById('cardsStage');
  const canvasEl = document.getElementById('cyberPullStageCanvas');
  if (!stageEl || !canvasEl || !canvasEl.parentElement) return;

  const hostRect = canvasEl.parentElement.getBoundingClientRect();
  const cards = stageEl.querySelectorAll('.cyber-gacha-card');
  if (!cards.length) return;
  const bornMs = performance.now();

  slotIndices.forEach((cardIdx, seqIdx) => {
    const cardEl = cards[cardIdx];
    if (!cardEl) return;
    const cRect = cardEl.getBoundingClientRect();
    const tx = (cRect.left - hostRect.left) + cRect.width * 0.5;
    const ty = (cRect.top - hostRect.top) + cRect.height * 0.5;
    const sx = Math.max(42, hostRect.width * 0.12);
    const sy = Math.max(60, ty - 140);

    const isSSR = cardEl.classList.contains('win-hit');
    const is5 = isSSR || cardEl.classList.contains('rarity-5star') || cardEl.classList.contains('target-card');
    const rarity = isSSR ? 'ssr' : (is5 ? '5star' : '4star');
    const delaySec = seqIdx * 0.29;
    const durSec = 0.19;
    let detonated = false;

    setTimeout(() => playCasinoTableSound('cardSlide', seqIdx), Math.round(delaySec * 1000));

    const detonateCard = () => {
      if (detonated) return;
      detonated = true;
      cardEl.classList.remove('warp-incoming');
      cardEl.classList.add('warp-detonated');
      if (isSSR) {
        spawnCasinoChipFountain(tx, ty, 32);
        if (typeof window.__fireArenaWinSparks === 'function') {
          const freshRect = cardEl.getBoundingClientRect();
          window.__fireArenaWinSparks(
            freshRect.left + freshRect.width * 0.5,
            freshRect.top + freshRect.height * 0.45,
            64
          );
        }
      }
    };

    cardEl.classList.add('warp-incoming');
    setTimeout(detonateCard, Math.round((delaySec + durSec + 0.06) * 1000));

    _meteors.push({
      sx,
      sy,
      tx,
      ty,
      bornMs,
      delay: delaySec,
      dur: durSec,
      prog: 0,
      started: false,
      rarity,
      onImpact: detonateCard
    });
  });

  if (isOverallWin) {
    const banner = document.getElementById('cyberSsrBanner');
    const txt = document.getElementById('cyberSsrBannerTxt');
    const totalDelayMs = Math.max(180, (slotIndices.length - 1) * 165 + 185);
    _ssrBannerTimer = setTimeout(() => {
      if (txt) txt.textContent = `WARP RESONANCE // RANK ${winRankLabel} MATCHED`;
      if (banner) banner.classList.add('visible');
    }, totalDelayMs);
  }
}

// Bind 60fps interactive 3D Light-Cone holographic tilt & foil tracking once
export function initCyberWarpCardsInteraction() {
  const stageEl = document.getElementById('cardsStage');
  if (!stageEl || stageEl.__cyberTiltBound) return;
  stageEl.__cyberTiltBound = true;

  const handlePointer = (ev) => {
    const card = ev.target && ev.target.closest ? ev.target.closest('.cyber-gacha-card') : null;
    if (!card) return;
    const r = card.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const nx = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    const ny = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
    const ry = ((nx - 0.5) * 22).toFixed(2);
    const rx = ((0.5 - ny) * 18).toFixed(2);
    card.style.setProperty('--card-rx', `${rx}deg`);
    card.style.setProperty('--card-ry', `${ry}deg`);
    card.style.setProperty('--holo-x', `${(nx * 100).toFixed(1)}%`);
    card.style.setProperty('--holo-y', `${(ny * 100).toFixed(1)}%`);
    card.classList.add('is-tilting');
  };

  const resetCard = (ev) => {
    const card = ev.target && ev.target.closest ? ev.target.closest('.cyber-gacha-card') : null;
    if (!card) return;
    card.style.setProperty('--card-rx', '0deg');
    card.style.setProperty('--card-ry', '0deg');
    card.classList.remove('is-tilting');
  };

  stageEl.addEventListener('click', (ev) => {
    if (!ev || ev.isTrusted === false) return;
    const card = ev.target && ev.target.closest ? ev.target.closest('.cyber-gacha-card') : null;
    if (!card) return;
    const deal1Btn = document.getElementById('dealCard1Btn');
    const flipBtn = document.getElementById('flipRestBtn');
    const resetBtn = document.getElementById('resetFlipBtn');
    const actions = window.__heroCasinoTableActions;
    if (card.classList.contains('primary-slot') && deal1Btn && !deal1Btn.disabled) {
      if (actions && typeof actions.dealCard1 === 'function') actions.dealCard1(ev);
      else deal1Btn.click();
    } else if (card.classList.contains('facedown') && flipBtn && !flipBtn.disabled) {
      if (actions && typeof actions.flipRemaining === 'function') actions.flipRemaining(ev);
      else flipBtn.click();
    } else if (deal1Btn && deal1Btn.disabled && flipBtn && flipBtn.disabled && resetBtn) {
      if (actions && typeof actions.resetDeck === 'function') actions.resetDeck(ev);
      else resetBtn.click();
    }
  });

  stageEl.addEventListener('pointermove', handlePointer, { passive: true });
  stageEl.addEventListener('pointerout', (ev) => {
    const card = ev.target && ev.target.closest ? ev.target.closest('.cyber-gacha-card') : null;
    if (card && (!ev.relatedTarget || !card.contains(ev.relatedTarget))) {
      resetCard(ev);
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    const backdrop = document.getElementById('arenaBackdrop');
    if (backdrop && backdrop.classList.contains('open')) resizeStageCanvas();
  }, { passive: true });
}
