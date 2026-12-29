// heroin.digital v62.0 - Bonus Draw: Neo-Tech Vault Case-Opening & Rockefeller "Titan" Archive Engine
// Features:
//   - 5 Selectable Neo-Tech Vault Cases calibrated across CS2 Knife/Glove Gold odds (0.01% Well-Worn -> 1.00% Factory New)
//   - Cryptographic Fisher-Yates shuffle bag of 32 verified quotes & excerpts from Ron Chernow's "Titan: The Life of John D. Rockefeller, Sr."
//   - Smooth 60fps inertial horizontal case-opening conveyor reel with sub-slot landing suspense & Turbo mode
//   - Original Web Audio Neo-Tech Mechatronic sound synthesis (ceramic-magnetic micro-detent ticks, staggered solenoid bolts, pneumatic vent & Gold reactor breach)

const TITAN_QUOTES = [
  {
    id: 'TITAN-01',
    era: 'CLEVELAND LEDGERS · 1855',
    quote: 'Success comes from keeping the ears open and the mouth closed.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-02',
    era: 'EARLY BOOKKEEPING · CH. 3',
    quote: 'A man of words and not of deeds is like a garden full of weeds.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-03',
    era: 'STRATEGIC FORMULA · CH. 7',
    quote: 'Daring in design, cautious in execution: it was a formula he made his own throughout his career.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-04',
    era: 'EXECUTIVE TALENT · STANDARD OIL',
    quote: 'The ability to deal with people is as purchasable a commodity as sugar or coffee, and I pay more for that ability than for any other under the sun.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-05',
    era: 'DOCTRINE OF FOCUS · CH. 10',
    quote: 'Do not many of us who fail to achieve big things fail because we lack concentration: the art of concentrating the mind on the thing to be done at the proper time and to the exclusion of everything else?',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-06',
    era: 'CAPITAL DISCIPLINE · CH. 4',
    quote: 'The impression was gaining ground with me that it was a good thing to let the money be my slave and not make myself a slave to money.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-07',
    era: 'FIRST JOB SEARCH · 1855',
    quote: 'I was working every day at my business - the business of looking for work. I put in my full time at this every day.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-08',
    era: 'SELF-MASTERY · P. 109',
    quote: 'I trained myself in the school of self-control and self-denial. It was hard on me, but I would rather be my own tyrant than have someone else tyrannize me.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-09',
    era: 'APPRENTICESHIP · CH. 3',
    quote: 'Oh how blessed the young men are who have to struggle for a foundation and a beginning in life. I shall never cease to be grateful for the three and a half years of apprenticeship and the difficulties to be overcome, all the way along.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-10',
    era: 'DEEDS OVER CREED · CH. 8',
    quote: 'A life, not a creed, would be its test; what a man does, not what he professes; what he is, not what he has.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-11',
    era: 'LEDGER AUSTERITY · CH. 2',
    quote: 'Willful waste makes woeful want.',
    context: 'Household maxim recorded in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-12',
    era: 'ATTENTION TO DETAIL · CH. 15',
    quote: "I don't care about the boy giving his money in that way. I want him to give it. But I also want him to learn the lesson of being careful of the little things.",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-13',
    era: 'COMPOSURE UNDER FIRE · P. 87',
    quote: 'Even as a young man, Rockefeller was extremely composed in a crisis. In this respect, he was a natural leader: the more agitated others became, the calmer he grew.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-14',
    era: 'REFINERY BUYOUT · P. 86',
    quote: 'He slowly and secretly laid the groundwork, then moved with electrifying speed to throw his adversaries off balance.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-15',
    era: 'INDEPENDENCE · P. 88',
    quote: 'Having emerged as his own boss, he would never again feel his advancement blocked by shortsighted, mediocre men.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-16',
    era: 'FIRST-PRINCIPLES INDUSTRY · P. 100',
    quote: "As a self-made man in a new industry, Rockefeller wasn't stultified by precedent or tradition, which made it easier for him to innovate.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-17',
    era: 'RAILROAD NEGOTIATIONS · P. 137',
    quote: "One of Rockefeller's strengths in bargaining situations was that he figured out what he wanted and what the other party wanted and then crafted mutually advantageous terms.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-18',
    era: 'OPERATIONAL SILENCE · CH. 7',
    quote: 'Rockefeller equated silence with strength: weak men had loose tongues and blabbed to reporters, while prudent businessmen kept their own counsel.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-19',
    era: 'MENTAL CLARITY · P. 29',
    quote: "Rockefeller drew strength by simplifying reality and strongly believed that excessive reflection upon unpleasant but unalterable events only weakened one's resolve in the face of enemies.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-20',
    era: 'INDUSTRY CONSOLIDATION · CH. 9',
    quote: "As a matter of fact, we were all in a sinking ship, if existing cut-throat competition continued, and we were trying to build a lifeboat to carry us all to the shore. You don't have to threaten men to get them to leave a sinking ship in a lifeboat.",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-21',
    era: 'EXECUTIVE COMMITTEE · P. 224',
    quote: 'As the organization grew, he continued to operate by consensus, taking no major initiative opposed by board members. Because all ideas had to meet the supreme test of unanimous approval among strong-minded men, Standard Oil made few major missteps.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-22',
    era: 'DELEGATION AT SCALE · P. 223',
    quote: 'Rockefeller was quick to delegate authority and presided lightly, genially, over his empire, exerting his will in unseen ways.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-23',
    era: 'BOARDROOM COHESION · P. 224',
    quote: "He liked to canvass everyone's opinion before expressing his own and then often crafted a compromise to maintain cohesion.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-24',
    era: 'INTERNAL COMPETITION · P. 229',
    quote: 'The point is vitally important, for monopolies, spared the rod of competition, can easily lapse into sluggish giants.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-25',
    era: 'UNDEVIATING EXECUTION · P. 230',
    quote: 'He believed there was a time to think and then a time to act. Once he had made up his mind, he was like a projectile that, once launched, could never be stopped, never recalled, never diverted.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-26',
    era: 'STRATEGIC RESERVE · P. 241',
    quote: 'He preferred to remain slightly detached and subtly enigmatic, never telegraphing his plans too far in advance.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-27',
    era: 'MATCHING INCENTIVES · P. 241',
    quote: 'In a delicate balancing act, Rockefeller gave enough to get projects under way, yet not so much as to obviate future fund-raising.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-28',
    era: 'CALCULATED PATIENCE · CH. 16',
    quote: "I'll move just as soon as I get it figured out. You don't think I'm playing to get beaten, do you?",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-29',
    era: 'CREDIT & REPUTATION · CH. 4',
    quote: "The idea of a young man like you, just getting a start in life, owning an interest in a yacht! You're injuring your credit at the banks - your credit and mine.",
    context: 'John D. Rockefeller, Sr. to George Gardner, in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-30',
    era: 'STEWARDSHIP & GRACE · CH. 5',
    quote: "If those who 'gain all they can' and 'save all they can,' will likewise 'give all they can,' then the more they will grow in grace.",
    context: 'Wesleyan stewardship maxim cited in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-31',
    era: 'DUTY OF THRIFT · CH. 25',
    quote: "Be careful, boys, and then you'll always be able to help unfortunate people. That is your duty, and you must never forget it.",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-32',
    era: 'ROCKEFELLER INSTITUTE · CH. 24',
    quote: 'There is no limit to the development of medical work.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  }
];

// 5 Selectable Neo-Tech Chest Calibrations spanning 0.01% (Well-Worn) -> 1.00% (Factory New)
const NEOTECH_CASES = [
  {
    key: 'ww',
    code: 'MK-I',
    name: 'WELL-WORN RELIC',
    wearLabel: 'Well-Worn',
    oddsPct: 0.01,
    basisPts: 1, // out of 10,000
    ratioTxt: '1 in 10,000',
    floatMin: 0.3800,
    floatMax: 0.4500,
    accent: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.55)',
    hueDeg: -18,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Well-Worn)'
  },
  {
    key: 'ft',
    code: 'MK-II',
    name: 'FIELD-TESTED OPS',
    wearLabel: 'Field-Tested',
    oddsPct: 0.10,
    basisPts: 10,
    ratioTxt: '1 in 1,000',
    floatMin: 0.1500,
    floatMax: 0.3800,
    accent: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.55)',
    hueDeg: 0,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Field-Tested)'
  },
  {
    key: 'cs',
    code: 'MK-III',
    name: 'CS-SPEC BENCHMARK',
    wearLabel: 'Spec-Ops Grade',
    oddsPct: 0.26,
    basisPts: 26,
    ratioTxt: '1 in 385',
    floatMin: 0.0700,
    floatMax: 0.1500,
    accent: '#5EFCE8',
    glow: 'rgba(94, 252, 232, 0.58)',
    hueDeg: 14,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (CS-Spec)'
  },
  {
    key: 'mw',
    code: 'MK-IV',
    name: 'MINIMAL WEAR',
    wearLabel: 'Minimal Wear',
    oddsPct: 0.50,
    basisPts: 50,
    ratioTxt: '1 in 200',
    floatMin: 0.0150,
    floatMax: 0.0700,
    accent: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.58)',
    hueDeg: 48,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Minimal Wear)'
  },
  {
    key: 'fn',
    code: 'MK-V',
    name: 'FACTORY NEW APEX',
    wearLabel: 'Factory New',
    oddsPct: 1.00,
    basisPts: 100,
    ratioTxt: '1 in 100',
    floatMin: 0.0000,
    floatMax: 0.0150,
    accent: '#FDE047',
    glow: 'rgba(253, 224, 71, 0.65)',
    hueDeg: -28,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Factory New)'
  }
];

