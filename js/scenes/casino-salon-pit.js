// heroin.digital v64.0 - Live VIP High-Roller Casino Salon Environment, Tactile Chip Bankroll & Dealer Table Acoustics
// Powers:
//   - Live Salon Pit Telemetry (Table 01 Live Dealer Status, Macau/Vegas Electronic Bead-Road History, Hot Streak Counter)
//   - Complimentary $10,000 Free-Play VIP Ceramic Chip Stack ($100 / $500 / $1,000 / $2,500 / MAX + Instant Rebuy & Animated Odometer)
//   - Tactile Web Audio Casino Table Acoustics: Clay-Ceramic Chip Clink, Brass Card-Shoe Riffle & Felt Snap, Anticipation Tension & Jackpot Bell
//   - Optional Toggleable Procedural VIP Casino Salon Lounge Ambience (soft distant chip clinks + warm velvet lounge pad)

let _casCtx = null;
let _cardNoiseBuf = null;
let _ambienceActive = false;
let _ambienceTimer = 0;
let _ambiencePadNodes = null;

let _chipBalance = 10000;
let _displayedBalance = 10000;
let _currentWager = 500;
let _winStreak = 0;
let _handsPlayed = 0;
let _odoRaf = 0;
const _beadHistory = []; // { label, kind: 'win' | 'gold' | 'jebait' | 'miss' | 'quote', col }

const PIT_DEALER_CALLS = [
  'DEALER: Fresh 52-card shoe cut & verified. Place your suit wagers.',
  'PIT BOSS: Table 01 VIP High-Roller limit open. 8.5-to-1 payout on Card Draw matches.',
  'SALON FEED: Neo-Tech MK-I through MK-V Jackpot Vaults calibrated & online.',
  'DEALER: Cards speak on the emerald felt. Tap Card 1 or Deal to open the hand.'
];

function getCasinoAudio() {
  const muteBtn = document.getElementById('audioMuteBtn');
  if (muteBtn && muteBtn.classList.contains('is-muted')) return null;
  const volEl = document.getElementById('volumeSlider');
  const volPct = volEl ? Number(volEl.value || 65) : 65;
  if (volPct <= 1) return null;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!_casCtx) {
    _casCtx = new AC();
  }
  if (_casCtx.state === 'suspended') {
    _casCtx.resume().catch(() => {});
  }
  if (!_cardNoiseBuf) {
    const sr = _casCtx.sampleRate;
    _cardNoiseBuf = _casCtx.createBuffer(1, Math.floor(sr * 0.25), sr);
    const ch = _cardNoiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1);
    }
  }
  const scale = Math.max(0.14, Math.min(1.0, volPct / 100));
  return { ctx: _casCtx, scale };
}