const ARCHIVE_EDITIONS = [
  { tier: 'COBALT LEDGER', col: '#38BDF8', border: 'rgba(56, 189, 248, 0.55)', bg: 'rgba(8, 22, 42, 0.94)' },
  { tier: 'EMERALD TELEMETRY', col: '#34D399', border: 'rgba(52, 211, 153, 0.55)', bg: 'rgba(6, 28, 26, 0.94)' },
  { tier: 'VIOLET CIPHER', col: '#A78BFA', border: 'rgba(167, 139, 250, 0.55)', bg: 'rgba(20, 14, 42, 0.94)' },
  { tier: 'TUNGSTEN FOLIO', col: '#94A3B8', border: 'rgba(148, 163, 184, 0.48)', bg: 'rgba(12, 18, 30, 0.94)' }
];

function cryptoRandUint32() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}

function cryptoRandFloat() {
  return cryptoRandUint32() / 4294967296;
}

function cryptoRandInt(maxExclusive) {
  return Math.floor(cryptoRandFloat() * maxExclusive);
}

// ============================================================================
// Original Web Audio Neo-Tech Mechatronic Acoustic Synthesizer
// ============================================================================
let _ntAudioCtx = null;
let _noiseBuf = null;

function getNeoTechAudio() {
  const muteBtn = document.getElementById('audioMuteBtn');
  if (muteBtn && muteBtn.classList.contains('is-muted')) return null;
  const volEl = document.getElementById('volumeSlider');
  const volPct = volEl ? Number(volEl.value || 65) : 65;
  if (volPct <= 1) return null;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!_ntAudioCtx) {
    _ntAudioCtx = new AC();
  }
  if (_ntAudioCtx.state === 'suspended') {
    _ntAudioCtx.resume().catch(() => {});
  }
  if (!_noiseBuf) {
    const sr = _ntAudioCtx.sampleRate;
    _noiseBuf = _ntAudioCtx.createBuffer(1, Math.floor(sr * 0.35), sr);
    const ch = _noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.09));
    }
  }
  const masterScale = Math.max(0.12, Math.min(1.0, volPct / 100));
  return { ctx: _ntAudioCtx, gainScale: masterScale };
}