// Authentic Synthesized Casino Table Sound Effects (Clay Chips, Brass Card Shoe Slide/Snap, Jackpot Bell)
export function playCasinoTableSound(type, pitchStep = 0) {
  try {
    const au = getCasinoAudio();
    if (!au) return;
    const { ctx, scale } = au;
    const t0 = ctx.currentTime + 0.002;

    if (type === 'chip') {
      // Heavy 14g clay-ceramic casino chip stack clink (dual inharmonic ceramic partials + felt impact)
      const freqs = [2480 + pitchStep * 110, 3890 + pitchStep * 140, 5640];
      freqs.forEach((hz, idx) => {
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, t0 + idx * 0.003);
        osc.frequency.exponentialRampToValueAtTime(hz * 0.92, t0 + 0.045);

        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(hz, t0);
        bp.Q.value = 9.5;

        const amp = (idx === 0 ? 0.11 : (idx === 1 ? 0.085 : 0.045)) * scale;
        g.gain.setValueAtTime(0.0001, t0 + idx * 0.003);
        g.gain.linearRampToValueAtTime(amp, t0 + idx * 0.003 + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.052);

        osc.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        osc.start(t0 + idx * 0.003);
        osc.stop(t0 + 0.058);
      });

      // Second micro-rebound clack 26ms later (like one chip settling onto a stack)
      const reb = ctx.createOscillator();
      const rg = ctx.createGain();
      reb.type = 'sine';
      reb.frequency.setValueAtTime(3980, t0 + 0.026);
      rg.gain.setValueAtTime(0.0001, t0 + 0.026);
      rg.gain.linearRampToValueAtTime(0.038 * scale, t0 + 0.028);
      rg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.058);
      reb.connect(rg);
      rg.connect(ctx.destination);
      reb.start(t0 + 0.026);
      reb.stop(t0 + 0.062);
    } else if (type === 'cardSlide') {
      // Crisp playing-card slide from brass dealer shoe + snap onto micro-suede emerald felt
      if (_cardNoiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = _cardNoiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2900 + pitchStep * 260, t0);
        bp.frequency.exponentialRampToValueAtTime(1350, t0 + 0.075);
        bp.Q.value = 1.9;

        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t0);
        ng.gain.linearRampToValueAtTime(0.095 * scale, t0 + 0.012);
        ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);

        src.connect(bp);
        bp.connect(ng);
        ng.connect(ctx.destination);
        src.start(t0);
        src.stop(t0 + 0.09);
      }

      // Card edge snap & felt thump at t0 + 58ms
      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(195 + pitchStep * 22, t0 + 0.052);
      thump.frequency.exponentialRampToValueAtTime(58, t0 + 0.115);
      tg.gain.setValueAtTime(0.0001, t0 + 0.052);
      tg.gain.linearRampToValueAtTime(0.11 * scale, t0 + 0.056);
      tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      thump.connect(tg);
      tg.connect(ctx.destination);
      thump.start(t0 + 0.052);
      thump.stop(t0 + 0.125);
    } else if (type === 'shuffle') {
      // Rapid 6-card casino riffle-shuffle cascade
      for (let i = 0; i < 6; i++) {
        setTimeout(() => playCasinoTableSound('cardSlide', i * 0.5), i * 34);
      }
    } else if (type === 'jackpot') {
      // Luxury VIP Salon Jackpot Chime + Cascading Chip Shower
      const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      chord.forEach((hz, i) => {
        const st = t0 + i * 0.048;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, st);
        og.gain.setValueAtTime(0.0001, st);
        og.gain.linearRampToValueAtTime(0.082 * scale, st + 0.012);
        og.gain.exponentialRampToValueAtTime(0.0001, st + 0.92);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.95);
      });
      for (let c = 0; c < 5; c++) {
        setTimeout(() => playCasinoTableSound('chip', c), 95 + c * 68);
      }
    }
  } catch (_) {}
}

// Optional Procedural VIP Casino Salon Lounge Ambience (Warm Velvet Pad + Occasional Distant Chip Clinks)
function startSalonAmbience() {
  const au = getCasinoAudio();
  if (!au) return false;
  const { ctx, scale } = au;
  stopSalonAmbience();
  _ambienceActive = true;

  // Ultra-gentle warm F#m9 velvet lounge chord bed
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.018 * scale, ctx.currentTime + 1.2);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  lp.connect(master);
  master.connect(ctx.destination);

  const oscs = [184.99, 220.0, 277.18, 329.63].map(hz => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = hz;
    o.connect(lp);
    o.start();
    return o;
  });
  _ambiencePadNodes = { oscs, master };

  const scheduleAmbientDetail = () => {
    if (!_ambienceActive) return;
    const backdrop = document.getElementById('arenaBackdrop');
    if (backdrop && backdrop.classList.contains('open')) {
      // Soft distant salon chip clink at low gain
      const auNow = getCasinoAudio();
      if (auNow) {
        const c = auNow.ctx;
        const t = c.currentTime + 0.02;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2950 + Math.random() * 900, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.014 * auNow.scale, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.06);
      }
    }
    _ambienceTimer = window.setTimeout(scheduleAmbientDetail, 2400 + Math.random() * 3400);
  };
  _ambienceTimer = window.setTimeout(scheduleAmbientDetail, 1400);
  return true;
}

export function stopSalonAmbience() {
  _ambienceActive = false;
  if (_ambienceTimer) {
    clearTimeout(_ambienceTimer);
    _ambienceTimer = 0;
  }
  if (_ambiencePadNodes) {
    try {
      const { oscs, master } = _ambiencePadNodes;
      if (_casCtx) {
        master.gain.setTargetAtTime(0.0001, _casCtx.currentTime, 0.15);
      }
      setTimeout(() => {
        oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (_) {} });
        try { master.disconnect(); } catch (_) {}
      }, 260);
    } catch (_) {}
    _ambiencePadNodes = null;
  }
}

function formatChips(n) {
  return '$' + Math.max(0, Math.round(n)).toLocaleString('en-US');
}

function animateChipOdometer() {
  if (_odoRaf) cancelAnimationFrame(_odoRaf);
  const el = document.getElementById('casinoBankrollVal');
  if (!el) {
    _displayedBalance = _chipBalance;
    return;
  }
  const step = () => {
    const diff = _chipBalance - _displayedBalance;
    if (Math.abs(diff) < 1.5) {
      _displayedBalance = _chipBalance;
      el.textContent = formatChips(_displayedBalance);
      _odoRaf = 0;
      return;
    }
    _displayedBalance += diff * 0.22;
    el.textContent = formatChips(_displayedBalance);
    _odoRaf = requestAnimationFrame(step);
  };
  _odoRaf = requestAnimationFrame(step);
}

function flashChipDeltaBadge(delta, customLabel = '') {
  const pop = document.getElementById('casinoPayoutToast');
  if (!pop) return;
  pop.classList.remove('show', 'is-win', 'is-loss');
  void pop.offsetWidth;
  if (delta > 0) {
    pop.textContent = customLabel || `+${formatChips(delta)} SALON PAYOUT!`;
    pop.classList.add('show', 'is-win');
  } else if (delta < 0) {
    pop.textContent = customLabel || `${formatChips(delta)} WAGER`;
    pop.classList.add('show', 'is-loss');
  }
}

export function getActiveSalonWager() {
  return Math.min(_chipBalance, Math.max(100, _currentWager));
}

// Called when a Free-Play 52-Card Draw or Bonus Case Unbox begins
export function placeFreePlaySalonWager(isOfficialTicket = false) {
  if (isOfficialTicket) {
    syncCasinoPitHud(true);
    return 0;
  }
  if (_chipBalance < 100) {
    _chipBalance = 10000;
  }
  const wager = Math.min(_chipBalance, Math.max(100, _currentWager));
  _chipBalance -= wager;
  _handsPlayed += 1;
  animateChipOdometer();
  syncCasinoPitHud(false);
  return wager;
}

// Called when a 52-Card Draw or Bonus Case Unbox resolves
export function settleSalonOutcome({
  wager = 0,
  won = false,
  multiplier = 8.5,
  beadLabel = 'DRAW',
  beadKind = 'miss',
  dealerCall = '',
  isOfficialTicket = false
}) {
  if (!isOfficialTicket && wager > 0) {
    if (won) {
      const payout = Math.round(wager * multiplier);
      _chipBalance += payout;
      animateChipOdometer();
      flashChipDeltaBadge(payout, `+${formatChips(payout)} (${multiplier}× WIN!)`);
    } else if (_chipBalance < 100) {
      // Complimentary VIP house reload so the fun never stalls
      setTimeout(() => {
        if (_chipBalance < 100) {
          _chipBalance = 10000;
          animateChipOdometer();
          flashChipDeltaBadge(10000, '+$10,000 VIP HOUSE RELOAD');
          syncCasinoPitHud(false);
        }
      }, 900);
    }
  }

  if (won) {
    _winStreak += 1;
    playCasinoTableSound('jackpot');
  } else {
    _winStreak = 0;
  }

  _beadHistory.unshift({
    label: beadLabel,
    kind: beadKind
  });
  if (_beadHistory.length > 14) _beadHistory.pop();

  const callEl = document.getElementById('casinoDealerCallTxt');
  if (callEl && dealerCall) {
    callEl.textContent = dealerCall;
  }

  renderBeadRoad();
  syncCasinoPitHud(isOfficialTicket);
}

function renderBeadRoad() {
  const wrap = document.getElementById('casinoBeadRoad');
  if (!wrap) return;
  if (!_beadHistory.length) {
    wrap.innerHTML = `<span class="casino-bead-placeholder mono">LIVE SCOREBOARD // PLAY A HAND OR UNBOX A VAULT TO LOG TABLE HISTORY</span>`;
    return;
  }
  wrap.innerHTML = _beadHistory.map(b => (
    `<span class="casino-bead bead-${b.kind} mono">${b.label}</span>`
  )).join('');
}