// 1. Magnetic Clasp Pre-Charge & Dual Titanium Bolt Retraction
function playNeoTechEngageSound() {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.005;

    // Staggered dual solenoid bolt snaps (0ms and 62ms)
    [0, 0.062].forEach((off, idx) => {
      const st = t0 + off;
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modG = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      car.type = 'triangle';
      car.frequency.setValueAtTime(idx === 0 ? 1920 : 2580, st);
      car.frequency.exponentialRampToValueAtTime(420, st + 0.042);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(4850, st);
      modG.gain.setValueAtTime(1600, st);
      modG.gain.exponentialRampToValueAtTime(10, st + 0.035);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400 + idx * 650, st);
      bp.Q.value = 3.2;

      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.11 * gainScale, st + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.052);

      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      mod.start(st);
      car.start(st);
      mod.stop(st + 0.056);
      car.stop(st + 0.056);
    });

    // Cybernetic capacitor spin-up chirp
    const sweep = ctx.createOscillator();
    const sg = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(210, t0 + 0.04);
    sweep.frequency.exponentialRampToValueAtTime(1480, t0 + 0.24);
    sg.gain.setValueAtTime(0.0001, t0 + 0.04);
    sg.gain.linearRampToValueAtTime(0.055 * gainScale, t0 + 0.11);
    sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
    sweep.connect(sg);
    sg.connect(ctx.destination);
    sweep.start(t0 + 0.04);
    sweep.stop(t0 + 0.27);

    // Sub-chassis magnetic thump
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(135, t0);
    sub.frequency.exponentialRampToValueAtTime(44, t0 + 0.11);
    subG.gain.setValueAtTime(0.13 * gainScale, t0);
    subG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
    sub.connect(subG);
    subG.connect(ctx.destination);
    sub.start(t0);
    sub.stop(t0 + 0.13);
  } catch (_) {}
}

// 2. High-Precision Ceramic-Magnetic Micro-Detent Tick as Each Slot Crosses the Laser Reticle
function playNeoTechDetentTick(speedNorm, isGoldTile) {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.001;
    const vel = Math.max(0, Math.min(1, speedNorm));

    // Layer A: Crisp FM metallic-ceramic micro-relay impulse (distinct high-tech tactile snap)
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modG = ctx.createGain();
    const bp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    const basePitch = 2650 + vel * 1150;
    car.type = 'sine';
    car.frequency.setValueAtTime(basePitch, t0);
    car.frequency.exponentialRampToValueAtTime(980 + vel * 300, t0 + 0.019);

    mod.type = 'triangle';
    mod.frequency.setValueAtTime(basePitch * 2.73, t0);
    modG.gain.setValueAtTime(1950, t0);
    modG.gain.exponentialRampToValueAtTime(8, t0 + 0.012);

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3100 + vel * 900, t0);
    bp.Q.value = 4.6;

    const amp = (0.072 + (1 - vel) * 0.035) * gainScale;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.0014);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.024);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(bp);
    bp.connect(env);
    env.connect(ctx.destination);
    mod.start(t0);
    car.start(t0);
    mod.stop(t0 + 0.026);
    car.stop(t0 + 0.026);

    // Layer B: Tight carbon-fiber body micro-thud so low-end feels physical
    const body = ctx.createOscillator();
    const bodyG = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210 + vel * 40, t0);
    body.frequency.exponentialRampToValueAtTime(68, t0 + 0.018);
    bodyG.gain.setValueAtTime(0.055 * gainScale, t0);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.021);
    body.connect(bodyG);
    bodyG.connect(ctx.destination);
    body.start(t0);
    body.stop(t0 + 0.023);

    // Layer C: Crystalline gold-proximity harmonic glint when a ★ GOLD tile passes the laser!
    if (isGoldTile) {
      const glint = ctx.createOscillator();
      const gg = ctx.createGain();
      glint.type = 'sine';
      glint.frequency.setValueAtTime(3951.07, t0); // B7 crystal harmonic
      gg.gain.setValueAtTime(0.0001, t0);
      gg.gain.linearRampToValueAtTime(0.048 * gainScale, t0 + 0.003);
      gg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095);
      glint.connect(gg);
      gg.connect(ctx.destination);
      glint.start(t0);
      glint.stop(t0 + 0.10);
    }
  } catch (_) {}
}

// 3. Final Hydraulic Chest Unlatch & Payoff Reveal Sound
function playNeoTechUnlatchReveal(isGoldWin) {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.005;

    // 3-step precision locking pin release
    [0, 0.048, 0.098].forEach((off, idx) => {
      const st = t0 + off;
      const pin = ctx.createOscillator();
      const pg = ctx.createGain();
      pin.type = 'triangle';
      pin.frequency.setValueAtTime(2200 - idx * 360, st);
      pin.frequency.exponentialRampToValueAtTime(520, st + 0.036);
      pg.gain.setValueAtTime(0.085 * gainScale, st);
      pg.gain.exponentialRampToValueAtTime(0.0001, st + 0.042);
      pin.connect(pg);
      pg.connect(ctx.destination);
      pin.start(st);
      pin.stop(st + 0.045);
    });

    // Pneumatic seal hiss
    if (_noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = _noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3800, t0 + 0.08);
      hp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t0 + 0.08);
      ng.gain.linearRampToValueAtTime(0.06 * gainScale, t0 + 0.10);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      src.start(t0 + 0.08);
    }

    if (isGoldWin) {
      // Sovereign Gold Breach: Deep reactor sub-drop + 6-note golden harmonic fanfare
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, t0 + 0.08);
      sub.frequency.exponentialRampToValueAtTime(36, t0 + 0.65);
      sg.gain.setValueAtTime(0.18 * gainScale, t0 + 0.08);
      sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.70);
      sub.connect(sg);
      sg.connect(ctx.destination);
      sub.start(t0 + 0.08);
      sub.stop(t0 + 0.72);

      const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
      notes.forEach((hz, i) => {
        const st = t0 + 0.10 + i * 0.055;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, st);
        og.gain.setValueAtTime(0.0001, st);
        og.gain.linearRampToValueAtTime(0.085 * gainScale, st + 0.015);
        og.gain.exponentialRampToValueAtTime(0.0001, st + 1.05);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 1.08);
      });
    } else {
      // Clean Neo-Tech archival ledger lock-in dyad (F#5 -> C#6 crystal chime)
      [739.99, 1108.73].forEach((hz, i) => {
        const st = t0 + 0.11 + i * 0.055;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, st);
        og.gain.setValueAtTime(0.0001, st);
        og.gain.linearRampToValueAtTime(0.052 * gainScale, st + 0.01);
        og.gain.exponentialRampToValueAtTime(0.0001, st + 0.44);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.46);
      });
    }
  } catch (_) {}
}

// ============================================================================
// State & Non-Repeating Shuffle Bag for 32 Rockefeller "Titan" Excerpts
// ============================================================================
let _selectedCaseIdx = 2; // Default MK-III 0.26% CS-Spec Benchmark
let _turboMode = false;
let _isSpinning = false;
let _spinRaf = 0;
let _totalUnboxed = 0;
let _goldUnboxed = 0;
let _quoteBag = [];
const _collectedIds = new Set();
const _recentDrops = [];