export function syncCasinoPitHud(isOfficialTicket = false) {
  const bankEl = document.getElementById('casinoBankrollVal');
  if (bankEl && !_odoRaf) {
    bankEl.textContent = isOfficialTicket ? 'VERIFIED TICKET' : formatChips(_chipBalance);
  }
  const streakEl = document.getElementById('casinoStreakPill');
  if (streakEl) {
    streakEl.textContent = _winStreak > 0 ? `🔥 HOT STREAK: ${_winStreak}` : `HANDS: ${_handsPlayed}`;
    streakEl.classList.toggle('is-hot', _winStreak > 0);
  }
  document.querySelectorAll('#casinoChipSelector .casino-chip-token').forEach(btn => {
    const val = btn.getAttribute('data-chip');
    const numVal = val === 'max' ? _chipBalance : Number(val);
    const active = !isOfficialTicket && (
      (val === 'max' && _currentWager >= _chipBalance && _chipBalance > 2500) ||
      (val !== 'max' && _currentWager === numVal)
    );
    btn.classList.toggle('active', active);
    btn.disabled = isOfficialTicket;
  });
}

export function initCasinoSalonPit() {
  const hud = document.getElementById('casinoLivePitHud');
  if (!hud || hud.__pitWired) return;
  hud.__pitWired = true;

  renderBeadRoad();
  syncCasinoPitHud(false);

  // Live Salon Clock
  const clockEl = document.getElementById('casinoPitClock');
  const updateClock = () => {
    if (!clockEl) return;
    const d = new Date();
    clockEl.textContent = d.toLocaleTimeString('en-US', { hour12: false });
  };
  updateClock();
  setInterval(() => {
    const backdrop = document.getElementById('arenaBackdrop');
    if (backdrop && backdrop.classList.contains('open')) updateClock();
  }, 1000);

  // Rotating Pit Boss / Live Dealer Telemetry Calls when idle
  let callIdx = 0;
  setInterval(() => {
    const backdrop = document.getElementById('arenaBackdrop');
    if (!backdrop || !backdrop.classList.contains('open')) return;
    const callEl = document.getElementById('casinoDealerCallTxt');
    if (callEl && document.hidden === false) {
      callIdx = (callIdx + 1) % PIT_DEALER_CALLS.length;
      callEl.textContent = PIT_DEALER_CALLS[callIdx];
    }
  }, 9500);

  // Ceramic Chip Denominations
  document.querySelectorAll('#casinoChipSelector .casino-chip-token').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const raw = btn.getAttribute('data-chip');
      if (raw === 'max') {
        _currentWager = Math.max(100, _chipBalance);
      } else {
        _currentWager = Number(raw) || 500;
      }
      playCasinoTableSound('chip', idx);
      syncCasinoPitHud(false);
    });
  });

  // Complimentary VIP Rebuy Button
  const rebuyBtn = document.getElementById('casinoRebuyBtn');
  if (rebuyBtn) {
    rebuyBtn.addEventListener('click', () => {
      _chipBalance = Math.max(_chipBalance + 10000, 10000);
      playCasinoTableSound('chip', 3);
      setTimeout(() => playCasinoTableSound('chip', 5), 65);
      animateChipOdometer();
      flashChipDeltaBadge(10000, '+$10,000 VIP SALON MARKER');
      syncCasinoPitHud(false);
    });
  }

  // Toggleable Live VIP Salon Lounge Ambience
  const ambBtn = document.getElementById('casinoAmbienceBtn');
  if (ambBtn) {
    ambBtn.addEventListener('click', () => {
      if (_ambienceActive) {
        stopSalonAmbience();
        ambBtn.classList.remove('active');
        ambBtn.textContent = '🔈 SALON AMBIENCE: OFF';
      } else {
        const ok = startSalonAmbience();
        if (ok) {
          ambBtn.classList.add('active');
          ambBtn.textContent = '🔊 SALON AMBIENCE: LIVE';
          playCasinoTableSound('chip', 2);
        }
      }
    });
  }
}