function pullNextTitanQuote() {
  if (_quoteBag.length === 0) {
    _quoteBag = TITAN_QUOTES.map((_, idx) => idx);
    for (let i = _quoteBag.length - 1; i > 0; i--) {
      const j = cryptoRandInt(i + 1);
      const tmp = _quoteBag[i];
      _quoteBag[i] = _quoteBag[j];
      _quoteBag[j] = tmp;
    }
  }
  const qIdx = _quoteBag.pop();
  const item = TITAN_QUOTES[qIdx] || TITAN_QUOTES[0];
  _collectedIds.add(item.id);
  return item;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function buildReelTileMarkup(tile) {
  if (tile.isGold) {
    return `<div class="nt-reel-tile nt-tile-gold">
      <div class="nt-tile-top mono"><span>★ SPECIAL</span><span>${tile.caseSpec.oddsPct.toFixed(2)}%</span></div>
      <div class="nt-tile-art-wrap">
        <img src="assets/neotech-gold-special.webp" alt="" decoding="async" draggable="false" />
      </div>
      <div class="nt-tile-bot">
        <div class="nt-tile-title">SOVEREIGN GOLD</div>
        <div class="nt-tile-sub mono">${escapeHtml(tile.caseSpec.wearLabel).toUpperCase()}</div>
      </div>
    </div>`;
  }
  const ed = tile.edition;
  return `<div class="nt-reel-tile" style="--nt-ed-col:${ed.col};--nt-ed-bdr:${ed.border};--nt-ed-bg:${ed.bg};">
    <div class="nt-tile-top mono"><span>${escapeHtml(tile.quoteId)}</span><span>ARCHIVE</span></div>
    <div class="nt-tile-chip-svg" aria-hidden="true">
      <svg viewBox="0 0 80 56">
        <rect x="10" y="8" width="60" height="40" rx="5" fill="none" stroke="${ed.col}" stroke-width="1.3" stroke-opacity="0.75"/>
        <path d="M18 20 H62 M18 28 H54 M18 36 H44" stroke="${ed.col}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.85"/>
        <circle cx="58" cy="35" r="4.5" fill="none" stroke="#F8C471" stroke-width="1.3"/>
      </svg>
    </div>
    <div class="nt-tile-bot">
      <div class="nt-tile-title">TITAN LEDGER</div>
      <div class="nt-tile-sub mono">${escapeHtml(ed.tier)}</div>
    </div>
  </div>`;
}

function renderCaseSelectorRow() {
  const wrap = document.getElementById('ntCaseTierRow');
  if (!wrap) return;
  wrap.innerHTML = NEOTECH_CASES.map((c, idx) => {
    const active = idx === _selectedCaseIdx;
    return `<button type="button" class="nt-case-tier-btn ${active ? 'active' : ''}" data-case-idx="${idx}" style="--nt-c-acc:${c.accent};--nt-c-glow:${c.glow};">
      <span class="nt-ct-top mono"><span>${c.code}</span><span class="nt-ct-odds">${c.oddsPct.toFixed(2)}% GOLD</span></span>
      <span class="nt-ct-name">${c.name}</span>
      <span class="nt-ct-sub mono">${c.wearLabel} · ${c.ratioTxt}</span>
    </button>`;
  }).join('');

  wrap.querySelectorAll('.nt-case-tier-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (_isSpinning) return;
      _selectedCaseIdx = Number(btn.getAttribute('data-case-idx')) || 0;
      playNeoTechDetentTick(0.85, false);
      syncBonusCaseTelemetry();
      renderCaseSelectorRow();
    });
  });
}

function syncBonusCaseTelemetry() {
  const c = NEOTECH_CASES[_selectedCaseIdx] || NEOTECH_CASES[2];
  const stage = document.getElementById('ntBonusStageWrap');
  if (stage) {
    stage.style.setProperty('--nt-active-acc', c.accent);
    stage.style.setProperty('--nt-active-glow', c.glow);
    stage.style.setProperty('--nt-chest-hue', `${c.hueDeg}deg`);
  }
  const badge = document.getElementById('ntActiveCaseBadge');
  if (badge) {
    badge.textContent = `${c.code} · ${c.name} // ${c.oddsPct.toFixed(2)}% GOLD (${c.ratioTxt}) · FLOAT ${c.floatMin.toFixed(2)}-${c.floatMax.toFixed(2)}`;
  }
  const stats = document.getElementById('ntArchiveProgressPill');
  if (stats) {
    stats.textContent = `TITAN QUOTES: ${_collectedIds.size} / ${TITAN_QUOTES.length} · UNBOXED: ${_totalUnboxed}${_goldUnboxed > 0 ? ` · ★ GOLD: ${_goldUnboxed}` : ''}`;
  }
  const unboxBtn = document.getElementById('ntUnboxMainBtn');
  if (unboxBtn && !_isSpinning) {
    unboxBtn.textContent = `⚡ UNBOX ${c.code} VAULT (${c.oddsPct.toFixed(2)}% GOLD)`;
  }
}

function renderRecentHistoryStrip() {
  const strip = document.getElementById('ntRecentDropsStrip');
  if (!strip) return;
  if (!_recentDrops.length) {
    strip.innerHTML = `<span class="mono text-[9.5px]" style="color:rgba(148,163,184,0.78);">RECENT UNBOXINGS: Open a Neo-Tech Vault to collect all 32 excerpts from Ron Chernow's Titan (or hit a 0.01% - 1.00% Sovereign Gold Special Item).</span>`;
    return;
  }
  strip.innerHTML = _recentDrops.slice(0, 8).map((d, idx) => {
    if (d.isGold) {
      return `<button type="button" class="nt-hist-chip is-gold mono" data-hist-idx="${idx}">★ GOLD · ${d.wearLabel} (${d.floatStr})</button>`;
    }
    return `<button type="button" class="nt-hist-chip mono" data-hist-idx="${idx}" style="border-color:${d.col};">${d.id} · ${d.era.split('·')[0].trim()}</button>`;
  }).join('');

  strip.querySelectorAll('.nt-hist-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const item = _recentDrops[Number(chip.getAttribute('data-hist-idx')) || 0];
      if (item) showOutcomeCard(item, false);
    });
  });
}

function showOutcomeCard(outcome, animatePop = true) {
  const card = document.getElementById('ntOutcomeCard');
  if (!card) return;
  card.classList.remove('hidden', 'pop-in', 'is-gold-win');
  if (animatePop) {
    void card.offsetWidth;
    card.classList.add('pop-in');
  }

  if (outcome.isGold) {
    card.classList.add('is-gold-win');
    card.innerHTML = `
      <div class="nt-out-gold-layout">
        <div class="nt-out-gold-img-wrap">
          <img src="assets/neotech-gold-special.webp" alt="Sovereign Gold Special Item" decoding="async" />
        </div>
        <div class="nt-out-gold-body">
          <div class="nt-out-eyebrow mono" style="color:#FDE047;">★★★★★ EXCEEDINGLY RARE SPECIAL ITEM UNBOXED (${outcome.oddsPct.toFixed(2)}% ODDS · ${outcome.ratioTxt})</div>
          <h3 class="nt-out-gold-title">${escapeHtml(outcome.artifactTitle)}</h3>
          <div class="nt-float-grid mono">
            <div class="nt-float-cell"><span>WEAR RATING</span><strong>${escapeHtml(outcome.wearLabel.toUpperCase())}</strong></div>
            <div class="nt-float-cell"><span>IEEE WEAR FLOAT</span><strong>${outcome.floatStr}</strong></div>
            <div class="nt-float-cell"><span>PATTERN SEED</span><strong>#${outcome.patternSeed}</strong></div>
            <div class="nt-float-cell"><span>VAULT SERIES</span><strong>${outcome.caseCode}</strong></div>
          </div>
          <div class="nt-float-bar-wrap">
            <div class="nt-float-bar-gradient"></div>
            <div class="nt-float-bar-marker" style="left:${Math.min(99, Math.max(1, outcome.floatVal * 100)).toFixed(2)}%;"></div>
          </div>
          <div class="nt-out-actions">
            <button type="button" class="deal-action-primary mono nt-unbox-again-btn">⚡ UNBOX ANOTHER VAULT ↻</button>
          </div>
        </div>
      </div>`;
  } else {
    card.innerHTML = `
      <div class="nt-out-quote-layout" style="--nt-q-col:${outcome.col};">
        <div class="nt-out-quote-top mono">
          <span class="nt-out-q-badge" style="color:${outcome.col};border-color:${outcome.border};">📂 ${escapeHtml(outcome.id)} // ${escapeHtml(outcome.era)}</span>
          <span class="nt-out-q-count">ARCHIVE ${_collectedIds.size} OF ${TITAN_QUOTES.length} UNLOCKED</span>
        </div>
        <blockquote class="nt-titan-blockquote">“${escapeHtml(outcome.quote)}”</blockquote>
        <div class="nt-out-quote-foot">
          <span class="nt-out-cite mono">SOURCE: ${escapeHtml(outcome.context.toUpperCase())}</span>
          <button type="button" class="deal-action-primary mono nt-unbox-again-btn">⚡ UNBOX NEXT CHEST ↻</button>
        </div>
      </div>`;
  }

  const againBtn = card.querySelector('.nt-unbox-again-btn');
  if (againBtn) {
    againBtn.addEventListener('click', () => triggerNeoTechUnbox());
  }
}

export function triggerNeoTechUnbox() {
  if (_isSpinning) return;
  const reelViewport = document.getElementById('ntReelViewport');
  const reelTrack = document.getElementById('ntReelTrack');
  const chestHero = document.getElementById('ntChestHeroBox');
  const unboxBtn = document.getElementById('ntUnboxMainBtn');
  const outcomeCard = document.getElementById('ntOutcomeCard');
  if (!reelViewport || !reelTrack) return;

  _isSpinning = true;
  if (_spinRaf) cancelAnimationFrame(_spinRaf);

  const activeCase = NEOTECH_CASES[_selectedCaseIdx] || NEOTECH_CASES[2];
  if (unboxBtn) {
    unboxBtn.disabled = true;
    unboxBtn.textContent = `UNSEALING ${activeCase.code} // MAGNETIC LOCKS DISENGAGED...`;
  }
  if (outcomeCard) outcomeCard.classList.add('hidden');
  if (chestHero) {
    chestHero.classList.remove('unsealing');
    void chestHero.offsetWidth;
    chestHero.classList.add('unsealing');
  }

  playNeoTechEngageSound();

  // True cryptographic 10,000-basis-point roll (1 bp = 0.01%, 100 bp = 1.00%)
  const rollBp = cryptoRandInt(10000);
  const isGoldWin = rollBp < activeCase.basisPts;

  const WIN_INDEX = 48;
  const TOTAL_TILES = 58;
  const TILE_W = 148;
  const TILE_GAP = 10;
  const STEP_PX = TILE_W + TILE_GAP;

  const tiles = [];
  for (let i = 0; i < TOTAL_TILES; i++) {
    if (i === WIN_INDEX) {
      if (isGoldWin) {
        tiles.push({ isGold: true, caseSpec: activeCase });
      } else {
        const ed = ARCHIVE_EDITIONS[cryptoRandInt(ARCHIVE_EDITIONS.length)];
        tiles.push({
          isGold: false,
          edition: ed,
          quoteId: `TITAN-${String(1 + cryptoRandInt(TITAN_QUOTES.length)).padStart(2, '0')}`
        });
      }
    } else {
      // Visual decoy distribution on non-winning slots (~1 in 19 visual Gold teaser tiles for authentic CS2 suspense)
      const decoyGold = (i > 8 && i !== WIN_INDEX - 1 || cryptoRandFloat() < 0.35) && (cryptoRandInt(19) === 0);
      if (decoyGold) {
        tiles.push({ isGold: true, caseSpec: activeCase });
      } else {
        const ed = ARCHIVE_EDITIONS[(i + cryptoRandInt(ARCHIVE_EDITIONS.length)) % ARCHIVE_EDITIONS.length];
        tiles.push({
          isGold: false,
          edition: ed,
          quoteId: `TITAN-${String(1 + ((i * 7 + cryptoRandInt(5)) % TITAN_QUOTES.length)).padStart(2, '0')}`
        });
      }
    }
  }

  let finalOutcome;
  if (isGoldWin) {
    const rawFloat = activeCase.floatMin + cryptoRandFloat() * (activeCase.floatMax - activeCase.floatMin);
    const patternSeed = String(1 + cryptoRandInt(999)).padStart(3, '0');
    finalOutcome = {
      isGold: true,
      oddsPct: activeCase.oddsPct,
      ratioTxt: activeCase.ratioTxt,
      wearLabel: activeCase.wearLabel,
      floatVal: rawFloat,
      floatStr: rawFloat.toFixed(6),
      patternSeed,
      caseCode: activeCase.code,
      artifactTitle: activeCase.artifactTitle
    };
  } else {
    const q = pullNextTitanQuote();
    const winEd = tiles[WIN_INDEX].edition;
    tiles[WIN_INDEX].quoteId = q.id;
    finalOutcome = {
      isGold: false,
      id: q.id,
      era: q.era,
      quote: q.quote,
      context: q.context,
      col: winEd.col,
      border: winEd.border
    };
  }

  reelTrack.innerHTML = tiles.map(buildReelTileMarkup).join('');
  reelViewport.classList.add('active-spin');

  const vpWidth = Math.max(300, reelViewport.clientWidth || 720);
  // Randomize sub-tile landing offset (-38% to +38% of tile width) for genuine CS2 near-edge suspense!
  const subSlotJitter = (cryptoRandFloat() - 0.5) * (TILE_W * 0.74);
  const targetCenterPx = WIN_INDEX * STEP_PX + TILE_W * 0.5 + subSlotJitter;
  const startCenterPx = 2 * STEP_PX + TILE_W * 0.5;
  const totalTravelPx = targetCenterPx - startCenterPx;

  const durationMs = _turboMode ? 1480 : 4650;
  const startTs = performance.now();
  let lastCrossedSlot = Math.floor(startCenterPx / STEP_PX);

  const stepFrame = (now) => {
    const elapsed = now - startTs;
    const t = Math.min(1, Math.max(0, elapsed / durationMs));
    // Quintic physical conveyor deceleration curve
    const ease = 1 - Math.pow(1 - t, 4.85);
    const curCenterPx = startCenterPx + totalTravelPx * ease;
    const translateX = (vpWidth * 0.5) - curCenterPx;

    reelTrack.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

    const curSlot = Math.floor(curCenterPx / STEP_PX);
    if (curSlot > lastCrossedSlot) {
      const speedNorm = Math.max(0, 1 - t);
      const crossedTile = tiles[Math.min(tiles.length - 1, curSlot)];
      playNeoTechDetentTick(speedNorm, Boolean(crossedTile && crossedTile.isGold));
      lastCrossedSlot = curSlot;
    }

    if (t < 1) {
      _spinRaf = requestAnimationFrame(stepFrame);
    } else {
      _isSpinning = false;
      _spinRaf = 0;
      _totalUnboxed += 1;
      if (isGoldWin) _goldUnboxed += 1;
      _recentDrops.unshift(finalOutcome);
      if (_recentDrops.length > 16) _recentDrops.pop();

      const tileEls = reelTrack.children;
      if (tileEls[WIN_INDEX]) {
        tileEls[WIN_INDEX].classList.add('winning-stop');
      }

      playNeoTechUnlatchReveal(isGoldWin);
      if (isGoldWin && typeof window.__fireArenaWinSparks === 'function') {
        const rc = reelViewport.getBoundingClientRect();
        window.__fireArenaWinSparks(rc.left + rc.width * 0.5, rc.top + rc.height * 0.5, 78);
      }

      if (unboxBtn) {
        unboxBtn.disabled = false;
      }
      syncBonusCaseTelemetry();
      renderRecentHistoryStrip();
      showOutcomeCard(finalOutcome, true);
    }
  };

  _spinRaf = requestAnimationFrame(stepFrame);
}

export function switchCardArenaSubMode(mode) {
  const isBonus = mode === 'bonus';
  const cardView = document.getElementById('cdClassicCardView');
  const bonusView = document.getElementById('ntBonusStageWrap');
  const btnCards = document.getElementById('modeSwitchCardsBtn');
  const btnBonus = document.getElementById('modeSwitchBonusBtn');

  if (cardView) cardView.classList.toggle('hidden', isBonus);
  if (bonusView) bonusView.classList.toggle('hidden', !isBonus);
  if (btnCards) btnCards.classList.toggle('active', !isBonus);
  if (btnBonus) btnBonus.classList.toggle('active', isBonus);

  if (isBonus) {
    initNeoTechBonusCase();
    syncBonusCaseTelemetry();
  }
}

export function initNeoTechBonusCase() {
  const stage = document.getElementById('ntBonusStageWrap');
  if (!stage || stage.__ntWired) return;
  stage.__ntWired = true;

  renderCaseSelectorRow();
  syncBonusCaseTelemetry();
  renderRecentHistoryStrip();

  // Populate initial standby conveyor preview
  const reelTrack = document.getElementById('ntReelTrack');
  if (reelTrack && !reelTrack.children.length) {
    const activeCase = NEOTECH_CASES[_selectedCaseIdx];
    const previewTiles = [];
    for (let i = 0; i < 16; i++) {
      if (i === 5) {
        previewTiles.push({ isGold: true, caseSpec: activeCase });
      } else {
        previewTiles.push({
          isGold: false,
          edition: ARCHIVE_EDITIONS[i % ARCHIVE_EDITIONS.length],
          quoteId: `TITAN-${String(i + 1).padStart(2, '0')}`
        });
      }
    }
    reelTrack.innerHTML = previewTiles.map(buildReelTileMarkup).join('');
  }

  const unboxBtn = document.getElementById('ntUnboxMainBtn');
  if (unboxBtn) unboxBtn.addEventListener('click', () => triggerNeoTechUnbox());

  const chestHero = document.getElementById('ntChestHeroBox');
  if (chestHero) {
    chestHero.addEventListener('click', () => triggerNeoTechUnbox());
  }

  const turboBtn = document.getElementById('ntTurboToggleBtn');
  if (turboBtn) {
    turboBtn.addEventListener('click', () => {
      _turboMode = !_turboMode;
      turboBtn.classList.toggle('active', _turboMode);
      turboBtn.textContent = _turboMode ? '⚡ TURBO 1.5s: ON' : '⚡ TURBO 1.5s: OFF';
      playNeoTechDetentTick(0.9, false);
    });
  }

  const btnCards = document.getElementById('modeSwitchCardsBtn');
  const btnBonus = document.getElementById('modeSwitchBonusBtn');
  const openBonusQuick = document.getElementById('openBonusCaseQuickBtn');
  if (btnCards) btnCards.addEventListener('click', () => switchCardArenaSubMode('cards'));
  if (btnBonus) btnBonus.addEventListener('click', () => switchCardArenaSubMode('bonus'));
  if (openBonusQuick) {
    openBonusQuick.addEventListener('click', () => {
      switchCardArenaSubMode('bonus');
    });
  }
}
