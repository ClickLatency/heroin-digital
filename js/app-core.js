import { THREE, createDracoGltfLoader } from './three-runtime.js?v=69';
import { createCanvas2dWorldFallback } from './scenes/canvas2d-worlds-fallback.js?v=69';
import {
PLANE_MARKET_STATS,
PLANES,
RAIL_TITLES,
FOUNDING_QUOTES,
PLANE_EXAMPLES,
EXTRA_PLANE_EXAMPLES,
PLANE_DOCK_KEYS
} from './data/planes-data.js?v=69';
import {
ABOUT_DOSSIER,
DEAL_HORIZONS,
COSMOS_AI_FORMULAS,
INVESTOR_PROJECT_SNAPSHOTS,
SNAPSHOT_ALIASES,
PAYMENT_CONFIG,
ALLOWED_PAY_HOSTS,
DISPATCH_POSTS,
DEFAULT_SEED_VOUCHES
} from './data/investor-data.js?v=69';
import {
MODERN_CHORDS,
MELODIC_VOL_LADDER,
GUITAR_PATTERNS
} from './data/audio-patterns.js?v=69';
import {
renderCyberCardMarkup,
renderCyberFacedownMarkup,
ensureCyberWarpLoop,
hideCyberSsrBanner,
triggerSuitLockPulse,
triggerCyberWarpPull,
initCyberWarpCardsInteraction
} from './scenes/cyber-warp-cards.js?v=69';
import {
initNeoTechBonusCase
} from './scenes/neotech-bonus-case.js?v=69';
import {
initCasinoSalonPit,
placeFreePlaySalonWager,
settleSalonOutcome,
playCasinoTableSound,
syncCasinoPitHud,
stopSalonAmbience
} from './scenes/casino-salon-pit.js?v=69';
export function startAppCore() {
let _activeHandSalonWager = 0;
const BPM = 136;
const STEP_SEC = 60 / BPM / 4;
const TOTAL_STEPS = 16 * 16;
let audioCtx = null, masterGain = null, padBus = null, drumBus = null, jazzBus = null, orchBus = null, voxBus = null, previewBus = null, chopGateGain = null, manipFilter = null, reverbSend = null, stereoDelayNode = null, liveTempoFactor = 1.0, liveStepSec = STEP_SEC, latchCardCursor = 0, latchPinCursor = 0;
let audioRunning = false, schedulerTimer = null, nextStepTime = 0, currentStep = 0, bassPulse = 0, kickPulse = 0, snarePulse = 0, planeEQ = null, guitarOnlyMode = false, analyser = null, fftData = null, worldLocked = false, briefingOpen = false, dispatchOpen = false, vouchOpen = false, koanOpen = false, lastSubStageKey = '';
function setTextIfChanged(el, txt) { if (el && el.__lastTxt !== txt) { el.__lastTxt = txt; el.textContent = txt; } }
let voyageLoopStage = 1;
let gateCymaticPulse = 0;
let gateCymaticFreqRatio = 0.5;
function buildLushHallIR(ctx, seconds, decay) {
const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
const buf = ctx.createBuffer(2, len, rate);
for (let c = 0; c < 2; c++) {
const d = buf.getChannelData(c);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * 0.6;
}
return buf;
}
function makeSoftClipCurve() {
const n = 256, curve = new Float32Array(n);
for (let i = 0; i < n; i++) curve[i] = Math.tanh(((i * 2) / n - 1) * 1.85);
return curve;
}
function initModernAudio() {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return false;
audioCtx = new AC();
masterGain = audioCtx.createGain();
masterGain.gain.value = 0.0001;
const comp = audioCtx.createDynamicsCompressor();
comp.threshold.value = -16; comp.ratio.value = 3.2; comp.attack.value = 0.012; comp.release.value = 0.22;
planeEQ = audioCtx.createBiquadFilter();
planeEQ.type = 'lowpass';
planeEQ.frequency.value = 9500;
planeEQ.Q.value = 0.7;
analyser = audioCtx.createAnalyser();
analyser.fftSize = 128;
analyser.smoothingTimeConstant = 0.76;
fftData = new Uint8Array(analyser.frequencyBinCount);
chopGateGain = audioCtx.createGain();
chopGateGain.gain.value = 1.0;
manipFilter = audioCtx.createBiquadFilter();
manipFilter.type = 'lowpass';
manipFilter.frequency.value = 17500;
manipFilter.Q.value = 0.85;
chopGateGain.connect(manipFilter);
manipFilter.connect(comp);
comp.connect(planeEQ);
planeEQ.connect(analyser);
analyser.connect(masterGain);
masterGain.connect(audioCtx.destination);
previewBus = audioCtx.createGain();
previewBus.gain.value = 0.85;
previewBus.connect(audioCtx.destination);
drumBus = audioCtx.createGain(); drumBus.gain.value = guitarOnlyMode ? 0.0001 : 0.78; drumBus.connect(chopGateGain);
padBus = audioCtx.createGain(); padBus.gain.value = 0.64; padBus.connect(chopGateGain);
jazzBus = audioCtx.createGain(); jazzBus.gain.value = 0.76; jazzBus.connect(chopGateGain);
orchBus = audioCtx.createGain(); orchBus.gain.value = 0.72; orchBus.connect(chopGateGain);
voxBus = audioCtx.createGain(); voxBus.gain.value = 0.74; voxBus.connect(chopGateGain);
const conv = audioCtx.createConvolver();
conv.buffer = buildLushHallIR(audioCtx, 3.8, 2.5);
const revLP = audioCtx.createBiquadFilter();
revLP.type = 'lowpass'; revLP.frequency.value = 2350;
const stereoDelay = audioCtx.createDelay(2.0);
stereoDelay.delayTime.value = (60 / BPM) * 0.75;
stereoDelayNode = stereoDelay;
const fb = audioCtx.createGain(); fb.gain.value = 0.30;
const dLP = audioCtx.createBiquadFilter(); dLP.type = 'lowpass'; dLP.frequency.value = 1750;
reverbSend = audioCtx.createGain(); reverbSend.gain.value = 0.54;
reverbSend.connect(conv); conv.connect(revLP); revLP.connect(chopGateGain);
const revTailBypass = audioCtx.createGain(); revTailBypass.gain.value = 0.24;
revLP.connect(revTailBypass); revTailBypass.connect(comp);
reverbSend.connect(stereoDelay); stereoDelay.connect(dLP); dLP.connect(fb); fb.connect(stereoDelay); dLP.connect(conv);
return true;
}
function triggerAnalogSynthPad(time, freqs, durSec, isHook) {
const lp = audioCtx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(340, time);
lp.frequency.exponentialRampToValueAtTime(isHook ? 1250 : 780, time + durSec * 0.48);
lp.frequency.exponentialRampToValueAtTime(380, time + durSec);
lp.Q.value = 1.4;
const env = audioCtx.createGain();
env.gain.setValueAtTime(0.0001, time);
env.gain.linearRampToValueAtTime(isHook ? 0.055 : 0.038, time + 0.45);
env.gain.setValueAtTime(isHook ? 0.05 : 0.034, time + durSec * 0.65);
env.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.3);
lp.connect(env); env.connect(padBus); env.connect(reverbSend);
freqs.forEach((f, idx) => {
[-9, 9].forEach(cents => {
const osc = audioCtx.createOscillator();
osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
osc.frequency.setValueAtTime(f, time);
osc.detune.setValueAtTime(cents, time);
osc.connect(lp);
osc.start(time); osc.stop(time + durSec + 0.35);
});
});
}
function triggerFeltKey(time, freq, vel) {
const osc = audioCtx.createOscillator(), subOsc = audioCtx.createOscillator();
const lfo = audioCtx.createOscillator(), lfoGain = audioCtx.createGain();
const lp = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
osc.type = 'sine'; osc.frequency.setValueAtTime(freq, time);
subOsc.type = 'triangle'; subOsc.frequency.setValueAtTime(freq, time);
lfo.frequency.value = 3.2; lfoGain.gain.value = 4.5;
lfo.connect(lfoGain); lfoGain.connect(osc.detune); lfoGain.connect(subOsc.detune);
lp.type = 'lowpass';
lp.frequency.setValueAtTime(920, time);
lp.frequency.exponentialRampToValueAtTime(360, time + 1.4);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.024);
g.gain.exponentialRampToValueAtTime(0.0001, time + 1.85);
const triMix = audioCtx.createGain(); triMix.gain.value = 0.28;
osc.connect(lp); subOsc.connect(triMix); triMix.connect(lp);
lp.connect(g); g.connect(padBus); g.connect(reverbSend);
lfo.start(time); osc.start(time); subOsc.start(time);
lfo.stop(time + 1.9); osc.stop(time + 1.9); subOsc.stop(time + 1.9);
}
function triggerVocalFormant(time, fStart, fEnd, durSec) {
const src = audioCtx.createOscillator();
src.type = 'sawtooth';
src.frequency.setValueAtTime(fStart, time);
src.frequency.exponentialRampToValueAtTime(fEnd, time + durSec * 0.35);
const f1 = audioCtx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 430; f1.Q.value = 4.2;
const f2 = audioCtx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1080; f2.Q.value = 5.0;
const g = audioCtx.createGain();
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(0.055, time + 0.26);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.5);
src.connect(f1); src.connect(f2); f1.connect(g); f2.connect(g); g.connect(reverbSend);
src.start(time); src.stop(time + durSec + 0.55);
}
function trigger808(time, freq, glideFreq, durSec) {
const osc = audioCtx.createOscillator(), shaper = audioCtx.createWaveShaper();
const lp = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(freq * 2.1, time);
osc.frequency.exponentialRampToValueAtTime(freq, time + 0.048);
if (glideFreq && glideFreq !== freq) {
osc.frequency.setValueAtTime(freq, time + durSec * 0.62);
osc.frequency.exponentialRampToValueAtTime(glideFreq, time + durSec * 0.92);
}
shaper.curve = makeSoftClipCurve();
lp.type = 'lowpass'; lp.frequency.value = 195;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(0.26, time + 0.012);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec);
osc.connect(shaper); shaper.connect(lp); lp.connect(g); g.connect(drumBus);
osc.start(time); osc.stop(time + durSec + 0.05);
}
function triggerModernKick(time) {
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(132, time);
osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(0.30, time + 0.004);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
osc.connect(g); g.connect(drumBus);
osc.start(time); osc.stop(time + 0.26);
}
function triggerTrapRimSnare(time) {
const len = Math.floor(audioCtx.sampleRate * 0.09);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
const noise = audioCtx.createBufferSource(); noise.buffer = buf;
const bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 1.3;
const body = audioCtx.createOscillator(); body.type = 'triangle';
body.frequency.setValueAtTime(290, time); body.frequency.exponentialRampToValueAtTime(145, time + 0.045);
const g = audioCtx.createGain(); g.gain.setValueAtTime(0.16, time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
noise.connect(bp); bp.connect(g); body.connect(g); g.connect(drumBus); g.connect(reverbSend);
noise.start(time); body.start(time); body.stop(time + 0.08);
}
function triggerCrispHat(time, gainVal, open) {
const dur = open ? 0.14 : 0.032, len = Math.floor(audioCtx.sampleRate * dur);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * (open ? 0.45 : 0.22)));
const src = audioCtx.createBufferSource(); src.buffer = buf;
const hp = audioCtx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7600;
const g = audioCtx.createGain(); g.gain.value = gainVal;
src.connect(hp); hp.connect(g); g.connect(drumBus);
src.start(time);
}
function triggerGuitarPluck(time, freq, vel, panVal) {
const g = audioCtx.createGain();
const body = audioCtx.createBiquadFilter();
body.type = 'lowpass';
body.frequency.setValueAtTime(Math.min(3600, freq * 6.5), time);
body.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.65), time + 0.85);
body.Q.value = 1.6;
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
if (pan) pan.pan.setValueAtTime(panVal || 0, time);
[
{ type: 'triangle', mult: 1.0, amp: 0.72, det: 0 },
{ type: 'sawtooth', mult: 1.0, amp: 0.24, det: 3.5 },
{ type: 'sine', mult: 2.0, amp: 0.22, det: -2.0 }
].forEach(h => {
const osc = audioCtx.createOscillator();
const hg = audioCtx.createGain();
osc.type = h.type;
osc.frequency.setValueAtTime(freq * h.mult, time);
osc.detune.setValueAtTime(h.det, time);
hg.gain.setValueAtTime(h.amp, time);
osc.connect(hg);
hg.connect(body);
osc.start(time);
osc.stop(time + 1.55);
});
const tLen = Math.floor(audioCtx.sampleRate * 0.014);
const tBuf = audioCtx.createBuffer(1, tLen, audioCtx.sampleRate);
const td = tBuf.getChannelData(0);
for (let i = 0; i < tLen; i++) td[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / tLen, 3.2);
const pSrc = audioCtx.createBufferSource(); pSrc.buffer = tBuf;
const pBP = audioCtx.createBiquadFilter(); pBP.type = 'bandpass'; pBP.frequency.value = 2400; pBP.Q.value = 1.8;
const pG = audioCtx.createGain(); pG.gain.value = vel * 0.55;
pSrc.connect(pBP); pBP.connect(pG); pG.connect(body);
pSrc.start(time);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.008);
g.gain.exponentialRampToValueAtTime(vel * 0.34, time + 0.16);
g.gain.exponentialRampToValueAtTime(0.0001, time + 1.48);
body.connect(g);
if (pan) {
g.connect(pan);
pan.connect(padBus);
pan.connect(reverbSend);
} else {
g.connect(padBus);
g.connect(reverbSend);
}
}
function triggerMelodicChime(time, freq, vel) {
const osc = audioCtx.createOscillator(), harm = audioCtx.createOscillator();
const g = audioCtx.createGain();
osc.type = 'sine'; osc.frequency.setValueAtTime(freq, time);
harm.type = 'sine'; harm.frequency.setValueAtTime(freq * 2.0, time);
const hG = audioCtx.createGain(); hG.gain.value = 0.22;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.015);
g.gain.exponentialRampToValueAtTime(0.0001, time + 1.25);
osc.connect(g); harm.connect(hG); hG.connect(g);
g.connect(padBus); g.connect(reverbSend);
osc.start(time); harm.start(time);
osc.stop(time + 1.3); harm.stop(time + 1.3);
}
function triggerTomFill(time, startF, endF, vel) {
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(startF, time);
osc.frequency.exponentialRampToValueAtTime(endF, time + 0.13);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.006);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.19);
osc.connect(g); g.connect(drumBus); g.connect(reverbSend);
osc.start(time); osc.stop(time + 0.22);
}
function triggerGhostSnare(time, vel) {
const len = Math.floor(audioCtx.sampleRate * 0.055);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.9);
const n = audioCtx.createBufferSource(); n.buffer = buf;
const bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1950; bp.Q.value = 1.4;
const g = audioCtx.createGain(); g.gain.setValueAtTime(vel, time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
n.connect(bp); bp.connect(g); g.connect(drumBus); g.connect(reverbSend);
n.start(time);
}
function triggerCymbalSwell(time, durSec) {
const len = Math.floor(audioCtx.sampleRate * durSec);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(i / len, 2.4) * 0.4;
const src = audioCtx.createBufferSource(); src.buffer = buf;
const hp = audioCtx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5400;
const g = audioCtx.createGain(); g.gain.setValueAtTime(0.065, time);
src.connect(hp); hp.connect(g); g.connect(reverbSend);
src.start(time);
}
function triggerBowedCello(time, freq, durSec, vel) {
const osc1 = audioCtx.createOscillator(), osc2 = audioCtx.createOscillator();
const vib = audioCtx.createOscillator(), vibG = audioCtx.createGain();
const lp = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(freq, time);
osc2.type = 'triangle'; osc2.frequency.setValueAtTime(freq * 1.002, time);
vib.frequency.value = 4.6; vibG.gain.value = 5.5;
vib.connect(vibG); vibG.connect(osc1.detune); vibG.connect(osc2.detune);
lp.type = 'lowpass';
lp.frequency.setValueAtTime(240, time);
lp.frequency.exponentialRampToValueAtTime(860, time + durSec * 0.45);
lp.frequency.exponentialRampToValueAtTime(280, time + durSec);
lp.Q.value = 1.25;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + durSec * 0.35);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.25);
osc1.connect(lp); osc2.connect(lp); lp.connect(g);
g.connect(padBus); g.connect(reverbSend);
vib.start(time); osc1.start(time); osc2.start(time);
vib.stop(time + durSec + 0.3); osc1.stop(time + durSec + 0.3); osc2.stop(time + durSec + 0.3);
}
function triggerHarmonicLatchArp(time, chordKeys, upward, vel) {
const notes = upward ? [chordKeys[1], chordKeys[2], chordKeys[3], chordKeys[4] * 2] : [chordKeys[4] * 2, chordKeys[3], chordKeys[2], chordKeys[1]];
notes.forEach((f, i) => {
const t = time + i * (liveStepSec * 0.38);
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
const bp = audioCtx.createBiquadFilter();
osc.type = 'triangle';
osc.frequency.setValueAtTime(f, t);
bp.type = 'lowpass';
bp.frequency.setValueAtTime(3400, t);
bp.frequency.exponentialRampToValueAtTime(680, t + 0.55);
g.gain.setValueAtTime(0.0001, t);
g.gain.linearRampToValueAtTime(vel * (1 - i * 0.12), t + 0.006);
g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
osc.connect(bp); bp.connect(g); g.connect(padBus); g.connect(reverbSend);
osc.start(t); osc.stop(t + 0.66);
});
}
function triggerSubImpactMarker(time, baseFreq) {
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(baseFreq * 2.4, time);
osc.frequency.exponentialRampToValueAtTime(Math.max(32, baseFreq * 0.75), time + 0.42);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(0.22, time + 0.015);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.55);
osc.connect(g); g.connect(drumBus);
osc.start(time); osc.stop(time + 0.6);
}
function triggerSpeedRatchetHat(time, count, stepSpan) {
for (let r = 0; r < count; r++) {
triggerCrispHat(time + (r / count) * stepSpan, 0.022 + r * 0.006, false);
}
}
const pendingSoundCues = [];
let filterHoverBoost = 0;
let lastCueTimeByKind = {};
function queueQuantizedSoundCue(kind, minGapMs) {
const nowMs = performance.now();
if (lastCueTimeByKind[kind] && (nowMs - lastCueTimeByKind[kind]) < (minGapMs || 260)) return;
lastCueTimeByKind[kind] = nowMs;
if (!audioRunning || !audioCtx) return;
if (pendingSoundCues.length < 4) pendingSoundCues.push(kind);
}
function triggerPsychedelicShimmer(time, rootFreq, vel) {
[1.5, 1.875, 2.0, 2.5].forEach((ratio, idx) => {
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
osc.frequency.setValueAtTime(rootFreq * ratio, time + idx * 0.025);
osc.detune.setValueAtTime((idx - 1.5) * 6, time);
g.gain.setValueAtTime(0.0001, time + idx * 0.025);
g.gain.linearRampToValueAtTime(vel * (1 - idx * 0.16), time + idx * 0.025 + 0.08);
g.gain.exponentialRampToValueAtTime(0.0001, time + 1.35);
if (pan) {
pan.pan.setValueAtTime((idx % 2 === 0 ? -0.55 : 0.55), time);
osc.connect(g); g.connect(pan); pan.connect(reverbSend); pan.connect(padBus);
} else {
osc.connect(g); g.connect(reverbSend); g.connect(padBus);
}
osc.start(time + idx * 0.025);
osc.stop(time + 1.42);
});
}
function triggerInteractiveGuitarRiff(time, chordKeys) {
const riff = [chordKeys[0] * 2, chordKeys[2] * 2, chordKeys[3] * 2, chordKeys[4] * 2];
riff.forEach((f, idx) => {
triggerGuitarPluck(time + idx * (liveStepSec * 0.5), f, 0.068 * (1 - idx * 0.1), idx % 2 === 0 ? -0.45 : 0.45);
});
}
function triggerInteractivePercFill(time) {
triggerTomFill(time, 195, 118, 0.115);
triggerGhostSnare(time + liveStepSec * 0.33, 0.075);
triggerCrispHat(time + liveStepSec * 0.66, 0.045, true);
}
function processQuantizedInteractiveCues(step, time, chord) {
if (!pendingSoundCues.length) return;
if (step % 2 !== 0) return;
const cue = pendingSoundCues.shift();
if (cue === 'card-riff') {
triggerInteractiveGuitarRiff(time, chord.keys);
} else if (cue === 'holo-shimmer') {
triggerPsychedelicShimmer(time, chord.keys[1], 0.036);
} else if (cue === 'rail-perc') {
triggerInteractivePercFill(time);
} else if (cue === 'lexicon-chime') {
triggerMelodicChime(time, chord.keys[4] * 2, 0.042);
triggerMelodicChime(time + liveStepSec * 0.5, chord.keys[2] * 4, 0.024);
} else if (cue === 'headline-bloom') {
triggerHarmonicLatchArp(time, chord.keys, true, 0.048);
triggerPsychedelicShimmer(time, chord.keys[0], 0.030);
}
}
let lastGuiLatchMs = 0;
function fireGuiSoundLatch(kind) {
if (gateOpen || revealRunning) return;
const nowMs = performance.now();
if (nowMs - lastGuiLatchMs < 6500) return;
lastGuiLatchMs = nowMs;
if (kind === 'card') {
const cards = offshootGrid ? offshootGrid.querySelectorAll('.offshoot-card') : [];
if (cards.length) {
const c = cards[latchCardCursor % cards.length];
latchCardCursor++;
c.classList.remove('sound-latched');
void c.offsetWidth;
c.classList.add('sound-latched');
}
} else if (kind === 'pin') {
const activePins = spatialPinsData.filter(p => p.planeIdx === activePlaneIdx && p.el.style.opacity !== '0');
if (activePins.length) {
const p = activePins[latchPinCursor % activePins.length];
latchPinCursor++;
p.el.classList.remove('sound-latched');
void p.el.offsetWidth;
p.el.classList.add('sound-latched');
}
} else if (kind === 'dock') {
const hd = document.getElementById('holoDock');
if (hd) {
hd.classList.remove('sound-latched');
void hd.offsetWidth;
hd.classList.add('sound-latched');
}
const pt = document.getElementById('planeTitle');
if (pt) {
pt.classList.remove('sound-latched');
void pt.offsetWidth;
pt.classList.add('sound-latched');
}
}
}
let encoreAudioActive = false;
let lastVolToneMs = 0;
let lastVolLadderIdx = -1;
function updateGateAudioVisualMeter(val0to100, entry, chordName) {
const badge = document.getElementById('gatePitchBadge');
const barsWrap = document.getElementById('gateEqBars');
if (badge) {
if (val0to100 <= 1) {
badge.textContent = lang === 'ja' ? '♪ ミュート中 · 音量を選んで和音を試聴' : '♪ MUTED · TAP A BAR TO HEAR F#m11 TONE';
badge.classList.remove('ringing');
} else if (entry) {
badge.textContent = `♪ ${entry.note} (${Math.round(entry.hz)}Hz) · ${chordName} ${entry.deg}`;
badge.classList.add('ringing');
clearTimeout(badge.__ringT);
badge.__ringT = setTimeout(() => badge.classList.remove('ringing'), 420);
}
}
if (barsWrap) {
const bars = barsWrap.children;
const norm = Math.max(0, Math.min(1, val0to100 / 100));
for (let i = 0; i < bars.length; i++) {
const wave = norm <= 0.01 ? 2 : Math.round(3 + norm * 9 * (0.45 + 0.55 * Math.sin(i * 0.95 + performance.now() * 0.015)));
bars[i].style.height = Math.max(2, Math.min(12, wave)) + 'px';
}
}
document.querySelectorAll('#gateVolPresets .gate-vol-pad').forEach(btn => {
const pv = Number(btn.getAttribute('data-vol') || -1);
const match = (val0to100 <= 1 && pv === 0) || (val0to100 > 1 && Math.abs(pv - val0to100) <= 6);
btn.classList.toggle('active', match);
});
}
function playMelodicVolumeTone(val0to100, forcePlay, fixedGainPct) {
const clamped = Math.max(0, Math.min(100, Number(val0to100) || 0));
const lockVolumeUi = (typeof fixedGainPct === 'number');
const gainVal = lockVolumeUi ? Math.max(0, Math.min(100, Number(fixedGainPct) || 0)) : clamped;
const activeBar = audioRunning ? (Math.floor(currentStep / 16) % 4) : 0;
const activeChord = MODERN_CHORDS[activeBar] || MODERN_CHORDS[0];
const ladderIdx = clamped <= 1 ? -1 : Math.min(MELODIC_VOL_LADDER.length - 1, Math.floor(((clamped - 1) / 99) * MELODIC_VOL_LADDER.length));
const entry = ladderIdx >= 0 ? MELODIC_VOL_LADDER[ladderIdx] : null;
if (!lockVolumeUi) {
updateGateAudioVisualMeter(clamped, entry, activeChord.name);
}
if (gainVal <= 1 || clamped <= 1 || !entry) {
if (!lockVolumeUi) lastVolLadderIdx = -1;
return;
}
const nowMs = performance.now();
if (!forcePlay && ladderIdx === lastVolLadderIdx && (nowMs - lastVolToneMs) < 120) return;
if (!forcePlay && (nowMs - lastVolToneMs) < 52) return;
lastVolToneMs = nowMs;
if (!lockVolumeUi) lastVolLadderIdx = ladderIdx;
if (!audioCtx && !initModernAudio()) return;
if (audioCtx.state === 'suspended') {
try { audioCtx.resume(); } catch (_) {}
}
gateCymaticPulse = 1.0;
window.__arrivalAudioPulse = 1.0;
gateCymaticFreqRatio = (ladderIdx + 1) / MELODIC_VOL_LADDER.length;
let leadHz = entry.hz;
let graceHz = activeChord.jazzVoicing[ladderIdx % activeChord.jazzVoicing.length];
if (audioRunning) {
const chordPool = [
activeChord.keys[0],
activeChord.jazzVoicing[0],
activeChord.jazzVoicing[1],
activeChord.jazzVoicing[2],
activeChord.jazzVoicing[3],
activeChord.jazzVoicing[4],
activeChord.jazzVoicing[0] * 2,
activeChord.jazzVoicing[1] * 2,
activeChord.jazzVoicing[2] * 2,
activeChord.jazzVoicing[3] * 2,
activeChord.jazzVoicing[4] * 2,
activeChord.keys[0] * 4
];
leadHz = chordPool[ladderIdx] || entry.hz;
graceHz = chordPool[Math.max(0, ladderIdx - 2)] || (leadHz * 0.75);
} else {
graceHz = MELODIC_VOL_LADDER[Math.max(0, ladderIdx - 2)].hz;
}
const norm = Math.max(0.04, Math.min(1, gainVal / 100));
const t0 = audioCtx.currentTime + 0.004;
const carrier = audioCtx.createOscillator();
const mod = audioCtx.createOscillator();
const modG = audioCtx.createGain();
const warmSub = audioCtx.createOscillator();
const lp = audioCtx.createBiquadFilter();
const env = audioCtx.createGain();
carrier.type = 'sine';
carrier.frequency.setValueAtTime(leadHz, t0);
warmSub.type = 'triangle';
warmSub.frequency.setValueAtTime(leadHz, t0);
mod.type = 'sine';
mod.frequency.setValueAtTime(leadHz * 7.0, t0);
modG.gain.setValueAtTime(leadHz * 0.85 * (0.4 + norm * 0.6), t0);
modG.gain.exponentialRampToValueAtTime(0.01, t0 + 0.095);
lp.type = 'lowpass';
lp.frequency.setValueAtTime(2800 + norm * 2400, t0);
lp.frequency.exponentialRampToValueAtTime(680, t0 + 0.72);
const peakAmp = (audioRunning ? 0.11 : 0.16) * Math.pow(norm, 0.88);
env.gain.setValueAtTime(0.0001, t0);
env.gain.linearRampToValueAtTime(peakAmp, t0 + 0.009);
env.gain.exponentialRampToValueAtTime(peakAmp * 0.36, t0 + 0.16);
env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.78);
const triG = audioCtx.createGain();
triG.gain.value = 0.32;
mod.connect(modG);
modG.connect(carrier.frequency);
carrier.connect(lp);
warmSub.connect(triG);
triG.connect(lp);
lp.connect(env);
if (previewBus) env.connect(previewBus);
const graceOsc = audioCtx.createOscillator();
const graceEnv = audioCtx.createGain();
graceOsc.type = 'sine';
graceOsc.frequency.setValueAtTime(graceHz * (graceHz < 210 ? 2 : 1), t0 + 0.048);
graceEnv.gain.setValueAtTime(0.0001, t0 + 0.048);
graceEnv.gain.linearRampToValueAtTime(peakAmp * 0.42, t0 + 0.064);
graceEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.68);
graceOsc.connect(graceEnv);
if (previewBus) graceEnv.connect(previewBus);
mod.start(t0); carrier.start(t0); warmSub.start(t0);
mod.stop(t0 + 0.82); carrier.stop(t0 + 0.82); warmSub.stop(t0 + 0.82);
graceOsc.start(t0 + 0.048); graceOsc.stop(t0 + 0.72);
}
function triggerJazzRhodesChord(time, freqs, durSec, vel, panVal) {
const lp = audioCtx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(2100, time);
lp.frequency.exponentialRampToValueAtTime(580, time + durSec);
lp.Q.value = 0.9;
const busG = audioCtx.createGain();
busG.gain.setValueAtTime(0.0001, time);
busG.gain.linearRampToValueAtTime(vel, time + 0.012);
busG.gain.exponentialRampToValueAtTime(vel * 0.48, time + Math.min(0.24, durSec * 0.35));
busG.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.16);
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
lp.connect(busG);
if (pan) {
pan.pan.setValueAtTime(panVal || -0.18, time);
busG.connect(pan);
pan.connect(jazzBus || padBus);
pan.connect(reverbSend);
} else {
busG.connect(jazzBus || padBus);
busG.connect(reverbSend);
}
freqs.forEach((f, i) => {
const strumT = time + i * 0.011;
const osc = audioCtx.createOscillator();
const tine = audioCtx.createOscillator();
const tineG = audioCtx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(f, strumT);
tine.type = 'sine';
tine.frequency.setValueAtTime(f * 7.0, strumT);
tineG.gain.setValueAtTime(f * 0.55, strumT);
tineG.gain.exponentialRampToValueAtTime(0.01, strumT + 0.065);
tine.connect(tineG);
tineG.connect(osc.frequency);
osc.connect(lp);
tine.start(strumT); osc.start(strumT);
tine.stop(strumT + durSec + 0.2); osc.stop(strumT + durSec + 0.2);
});
}
function triggerWalkingUprightBass(time, freq, durSec, vel) {
const fund = audioCtx.createOscillator();
const wood = audioCtx.createOscillator();
const bodyLP = audioCtx.createBiquadFilter();
const chestEQ = audioCtx.createBiquadFilter();
const g = audioCtx.createGain();
fund.type = 'triangle';
fund.frequency.setValueAtTime(freq * 1.018, time);
fund.frequency.exponentialRampToValueAtTime(freq, time + 0.032);
wood.type = 'sawtooth';
wood.frequency.setValueAtTime(freq, time);
const woodG = audioCtx.createGain();
woodG.gain.value = 0.34;
bodyLP.type = 'lowpass';
bodyLP.frequency.setValueAtTime(520, time);
bodyLP.frequency.exponentialRampToValueAtTime(165, time + durSec * 0.78);
bodyLP.Q.value = 1.45;
chestEQ.type = 'peaking';
chestEQ.frequency.value = 145;
chestEQ.Q.value = 1.6;
chestEQ.gain.value = 3.5;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.010);
g.gain.exponentialRampToValueAtTime(vel * 0.52, time + 0.14);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.05);
fund.connect(bodyLP);
wood.connect(woodG);
woodG.connect(bodyLP);
bodyLP.connect(chestEQ);
chestEQ.connect(g);
g.connect(jazzBus || drumBus);
fund.start(time); wood.start(time);
fund.stop(time + durSec + 0.08); wood.stop(time + durSec + 0.08);
}
function triggerJazzRideCymbal(time, vel, bellAccent) {
const dur = bellAccent ? 0.38 : 0.28;
const len = Math.floor(audioCtx.sampleRate * dur);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) {
const t = i / audioCtx.sampleRate;
const shimmer = Math.sin(t * 2 * Math.PI * 834) * 0.28 +
Math.sin(t * 2 * Math.PI * 1287) * 0.24 +
Math.sin(t * 2 * Math.PI * 1943) * 0.20 +
(bellAccent ? Math.sin(t * 2 * Math.PI * 2680) * 0.32 : 0);
const sizzle = (Math.random() * 2 - 1) * 0.52;
d[i] = (shimmer + sizzle) * Math.exp(-i / (len * (bellAccent ? 0.44 : 0.34)));
}
const src = audioCtx.createBufferSource();
src.buffer = buf;
const bp = audioCtx.createBiquadFilter();
bp.type = 'highpass';
bp.frequency.value = bellAccent ? 2400 : 3800;
const g = audioCtx.createGain();
g.gain.setValueAtTime(vel, time);
g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
src.connect(bp); bp.connect(g);
if (pan) {
pan.pan.setValueAtTime(0.28, time);
g.connect(pan); pan.connect(jazzBus || drumBus); pan.connect(reverbSend);
} else {
g.connect(jazzBus || drumBus);
}
src.start(time);
}
function triggerBrushedJazzSnare(time, vel, longSwirl) {
const dur = longSwirl ? 0.19 : 0.085;
const len = Math.floor(audioCtx.sampleRate * dur);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) {
const env = longSwirl ? Math.sin((i / len) * Math.PI) : Math.pow(1 - i / len, 2.1);
d[i] = (Math.random() * 2 - 1) * env;
}
const src = audioCtx.createBufferSource();
src.buffer = buf;
const bp = audioCtx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.value = longSwirl ? 2650 : 3100;
bp.Q.value = 0.95;
const g = audioCtx.createGain();
g.gain.setValueAtTime(vel, time);
g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.01);
src.connect(bp); bp.connect(g);
g.connect(jazzBus || drumBus); g.connect(reverbSend);
src.start(time);
}
function triggerMutedJazzTrumpet(time, freq, durSec, vel, scoopFrom) {
const osc = audioCtx.createOscillator();
const vib = audioCtx.createOscillator();
const vibG = audioCtx.createGain();
const f1 = audioCtx.createBiquadFilter();
const f2 = audioCtx.createBiquadFilter();
const g = audioCtx.createGain();
osc.type = 'sawtooth';
if (scoopFrom) {
osc.frequency.setValueAtTime(scoopFrom, time);
osc.frequency.exponentialRampToValueAtTime(freq, time + Math.min(0.075, durSec * 0.25));
} else {
osc.frequency.setValueAtTime(freq, time);
}
vib.frequency.value = 5.3;
vibG.gain.setValueAtTime(0.1, time);
vibG.gain.linearRampToValueAtTime(8.5, time + Math.min(0.24, durSec * 0.55));
vib.connect(vibG);
vibG.connect(osc.detune);
f1.type = 'bandpass'; f1.frequency.value = 1120; f1.Q.value = 2.6;
f2.type = 'bandpass'; f2.frequency.value = 2580; f2.Q.value = 3.4;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.032);
g.gain.setValueAtTime(vel * 0.82, time + durSec * 0.68);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.14);
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
osc.connect(f1); osc.connect(f2);
f1.connect(g); f2.connect(g);
if (pan) {
pan.pan.setValueAtTime(0.22, time);
g.connect(pan); pan.connect(jazzBus || padBus); pan.connect(reverbSend);
} else {
g.connect(jazzBus || padBus); g.connect(reverbSend);
}
vib.start(time); osc.start(time);
vib.stop(time + durSec + 0.18); osc.stop(time + durSec + 0.18);
}
function triggerJunoPolySynth(time, freqs, durSec, vel) {
const lp = audioCtx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(360, time);
lp.frequency.exponentialRampToValueAtTime(3200, time + 0.045);
lp.frequency.exponentialRampToValueAtTime(520, time + durSec);
lp.Q.value = 2.4;
const g = audioCtx.createGain();
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.014);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.10);
lp.connect(g); g.connect(padBus); g.connect(reverbSend);
freqs.forEach((f, idx) => {
[-8, 8].forEach(det => {
const osc = audioCtx.createOscillator();
osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
osc.frequency.setValueAtTime(f, time);
osc.detune.setValueAtTime(det, time);
osc.connect(lp);
osc.start(time); osc.stop(time + durSec + 0.14);
});
});
}
function triggerJazzySynthArpNote(time, freq, durSec, vel, panVal) {
const osc1 = audioCtx.createOscillator();
const osc2 = audioCtx.createOscillator();
const lp = audioCtx.createBiquadFilter();
const g = audioCtx.createGain();
osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(freq, time);
osc2.type = 'triangle'; osc2.frequency.setValueAtTime(freq * 2.0, time); osc2.detune.setValueAtTime(6, time);
const o2g = audioCtx.createGain(); o2g.gain.value = 0.28;
lp.type = 'lowpass';
lp.frequency.setValueAtTime(3800, time);
lp.frequency.exponentialRampToValueAtTime(640, time + durSec);
lp.Q.value = 2.8;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.006);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.04);
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
osc1.connect(lp); osc2.connect(o2g); o2g.connect(lp); lp.connect(g);
if (pan) {
pan.pan.setValueAtTime(panVal || 0, time);
g.connect(pan); pan.connect(padBus); pan.connect(reverbSend);
} else {
g.connect(padBus); g.connect(reverbSend);
}
osc1.start(time); osc2.start(time);
osc1.stop(time + durSec + 0.06); osc2.stop(time + durSec + 0.06);
}
function triggerAmbientVocalChoir(time, freqs, durSec, vel) {
const f1 = audioCtx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 4.2;
const f2 = audioCtx.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 4.8;
const f3 = audioCtx.createBiquadFilter(); f3.type = 'bandpass'; f3.Q.value = 5.5;
f1.frequency.setValueAtTime(360, time); f1.frequency.exponentialRampToValueAtTime(710, time + durSec * 0.55);
f2.frequency.setValueAtTime(780, time); f2.frequency.exponentialRampToValueAtTime(1180, time + durSec * 0.55);
f3.frequency.setValueAtTime(2380, time); f3.frequency.exponentialRampToValueAtTime(2620, time + durSec * 0.55);
const mixG = audioCtx.createGain();
mixG.gain.setValueAtTime(0.0001, time);
mixG.gain.linearRampToValueAtTime(vel, time + durSec * 0.32);
mixG.gain.setValueAtTime(vel * 0.88, time + durSec * 0.72);
mixG.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.45);
f1.connect(mixG); f2.connect(mixG); f3.connect(mixG);
mixG.connect(voxBus || padBus);
mixG.connect(reverbSend);
const vib = audioCtx.createOscillator();
const vibG = audioCtx.createGain();
vib.frequency.value = 4.9; vibG.gain.value = 6.5;
vib.connect(vibG);
vib.start(time); vib.stop(time + durSec + 0.5);
freqs.forEach((f, idx) => {
const osc = audioCtx.createOscillator();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(f, time);
osc.detune.setValueAtTime((idx - 1) * 7, time);
vibG.connect(osc.detune);
osc.connect(f1); osc.connect(f2); osc.connect(f3);
osc.start(time); osc.stop(time + durSec + 0.5);
});
}
function triggerChoppedVocalSlice(time, freq, durSec, vowelMode, vel) {
const vowels = [
[730, 1150, 2580],
[450, 840, 2420],
[560, 1780, 2520]
];
const vw = vowels[vowelMode % vowels.length];
const src = audioCtx.createOscillator();
const sub = audioCtx.createOscillator();
src.type = 'sawtooth';
src.frequency.setValueAtTime(freq * 0.96, time);
src.frequency.exponentialRampToValueAtTime(freq, time + 0.022);
sub.type = 'sawtooth';
sub.frequency.setValueAtTime(freq * 1.004, time);
const f1 = audioCtx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = vw[0]; f1.Q.value = 4.5;
const f2 = audioCtx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = vw[1]; f2.Q.value = 5.2;
const f3 = audioCtx.createBiquadFilter(); f3.type = 'bandpass'; f3.frequency.value = vw[2]; f3.Q.value = 6.0;
const g = audioCtx.createGain();
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.010);
g.gain.setValueAtTime(vel * 0.85, time + Math.max(0.02, durSec - 0.018));
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.015);
src.connect(f1); src.connect(f2); src.connect(f3);
sub.connect(f1); sub.connect(f2);
f1.connect(g); f2.connect(g); f3.connect(g);
g.connect(voxBus || padBus); g.connect(reverbSend);
src.start(time); sub.start(time);
src.stop(time + durSec + 0.03); sub.stop(time + durSec + 0.03);
}
function triggerEncoreStrings(time, chordKeys, durSec) {
const notes = [chordKeys[0] * 2, chordKeys[2] * 2, chordKeys[3] * 2, chordKeys[4] * 2];
const lp = audioCtx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(420, time);
lp.frequency.exponentialRampToValueAtTime(2550, time + durSec * 0.42);
lp.frequency.exponentialRampToValueAtTime(920, time + durSec);
lp.Q.value = 0.85;
const busG = audioCtx.createGain();
busG.gain.setValueAtTime(0.0001, time);
busG.gain.linearRampToValueAtTime(0.050, time + durSec * 0.34);
busG.gain.setValueAtTime(0.046, time + durSec * 0.76);
busG.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.35);
lp.connect(busG);
busG.connect(orchBus || padBus);
busG.connect(reverbSend);
notes.forEach((freq, idx) => {
[-7, 7].forEach((det) => {
const osc = audioCtx.createOscillator();
osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
osc.frequency.setValueAtTime(freq, time);
osc.detune.setValueAtTime(det + (idx - 1.5) * 3, time);
osc.connect(lp);
osc.start(time);
osc.stop(time + durSec + 0.4);
});
});
}
function triggerSpiccatoStrings(time, freq, vel, panVal) {
const osc1 = audioCtx.createOscillator();
const osc2 = audioCtx.createOscillator();
const bp = audioCtx.createBiquadFilter();
const g = audioCtx.createGain();
osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(freq, time);
osc2.type = 'sawtooth'; osc2.frequency.setValueAtTime(freq, time); osc2.detune.setValueAtTime(9, time);
bp.type = 'lowpass';
bp.frequency.setValueAtTime(2650, time);
bp.frequency.exponentialRampToValueAtTime(780, time + 0.14);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.014);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
osc1.connect(bp); osc2.connect(bp); bp.connect(g);
if (pan) {
pan.pan.setValueAtTime(panVal || -0.32, time);
g.connect(pan); pan.connect(orchBus || padBus); pan.connect(reverbSend);
} else {
g.connect(orchBus || padBus); g.connect(reverbSend);
}
osc1.start(time); osc2.start(time);
osc1.stop(time + 0.19); osc2.stop(time + 0.19);
}
function triggerEncoreBrass(time, rootFreq, durSec, vel) {
const freqs = [rootFreq, rootFreq * 1.498, rootFreq * 2.0];
const lp = audioCtx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(240, time);
lp.frequency.exponentialRampToValueAtTime(2100, time + Math.min(0.28, durSec * 0.32));
lp.frequency.exponentialRampToValueAtTime(640, time + durSec);
lp.Q.value = 1.55;
const g = audioCtx.createGain();
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + Math.min(0.14, durSec * 0.22));
g.gain.exponentialRampToValueAtTime(vel * 0.65, time + durSec * 0.72);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.18);
lp.connect(g);
g.connect(orchBus || padBus);
g.connect(reverbSend);
freqs.forEach((f, i) => {
const osc = audioCtx.createOscillator();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(f, time);
osc.detune.setValueAtTime(i === 1 ? 5 : -5, time);
osc.connect(lp);
osc.start(time);
osc.stop(time + durSec + 0.22);
});
}
function triggerJazzHornSectionStab(time, hornFreqs, durSec, vel) {
const lp = audioCtx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.setValueAtTime(420, time);
lp.frequency.exponentialRampToValueAtTime(3400, time + 0.032);
lp.frequency.exponentialRampToValueAtTime(820, time + durSec);
lp.Q.value = 1.85;
const g = audioCtx.createGain();
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.016);
g.gain.exponentialRampToValueAtTime(vel * 0.55, time + durSec * 0.65);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.09);
lp.connect(g);
g.connect(orchBus || padBus);
g.connect(reverbSend);
hornFreqs.forEach((f, idx) => {
const osc = audioCtx.createOscillator();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(f * 0.985, time);
osc.frequency.exponentialRampToValueAtTime(f, time + 0.018);
osc.detune.setValueAtTime((idx - 1) * 6, time);
osc.connect(lp);
osc.start(time);
osc.stop(time + durSec + 0.12);
});
}
function triggerEncoreConga(time, high, vel) {
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
osc.type = 'triangle';
const startF = high ? 430 : 285;
const endF = high ? 255 : 162;
osc.frequency.setValueAtTime(startF, time);
osc.frequency.exponentialRampToValueAtTime(endF, time + 0.085);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.004);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
osc.connect(g);
if (pan) {
pan.pan.setValueAtTime(high ? 0.42 : -0.42, time);
g.connect(pan); pan.connect(drumBus); pan.connect(reverbSend);
} else {
g.connect(drumBus);
}
osc.start(time); osc.stop(time + 0.16);
}
function triggerJazzWoodClave(time, vel) {
const osc = audioCtx.createOscillator();
const bp = audioCtx.createBiquadFilter();
const g = audioCtx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(1680, time);
osc.frequency.exponentialRampToValueAtTime(1420, time + 0.028);
bp.type = 'bandpass'; bp.frequency.value = 1620; bp.Q.value = 4.5;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(vel, time + 0.002);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.042);
osc.connect(bp); bp.connect(g); g.connect(drumBus); g.connect(reverbSend);
osc.start(time); osc.stop(time + 0.05);
}
function triggerEncoreShaker(time, vel) {
const len = Math.floor(audioCtx.sampleRate * 0.042);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
const src = audioCtx.createBufferSource(); src.buffer = buf;
const hp = audioCtx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 7800; hp.Q.value = 1.1;
const g = audioCtx.createGain();
g.gain.setValueAtTime(vel, time);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.042);
src.connect(hp); hp.connect(g); g.connect(drumBus);
src.start(time);
}
function triggerTechHouseKick(time) {
const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(148, time);
osc.frequency.exponentialRampToValueAtTime(48, time + 0.065);
osc.frequency.exponentialRampToValueAtTime(38, time + 0.19);
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(0.28, time + 0.004);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.21);
osc.connect(g); g.connect(drumBus);
osc.start(time); osc.stop(time + 0.23);
}
function triggerTechHouseOffHat(time, vel) {
const len = Math.floor(audioCtx.sampleRate * 0.11);
const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
const src = audioCtx.createBufferSource(); src.buffer = buf;
const hp = audioCtx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6800;
const g = audioCtx.createGain();
g.gain.setValueAtTime(vel, time);
g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
src.connect(hp); hp.connect(g); g.connect(drumBus);
src.start(time);
}
function triggerTechHouseBass(time, freq, durSec, accent) {
const osc = audioCtx.createOscillator();
const sub = audioCtx.createOscillator();
const lp = audioCtx.createBiquadFilter();
const g = audioCtx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(freq, time);
sub.type = 'sine';
sub.frequency.setValueAtTime(freq * 0.5, time);
lp.type = 'lowpass';
lp.frequency.setValueAtTime(accent ? 820 : 480, time);
lp.frequency.exponentialRampToValueAtTime(125, time + durSec);
lp.Q.value = accent ? 4.0 : 2.4;
g.gain.setValueAtTime(0.0001, time);
g.gain.linearRampToValueAtTime(accent ? 0.14 : 0.095, time + 0.008);
g.gain.exponentialRampToValueAtTime(0.0001, time + durSec);
osc.connect(lp); sub.connect(lp); lp.connect(g); g.connect(drumBus);
osc.start(time); sub.start(time);
osc.stop(time + durSec + 0.03); sub.stop(time + durSec + 0.03);
}
function scheduleBeatChopManipulation(stage, bar, step, time, sSec, isFillBar) {
if (!chopGateGain || !manipFilter || stage <= 1) return;
if (stage >= 2 && (step === 0 || step === 10)) {
chopGateGain.gain.cancelScheduledValues(time);
chopGateGain.gain.setValueAtTime(0.54, time);
chopGateGain.gain.linearRampToValueAtTime(1.0, time + sSec * 1.35);
}
if (stage >= 3 && isFillBar) {
if (step === 12) {
manipFilter.Q.setValueAtTime(3.2, time);
manipFilter.frequency.cancelScheduledValues(time);
manipFilter.frequency.setValueAtTime(14000, time);
manipFilter.frequency.exponentialRampToValueAtTime(720, time + sSec * 3.4);
manipFilter.frequency.exponentialRampToValueAtTime(17500, time + sSec * 4.02);
} else if (step === 0) {
manipFilter.Q.setValueAtTime(0.85, time);
manipFilter.frequency.setValueAtTime(17500, time);
}
}
if (stage >= 4) {
if ((bar % 2 === 1 && (step === 7 || step === 14 || step === 15)) || (isFillBar && step >= 13)) {
const slices = (step === 15) ? 4 : 2;
const sliceDur = sSec / slices;
chopGateGain.gain.cancelScheduledValues(time);
for (let k = 0; k < slices; k++) {
const st = time + k * sliceDur;
chopGateGain.gain.setValueAtTime(1.0, st);
chopGateGain.gain.linearRampToValueAtTime(0.06, st + sliceDur * 0.52);
chopGateGain.gain.linearRampToValueAtTime(1.0, st + sliceDur * 0.94);
}
}
if (bar % 4 === 2 && step === 6) {
manipFilter.Q.setValueAtTime(4.0, time);
manipFilter.frequency.cancelScheduledValues(time);
manipFilter.frequency.setValueAtTime(16000, time);
manipFilter.frequency.exponentialRampToValueAtTime(980, time + sSec * 1.2);
manipFilter.frequency.exponentialRampToValueAtTime(17500, time + sSec * 2.05);
}
}
}
function scheduleCountdownSymphony(chosenVol) {
if (chosenVol <= 1) return;
if (!audioCtx && !initModernAudio()) return;
if (audioCtx.state === 'suspended') {
try { audioCtx.resume(); } catch (_) {}
}
const t0 = audioCtx.currentTime + 0.03;
triggerBowedCello(t0, 92.50, 2.4, 0.062);
triggerJazzRhodesChord(t0 + 0.02, MODERN_CHORDS[0].jazzVoicing, 2.2, 0.055, -0.2);
triggerJazzRideCymbal(t0, 0.052, true);
triggerMutedJazzTrumpet(t0 + 1.05, 415.30, 0.95, 0.048, 369.99);
triggerJazzWoodClave(t0 + 1.05, 0.05);
triggerEncoreStrings(t0 + 2.10, MODERN_CHORDS[1].keys, 2.1);
triggerAmbientVocalChoir(t0 + 2.15, [369.99, 440.00, 554.37], 2.0, 0.048);
triggerJazzRideCymbal(t0 + 2.10, 0.048, false);
const arpClimb = [277.18, 329.63, 415.30, 493.88, 554.37, 659.25, 739.99, 830.61];
arpClimb.forEach((hz, i) => {
triggerJazzySynthArpNote(t0 + 3.20 + i * 0.11, hz, 0.16, 0.036 + i * 0.003, (i % 2 === 0 ? -0.45 : 0.45));
});
triggerEncoreConga(t0 + 3.35, false, 0.085);
triggerEncoreConga(t0 + 3.55, true, 0.095);
triggerJazzHornSectionStab(t0 + 4.20, MODERN_CHORDS[3].hornVoicing, 0.95, 0.068);
triggerCymbalSwell(t0 + 4.15, 1.15);
}
function computeTempoFactorFromPace(p) {
if (p < 0) return Math.max(0.68, 0.84 - Math.min(1.6, Math.abs(p)) * 0.09);
if (p <= 1.0) return 0.76 + p * 0.24;
return Math.min(1.44, 1.0 + (p - 1.0) * 0.165);
}
function scheduleModernStep(stepIdx, time) {
const bar = Math.floor(stepIdx / 16), step = stepIdx % 16;
const stage = Math.max(1, Math.min(4, voyageLoopStage));
const isHook = bar >= 8, isBreak = bar === 15;
const isFillBar = (bar % 4 === 3);
const chord = MODERN_CHORDS[bar % 4];
const gPat = GUITAR_PATTERNS[bar % 2];
const sSec = liveStepSec;
const jazzSwing = (step % 2 === 1) ? sSec * 0.14 : 0;
const swTime = time + jazzSwing;
processQuantizedInteractiveCues(step, time, chord);
const isRewind = paceScale < -0.05;
const isHighSpeed = paceScale > 1.32;
const latchDelayMs = Math.max(0, (time - audioCtx.currentTime) * 1000);
scheduleBeatChopManipulation(stage, bar, step, time, sSec, isFillBar);
if (((bar === 7 || bar === 15) && step === 10) || (isRewind && step === 8 && bar % 2 === 1)) {
triggerCymbalSwell(time, sSec * 6);
}
if (step === 0) {
setTimeout(() => { if (audioRunning) bassPulse = isHook ? 1.0 : 0.68; }, latchDelayMs);
triggerAnalogSynthPad(time, chord.keys, sSec * 16, isHook);
triggerBowedCello(time, chord.keys[0] * 0.5, sSec * 15, isHook ? 0.046 : 0.032);
triggerJazzRhodesChord(time, chord.jazzVoicing, sSec * 7.5, isHook ? 0.052 : 0.040, -0.22);
if (isHook || bar % 2 === 0 || stage >= 2) {
triggerAmbientVocalChoir(time, [chord.jazzVoicing[1], chord.jazzVoicing[3], chord.jazzVoicing[4]], sSec * 14, stage >= 2 ? 0.044 : 0.032);
}
if (bar % 2 === 0) {
if (!guitarOnlyMode) triggerSubImpactMarker(time, chord.sub);
setTimeout(() => { if (audioRunning) fireGuiSoundLatch('dock'); }, latchDelayMs);
}
}
if (!isBreak) {
if (step === 6) {
triggerJazzRhodesChord(swTime, [chord.jazzVoicing[1], chord.jazzVoicing[2], chord.jazzVoicing[3]], sSec * 3.6, 0.036, 0.20);
} else if (step === 11 && (bar % 2 === 0 || stage >= 2)) {
triggerJazzRhodesChord(swTime, [chord.jazzVoicing[2], chord.jazzVoicing[3], chord.jazzVoicing[4]], sSec * 2.8, 0.034, -0.15);
} else if (step === 14 && bar % 2 === 1) {
const nextChord = MODERN_CHORDS[(bar + 1) % 4];
triggerJazzRhodesChord(time, nextChord.jazzVoicing.slice(0, 4), sSec * 2.2, 0.038, 0.24);
}
}
if (!guitarOnlyMode && !isBreak) {
if (step === 0 || step === 8) {
triggerJazzRideCymbal(time, stage >= 3 ? 0.044 : 0.034, step === 0 && bar % 4 === 0);
} else if (step === 4 || step === 12) {
triggerJazzRideCymbal(time, 0.030, false);
} else if (step === 7 || step === 15) {
triggerJazzRideCymbal(swTime, 0.026, false);
}
if (step === 4 || step === 12) {
triggerBrushedJazzSnare(time, 0.032, step === 12 && bar % 2 === 1);
} else if (step === 9 || step === 14) {
triggerBrushedJazzSnare(swTime, 0.018, false);
}
}
if (step === 4 && (bar % 2 === 1 || isHighSpeed) && !isBreak) {
triggerHarmonicLatchArp(time, chord.keys, !isRewind, isHook ? 0.048 : 0.035);
setTimeout(() => { if (audioRunning) fireGuiSoundLatch('card'); }, latchDelayMs);
}
const gIdx = gPat.indexOf(step);
if (gIdx !== -1 && !isBreak) {
const pickSlot = isRewind ? (chord.keys.length - 1 - (gIdx % chord.keys.length)) : (gIdx % chord.keys.length);
const noteFreq = chord.keys[pickSlot] * (gIdx >= 4 ? 2 : 1);
const humanVel = (isHook ? 0.088 : 0.070) * (gIdx === 0 ? 1.15 : 0.88 + Math.random() * 0.16);
const panPos = gIdx % 2 === 0 ? -0.36 : 0.36;
triggerGuitarPluck(swTime, noteFreq, humanVel, panPos);
}
if (bar >= 1 && !isBreak) {
if (step === 12 && (isHook || bar % 2 === 0)) {
triggerMelodicChime(time, chord.jazzVoicing[3] * 2, isHook ? 0.038 : 0.026);
setTimeout(() => { if (audioRunning) fireGuiSoundLatch('pin'); }, latchDelayMs);
}
if (step === 15 && bar % 2 === 1) {
triggerMelodicChime(swTime, chord.jazzVoicing[4] * 2, 0.024);
}
}
if (isHook && step === 2) triggerVocalFormant(time, chord.formant * 0.75, chord.formant, sSec * 10);
if (bar >= 1 && !guitarOnlyMode) {
if (step === 0) {
trigger808(time, chord.sub, isHook ? chord.subSlide : chord.sub, stage >= 2 ? sSec * 5.5 : sSec * 9.5);
triggerModernKick(time);
setTimeout(() => { if (audioRunning) kickPulse = isHook ? 1.0 : 0.74; }, latchDelayMs);
if (bar === 8 || bar === 0) {
setTimeout(() => { if (audioRunning) triggerAnamorphicSweep(); }, latchDelayMs);
}
} else if (step === 10 && !isBreak) {
if (stage === 1 || isHook) trigger808(time, chord.sub, chord.subSlide, sSec * 5.2);
if (isHook || isHighSpeed || stage >= 2) {
triggerModernKick(time);
setTimeout(() => { if (audioRunning) kickPulse = 0.85; }, latchDelayMs);
}
} else if (step === 14 && (isHook || isHighSpeed) && bar % 2 === 1 && !isBreak) {
triggerModernKick(time);
setTimeout(() => { if (audioRunning) kickPulse = 0.7; }, latchDelayMs);
}
if (step === 8 && !isBreak) {
triggerTrapRimSnare(time);
setTimeout(() => {
if (audioRunning) {
snarePulse = isHook ? 0.9 : 0.55;
if (isHighSpeed) fireGuiSoundLatch('card');
}
}, latchDelayMs);
}
if (!isBreak) {
if (step % 2 === 0) triggerCrispHat(time, step === 4 || step === 12 ? 0.046 : 0.030, step === 14 && isHook);
if ((isHook || isHighSpeed) && (step === 6 || step === 7)) {
triggerSpeedRatchetHat(time, isHighSpeed ? 3 : 2, sSec);
}
}
if (isFillBar || (isHighSpeed && bar % 2 === 1)) {
if (step === 12) triggerTomFill(time, 185, 112, 0.13);
if (step === 13) triggerGhostSnare(swTime, 0.08);
if (step === 14) {
triggerTomFill(time, 148, 86, 0.145);
triggerGhostSnare(time + sSec * 0.5, 0.07);
}
if (step === 15) {
triggerTomFill(time, 116, 68, 0.16);
triggerGhostSnare(time + sSec * 0.33, 0.075);
triggerGhostSnare(time + sSec * 0.66, 0.095);
}
}
}
if (stage >= 2 && !guitarOnlyMode) {
if (!isBreak && (step === 0 || step === 4 || step === 8 || step === 12)) {
const walkNote = chord.walk[Math.floor(step / 4) % chord.walk.length];
triggerWalkingUprightBass(time, walkNote, sSec * 3.85, step === 0 ? 0.155 : 0.135);
} else if (!isBreak && step === 15 && bar % 2 === 0) {
triggerWalkingUprightBass(swTime, chord.walk[3] * 1.122, sSec * 1.1, 0.088);
}
if (!isBreak && (step === 3 || (step === 10 && bar % 2 === 1))) {
triggerJunoPolySynth(swTime, [chord.jazzVoicing[1], chord.jazzVoicing[3], chord.jazzVoicing[4]], sSec * 2.6, 0.036);
}
const arpSteps = stage >= 4 ? [1, 2, 5, 6, 9, 11, 13, 14] : [2, 5, 9, 13];
const aPos = arpSteps.indexOf(step);
if (aPos !== -1 && !isBreak) {
const arpFreq = chord.soloScale[(aPos + bar * 2) % chord.soloScale.length];
triggerJazzySynthArpNote(swTime, arpFreq, sSec * 1.25, 0.028, (aPos % 2 === 0 ? -0.48 : 0.48));
}
if (!isBreak) {
if (step === 3 || step === 7 || step === 11 || (stage >= 4 && (step === 14 || step === 15))) {
const voxScale = chord.soloScale;
const vFreq = voxScale[(step + bar) % voxScale.length];
const dur = (stage >= 4 && step >= 14) ? sSec * 0.72 : sSec * 1.65;
triggerChoppedVocalSlice(swTime, vFreq, dur, step + bar, stage >= 4 ? 0.056 : 0.045);
}
}
if (!isBreak) {
triggerEncoreShaker(swTime, step % 2 === 1 ? 0.026 : 0.015);
const isClaveStep = (bar % 2 === 0)
? (step === 0 || step === 6 || step === 12)
: (step === 4 || step === 8);
if (isClaveStep) triggerJazzWoodClave(time, 0.044);
}
}
if ((stage >= 3 || encoreAudioActive) && !guitarOnlyMode) {
if (step === 0) {
triggerEncoreStrings(time, chord.keys, sSec * 15.5);
}
if (stage >= 3 && !isBreak && (step === 2 || step === 6 || step === 10 || step === 14)) {
const spicF = chord.jazzVoicing[(step / 2) % chord.jazzVoicing.length] * 2;
triggerSpiccatoStrings(time, spicF, 0.026, step % 4 === 2 ? -0.35 : 0.35);
}
if (step === 0 && bar % 2 === 0) {
triggerEncoreBrass(time, chord.keys[0], sSec * 11.0, 0.048);
} else if (step === 10 && bar % 2 === 1 && !isBreak) {
triggerJazzHornSectionStab(time, chord.hornVoicing, sSec * 2.8, 0.052);
} else if (step === 14 && !isBreak && (isHook || stage >= 4)) {
const nextHorns = MODERN_CHORDS[(bar + 1) % 4].hornVoicing;
triggerJazzHornSectionStab(time, nextHorns, sSec * 1.9, 0.054);
}
if (stage >= 3 && !isBreak) {
if (bar % 2 === 0 && (step === 2 || step === 7 || step === 11)) {
const sc = chord.soloScale;
const note = sc[(step === 2 ? 1 : (step === 7 ? 4 : 5)) % sc.length];
const scoop = step === 2 ? sc[0] : null;
triggerMutedJazzTrumpet(swTime, note, step === 11 ? sSec * 3.8 : sSec * 2.4, 0.040, scoop);
} else if (bar % 2 === 1 && (step === 4 || step === 9)) {
const sc = chord.soloScale;
const note = sc[(step === 4 ? 6 : 3) % sc.length];
triggerMutedJazzTrumpet(swTime, note, sSec * 3.4, 0.038, sc[2]);
}
}
if (!isBreak) {
if (step === 3 || step === 11) triggerEncoreConga(swTime, false, 0.095);
if (step === 6 || step === 13 || step === 15) triggerEncoreConga(swTime, true, 0.080);
}
}
if (stage >= 4 && !guitarOnlyMode && !isBreak) {
if (step % 4 === 0) {
triggerTechHouseKick(time);
if (step !== 0) setTimeout(() => { if (audioRunning) kickPulse = Math.max(kickPulse, 0.48); }, latchDelayMs);
}
if (step % 4 === 2) {
triggerTechHouseOffHat(time, 0.046);
}
if (step === 2 || step === 3 || step === 6 || step === 11 || step === 14) {
const bassF = (step === 6 || step === 14) ? chord.sub * 2.0 : (step === 11 ? chord.sub * 1.498 : chord.sub * 2.0);
triggerTechHouseBass(swTime, bassF, sSec * 1.5, step === 3 || step === 11);
}
if (step === 15 && bar % 2 === 1) {
const topVox = chord.soloScale[chord.soloScale.length - 1];
triggerChoppedVocalSlice(time, topVox, sSec * 0.45, 0, 0.052);
triggerChoppedVocalSlice(time + sSec * 0.5, topVox * 1.122, sSec * 0.45, 2, 0.056);
}
}
}
function schedulerTick() {
if (!audioRunning || !audioCtx) return;
liveTempoFactor += (computeTempoFactorFromPace(paceScale) - liveTempoFactor) * 0.18;
const effectiveBpm = BPM * liveTempoFactor;
liveStepSec = Math.max(0.068, Math.min(0.185, 60 / effectiveBpm / 4));
if (stereoDelayNode) {
stereoDelayNode.delayTime.setTargetAtTime(liveStepSec * 3.0, audioCtx.currentTime, 0.12);
}
while (nextStepTime < audioCtx.currentTime + 0.14) {
scheduleModernStep(currentStep, nextStepTime);
nextStepTime += liveStepSec;
currentStep = (currentStep + 1) % TOTAL_STEPS;
}
}
let lastUnmutedVol = 55;
function syncMuteButtonUI(norm) {
const isMuted = norm <= 0.01;
const btn = document.getElementById('audioMuteBtn');
const lbl = document.getElementById('audioMuteLbl');
const x1 = document.getElementById('volMuteX1');
const x2 = document.getElementById('volMuteX2');
if (x1) x1.setAttribute('opacity', isMuted ? '0.9' : '0');
if (x2) x2.setAttribute('opacity', isMuted ? '0.9' : '0');
if (btn) {
btn.classList.toggle('is-muted', isMuted);
btn.setAttribute('aria-pressed', String(!isMuted));
}
if (lbl) lbl.textContent = isMuted ? 'MUTE' : 'ON';
}
function setVolume(val0to100) {
const norm = Math.max(0, Math.min(1, val0to100 / 100));
if (val0to100 > 1) lastUnmutedVol = Math.round(val0to100);
document.getElementById('volWave1').setAttribute('opacity', norm > 0.05 ? '0.95' : '0');
document.getElementById('volWave2').setAttribute('opacity', norm > 0.45 ? '0.95' : '0');
syncMuteButtonUI(norm);
if (norm > 0.01) {
if (!audioCtx && !initModernAudio()) return;
if (audioCtx.state === 'suspended') audioCtx.resume();
if (!audioRunning) {
audioRunning = true; currentStep = 0; nextStepTime = audioCtx.currentTime + 0.05;
schedulerTimer = setInterval(schedulerTick, 30);
}
masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
masterGain.gain.setTargetAtTime(norm * 0.94, audioCtx.currentTime, 0.08);
} else if (audioRunning) {
audioRunning = false;
if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
if (audioCtx && masterGain) {
masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
}
}
}
const host = document.getElementById('planeCanvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x03050c, 0.018);
const _initW = window.innerWidth;
const _initDev = _initW <= 680 ? 'mobile' : (_initW <= 1180 ? 'tablet' : 'desktop');
document.documentElement.setAttribute('data-device', _initDev);
document.documentElement.setAttribute('data-plane', '0');
const _initFov = _initDev === 'mobile' ? 63 : (_initDev === 'tablet' ? 58 : 56);
const camera = new THREE.PerspectiveCamera(_initFov, _initW / Math.max(1, window.innerHeight), 0.1, 260);
function createResilientRenderer() {
let canCreateGl = false;
try {
const probeCv = document.createElement('canvas');
canCreateGl = Boolean(
probeCv.getContext('webgl2') ||
probeCv.getContext('webgl') ||
probeCv.getContext('experimental-webgl')
);
} catch (_) {
canCreateGl = false;
}
if (!canCreateGl) {
console.info('[HeroinDigital] Browser WebGL unavailable; activating 60fps 3D-Projected Canvas2D Worlds engine.');
return createCanvas2dWorldFallback();
}
const attempts = [
{ antialias: true, alpha: false, powerPreference: 'high-performance' },
{ antialias: true, alpha: false },
{ antialias: false, alpha: false, failIfMajorPerformanceCaveat: false }
];
for (let i = 0; i < attempts.length; i++) {
try {
const r = new THREE.WebGLRenderer(attempts[i]);
if (r && r.getContext && r.getContext()) return r;
} catch (_) {}
}
console.warn('[HeroinDigital] WebGL disabled or unavailable in browser; activating 60fps 3D-Projected Canvas2D Worlds engine.');
return createCanvas2dWorldFallback();
}
let renderer = createResilientRenderer();
let fallback2dEngine = renderer.isFallback2D ? renderer : null;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
renderer.setSize(window.innerWidth, window.innerHeight);
if (fallback2dEngine && fallback2dEngine !== renderer) fallback2dEngine.setSize(window.innerWidth, window.innerHeight);
if ('toneMapping' in renderer && typeof THREE.ACESFilmicToneMapping !== 'undefined') {
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
}
if ('outputColorSpace' in renderer && typeof THREE.SRGBColorSpace !== 'undefined') { renderer.outputColorSpace = THREE.SRGBColorSpace; }
window.__lookdevMotionScale = 1.0;
window.__lookdevRoughness = 0.36;
window.__lookdevBloomScale = 1.0;
window.__lookdevEnvIntensity = 1.25;
if (renderer.shadowMap) {
renderer.shadowMap.enabled = true;
if (typeof THREE.PCFSoftShadowMap !== 'undefined') {
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}
}
let pmremEnvTex = null;
try {
if (!renderer.isFallback2D && typeof THREE.PMREMGenerator === 'function') {
const pmremGen = new THREE.PMREMGenerator(renderer);
pmremGen.compileEquirectangularShader && pmremGen.compileEquirectangularShader();
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x040710);
const keyPanel = new THREE.Mesh(
new THREE.PlaneGeometry(18, 10),
new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.95, 1.35), side: THREE.DoubleSide })
);
keyPanel.position.set(4, 10, 4);
keyPanel.lookAt(0, 0, 0);
envScene.add(keyPanel);
const cyanStrip = new THREE.Mesh(
new THREE.PlaneGeometry(16, 4.5),
new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 2.2, 2.35), side: THREE.DoubleSide })
);
cyanStrip.position.set(-11, 3, -5);
cyanStrip.lookAt(0, 0, 0);
envScene.add(cyanStrip);
const violetStrip = new THREE.Mesh(
new THREE.PlaneGeometry(14, 4.0),
new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 0.85, 2.1), side: THREE.DoubleSide })
);
violetStrip.position.set(11, 2, -6);
violetStrip.lookAt(0, 0, 0);
envScene.add(violetStrip);
const bounceCard = new THREE.Mesh(
new THREE.PlaneGeometry(24, 24),
new THREE.MeshBasicMaterial({ color: new THREE.Color(0.14, 0.18, 0.28), side: THREE.DoubleSide })
);
bounceCard.position.set(0, -9, 0);
bounceCard.rotation.x = -Math.PI / 2;
envScene.add(bounceCard);
const envRT = pmremGen.fromScene(envScene, 0.04);
pmremEnvTex = envRT.texture;
scene.environment = pmremEnvTex;
pmremGen.dispose();
}
} catch (e) {
console.warn('PMREM studio env fallback:', e);
}
const uTime = { value: 0 };
const _optDpr = Math.min(window.devicePixelRatio || 1, 1.45);
const initRtW = Math.max(1, Math.floor(window.innerWidth * _optDpr));
const initRtH = Math.max(1, Math.floor(window.innerHeight * _optDpr));
const optRT = new THREE.WebGLRenderTarget(
initRtW, initRtH,
{ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }
);
const optPrevRT = new THREE.WebGLRenderTarget(
initRtW, initRtH,
{ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }
);
const optScene = new THREE.Scene();
const optCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const optUniforms = {
tDiffuse: { value: optRT.texture },
tPrevDiffuse: { value: optPrevRT.texture },
uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
uTime: uTime,
uChroma: { value: 0.00022 },
uBloom: { value: 0.42 },
uVignette: { value: 0.34 },
uPunch: { value: 0.0 },
uTransActive: { value: 0.0 },
uTransProg: { value: 0.0 },
uTransVel: { value: 0.0 },
uTransMode: { value: 0.0 },
uTransDir: { value: 1.0 },
uBhActive: { value: 0.0 },
uBhUv: { value: new THREE.Vector2(0.5, 0.5) },
uBhRs: { value: 0.018 },
uBhSpin: { value: 0.94 }
};
const optQuadMat = new THREE.ShaderMaterial({
uniforms: optUniforms,
depthTest: false,
depthWrite: false,
vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
        `,
fragmentShader: `
          uniform sampler2D tDiffuse;
          uniform sampler2D tPrevDiffuse;
          uniform vec2 uRes;
          uniform float uTime;
          uniform float uChroma;
          uniform float uBloom;
          uniform float uVignette;
          uniform float uPunch;
          uniform float uTransActive;
          uniform float uTransProg;
          uniform float uTransVel;
          uniform float uTransMode;
          uniform float uTransDir;
          uniform float uBhActive;
          uniform vec2  uBhUv;
          uniform float uBhRs;
          uniform float uBhSpin;
          varying vec2 vUv;

          float hash12(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }

          vec3 acesToneMap(vec3 x) {
            const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
            return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
          }

          // After-Effects / Alight-Motion "Motion Tile (Mirror Edges)" UV wrapper!
          vec2 mirrorTileUv(vec2 uv) {
            vec2 m = mod(uv, 2.0);
            return clamp(1.0 - abs(m - 1.0), 0.001, 0.999);
          }

          mat2 rot2(float a) {
            float c = cos(a), s = sin(a);
            return mat2(c, -s, s, c);
          }

          vec3 sampleChromaMotion(sampler2D tex, vec2 baseUv, vec2 blurVec, float chromaAmt) {
            vec3 acc = vec3(0.0);
            for (int k = 0; k < 6; k++) {
              float t = (float(k) / 5.0) - 0.5;
              vec2 u = baseUv + blurVec * t;
              vec2 cOff = (u - 0.5) * chromaAmt;
              float r = texture2D(tex, mirrorTileUv(u + cOff)).r;
              float g = texture2D(tex, mirrorTileUv(u)).g;
              float b = texture2D(tex, mirrorTileUv(u - cOff)).b;
              acc += vec3(r, g, b);
            }
            return acc / 6.0;
          }

          void main() {
            vec2 centered = vUv - 0.5;
            float aspect = uRes.x / max(uRes.y, 1.0);
            vec2 aspectC = vec2(centered.x * aspect, centered.y);
            float dist = length(centered);
            float radDist = length(aspectC);

            vec3 baseCol;

            if (uTransActive > 0.5) {
              float p = clamp(uTransProg, 0.0, 1.0);
              float vel = clamp(uTransVel, 0.0, 1.25);
              float dirS = uTransDir;

              float glitchTick = floor(uTime * 36.26);

              // 1) Analog VHS Tracking Tear Band & Bottom Head-Switching Magnetic Jitter
              float trackBandY = fract(1.05 - p * 1.65);
              float trackEnv = exp(-pow((vUv.y - trackBandY) * 26.0, 2.0)) * vel;
              float headSwitch = smoothstep(0.065, 0.0, vUv.y) * vel;
              float vhsShearX = (sin(vUv.y * 190.0 + uTime * 55.0) * 0.032 * trackEnv)
                              + ((hash12(vec2(floor(vUv.y * 95.0), glitchTick)) - 0.5) * 0.065 * (trackEnv + headSwitch));

              // 2) Digital CapCut Macroblock Datamosh Displacement Grid
              vec2 blockCell = floor(vUv * vec2(20.0, 12.0));
              float blockRnd = hash12(blockCell + glitchTick);
              float blockActive = step(0.84 - vel * 0.16, blockRnd) * vel;
              vec2 datamoshOff = (vec2(hash12(blockCell * 1.7 + glitchTick), hash12(blockCell * 3.1 - glitchTick)) - 0.5)
                               * vec2(0.11, 0.045) * blockActive;

              float waveRadius = p * 1.02;
              float ring = exp(-pow((radDist - waveRadius) * 12.5, 2.0)) * vel * 0.065;
              vec2 shockOff = normalize(centered + vec2(0.0001)) * ring + vec2(vhsShearX, 0.0) + datamoshOff;

              vec2 beatShake = vec2(
                sin(uTime * 92.0) * 0.014,
                cos(uTime * 108.0) * 0.011
              ) * pow(clamp(vel, 0.0, 1.0), 2.0);

              vec2 cShaken = centered + beatShake;
              vec2 uvA = vUv;
              vec2 uvB = vUv;
              vec2 blurVecA = cShaken * vel * 0.26;
              vec2 blurVecB = cShaken * vel * 0.26;

              if (uTransMode < 0.5) {
                float zoomA = 1.0 / (1.0 + p * p * 2.85);
                float zoomB = mix(2.75, 1.0, p);
                float twist = vel * 0.22 * dirS * (0.35 + radDist);
                uvA = 0.5 + (rot2(twist) * cShaken) * zoomA + shockOff;
                uvB = 0.5 + (rot2(-twist * 0.72) * cShaken) * zoomB - shockOff;
                blurVecA = cShaken * vel * 0.38;
                blurVecB = cShaken * vel * 0.34;
              } else if (uTransMode < 1.5) {
                float tiltA = p * p * 1.35 * dirS;
                float tiltB = -(1.0 - p) * (1.0 - p) * 1.35 * dirS;
                float perspA = max(0.28, 1.0 + cShaken.x * tiltA * 1.15);
                float perspB = max(0.28, 1.0 + cShaken.x * tiltB * 1.15);
                uvA = 0.5 + vec2((cShaken.x + tiltA * 0.58) / perspA, cShaken.y / perspA) + shockOff;
                uvB = 0.5 + vec2((cShaken.x + tiltB * 0.58) / perspB, cShaken.y / perspB) - shockOff;
                blurVecA = vec2(0.36 * dirS, cShaken.y * 0.18) * vel;
                blurVecB = blurVecA;
              } else if (uTransMode < 2.5) {
                float barrel = 1.0 + vel * radDist * radDist * 1.25;
                float scA = 1.0 / (1.0 + p * p * 3.8);
                float scB = mix(3.10, 1.0, p);
                uvA = 0.5 + cShaken * scA * barrel + shockOff * 1.35;
                uvB = 0.5 + cShaken * scB / barrel - shockOff;
                blurVecA = cShaken * vel * 0.45;
                blurVecB = cShaken * vel * 0.38;
              } else if (uTransMode < 3.5) {
                float sliceBand = floor(vUv.y * 24.0);
                float bandSign = mod(sliceBand, 2.0) * 2.0 - 1.0;
                float glitchJitter = (hash12(vec2(sliceBand, glitchTick)) - 0.5) * 0.14 * vel;
                vec2 whipDir = vec2(1.42 * dirS, -0.18 * dirS * bandSign);
                uvA = vUv + whipDir * (p * p) + vec2(glitchJitter, 0.0) + shockOff;
                uvB = vUv - whipDir * ((1.0 - p) * (1.0 - p)) + vec2(glitchJitter * 0.75, 0.0) - shockOff;
                blurVecA = whipDir * vel * 0.30;
                blurVecB = whipDir * vel * 0.30;
              } else if (uTransMode < 4.5) {
                float swirlA = p * p * 1.85 * exp(-radDist * 1.35) * dirS;
                float swirlB = -(1.0 - p) * (1.0 - p) * 1.65 * exp(-radDist * 1.35) * dirS;
                uvA = 0.5 + (rot2(swirlA) * cShaken) * (1.0 / (1.0 + p * p * 2.9)) + shockOff;
                uvB = 0.5 + (rot2(swirlB) * cShaken) * mix(2.65, 1.0, p) - shockOff;
                vec2 tang = vec2(-cShaken.y, cShaken.x);
                blurVecA = (tang * 0.30 + cShaken * 0.26) * vel;
                blurVecB = blurVecA;
              } else if (uTransMode < 5.5) {
                vec2 vWhip = vec2(0.0, 1.48 * dirS);
                float zoomA = 1.0 / (1.0 + p * 2.45);
                float perspY = max(0.35, 1.0 - cShaken.y * vel * 0.48 * dirS);
                uvA = 0.5 + (cShaken / perspY) * zoomA + vWhip * (p * p * 0.68) + shockOff;
                uvB = 0.5 + (cShaken * perspY) * mix(2.25, 1.0, p) - vWhip * ((1.0 - p) * (1.0 - p) * 0.68) - shockOff;
                blurVecA = vec2(cShaken.x * 0.32, (cShaken.y + 0.46 * dirS) * 0.42) * vel;
                blurVecB = blurVecA;
              } else {
                float colSlice = (mod(floor(vUv.x * 14.0), 2.0) * 2.0 - 1.0) * 0.22 * vel;
                vec2 rWhip = vec2(-1.45 * dirS, colSlice);
                uvA = vUv + rWhip * (p * p) + shockOff;
                uvB = vUv - rWhip * ((1.0 - p) * (1.0 - p)) - shockOff;
                blurVecA = vec2(-0.38 * dirS, colSlice * 0.55) * vel;
                blurVecB = blurVecA;
              }

              // 3) TRUE 3D RED / CYAN ANAGLYPH STEREO PARALLAX ARTIFACTING (#FF123C vs #00F0FF)
              vec2 anaglyphSplit = (vec2(0.026 * dirS, 0.004) + cShaken * 0.042) * vel;
              float dynChroma = uChroma + vel * 0.018 + uPunch * 0.005;

              vec3 centerA = sampleChromaMotion(tPrevDiffuse, uvA, blurVecA * 0.85, dynChroma);
              vec3 centerB = sampleChromaMotion(tDiffuse,     uvB, blurVecB * 0.85, dynChroma);
              float redA   = texture2D(tPrevDiffuse, mirrorTileUv(uvA + anaglyphSplit)).r;
              vec2  cyanA  = texture2D(tPrevDiffuse, mirrorTileUv(uvA - anaglyphSplit)).gb;
              float redB   = texture2D(tDiffuse,     mirrorTileUv(uvB + anaglyphSplit)).r;
              vec2  cyanB  = texture2D(tDiffuse,     mirrorTileUv(uvB - anaglyphSplit)).gb;

              float anaglyphMix = clamp(vel * 0.88, 0.0, 0.92);
              vec3 colA = mix(centerA, vec3(redA, cyanA.x, cyanA.y), anaglyphMix);
              vec3 colB = mix(centerB, vec3(redB, cyanB.x, cyanB.y), anaglyphMix);

              float mixK = smoothstep(0.32, 0.64, p);
              baseCol = mix(colA, colB, mixK);

              float vhsScan = 1.0 - (0.16 * vel) * (0.5 + 0.5 * sin(vUv.y * uRes.y * 1.15));
              baseCol *= vhsScan;

              float snow = step(0.86, hash12(vec2(vUv.x * 320.0, vUv.y * 240.0 + glitchTick))) * (trackEnv * 0.75 + headSwitch * 0.55);
              baseCol += vec3(0.92, 0.96, 1.0) * snow;

              float apex = exp(-pow((p - 0.48) * 8.5, 2.0)) * clamp(vel, 0.0, 1.2);
              float luma = dot(baseCol, vec3(0.2126, 0.7152, 0.0722));
              vec3 highContrast = clamp((baseCol - 0.48) * (1.0 + apex * 0.92) + 0.48, 0.0, 1.55);
              baseCol = mix(baseCol, highContrast, min(1.0, vel * 0.88));

              if (apex > 0.55 && blockActive > 0.65) {
                baseCol = mix(baseCol, vec3(1.0) - baseCol * 0.85, 0.48);
              }

              float anamorphicStreak = exp(-pow(cShaken.y * 18.0, 2.0)) * exp(-abs(cShaken.x) * 2.2) * pow(apex, 1.4);
              vec3 prismTint = mix(vec3(1.0, 0.12, 0.28), vec3(0.0, 0.95, 1.0), step(0.5, vUv.x + cShaken.y * 0.35));
              baseCol += prismTint * apex * (0.20 + luma * 0.32);
              baseCol += vec3(0.55, 0.94, 1.0) * anamorphicStreak * 0.58;
              baseCol += vec3(1.0, 0.97, 0.92) * pow(apex, 2.4) * 0.22;
            } else {
              vec2 uv = 0.5 + centered * (1.0 - uPunch * 0.085);
              float bhShadowMask = 1.0;
              vec3 bhEmission = vec3(0.0);

              // V50.0 GENERAL-RELATIVISTIC KERR / SCHWARZSCHILD BLACK HOLE GRAVITATIONAL LENSING
              // Solves the exact Gravitational Lens Equation beta = theta - (theta_E^2 / |theta|^2)*theta,
              // critical photon-capture shadow b_c = (3*sqrt(3)/2)*r_s = 2.598*r_s, Kerr Lense-Thirring twist,
              // n=1 relativistic photon ring, and Beloborodov-bent Doppler-beamed Novikov-Thorne accretion disk!
              if (uBhActive > 0.001) {
                float rs = uBhRs * uBhActive;
                float bc = 2.598076 * rs; // Exact Schwarzschild photon capture impact parameter (3*sqrt(3)/2)*r_s
                vec2 dVec = vec2((uv.x - uBhUv.x) * aspect, uv.y - uBhUv.y);
                float bImp = length(dVec);
                vec2 dHat = dVec / max(bImp, 1e-5);
                vec2 dPerp = vec2(-dHat.y, dHat.x);

                // Einstein radius theta_E^2 = (4GM/c^2)*(D_LS / (D_L*D_S)) ~ 3.85 * rs^1.35 in screen angular space
                float thetaE2 = 3.4 * rs * rs;

                if (bImp < bc) {
                  // Inside critical photon-sphere shadow: background light plunges across the Event Horizon!
                  bhShadowMask = 0.0;
                } else {
                  // Strong-field logarithmic photon-ring divergence near b -> bc^+ plus Einstein 1/b deflection
                  float nearPhoton = (0.42 * rs * rs * rs) / (max(bImp - 0.90 * bc, 0.06 * rs) * (bImp + 0.2 * rs));
                  float lensFactor = 1.0 - (thetaE2 / (bImp * bImp + 0.14 * rs * rs)) - nearPhoton;
                  // Kerr gravitomagnetic frame-dragging azimuthal light twist (~ 2GJ / (c^2 * b^3))
                  float kerrTwist = uBhSpin * (1.45 * rs * rs) / (bImp * bImp + 0.28 * rs * rs);
                  vec2 betaVec = dVec * lensFactor + dPerp * (kerrTwist * bImp);
                  uv = uBhUv + vec2(betaVec.x / aspect, betaVec.y);
                  // Smooth anti-aliased horizon edge right at b = b_c
                  bhShadowMask = smoothstep(bc, bc + rs * 0.14, bImp);
                }

                // 1) Razor-sharp n=1 & n=2 Relativistic Photon Sphere Rings at b = b_c
                float photonRing1 = exp(-pow((bImp - bc) / max(rs * 0.11, 1e-4), 2.0));
                float photonRing2 = exp(-pow((bImp - bc * 1.08) / max(rs * 0.22, 1e-4), 2.0)) * 0.45;

                // 2) Inclined Relativistic Accretion Disk (i = 74 deg, tilted 16 deg) with Beloborodov GR light bending!
                // Upper & lower lensed images of the far disk arch directly around the black hole shadow, while the
                // foreground equatorial disk crosses cleanly in front of the shadow!
                vec2 tiltD = rot2(-0.28) * dVec;
                float cosInc = 0.2756; // cos(74 deg)
                // Primary equatorial + upper lensed disk radius mapping
                float rDiskFront = length(vec2(tiltD.x, tiltD.y / cosInc));
                // Gravitationally lensed far-side disk image bent over top & under bottom of b_c!
                float rDiskLensed = length(vec2(tiltD.x, (abs(tiltD.y) - bc * 0.74) / 0.46)) + 1.85 * rs;

                float rIsco = 3.0 * rs;
                float rOuter = 6.1 * rs;

                // Evaluate relativistic Keplerian velocity beta_orb = sqrt(r_s / (2*(r - r_s))) & Doppler factor delta^4
                float phiAz = atan(tiltD.y, tiltD.x);
                for (int img = 0; img < 2; img++) {
                  float rD = (img == 0) ? rDiskFront : rDiskLensed;
                  // Foreground bar crosses in front of shadow only on the near side (tiltD.y < 0)
                  float occ = (img == 0)
                    ? ((bImp < bc && tiltD.y > 0.02 * rs) ? 0.0 : 1.0)
                    : smoothstep(bc * 0.86, bc * 1.04, bImp);

                  if (rD > rIsco * 0.88 && rD < rOuter && occ > 0.01) {
                    float radialProf = smoothstep(rIsco * 0.88, rIsco * 1.25, rD) * exp(-(rD - rIsco) / (2.55 * rs));
                    // Spiral magneto-rotational instability (MRI) turbulence filaments
                    float mriAng = atan(tiltD.y / (img == 0 ? cosInc : 0.46), tiltD.x);
                    float spiralTurb = 0.68 + 0.32 * sin(mriAng * 4.0 - uTime * 5.2 + log(max(rD, 1e-4)) * 9.5);
                    // Relativistic orbital beta & Lorentz gamma
                    float betaOrb = clamp(sqrt(rs / max(2.0 * (rD - rs), 0.35 * rs)), 0.05, 0.64);
                    float gammaL = inversesqrt(max(1.0 - betaOrb * betaOrb, 0.15));
                    // Line-of-sight projection cos(phi)*sin(i): left side approaches (+), right side recedes (-)
                    float losBeta = -betaOrb * (tiltD.x / max(rD, 1e-4)) * 0.96;
                    float deltaDopp = 1.0 / max(gammaL * (1.0 - losBeta), 0.28);
                    // Gravitational redshift sqrt(1 - r_s / r)
                    float gravRed = sqrt(clamp(1.0 - rs / max(rD, 1.08 * rs), 0.05, 1.0));
                    float gTot = clamp(deltaDopp * gravRed, 0.25, 2.35);
                    float flux = radialProf * spiralTurb * pow(gTot, 2.6) * (img == 0 ? 1.0 : 0.62) * occ;

                    // Blackbody Doppler color shift: redshifted crimson-amber -> solar gold -> blue-white plasma
                    vec3 cRed  = vec3(0.92, 0.24, 0.08);
                    vec3 cGold = vec3(1.00, 0.78, 0.38);
                    vec3 cBlue = vec3(0.72, 0.93, 1.00);
                    vec3 diskCol = (gTot < 1.0)
                      ? mix(cRed, cGold, smoothstep(0.35, 1.0, gTot))
                      : mix(cGold, cBlue, smoothstep(1.0, 2.05, gTot));
                    bhEmission += diskCol * flux * 0.92;
                  }
                }

                // Add asymmetric Doppler-brightened Photon Ring
                float ringDoppler = 0.78 - 0.38 * (tiltD.x / max(bImp, 1e-4));
                vec3 pRingCol = mix(vec3(1.0, 0.74, 0.36), vec3(0.78, 0.96, 1.0), clamp(ringDoppler - 0.4, 0.0, 1.0));
                bhEmission += pRingCol * (photonRing1 * 1.35 + photonRing2) * ringDoppler;
              }

              vec2 dir = centered * (uChroma + uPunch * 0.0055) * (0.35 + dist * 1.35);
              float r = texture2D(tDiffuse, mirrorTileUv(uv + dir)).r;
              float g = texture2D(tDiffuse, mirrorTileUv(uv)).g;
              float b = texture2D(tDiffuse, mirrorTileUv(uv - dir)).b;
              baseCol = vec3(r, g, b) * bhShadowMask + bhEmission;
            }

            vec2 px = 1.0 / max(uRes, vec2(1.0));
            vec3 bloomAcc = vec3(0.0);
            float flareSpread = 1.45 + uPunch * 2.4 + uTransVel * 4.2;
            vec2 offs[12];
            offs[0]  = vec2( 2.2,  0.0); offs[1]  = vec2(-2.2,  0.0);
            offs[2]  = vec2( 5.8,  0.0); offs[3]  = vec2(-5.8,  0.0);
            offs[4]  = vec2( 0.0,  2.2); offs[5]  = vec2( 0.0, -2.2);
            offs[6]  = vec2( 2.6,  2.4); offs[7]  = vec2(-2.6, -2.4);
            offs[8]  = vec2(-2.6,  2.4); offs[9]  = vec2( 2.6, -2.4);
            offs[10] = vec2( 9.5,  0.0); offs[11] = vec2(-9.5,  0.0);
            for (int i = 0; i < 12; i++) {
              vec3 s = texture2D(tDiffuse, clamp(vUv + offs[i] * px * flareSpread, 0.001, 0.999)).rgb;
              float lum = dot(s, vec3(0.2126, 0.7152, 0.0722));
              float mask = smoothstep(0.48, 1.02, lum);
              float w = (i < 4) ? 0.15 : ((i < 10) ? 0.08 : 0.075);
              bloomAcc += s * mask * w;
            }

            vec3 col = baseCol + bloomAcc * (uBloom + uPunch * 0.52 + uTransVel * 0.62);
            col = acesToneMap(col * 1.05);

            float vig = smoothstep(1.08, 0.26, dist * (1.0 + (uVignette + uTransVel * 0.35) * 0.55));
            col *= mix(0.64, 1.0, vig);
            // Zero per-pixel grain noise so dark PBR surfaces never shimmer or flicker!

            gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
          }
        `
});
optScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), optQuadMat));
let transitionPunch = 0.0;
let pmvTransActive = false;
let pmvTransElapsed = 0.0;
let pmvTransDuration = 0.68;
let pmvCamFovKick = 0.0;
let pmvCamRoll = 0.0;
let pmvCamZKick = 0.0;
renderer.setClearColor(0x03050c, 1);
const hemiLight = new THREE.HemisphereLight(0x8be4f5, 0x070a14, 0.50);
scene.add(hemiLight);
const keyLight = new THREE.DirectionalLight(0xffe0b2, 1.58);
keyLight.position.set(14, 18, 12);
keyLight.castShadow = true;
if (keyLight.shadow) {
keyLight.shadow.mapSize.width = 1024;
keyLight.shadow.mapSize.height = 1024;
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 65;
keyLight.shadow.camera.left = -22;
keyLight.shadow.camera.right = 22;
keyLight.shadow.camera.top = 22;
keyLight.shadow.camera.bottom = -22;
keyLight.shadow.bias = -0.0005;
}
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x5efce8, 1.15);
rimLight.position.set(-16, 11, -14);
scene.add(rimLight);
const fillLight = new THREE.DirectionalLight(0x3b6ca8, 0.42);
fillLight.position.set(-12, -5, 14);
scene.add(fillLight);
const accentPoint = new THREE.PointLight(0xf4a261, 1.25, 52); accentPoint.decay = 0;
accentPoint.position.set(0, 6, -8);
scene.add(accentPoint);
const ldDustCount = 240;
const ldDustPos = new Float32Array(ldDustCount * 3);
const ldDustCol = new Float32Array(ldDustCount * 3);
for (let i = 0; i < ldDustCount; i++) {
ldDustPos[i * 3 + 0] = (Math.random() - 0.5) * 34;
ldDustPos[i * 3 + 1] = (Math.random() - 0.5) * 20 + 2.0;
ldDustPos[i * 3 + 2] = (Math.random() - 0.5) * 34 - 4.0;
const warm = i % 3 !== 0;
ldDustCol[i * 3 + 0] = warm ? 0.98 : 0.42;
ldDustCol[i * 3 + 1] = warm ? 0.78 : 0.96;
ldDustCol[i * 3 + 2] = warm ? 0.48 : 0.92;
}
const ldDustGeo = new THREE.BufferGeometry();
ldDustGeo.setAttribute('position', new THREE.BufferAttribute(ldDustPos, 3));
ldDustGeo.setAttribute('color', new THREE.BufferAttribute(ldDustCol, 3));
const ldDustMat = new THREE.PointsMaterial({
size: 0.09,
vertexColors: true,
transparent: true,
opacity: 0.42,
blending: THREE.AdditiveBlending,
depthWrite: false
});
const lookdevDustPts = new THREE.Points(ldDustGeo, ldDustMat);
scene.add(lookdevDustPts);
host.appendChild(renderer.domElement);
function makeOpticalGlowTex(innerRGBA, midRGBA) {
const c = document.createElement('canvas'); c.width = 128; c.height = 128;
const ctx = c.getContext('2d');
const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
g.addColorStop(0.0, '#FFFFFF');
g.addColorStop(0.18, innerRGBA);
g.addColorStop(0.48, midRGBA);
g.addColorStop(1.0, 'rgba(0,0,0,0)');
ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
const t = new THREE.CanvasTexture(c); t.needsUpdate = true;
return t;
}
const goldFlare = makeOpticalGlowTex('rgba(255,225,170,0.95)', 'rgba(244,162,97,0.22)');
const iceFlare = makeOpticalGlowTex('rgba(210,246,255,0.95)', 'rgba(94,210,240,0.22)');
const greenFlare = makeOpticalGlowTex('rgba(190,255,220,0.95)', 'rgba(74,222,128,0.22)');
const purpleFlare = makeOpticalGlowTex('rgba(205,175,255,0.92)', 'rgba(139,92,246,0.22)');
const redFlare = makeOpticalGlowTex('rgba(255,190,200,0.95)', 'rgba(251,113,133,0.26)');
function makeKCrestTex() {
const c = document.createElement('canvas'); c.width = 512; c.height = 512;
const ctx = c.getContext('2d'); ctx.translate(256, 256);
ctx.strokeStyle = 'rgba(244, 162, 97, 0.46)'; ctx.lineWidth = 1.5;
ctx.beginPath(); ctx.arc(0, 0, 224, 0, Math.PI * 2); ctx.stroke();
ctx.strokeStyle = 'rgba(144, 224, 239, 0.36)'; ctx.lineWidth = 1.0;
ctx.beginPath(); ctx.arc(0, 0, 202, 0, Math.PI * 2); ctx.stroke();
for (let t = 0; t < 72; t++) {
const a = (t / 72) * Math.PI * 2, rIn = t % 6 === 0 ? 208 : 216;
ctx.strokeStyle = t % 6 === 0 ? 'rgba(248,196,113,0.78)' : 'rgba(255,255,255,0.22)';
ctx.lineWidth = 1.1; ctx.beginPath();
ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn); ctx.lineTo(Math.cos(a) * 222, Math.sin(a) * 222); ctx.stroke();
}
ctx.beginPath();
ctx.moveTo(0, -134); ctx.lineTo(108, -88); ctx.lineTo(108, 16);
ctx.bezierCurveTo(108, 90, 54, 138, 0, 158); ctx.bezierCurveTo(-54, 138, -108, 90, -108, 16);
ctx.lineTo(-108, -88); ctx.closePath();
const sg = ctx.createLinearGradient(0, -135, 0, 160);
sg.addColorStop(0, 'rgba(10, 18, 34, 0.90)'); sg.addColorStop(1, 'rgba(3, 6, 13, 0.95)');
ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#F4A261'; ctx.lineWidth = 3.5; ctx.stroke();
ctx.beginPath();
ctx.moveTo(-44, -64); ctx.lineTo(-13, -64); ctx.lineTo(-13, -9); ctx.lineTo(34, -64); ctx.lineTo(70, -64);
ctx.lineTo(15, -2); ctx.lineTo(74, 66); ctx.lineTo(36, 66); ctx.lineTo(-13, 6); ctx.lineTo(-13, 66); ctx.lineTo(-44, 66);
ctx.closePath(); ctx.fillStyle = '#F8FAFC'; ctx.fill();
ctx.beginPath();
ctx.moveTo(13, 0); ctx.lineTo(74, 66); ctx.lineTo(36, 66); ctx.lineTo(-5, 16); ctx.closePath();
ctx.fillStyle = '#F4A261'; ctx.fill();
const tex = new THREE.CanvasTexture(c); tex.needsUpdate = true;
return tex;
}
const kCrestTex = makeKCrestTex();
const worldGroups = [];
const spatialPinsData = [];
function registerPin(planeIdx, x, y, z, jaHead, jaSub, enHead, enSub) {
const el = document.createElement('div');
el.className = 'spatial-pin';
el.innerHTML = `<div class="pin-head"></div><div class="pin-sub"></div>`;
document.getElementById('spatialOverlay').appendChild(el);
const rec = { planeIdx, pos: new THREE.Vector3(x, y, z), ja: [jaHead, jaSub], en: [enHead, enSub], el };
spatialPinsData.push(rec);
return rec;
}
const w0 = new THREE.Group();
scene.add(w0);
worldGroups.push(w0);
const w0LeftWing = new THREE.Group(), w0RightWing = new THREE.Group();
function buildTesseractGateWing(wing, dir) {
const halfGeo = new THREE.PlaneGeometry(1.68, 3.36);
const uv = halfGeo.attributes.uv;
for (let i = 0; i < uv.count; i++) uv.setX(i, dir < 0 ? uv.getX(i) * 0.5 : 0.5 + uv.getX(i) * 0.5);
const m = new THREE.Mesh(halfGeo, new THREE.MeshBasicMaterial({ map: kCrestTex, transparent: true, opacity: 0.92, depthWrite: false }));
m.position.set(dir * 0.84, 2.15, 0.28);
wing.add(m);
}
buildTesseractGateWing(w0LeftWing, -1);
buildTesseractGateWing(w0RightWing, 1);
w0.add(w0LeftWing); w0.add(w0RightWing);
const gateArchGroup = new THREE.Group();
gateArchGroup.position.set(0, 2.15, -0.25);
w0.add(gateArchGroup);
const monolithMat = new THREE.MeshPhysicalMaterial({
color: 0x0b101d,
emissive: 0x091626,
metalness: 0.92,
roughness: 0.18,
clearcoat: 1.0,
clearcoatRoughness: 0.12
});
const portalFrame = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.15, 28, 96), monolithMat);
gateArchGroup.add(portalFrame);
const portalRimGlow = new THREE.Mesh(
new THREE.TorusGeometry(3.40, 0.032, 16, 96),
new THREE.MeshBasicMaterial({ color: 0x5efce8, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
);
gateArchGroup.add(portalRimGlow);
const portalMembraneUniforms = {
uTime: { value: 0 },
uOpen: { value: 0 }
};
const portalMembraneMat = new THREE.ShaderMaterial({
transparent: true,
depthWrite: false,
side: THREE.DoubleSide,
blending: THREE.AdditiveBlending,
uniforms: portalMembraneUniforms,
vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uOpen;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p){
            vec2 i = floor(p), f = fract(p);
            f = f*f*(3.0-2.0*f);
            return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
          }
          float fbm(vec2 p){
            float v = 0.0, a = 0.5;
            for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.02; a *= 0.5; }
            return v;
          }
          void main(){
            vec2 uv = (vUv - 0.5) * 2.0;
            float r = length(uv);
            if(r > 1.0) discard;
            float ang = atan(uv.y, uv.x);
            float swirl = fbm(vec2(r * 4.2 - uTime * 0.45, ang * 2.5 + uTime * 0.22));
            float ripple = sin(r * 24.0 - uTime * 2.8 + swirl * 5.0) * 0.5 + 0.5;
            float dataScan = smoothstep(0.68, 0.96, fract(uv.y * 18.0 - uTime * 0.9 + swirl * 0.4));
            float edge = smoothstep(0.55, 0.98, r);
            float coreVoid = smoothstep(0.08 + uOpen * 0.65, 0.48 + uOpen * 0.45, r);
            vec3 cyan = vec3(0.37, 0.99, 0.91);
            vec3 gold = vec3(0.97, 0.77, 0.44);
            vec3 violet = vec3(0.58, 0.42, 0.98);
            vec3 col = mix(violet, cyan, swirl);
            col = mix(col, gold, edge * 0.72 + dataScan * 0.25);
            float alpha = (0.22 + edge * 0.52 + ripple * 0.16 + dataScan * 0.12) * coreVoid * (1.0 - smoothstep(0.95, 1.0, r));
            gl_FragColor = vec4(col, alpha * (0.82 + uOpen * 0.35));
          }
        `
});
const portalMembrane = new THREE.Mesh(new THREE.CircleGeometry(3.48, 72), portalMembraneMat);
portalMembrane.position.z = -0.06;
gateArchGroup.add(portalMembrane);
const portalLaserMat = new THREE.MeshBasicMaterial({
color: 0x5efce8, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
});
const portalLaserSeam = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 2.35), portalLaserMat);
portalLaserSeam.position.set(0, 2.55, 0.78);
portalLaserSeam.renderOrder = 26;
gateArchGroup.add(portalLaserSeam);
const portalTargetSocket = new THREE.Mesh(
new THREE.OctahedronGeometry(0.24, 0),
new THREE.MeshBasicMaterial({ color: 0x5efce8, transparent: true, opacity: 0.95, depthTest: false })
);
portalTargetSocket.position.set(0, 3.56, 0.80);
portalTargetSocket.renderOrder = 27;
gateArchGroup.add(portalTargetSocket);
const portalCipherSpec = [
{ rad: 3.04, tube: 0.092, col: 0xf8c471, em: 0xf59e0b },
{ rad: 2.44, tube: 0.086, col: 0x38bdf8, em: 0x0ea5e9 },
{ rad: 1.86, tube: 0.080, col: 0xa78bfa, em: 0x8b5cf6 }
];
const portalCipherRingGroups = [];
const portalCipherHitMeshes = [];
const portalCipherCurZ = [0, 0, 0];
portalCipherSpec.forEach((sp, rIdx) => {
const rg = new THREE.Group();
rg.position.set(0, 0, 0.54);
rg.renderOrder = 24 + rIdx;
const rMat = new THREE.MeshPhysicalMaterial({
color: sp.col,
emissive: sp.em,
emissiveIntensity: 1.95,
metalness: 0.55,
roughness: 0.16,
clearcoat: 1.0,
transparent: true,
opacity: 0.96
});
const rTorus = new THREE.Mesh(new THREE.TorusGeometry(sp.rad, sp.tube, 22, 84), rMat);
rTorus.userData.cipherRingIdx = rIdx;
rTorus.renderOrder = 24 + rIdx;
rg.add(rTorus);
portalCipherHitMeshes.push(rTorus);
const arcMesh = new THREE.Mesh(
new THREE.TorusGeometry(sp.rad, sp.tube * 1.45, 16, 36, Math.PI * 0.38),
new THREE.MeshBasicMaterial({ color: sp.col, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
);
arcMesh.rotation.z = Math.PI * 0.5 - Math.PI * 0.19;
arcMesh.userData.cipherRingIdx = rIdx;
arcMesh.renderOrder = 25 + rIdx;
rg.add(arcMesh);
const hitBand = new THREE.Mesh(
new THREE.RingGeometry(sp.rad - 0.28, sp.rad + 0.28, 48),
new THREE.MeshBasicMaterial({ color: sp.col, transparent: true, opacity: 0.001, side: THREE.DoubleSide, depthWrite: false })
);
hitBand.userData.cipherRingIdx = rIdx;
rg.add(hitBand);
portalCipherHitMeshes.push(hitBand);
const beaconMat = new THREE.MeshStandardMaterial({
color: 0xffffff, emissive: sp.col, emissiveIntensity: 3.4, metalness: 0.08, roughness: 0.08, depthTest: false
});
const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), beaconMat);
beacon.position.set(0, sp.rad, 0.16);
beacon.userData.cipherRingIdx = rIdx;
beacon.renderOrder = 28;
rg.add(beacon);
portalCipherHitMeshes.push(beacon);
for (let k = 1; k < 4; k++) {
const ka = k * Math.PI * 0.5;
const tk = new THREE.Mesh(
new THREE.BoxGeometry(0.04, 0.14, 0.05),
new THREE.MeshBasicMaterial({ color: sp.col, transparent: true, opacity: 0.55 })
);
tk.position.set(Math.sin(ka) * sp.rad, Math.cos(ka) * sp.rad, 0.03);
tk.rotation.z = -ka;
rg.add(tk);
}
const runeTrack = new THREE.Mesh(
new THREE.TorusGeometry(sp.rad - 0.14, 0.022, 10, 72),
new THREE.MeshBasicMaterial({ color: sp.col, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending, depthWrite: false })
);
rg.add(runeTrack);
for (let tr = 0; tr < 2; tr++) {
const trAng = tr * Math.PI + (rIdx * Math.PI * 0.5);
const caliper = new THREE.Mesh(
new THREE.CylinderGeometry(0.048, 0.048, 0.28, 10),
new THREE.MeshStandardMaterial({ color: 0xf8c471, emissive: sp.em, emissiveIntensity: 0.85, metalness: 0.88, roughness: 0.2 })
);
caliper.position.set(Math.cos(trAng) * sp.rad, Math.sin(trAng) * sp.rad, 0);
caliper.rotation.z = trAng + Math.PI * 0.5;
rg.add(caliper);
}
rg.userData.beaconMat = beaconMat;
rg.userData.ringMat = rMat;
gateArchGroup.add(rg);
portalCipherRingGroups.push(rg);
});
const hextechInnerGyros = [];
[
{ rad: 1.48, tube: 0.036, col: 0x5efce8, axis: 'x', spd: 1.45 },
{ rad: 1.30, tube: 0.032, col: 0xf8c471, axis: 'y', spd: -1.72 },
{ rad: 1.14, tube: 0.028, col: 0xa78bfa, axis: 'z', spd: 2.05 }
].forEach((hg, hIdx) => {
const gGrp = new THREE.Group();
gGrp.position.set(0, 0, 0.54);
const mainArc = new THREE.Mesh(
new THREE.TorusGeometry(hg.rad, hg.tube, 14, 64),
new THREE.MeshStandardMaterial({
color: hg.col, emissive: hg.col, emissiveIntensity: 1.65,
metalness: 0.72, roughness: 0.18, transparent: true, opacity: 0.90
})
);
gGrp.add(mainArc);
for (let rn = 0; rn < 6; rn++) {
const ra = (rn / 6) * Math.PI * 2;
const runeBit = new THREE.Mesh(
new THREE.BoxGeometry(0.05, 0.16, 0.09),
new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
);
runeBit.position.set(Math.cos(ra) * hg.rad, Math.sin(ra) * hg.rad, 0);
runeBit.rotation.z = ra + Math.PI * 0.5;
gGrp.add(runeBit);
}
gGrp.userData = hg;
gateArchGroup.add(gGrp);
hextechInnerGyros.push(gGrp);
});
const portalGearTrain = new THREE.Group();
portalGearTrain.position.z = 0.44;
gateArchGroup.add(portalGearTrain);
function makeSpurGearMesh(innerR, outerR, teeth, thickness, colorHex, emissiveHex) {
const shape = new THREE.Shape();
const step = (Math.PI * 2) / teeth;
const toothH = (outerR - innerR) * 0.38;
const baseR = outerR - toothH;
for (let i = 0; i < teeth; i++) {
const a0 = i * step;
const a1 = a0 + step * 0.22;
const a2 = a0 + step * 0.32;
const a3 = a0 + step * 0.62;
const a4 = a0 + step * 0.72;
const pts = [
[Math.cos(a0) * baseR, Math.sin(a0) * baseR],
[Math.cos(a1) * baseR, Math.sin(a1) * baseR],
[Math.cos(a2) * outerR, Math.sin(a2) * outerR],
[Math.cos(a3) * outerR, Math.sin(a3) * outerR],
[Math.cos(a4) * baseR, Math.sin(a4) * baseR]
];
if (i === 0) shape.moveTo(pts[0][0], pts[0][1]);
else shape.lineTo(pts[0][0], pts[0][1]);
for (let p = 1; p < pts.length; p++) shape.lineTo(pts[p][0], pts[p][1]);
}
shape.closePath();
if (innerR > 0.08) {
const hole = new THREE.Path();
hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
shape.holes.push(hole);
}
const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
geo.center();
const mat = new THREE.MeshStandardMaterial({
color: colorHex, emissive: emissiveHex, emissiveIntensity: 0.18,
metalness: 0.82, roughness: 0.24
});
const mesh = new THREE.Mesh(geo, mat);
mesh.renderOrder = 23;
return mesh;
}
const portalGears = [];
const portalEnergyConduits = [];
const gearSpecs = [
{ tier: 1, x: -3.55, y: 0.85, inR: 0.24, outR: 0.66, teeth: 14, dir: 1, speed: 1.4, col: 0xd4a373, em: 0xf59e0b },
{ tier: 1, x: 3.55, y: 0.85, inR: 0.24, outR: 0.66, teeth: 14, dir: -1, speed: 1.4, col: 0xd4a373, em: 0xf59e0b },
{ tier: 1, x: -3.45, y: -0.35, inR: 0.16, outR: 0.44, teeth: 10, dir: -1, speed: 2.0, col: 0x94a3b8, em: 0xf8c471 },
{ tier: 1, x: 3.45, y: -0.35, inR: 0.16, outR: 0.44, teeth: 10, dir: 1, speed: 2.0, col: 0x94a3b8, em: 0xf8c471 },
{ tier: 2, x: -2.85, y: 2.28, inR: 0.20, outR: 0.56, teeth: 12, dir: -1, speed: 2.5, col: 0x38bdf8, em: 0x0ea5e9 },
{ tier: 2, x: 2.85, y: 2.28, inR: 0.20, outR: 0.56, teeth: 12, dir: 1, speed: 2.5, col: 0x38bdf8, em: 0x0ea5e9 },
{ tier: 2, x: -2.65, y: -1.85, inR: 0.22, outR: 0.58, teeth: 12, dir: 1, speed: 2.3, col: 0x64748b, em: 0x38bdf8 },
{ tier: 2, x: 2.65, y: -1.85, inR: 0.22, outR: 0.58, teeth: 12, dir: -1, speed: 2.3, col: 0x64748b, em: 0x38bdf8 },
{ tier: 3, x: -1.65, y: 3.25, inR: 0.18, outR: 0.48, teeth: 10, dir: 1, speed: 4.2, col: 0xa78bfa, em: 0x5efce8 },
{ tier: 3, x: 1.65, y: 3.25, inR: 0.18, outR: 0.48, teeth: 10, dir: -1, speed: 4.2, col: 0xa78bfa, em: 0x5efce8 },
{ tier: 3, x: 0.00, y: -3.48, inR: 0.34, outR: 0.78, teeth: 16, dir: 1, speed: 3.6, col: 0x5efce8, em: 0x10b981 },
{ tier: 3, x: 0.00, y: 3.56, inR: 0.22, outR: 0.52, teeth: 12, dir: -1, speed: 4.8, col: 0x5efce8, em: 0x5efce8 }
];
gearSpecs.forEach((gs) => {
const gMesh = makeSpurGearMesh(gs.inR, gs.outR, gs.teeth, 0.08, gs.col, gs.em);
const rad = Math.hypot(gs.x, gs.y) || 1;
const restX = gs.x + (gs.x / rad) * 0.42;
const restY = gs.y + (gs.y / rad) * 0.42;
gMesh.position.set(restX, restY, 0.02 * gs.tier);
portalGearTrain.add(gMesh);
const dialRing = new THREE.Mesh(
new THREE.TorusGeometry(gs.outR * 0.62, 0.018, 8, 28),
new THREE.MeshBasicMaterial({ color: gs.em, transparent: true, opacity: 0.35 })
);
dialRing.position.z = 0.055;
gMesh.add(dialRing);
portalGears.push({
mesh: gMesh, dialMat: dialRing.material, tier: gs.tier,
meshX: gs.x, meshY: gs.y, restX, restY,
dir: gs.dir, baseSpeed: gs.speed, curSpeed: 0, engageT: 0
});
const cCurve = new THREE.LineCurve3(
new THREE.Vector3(gs.x, gs.y, -0.02),
new THREE.Vector3((gs.x / rad) * 3.04, (gs.y / rad) * 3.04, 0.08)
);
const cTube = new THREE.Mesh(
new THREE.TubeGeometry(cCurve, 6, 0.028, 6, false),
new THREE.MeshBasicMaterial({ color: gs.em, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
);
cTube.renderOrder = 22;
portalGearTrain.add(cTube);
portalEnergyConduits.push({ mesh: cTube, tier: gs.tier });
});
let portalUnlockTimestamp = 0;
const pCrossN = 220;
const pCrossPos = new Float32Array(pCrossN * 3);
for (let i = 0; i < pCrossN; i++) {
const a = Math.random() * Math.PI * 2;
const r = 1.6 + Math.random() * 2.2;
pCrossPos[i * 3 + 0] = Math.cos(a) * r;
pCrossPos[i * 3 + 1] = Math.sin(a) * r;
pCrossPos[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
}
const pCrossGeo = new THREE.BufferGeometry();
pCrossGeo.setAttribute('position', new THREE.BufferAttribute(pCrossPos, 3));
const portalDriftPts = new THREE.Points(pCrossGeo, new THREE.PointsMaterial({
color: 0x5efce8, size: 0.065, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
}));
gateArchGroup.add(portalDriftPts);
const w0SdfUniforms = {
uTime: { value: 0.0 },
uMouse: { value: new THREE.Vector2(0.0, 0.0) },
uRoughness: { value: 0.36 },
uExposure: { value: 1.16 }
};
const w0SdfTargetMouse = new THREE.Vector2(0.0, 0.0);
window.addEventListener('pointermove', function(ev) {
w0SdfTargetMouse.x = (ev.clientX / Math.max(1, window.innerWidth)) * 2.0 - 1.0;
w0SdfTargetMouse.y = -((ev.clientY / Math.max(1, window.innerHeight)) * 2.0 - 1.0);
}, { passive: true });
const w0SdfMat = new THREE.ShaderMaterial({
uniforms: w0SdfUniforms,
transparent: true,
depthWrite: false,
vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
fragmentShader: `
          precision highp float;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec2 uMouse;
          uniform float uRoughness;
          uniform float uExposure;

          // Procedural 3D value noise & FBM (zero external texture dependencies)
          float hash31(vec3 p) {
            p = fract(p * 0.1031);
            p += dot(p, p.yzx + 33.33);
            return fract((p.x + p.y) * p.z);
          }
          float noise3(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
                  mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
              mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                  mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
              f.z
            );
          }
          float fbm3(vec3 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise3(p);
              p = p * 2.04 + vec3(13.1, 7.7, 5.3);
              a *= 0.5;
            }
            return v;
          }

          // Smooth minimum (polynomial smin)
          float smin(float a, float b, float k) {
            float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
            return mix(b, a, h) - k * h * (1.0 - h);
          }

          mat2 rot2(float a) {
            float s = sin(a), c = cos(a);
            return mat2(c, -s, s, c);
          }

          float sdTorus(vec3 p, vec2 t) {
            vec2 q = vec2(length(p.xz) - t.x, p.y);
            return length(q) - t.y;
          }

          float mapSDF(vec3 p) {
            float t = uTime * 0.55;
            vec3 q = p;
            q.xz *= rot2(t * 0.45);
            q.xy *= rot2(t * 0.25);

            // Core morphing obsidian drop
            float d = length(q) - (0.78 + 0.06 * sin(t * 1.4 + q.y * 2.5));

            // 3 orbiting liquid-metal lobes smoothly blended via smin
            vec3 o1 = vec3(cos(t * 1.1) * 0.85, sin(t * 0.9) * 0.55, sin(t * 1.1) * 0.72);
            vec3 o2 = vec3(sin(t * 0.85 + 2.1) * 0.78, cos(t * 1.25) * 0.62, cos(t * 0.95) * 0.78);
            vec3 o3 = vec3(cos(t * 1.3 + 4.2) * 0.68, sin(t * 1.1 + 1.5) * 0.74, sin(t * 0.75 + 2.0) * 0.66);

            d = smin(d, length(q - o1) - 0.42, 0.48);
            d = smin(d, length(q - o2) - 0.38, 0.46);
            d = smin(d, length(q - o3) - 0.34, 0.44);

            // Sculpted gyroscopic obsidian ring
            vec3 rP = q;
            rP.yz *= rot2(t * 0.65);
            float dRing = sdTorus(rP, vec2(1.12, 0.085));
            d = smin(d, dRing, 0.22);

            // Subtle procedural FBM micro-displacement
            float disp = (fbm3(q * 2.6 + vec3(0.0, -t * 0.4, 0.0)) - 0.5) * 0.055;
            return d + disp;
          }

          // Tetrahedral normal calculation (4 taps)
          vec3 calcNormal(vec3 p) {
            const float e = 0.0022;
            const vec2 k = vec2(1.0, -1.0);
            return normalize(
              k.xyy * mapSDF(p + k.xyy * e) +
              k.yyx * mapSDF(p + k.yyx * e) +
              k.yxy * mapSDF(p + k.yxy * e) +
              k.xxx * mapSDF(p + k.xxx * e)
            );
          }

          // 5-step SDF Ambient Occlusion
          float calcAO(vec3 pos, vec3 nor) {
            float occ = 0.0;
            float sca = 1.0;
            for (int i = 0; i < 5; i++) {
              float h = 0.03 + 0.14 * float(i) / 4.0;
              float d = mapSDF(pos + h * nor);
              occ += (h - d) * sca;
              sca *= 0.76;
            }
            return clamp(1.0 - 2.2 * occ, 0.05, 1.0);
          }

          // Soft penumbra shadow raymarch
          float calcSoftShadow(vec3 ro, vec3 rd, float mint, float maxt, float k) {
            float res = 1.0;
            float t = mint;
            for (int i = 0; i < 18; i++) {
              float h = mapSDF(ro + rd * t);
              res = min(res, k * h / max(t, 0.001));
              t += clamp(h, 0.03, 0.25);
              if (res < 0.004 || t > maxt) break;
            }
            return clamp(res, 0.08, 1.0);
          }

          // ACES Filmic Tone Mapping
          vec3 acesFilm(vec3 x) {
            const float a = 2.51;
            const float b = 0.03;
            const float c = 2.43;
            const float d = 0.59;
            const float e = 0.14;
            return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
          }

          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float rad = length(p);
            float vignetteMask = 1.0 - smoothstep(0.68, 0.99, rad);
            if (vignetteMask < 0.004) discard;

            // Interactive mouse-driven damped camera orbit
            float yaw = uMouse.x * 0.55 + sin(uTime * 0.18) * 0.14;
            float pitch = uMouse.y * 0.38;
            vec3 ro = vec3(0.0, 0.0, 3.45);
            ro.yz *= rot2(pitch);
            ro.xz *= rot2(yaw);

            vec3 ta = vec3(0.0);
            vec3 ww = normalize(ta - ro);
            vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
            vec3 vv = cross(uu, ww);
            vec3 rd = normalize(p.x * uu + p.y * vv + 1.65 * ww);

            float t = 0.0;
            float hit = 0.0;
            for (int i = 0; i < 56; i++) {
              vec3 pos = ro + rd * t;
              float d = mapSDF(pos);
              if (d < 0.0025) { hit = 1.0; break; }
              t += d * 0.88;
              if (t > 7.5) break;
            }

            if (hit < 0.5) {
              // Subtle atmospheric halo around the obsidian core
              float halo = exp(-rad * 3.4) * 0.18;
              vec3 bgGlow = mix(vec3(0.96, 0.72, 0.36), vec3(0.32, 0.95, 0.88), 0.5 + 0.5 * sin(uTime * 0.4 + p.x));
              gl_FragColor = vec4(bgGlow * halo * vignetteMask, halo * vignetteMask * 0.85);
              return;
            }

            vec3 pos = ro + rd * t;
            vec3 nor = calcNormal(pos);
            vec3 viewDir = -rd;

            // Procedural 3D FBM micro-roughness & internal bioluminescent veins
            float micro = fbm3(pos * 6.5 + vec3(uTime * 0.12));
            float rough = clamp(uRoughness + (micro - 0.5) * 0.22, 0.06, 0.95);
            float veinNoise = abs(fbm3(pos * 3.2 - vec3(0.0, uTime * 0.28, 0.0)) - 0.5);
            float veins = smoothstep(0.095, 0.012, veinNoise);

            float ao = calcAO(pos, nor);
            vec3 keyDir = normalize(vec3(0.68, 0.78, 0.55));
            vec3 rimDir = normalize(vec3(-0.75, 0.45, -0.60));
            float sh = calcSoftShadow(pos + nor * 0.01, keyDir, 0.04, 3.2, 10.0);

            // PBR-inspired obsidian liquid metal shading
            vec3 baseObsidian = vec3(0.032, 0.042, 0.068);
            float diffKey = max(dot(nor, keyDir), 0.0) * sh;
            float diffRim = max(dot(nor, rimDir), 0.0);
            vec3 halfVec = normalize(keyDir + viewDir);
            float specPow = mix(96.0, 10.0, rough);
            float spec = pow(max(dot(nor, halfVec), 0.0), specPow) * sh * mix(1.45, 0.25, rough);

            // Fresnel rim lighting
            float fresnel = pow(1.0 - max(dot(nor, viewDir), 0.0), 3.6);

            // Subsurface scattering approximation along internal veins
            float sss = clamp(mapSDF(pos + keyDir * 0.35) * 2.4, 0.0, 1.0);
            vec3 veinCol = mix(vec3(0.98, 0.72, 0.34), vec3(0.35, 0.98, 0.90), clamp(pos.y * 0.5 + 0.5, 0.0, 1.0));

            vec3 col = baseObsidian * (0.28 + 0.72 * ao);
            col += baseObsidian * vec3(1.0, 0.88, 0.72) * diffKey * 1.35;
            col += vec3(1.0, 0.86, 0.64) * spec;
            col += vec3(0.36, 0.96, 0.90) * (fresnel * 0.95 + diffRim * 0.28) * ao;
            col += veinCol * (veins * (1.25 + 0.65 * sss) + sss * 0.16);

            // Exposure + ACES Filmic + Gamma correction
            col = acesFilm(col * uExposure);
            col = pow(col, vec3(0.4545));

            float alpha = clamp(vignetteMask * 0.94, 0.0, 1.0);
            gl_FragColor = vec4(col, alpha);
          }
        `
});
const w0SdfMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), w0SdfMat);
w0SdfMesh.position.set(0, 2.15, -1.25);
w0.add(w0SdfMesh);
const w0Flare = new THREE.Sprite(new THREE.SpriteMaterial({
map: goldFlare, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false
}));
w0Flare.scale.set(14.5, 0.55, 1);
w0Flare.position.set(0, 2.15, 0.25);
w0.add(w0Flare);
registerPin(0, -2.5, 3.8, 0.2, 'VERIFICATION GATE // 検証基盤の起点', '毎日の現場運用で検証された開発・QA基盤', 'VERIFICATION GATE // LIVE OPS CORE', 'Software verification & daily AI operations core');
registerPin(0, 2.5, 3.6, -1.5, 'VERIFICATION DISCIPLINE // 検証規律', '26パス隔離・30/60/90日採算ゲートの出発点', 'VERIFICATION DISCIPLINE', '26-pass isolation & 30/60/90-day unit-margin gates');
const gateCorridor = new THREE.Group();
for (let z = 6; z >= -18; z -= 3.0) {
const rib = new THREE.LineSegments(
new THREE.EdgesGeometry(new THREE.BoxGeometry(14.5, 9.2, 0.14)),
new THREE.LineBasicMaterial({ color: z > -4 ? 0xf8c471 : 0x5efce8, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending })
);
rib.position.set(0, 2.2, z);
gateCorridor.add(rib);
}
const gateFloor = new THREE.Mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshPhysicalMaterial({ color: 0x040710, metalness: 0.9, roughness: 0.16, clearcoat: 1.0, transparent: true, opacity: 0.65 })); gateFloor.rotation.x = -Math.PI / 2;
gateFloor.position.set(0, -1.85, -4.0);
gateFloor.material.transparent = true;
gateFloor.material.opacity = 0.24;
gateCorridor.add(gateFloor);
const gateLightShaft = new THREE.Mesh(
new THREE.ConeGeometry(4.8, 16.0, 24, 1, true),
new THREE.MeshBasicMaterial({ color: 0xf8c471, transparent: true, opacity: 0.065, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
gateLightShaft.rotation.x = Math.PI * 0.5;
gateLightShaft.position.set(0, 1.85, 1.5);
gateCorridor.add(gateLightShaft);
const sparkN = 260;
const spPos = new Float32Array(sparkN * 3);
for (let i = 0; i < sparkN; i++) {
spPos[i * 3] = (Math.random() - 0.5) * 14.0;
spPos[i * 3 + 1] = -1.5 + Math.random() * 7.5;
spPos[i * 3 + 2] = 9.0 - Math.random() * 24.0;
}
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
const gateForgeSparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
color: 0xffc878, size: 0.11, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
}));
gateCorridor.add(gateForgeSparks);
w0.add(gateCorridor);
const gatePortalSanctum = new THREE.Group();
w0.add(gatePortalSanctum);
const gateTunnelFrames = [];
for (let f = 0; f < 16; f++) {
const zPos = -1.2 - f * 1.18;
const tNorm = f / 15;
const rad = THREE.MathUtils.lerp(4.4, 2.35, tNorm);
const octPts = [];
for (let k = 0; k <= 8; k++) {
const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
octPts.push(new THREE.Vector3(Math.cos(a) * rad * 1.18, Math.sin(a) * rad, 0));
}
const frameMat = new THREE.LineBasicMaterial({
color: f % 3 === 0 ? 0xf8c471 : (f % 2 === 0 ? 0x00ffc6 : 0xb392f0),
transparent: true,
opacity: 0.14 + (1.0 - tNorm) * 0.24,
blending: THREE.AdditiveBlending,
depthWrite: false
});
const frameLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(octPts), frameMat);
frameLine.position.set(THREE.MathUtils.lerp(0, -0.35, tNorm), THREE.MathUtils.lerp(2.15, 2.65, tNorm), zPos);
gatePortalSanctum.add(frameLine);
gateTunnelFrames.push({ line: frameLine, baseOp: 0.14 + (1.0 - tNorm) * 0.24, idx: f, tNorm });
}
const gateWarpRailPts = [], gateWarpRailCols = [];
for (let r = 0; r < 24; r++) {
const a = (r / 24) * Math.PI * 2;
const x0 = Math.cos(a) * 4.8, y0 = 2.15 + Math.sin(a) * 3.9;
const x1 = -0.35 + Math.cos(a + 0.55) * 2.5, y1 = 2.68 + Math.sin(a + 0.55) * 2.2;
gateWarpRailPts.push(x0, y0, -0.8, x1, y1, -19.2);
gateWarpRailCols.push(0.98, 0.77, 0.44, 0.05, 0.96, 0.82);
}
const gateWarpRailsGeo = new THREE.BufferGeometry();
gateWarpRailsGeo.setAttribute('position', new THREE.Float32BufferAttribute(gateWarpRailPts, 3));
gateWarpRailsGeo.setAttribute('color', new THREE.Float32BufferAttribute(gateWarpRailCols, 3));
const gateWarpRailsMat = new THREE.LineBasicMaterial({
vertexColors: true, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false
});
gatePortalSanctum.add(new THREE.LineSegments(gateWarpRailsGeo, gateWarpRailsMat));
const gatePreviewTessGroup = new THREE.Group();
gatePreviewTessGroup.position.set(-0.35, 2.68, -13.8);
gatePortalSanctum.add(gatePreviewTessGroup);
const gatePreviewGlow = new THREE.Sprite(new THREE.SpriteMaterial({
map: iceFlare, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false
}));
gatePreviewGlow.scale.set(9.5, 9.5, 1);
gatePreviewTessGroup.add(gatePreviewGlow);
const gatePreviewGoldCore = new THREE.Sprite(new THREE.SpriteMaterial({
map: goldFlare, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false
}));
gatePreviewGoldCore.scale.set(5.4, 5.4, 1);
gatePreviewTessGroup.add(gatePreviewGoldCore);
const gatePrevEdgePos = new Float32Array(32 * 2 * 3);
const gatePrevEdgeCol = new Float32Array(32 * 2 * 3);
const gatePrevEdgeGeo = new THREE.BufferGeometry();
gatePrevEdgeGeo.setAttribute('position', new THREE.BufferAttribute(gatePrevEdgePos, 3));
gatePrevEdgeGeo.setAttribute('color', new THREE.BufferAttribute(gatePrevEdgeCol, 3));
const gatePrevTessMat = new THREE.LineBasicMaterial({
vertexColors: true, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false
});
gatePreviewTessGroup.add(new THREE.LineSegments(gatePrevEdgeGeo, gatePrevTessMat));
const wTess = new THREE.Group();
wTess.visible = false;
scene.add(wTess);
worldGroups.push(wTess);
const tessCoreGroup = new THREE.Group();
tessCoreGroup.position.set(-0.4, 2.85, -10.5);
wTess.add(tessCoreGroup);
const tessCorePrismMat = new THREE.ShaderMaterial({
uniforms: { uTime: uTime },
transparent: true,
depthWrite: false,
blending: THREE.AdditiveBlending,
side: THREE.DoubleSide,
vertexShader: `
          varying vec3 vNorm;
          varying vec3 vView;
          varying vec3 vPos;
          void main() {
            vPos = position;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNorm = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          precision highp float;
          uniform float uTime;
          varying vec3 vNorm;
          varying vec3 vView;
          varying vec3 vPos;
          void main() {
            float ndv = abs(dot(normalize(vNorm), normalize(vView)));
            float fresnel = pow(1.0 - ndv, 2.6);
            float wave = 0.5 + 0.5 * sin(vPos.x * 4.5 + vPos.y * 3.8 - uTime * 1.9);
            vec3 gold = vec3(0.98, 0.76, 0.42);
            vec3 cyan = vec3(0.35, 0.98, 0.90);
            vec3 viol = vec3(0.66, 0.54, 0.98);
            vec3 col = mix(cyan, gold, fresnel);
            col = mix(col, viol, wave * 0.35);
            float alpha = clamp(0.10 + fresnel * 0.55 + wave * 0.08, 0.0, 0.72);
            gl_FragColor = vec4(col * (0.85 + fresnel * 0.8), alpha);
          }
        `
});
const tessCorePrism = new THREE.Mesh(new THREE.OctahedronGeometry(1.18, 2), tessCorePrismMat);
tessCorePrism.visible = false;
tessCoreGroup.add(tessCorePrism);
const tessRayUniforms = {
uTime: { value: 0.0 },
uMouse: { value: new THREE.Vector2(0.0, 0.0) }
};
const tessRayMat = new THREE.ShaderMaterial({
uniforms: tessRayUniforms,
transparent: true,
depthWrite: false,
vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
fragmentShader: `
          precision highp float;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec2 uMouse;

          mat2 rot2(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

          float smin(float a, float b, float k) {
            float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
            return mix(b, a, h) - k * h * (1.0 - h);
          }

          float sdBoxFrame(vec3 p, vec3 b, float e) {
            p = abs(p) - b;
            vec3 q = abs(p + e) - e;
            return min(min(
              length(max(vec3(p.x, q.y, q.z), 0.0)) + min(max(p.x, max(q.y, q.z)), 0.0),
              length(max(vec3(q.x, p.y, q.z), 0.0)) + min(max(q.x, max(p.y, q.z)), 0.0)),
              length(max(vec3(q.x, q.y, p.z), 0.0)) + min(max(q.x, max(q.y, p.z)), 0.0));
          }

          // 4D Hypercube projected cleanly via XW / YZ stereographic slice into 3D SDF
          float map4D(vec3 p) {
            float t = uTime * 0.48;
            vec3 q = p;
            q.xz *= rot2(t * 0.65 + uMouse.x * 0.85);
            q.xy *= rot2(t * 0.42 + uMouse.y * 0.55);

            // Outer 4D projected frame
            float outerScale = 1.05 + 0.14 * sin(t * 1.1);
            float dOuter = sdBoxFrame(q, vec3(outerScale), 0.055) - 0.018;

            // Inner counter-rotating hypercell
            vec3 qi = q;
            qi.yz *= rot2(-t * 0.9);
            qi.xz *= rot2(t * 0.5);
            float innerScale = 0.56 + 0.12 * cos(t * 1.1);
            float dInner = sdBoxFrame(qi, vec3(innerScale), 0.042) - 0.015;

            // Central liquid glass singularity
            float dCore = length(q) - (0.28 + 0.04 * sin(t * 2.2));
            return smin(smin(dOuter, dInner, 0.16), dCore, 0.22);
          }

          vec3 calcNormal4D(vec3 p) {
            const float e = 0.0025;
            const vec2 k = vec2(1.0, -1.0);
            return normalize(
              k.xyy * map4D(p + k.xyy * e) +
              k.yyx * map4D(p + k.yyx * e) +
              k.yxy * map4D(p + k.yxy * e) +
              k.xxx * map4D(p + k.xxx * e)
            );
          }

          float calcAO4D(vec3 pos, vec3 nor) {
            float occ = 0.0, sca = 1.0;
            for (int i = 0; i < 5; i++) {
              float h = 0.03 + 0.12 * float(i) / 4.0;
              occ += (h - map4D(pos + h * nor)) * sca;
              sca *= 0.78;
            }
            return clamp(1.0 - 2.0 * occ, 0.12, 1.0);
          }

          vec3 aces(vec3 x) {
            return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
          }

          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            float vMask = 1.0 - smoothstep(0.70, 0.99, r);
            if (vMask < 0.004) discard;

            vec3 ro = vec3(0.0, 0.0, 3.85);
            vec3 rd = normalize(vec3(p, -1.55));
            float t = 0.0, hit = 0.0;
            for (int i = 0; i < 54; i++) {
              float d = map4D(ro + rd * t);
              if (d < 0.0025) { hit = 1.0; break; }
              t += d * 0.85;
              if (t > 8.0) break;
            }

            if (hit < 0.5) {
              float glow = exp(-r * 3.6) * 0.22;
              vec3 bg = mix(vec3(0.35, 0.96, 0.90), vec3(0.98, 0.76, 0.42), 0.5 + 0.5 * sin(uTime * 0.5 + p.y));
              gl_FragColor = vec4(bg * glow * vMask, glow * vMask * 0.8);
              return;
            }

            vec3 pos = ro + rd * t;
            vec3 nor = calcNormal4D(pos);
            vec3 vDir = -rd;
            float ao = calcAO4D(pos, nor);
            float fresnel = pow(1.0 - max(dot(nor, vDir), 0.0), 3.2);

            // Chromatic RGB glass dispersion
            vec3 keyDir = normalize(vec3(0.65, 0.80, 0.55));
            vec3 hVec = normalize(keyDir + vDir);
            float spec = pow(max(dot(nor, hVec), 0.0), 72.0);
            float disp = sin(pos.x * 5.0 + pos.y * 4.0 - uTime * 1.6) * 0.5 + 0.5;
            vec3 glassTint = mix(vec3(0.28, 0.88, 0.95), vec3(0.98, 0.74, 0.38), disp);
            vec3 col = vec3(0.04, 0.06, 0.11) * ao;
            col += glassTint * (fresnel * 1.25 + 0.24 * max(dot(nor, keyDir), 0.0)) * ao;
            col += vec3(1.0, 0.92, 0.78) * spec * 1.45;
            col = pow(aces(col * 1.18), vec3(0.4545));
            gl_FragColor = vec4(col, clamp(vMask * 0.95, 0.0, 1.0));
          }
        `
});
const tessRayMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), tessRayMat);
tessRayMesh.position.set(0, 0, 0);
tessCoreGroup.add(tessRayMesh);
const TESS_VERTS_4D = [];
for (let i = 0; i < 16; i++) {
TESS_VERTS_4D.push([
(i & 1) ? 1 : -1,
(i & 2) ? 1 : -1,
(i & 4) ? 1 : -1,
(i & 8) ? 1 : -1
]);
}
const TESS_EDGES = [];
for (let i = 0; i < 16; i++) {
for (let b = 0; b < 4; b++) {
const j = i ^ (1 << b);
if (i < j) TESS_EDGES.push([i, j, b]);
}
}
const tessEdgePos = new Float32Array(TESS_EDGES.length * 2 * 3);
const tessEdgeCol = new Float32Array(TESS_EDGES.length * 2 * 3);
const tessEdgeGeo = new THREE.BufferGeometry();
tessEdgeGeo.setAttribute('position', new THREE.BufferAttribute(tessEdgePos, 3));
tessEdgeGeo.setAttribute('color', new THREE.BufferAttribute(tessEdgeCol, 3));
const tessLines = new THREE.LineSegments(tessEdgeGeo, new THREE.LineBasicMaterial({
vertexColors: true, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false
}));
tessCoreGroup.add(tessLines);
const tessVertexNodes = [];
const tessNodeGeo = new THREE.SphereGeometry(0.105, 18, 14);
const tessNodeMatA = new THREE.MeshPhysicalMaterial({ color: 0xf8c471, emissive: 0x5c3409, roughness: 0.14, metalness: 0.5, clearcoat: 1.0 });
const tessNodeMatB = new THREE.MeshPhysicalMaterial({ color: 0x00ffc6, emissive: 0x073b36, roughness: 0.14, metalness: 0.5, clearcoat: 1.0 });
for (let i = 0; i < 16; i++) {
const nm = new THREE.Mesh(tessNodeGeo, (i & 8) ? tessNodeMatA : tessNodeMatB);
tessCoreGroup.add(nm);
tessVertexNodes.push(nm);
}
const tessMandalaGroup = new THREE.Group();
[1.85, 2.75].forEach((rad, mIdx) => {
const mPts = [];
const N = 12, stepJump = 5;
for (let k = 0; k <= N; k++) {
const a = ((k * stepJump) % N) * (Math.PI * 2 / N);
mPts.push(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, 0));
}
const mLine = new THREE.Line(
new THREE.BufferGeometry().setFromPoints(mPts),
new THREE.LineBasicMaterial({
color: mIdx === 0 ? 0xb392f0 : 0x5efce8,
transparent: true,
opacity: 0.36,
blending: THREE.AdditiveBlending
})
);
if (mIdx === 1) mLine.rotation.x = Math.PI * 0.32;
tessMandalaGroup.add(mLine);
});
tessCoreGroup.add(tessMandalaGroup);
const tCurtainPts = [], tCurtainCols = [];
for (let c = 0; c < 48; c++) {
const side = c % 2 === 0 ? -1 : 1;
const x = side * (6.4 + (c % 7) * 0.95);
const y = -2.2 + ((c * 1.7) % 10.5);
const z0 = 2 - (c % 16) * 1.4;
tCurtainPts.push(x, y, z0, x, y, z0 - 10);
tCurtainCols.push(0.45, 0.86, 0.96, 0.05, 0.12, 0.22);
}
const tCurtainGeo = new THREE.BufferGeometry();
tCurtainGeo.setAttribute('position', new THREE.Float32BufferAttribute(tCurtainPts, 3));
tCurtainGeo.setAttribute('color', new THREE.Float32BufferAttribute(tCurtainCols, 3));
wTess.add(new THREE.LineSegments(tCurtainGeo, new THREE.LineBasicMaterial({
vertexColors: true, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false
})));
function makeHoloTechGlyphTex(kind) {
const cv = document.createElement('canvas');
cv.width = 256; cv.height = 256;
const g = cv.getContext('2d');
g.clearRect(0, 0, 256, 256);
const grad = g.createLinearGradient(20, 20, 236, 236);
grad.addColorStop(0.0, 'rgba(130, 238, 255, 0.95)');
grad.addColorStop(0.35, 'rgba(196, 168, 255, 0.92)');
grad.addColorStop(0.68, 'rgba(255, 224, 152, 0.95)');
grad.addColorStop(1.0, 'rgba(94, 252, 232, 0.92)');
g.strokeStyle = grad;
g.fillStyle = grad;
g.lineWidth = 4.2;
g.lineCap = 'round';
g.lineJoin = 'round';
if (kind === 0) {
g.beginPath();
for (let i = 0; i < 6; i++) {
const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
const px = 128 + Math.cos(a) * 92, py = 128 + Math.sin(a) * 92;
if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
}
g.closePath(); g.stroke();
g.lineWidth = 2.4;
g.beginPath();
for (let i = 0; i < 6; i++) {
const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
const px = 128 + Math.cos(a) * 62, py = 128 + Math.sin(a) * 62;
if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
}
g.closePath(); g.stroke();
} else if (kind === 1) {
g.save(); g.translate(128, 128); g.rotate(-0.45);
g.beginPath(); g.ellipse(0, 0, 102, 34, 0, 0, Math.PI * 2); g.stroke();
g.restore();
g.beginPath();
g.moveTo(128, 42); g.quadraticCurveTo(132, 124, 214, 128);
g.quadraticCurveTo(132, 132, 128, 214); g.quadraticCurveTo(124, 132, 42, 128);
g.quadraticCurveTo(124, 124, 128, 42); g.closePath(); g.fill();
} else if (kind === 2) {
g.strokeRect(32, 32, 192, 192);
g.strokeRect(76, 76, 104, 104);
g.lineWidth = 2.5;
g.strokeRect(102, 102, 52, 52);
[[32,32,102,102],[224,32,154,102],[32,224,102,154],[224,224,154,154]].forEach(([x1,y1,x2,y2]) => {
g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
});
} else if (kind === 3) {
for (let r = 20; r <= 104; r += 14) {
g.lineWidth = r % 28 === 0 ? 3.5 : 2.0;
g.beginPath(); g.arc(140, 118, r, 0, Math.PI * 2); g.stroke();
}
} else if (kind === 4) {
g.lineWidth = 9;
g.beginPath(); g.arc(128, 128, 86, 0.2, 4.5); g.stroke();
g.lineWidth = 3.2;
g.beginPath(); g.arc(128, 128, 60, -0.8, 2.8); g.stroke();
for (let i = 0; i < 16; i++) {
const a = (i / 16) * Math.PI * 2;
g.beginPath(); g.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98);
g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke();
}
} else if (kind === 5) {
for (let i = 0; i < 5; i++) {
const y = 52 + i * 34;
g.beginPath(); g.moveTo(68, y + 26); g.lineTo(128, y); g.lineTo(188, y + 26); g.stroke();
}
} else if (kind === 6) {
for (let r = 0; r < 5; r++) {
for (let c = 0; c < 5; c++) {
g.beginPath(); g.arc(54 + c * 36, 54 + r * 36, (r + c) % 3 === 0 ? 7.5 : 4.2, 0, Math.PI * 2); g.fill();
}
}
} else {
g.beginPath();
g.moveTo(68, 44); g.lineTo(40, 44); g.lineTo(40, 212); g.lineTo(68, 212);
g.moveTo(188, 44); g.lineTo(216, 44); g.lineTo(216, 212); g.lineTo(188, 212);
g.stroke();
for (let i = 0; i < 7; i++) {
const bh = 26 + ((i * 37) % 86);
g.fillRect(66 + i * 19, 128 - bh * 0.5, 11, bh);
}
}
return new THREE.CanvasTexture(cv);
}
const tessGlyphTextures = [];
for (let gk = 0; gk < 8; gk++) tessGlyphTextures.push(makeHoloTechGlyphTex(gk));
const tessTechGlyphs = [];
const tessGlyphGroup = new THREE.Group();
tessGlyphGroup.position.set(-0.4, 2.75, -10.5);
for (let i = 0; i < 28; i++) {
const ang = (i / 28) * Math.PI * 2 + (i % 3) * 0.25;
const rad = 5.9 + (i % 5) * 1.55;
const yOff = ((i % 7) - 3) * 1.15;
const zOff = Math.sin(ang) * rad - 1.5;
const xOff = Math.cos(ang) * rad;
const sz = 0.85 + (i % 4) * 0.42;
const mat = new THREE.MeshBasicMaterial({
map: tessGlyphTextures[i % tessGlyphTextures.length],
transparent: true,
opacity: 0.24 + (i % 3) * 0.08,
side: THREE.DoubleSide,
blending: THREE.AdditiveBlending,
depthWrite: false
});
const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), mat);
mesh.position.set(xOff, yOff, zOff);
mesh.rotation.set((i % 3 - 1) * 0.18, -ang + Math.PI * 0.5, (i % 5 - 2) * 0.12);
tessGlyphGroup.add(mesh);
tessTechGlyphs.push({ mesh, baseY: yOff, phase: i * 0.72, spin: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 4) * 0.04) });
}
wTess.add(tessGlyphGroup);
registerPin(1, -2.4, 4.4, -10.5, '4D HYPERCUBE // 並列時間軸の折り畳み', '複数の未来分岐を同時に検証する高次元設計', '4D HYPERCUBE PROJECTION', 'Folds parallel execution timelines into one space');
registerPin(1, -0.4, 4.75, -10.5, 'SCCH 26-PASS SYNC // 時間を超える記憶網', '過去バグと現在グラフを常時結合する四次元記憶', '26-PASS TEMPORAL MEMORY', 'Binds past failures & live repo state across time');
registerPin(1, 2.0, 4.2, -10.5, 'COUNTERFACTUAL PRUNING // 死に筋の事前排除', '壊れる9本の未来をシミュレーション内で先に捨てる', 'COUNTERFACTUAL BRANCH PRUNING', 'Discards failing branches before committing capital');
const TESS_QUAD_FACES = [
[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6],
[8, 9, 11, 10], [12, 13, 15, 14],
[0, 1, 9, 8], [2, 3, 11, 10], [4, 5, 13, 12], [6, 7, 15, 14], [0, 2, 10, 8], [5, 7, 15, 13]
];
const tessFacePos = new Float32Array(TESS_QUAD_FACES.length * 6 * 3);
const tessFaceCol = new Float32Array(TESS_QUAD_FACES.length * 6 * 3);
const tessFaceGeo = new THREE.BufferGeometry();
tessFaceGeo.setAttribute('position', new THREE.BufferAttribute(tessFacePos, 3));
tessFaceGeo.setAttribute('color', new THREE.BufferAttribute(tessFaceCol, 3));
const tessFaceMesh = new THREE.Mesh(tessFaceGeo, new THREE.MeshBasicMaterial({
vertexColors: true, transparent: true, opacity: 0.13, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
}));
tessCoreGroup.add(tessFaceMesh);
const tessSliceGroup = new THREE.Group();
const tessSlicePlane = new THREE.Mesh(
new THREE.PlaneGeometry(4.6, 4.6),
new THREE.MeshBasicMaterial({ color: 0x00ffc6, transparent: true, opacity: 0.08, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
tessSlicePlane.rotation.x = Math.PI * 0.5;
const tessSliceBorder = new THREE.LineSegments(
new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.6, 4.6)),
new THREE.LineBasicMaterial({ color: 0x7effdf, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending })
);
tessSliceBorder.rotation.x = Math.PI * 0.5;
tessSliceGroup.add(tessSlicePlane);
tessSliceGroup.add(tessSliceBorder);
tessCoreGroup.add(tessSliceGroup);
const tessDaliNetGroup = new THREE.Group();
tessCoreGroup.add(tessDaliNetGroup);
const DALI_NET_OFFSETS = [
[0, 0, 0, 0x00ffc6],
[-1.32, 0, 0, 0x38bdf8],
[1.32, 0, 0, 0x38bdf8],
[0, 1.32, 0, 0xf8c471],
[0, -1.32, 0, 0xf8c471],
[0, 0, -1.32, 0xa78bfa],
[0, 0, 1.32, 0xa78bfa],
[0, -2.64, 0, 0xf472b6]
];
const tessNetCells = DALI_NET_OFFSETS.map(([ox, oy, oz, hex], idx) => {
const g = new THREE.Group();
const faceMat = new THREE.MeshPhysicalMaterial({
color: hex, emissive: hex, emissiveIntensity: 0.14, roughness: 0.12, metalness: 0.25,
transparent: true, opacity: 0.16, clearcoat: 1.0, side: THREE.DoubleSide, depthWrite: false
});
const wireMat = new THREE.LineBasicMaterial({
color: hex, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending
});
const boxGeo = new THREE.BoxGeometry(1.26, 1.26, 1.26);
const mesh = new THREE.Mesh(boxGeo, faceMat);
const edges = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), wireMat);
g.add(mesh); g.add(edges);
g.position.set(ox, oy, oz);
tessDaliNetGroup.add(g);
return { group: g, faceMat, wireMat, ox, oy, oz, idx };
});
const tessEdgePulsePos = new Float32Array(32 * 3);
const tessEdgePulseCol = new Float32Array(32 * 3);
const tessEdgePulseGeo = new THREE.BufferGeometry();
tessEdgePulseGeo.setAttribute('position', new THREE.BufferAttribute(tessEdgePulsePos, 3));
tessEdgePulseGeo.setAttribute('color', new THREE.BufferAttribute(tessEdgePulseCol, 3));
const tessEdgePulses = new THREE.Points(tessEdgePulseGeo, new THREE.PointsMaterial({
size: 0.20, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
}));
tessCoreGroup.add(tessEdgePulses);
const tessShadowFloorY = -2.45;
const tessShadowGrid = new THREE.GridHelper(8.4, 14, 0x38bdf8, 0x1e293b);
tessShadowGrid.position.y = tessShadowFloorY;
tessShadowGrid.material.transparent = true;
tessShadowGrid.material.opacity = 0.22;
tessCoreGroup.add(tessShadowGrid);
const tessShadowPos = new Float32Array(TESS_EDGES.length * 2 * 3);
const tessShadowGeo = new THREE.BufferGeometry();
tessShadowGeo.setAttribute('position', new THREE.BufferAttribute(tessShadowPos, 3));
const tessShadowLines = new THREE.LineSegments(tessShadowGeo, new THREE.LineBasicMaterial({
color: 0x5efce8, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false
}));
tessCoreGroup.add(tessShadowLines);
const tessProjectionRayPos = new Float32Array(8 * 2 * 3);
const tessProjectionRayGeo = new THREE.BufferGeometry();
tessProjectionRayGeo.setAttribute('position', new THREE.BufferAttribute(tessProjectionRayPos, 3));
const tessProjectionRays = new THREE.LineSegments(tessProjectionRayGeo, new THREE.LineBasicMaterial({
color: 0xf8c471, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false
}));
tessCoreGroup.add(tessProjectionRays);
const tessChildBranches = [];
const tessBranchTetherPos = new Float32Array(6 * 2 * 3);
const tessBranchTetherCol = new Float32Array(6 * 2 * 3);
const tessBranchTetherGeo = new THREE.BufferGeometry();
tessBranchTetherGeo.setAttribute('position', new THREE.BufferAttribute(tessBranchTetherPos, 3));
tessBranchTetherGeo.setAttribute('color', new THREE.BufferAttribute(tessBranchTetherCol, 3));
tessCoreGroup.add(new THREE.LineSegments(tessBranchTetherGeo, new THREE.LineBasicMaterial({
vertexColors: true, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false
})));
for (let b = 0; b < 6; b++) {
const isVerifiedWinner = (b === 0 || b === 3);
const childG = new THREE.Group();
const outerBox = new THREE.LineSegments(
new THREE.EdgesGeometry(new THREE.BoxGeometry(0.62, 0.62, 0.62)),
new THREE.LineBasicMaterial({
color: isVerifiedWinner ? 0x00ffc6 : 0xfb7185,
transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending
})
);
const innerBox = new THREE.LineSegments(
new THREE.EdgesGeometry(new THREE.BoxGeometry(0.30, 0.30, 0.30)),
new THREE.LineBasicMaterial({
color: isVerifiedWinner ? 0xf8c471 : 0xf43f5e,
transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending
})
);
const childFlare = new THREE.Sprite(new THREE.SpriteMaterial({
map: isVerifiedWinner ? greenFlare : redFlare,
transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false
}));
childFlare.scale.setScalar(1.15);
childG.add(outerBox); childG.add(innerBox); childG.add(childFlare);
tessCoreGroup.add(childG);
tessChildBranches.push({
group: childG, outerBox, innerBox, childFlare,
isVerifiedWinner,
baseAng: (b / 6) * Math.PI * 2,
yBias: (b % 2 === 0 ? 1 : -1) * (0.85 + (b % 3) * 0.35),
rad: 3.45 + (b % 2) * 0.55
});
}
const w1 = new THREE.Group();
w1.visible = false;
scene.add(w1);
worldGroups.push(w1);
const cosmosLensMat = new THREE.ShaderMaterial({
uniforms: { uTime: uTime },
transparent: true,
depthWrite: false,
blending: THREE.AdditiveBlending,
side: THREE.DoubleSide,
vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
fragmentShader: `
          precision highp float;
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            float ang = atan(p.y, p.x);
            float ring = exp(-pow((r - 0.54) * 7.2, 2.0));
            float outer = exp(-pow((r - 0.68) * 4.5, 2.0)) * 0.45;
            float swirl = 0.55 + 0.45 * sin(ang * 5.0 - uTime * 1.4 + r * 14.0);
            float doppler = 0.65 + 0.35 * cos(ang + 0.6);
            vec3 hotGold = vec3(1.0, 0.80, 0.44);
            vec3 hotCyan = vec3(0.36, 0.96, 0.94);
            vec3 col = mix(hotCyan, hotGold, doppler) * (ring * swirl + outer);
            float mask = (1.0 - smoothstep(0.84, 0.99, r)) * smoothstep(0.28, 0.42, r);
            gl_FragColor = vec4(col * mask * 0.95, clamp((ring + outer) * mask * 0.68, 0.0, 0.75));
          }
        `
});
const cosmosLensDisc = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 16.5), cosmosLensMat);
cosmosLensDisc.position.set(0, 1.6, -24.0);
cosmosLensDisc.rotation.x = -0.32;
w1.add(cosmosLensDisc);
const sGeo = new THREE.BufferGeometry();
const STAR_N = 4600;
const sP = new Float32Array(STAR_N * 3), sC = new Float32Array(STAR_N * 3), sM = new Float32Array(STAR_N);
const starPal = [
[0.68, 0.85, 1.0],
[0.95, 0.97, 1.0],
[1.0, 0.90, 0.72],
[1.0, 0.74, 0.52],
[0.62, 0.94, 0.96]
];
for (let i = 0; i < STAR_N; i++) {
const r = 14 + Math.random() * 140;
const th = Math.random() * Math.PI * 2;
const ph = Math.acos(2 * Math.random() - 1);
sP[i * 3] = r * Math.sin(ph) * Math.cos(th);
sP[i * 3 + 1] = r * Math.cos(ph);
sP[i * 3 + 2] = -18 + r * Math.sin(ph) * Math.sin(th) * 0.85;
const c = starPal[i % starPal.length];
sC[i * 3] = c[0]; sC[i * 3 + 1] = c[1]; sC[i * 3 + 2] = c[2];
sM[i] = Math.pow(Math.random(), 2.4);
}
sGeo.setAttribute('position', new THREE.BufferAttribute(sP, 3));
sGeo.setAttribute('aCol', new THREE.BufferAttribute(sC, 3));
sGeo.setAttribute('aMag', new THREE.BufferAttribute(sM, 1));
const deepStarfield = new THREE.Points(sGeo, new THREE.ShaderMaterial({
uniforms: { uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
vertexShader: `
          attribute vec3 aCol; attribute float aMag; uniform float uTime; varying vec3 vC; varying float vA;
          void main() {
            vC = aCol;
            vA = (0.30 + 0.70 * aMag) * (0.76 + 0.24 * sin(uTime * 1.9 + position.x * 0.5 + position.y * 0.3));
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp((8.0 + 28.0 * aMag) / max(1.0, -mv.z * 0.22), 1.1, 7.5);
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          varying vec3 vC; varying float vA;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
            float core = exp(-d * d * 28.0);
            gl_FragColor = vec4(vC, core * vA);
          }
        `
}));
w1.add(deepStarfield);
const nebulaBackdrop = new THREE.Group();
const nebSpecs = [
{ pos: [-16, 10, -52], scale: 42, map: iceFlare, op: 0.14 },
{ pos: [18, -6, -58], scale: 48, map: purpleFlare, op: 0.16 },
{ pos: [2, 12, -64], scale: 52, map: goldFlare, op: 0.10 },
{ pos: [-22, -10, -48], scale: 36, map: greenFlare, op: 0.08 }
];
nebSpecs.forEach(ns => {
const sp = new THREE.Sprite(new THREE.SpriteMaterial({
map: ns.map, transparent: true, opacity: ns.op, blending: THREE.AdditiveBlending, depthWrite: false
}));
sp.position.set(ns.pos[0], ns.pos[1], ns.pos[2]);
sp.scale.set(ns.scale, ns.scale * 0.65, 1);
nebulaBackdrop.add(sp);
});
w1.add(nebulaBackdrop);
const cosmosRig = new THREE.Group();
cosmosRig.position.set(0.0, 2.55, -15.0);
w1.add(cosmosRig);
const earthSystem = new THREE.Group();
cosmosRig.add(earthSystem);
const earthMat = new THREE.ShaderMaterial({
uniforms: { uTime },
vertexShader: `
          varying vec3 vNorm;
          varying vec3 vWorldPos;
          varying vec3 vLocal;
          void main() {
            vLocal = normalize(position);
            vNorm = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vWorldPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          uniform float uTime;
          varying vec3 vNorm;
          varying vec3 vWorldPos;
          varying vec3 vLocal;

          float hash3(vec3 p) {
            p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }
          float noise3(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
                  mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
              mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
                  mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
          }
          float fbm(vec3 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 5; i++) {
              v += a * noise3(p);
              p = p * 2.06 + vec3(13.1, 7.4, 5.2);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 n = normalize(vNorm);
            vec3 v = normalize(vWorldPos);
            vec3 sunDir = normalize(vec3(0.75, 0.36, 0.56));
            float ndl = dot(n, sunDir);
            float dayFactor = smoothstep(-0.18, 0.28, ndl);

            float cont = fbm(vLocal * 3.1 + vec3(1.2, 0.4, 2.1));
            float detail = fbm(vLocal * 8.4);
            float isLand = smoothstep(0.49, 0.54, cont + (detail - 0.5) * 0.14);
            float polar = smoothstep(0.76, 0.90, abs(vLocal.y) + (detail - 0.5) * 0.10);

            vec3 deepOcean = vec3(0.015, 0.075, 0.20);
            vec3 shallowOcean = vec3(0.04, 0.22, 0.42);
            vec3 oceanCol = mix(deepOcean, shallowOcean, smoothstep(0.32, 0.50, cont));

            vec3 forestCol = vec3(0.06, 0.22, 0.13);
            vec3 desertCol = vec3(0.48, 0.38, 0.24);
            vec3 landCol = mix(forestCol, desertCol, smoothstep(0.42, 0.72, detail));
            vec3 surface = mix(oceanCol, landCol, isLand);
            surface = mix(surface, vec3(0.86, 0.92, 0.98), polar);

            // Ocean specular glint
            vec3 halfV = normalize(sunDir + v);
            float spec = pow(max(dot(n, halfV), 0.0), 42.0) * (1.0 - isLand) * (1.0 - polar) * dayFactor;

            // Night-side golden city constellations on land
            float cityGrid = smoothstep(0.64, 0.78, noise3(vLocal * 22.0)) * smoothstep(0.45, 0.65, detail);
            float nightMask = smoothstep(0.08, -0.28, ndl) * isLand * (1.0 - polar);
            vec3 cityLights = vec3(1.0, 0.76, 0.38) * cityGrid * nightMask * 1.45;

            // Atmospheric Rayleigh rim glow
            float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.4);
            vec3 atmoRim = vec3(0.24, 0.68, 1.0) * fresnel * (0.35 + 0.85 * dayFactor);

            vec3 lit = surface * (0.045 + 0.98 * dayFactor) + vec3(0.75, 0.90, 1.0) * spec * 0.62 + cityLights + atmoRim;
            gl_FragColor = vec4(lit, 1.0);
          }
        `
});
const earthSphere = new THREE.Mesh(new THREE.SphereGeometry(2.65, 64, 64), earthMat);
earthSystem.add(earthSphere);
earthSystem.scale.setScalar(0.66);
earthSystem.position.set(1.35, 1.35, -2.4);
const moonCanvas = document.createElement('canvas');
moonCanvas.width = 512; moonCanvas.height = 256;
const mCtx = moonCanvas.getContext('2d');
mCtx.fillStyle = '#9ea3ab';
mCtx.fillRect(0, 0, 512, 256);
for (let m = 0; m < 18; m++) {
const mx = ((m * 97 + 41) % 512), my = 45 + ((m * 53) % 165);
const mr = 22 + (m % 5) * 14;
const mg = mCtx.createRadialGradient(mx, my, 2, mx, my, mr);
mg.addColorStop(0, 'rgba(72, 76, 86, 0.55)');
mg.addColorStop(1, 'rgba(158, 163, 171, 0)');
mCtx.fillStyle = mg;
mCtx.beginPath(); mCtx.arc(mx, my, mr, 0, Math.PI * 2); mCtx.fill();
}
for (let c = 0; c < 140; c++) {
const cx = ((c * 137 + 19) % 512), cy = 12 + ((c * 83) % 232);
const cr = 2 + (c % 9) * 1.4;
mCtx.fillStyle = 'rgba(58, 62, 70, 0.52)';
mCtx.beginPath(); mCtx.arc(cx, cy, cr, 0, Math.PI * 2); mCtx.fill();
mCtx.strokeStyle = 'rgba(220, 224, 232, 0.45)';
mCtx.lineWidth = 1;
mCtx.beginPath(); mCtx.arc(cx - 0.6, cy - 0.6, cr + 0.8, 0, Math.PI * 2); mCtx.stroke();
}
const moonTex = new THREE.CanvasTexture(moonCanvas);
const moonPivot = new THREE.Group();
earthSystem.add(moonPivot);
const moonMesh = new THREE.Mesh(
new THREE.SphereGeometry(0.72, 48, 36),
new THREE.MeshStandardMaterial({
map: moonTex,
bumpMap: moonTex,
bumpScale: 0.045,
roughness: 0.92,
metalness: 0.02
})
);
moonMesh.position.set(4.95, 0.85, 0.65);
moonPivot.add(moonMesh);
const cloudMat = new THREE.ShaderMaterial({
uniforms: { uTime }, transparent: true, depthWrite: false,
vertexShader: `
          varying vec3 vLocal; varying vec3 vNorm;
          void main() {
            vLocal = normalize(position);
            vNorm = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
fragmentShader: `
          uniform float uTime; varying vec3 vLocal; varying vec3 vNorm;
          float h3(vec3 p){ p=fract(p*0.3183+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
          float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f);
            return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                       mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
          void main() {
            vec3 p = vLocal * 4.4 + vec3(uTime * 0.035, 0.0, -uTime * 0.02);
            float c = 0.55 * n3(p) + 0.30 * n3(p * 2.2) + 0.15 * n3(p * 4.6);
            float alpha = smoothstep(0.54, 0.78, c);
            float sun = smoothstep(-0.15, 0.35, dot(normalize(vNorm), normalize(vec3(0.75, 0.36, 0.56))));
            gl_FragColor = vec4(vec3(0.92, 0.96, 1.0) * (0.14 + 0.86 * sun), alpha * 0.56);
          }
        `
});
const earthClouds = new THREE.Mesh(new THREE.SphereGeometry(2.71, 48, 48), cloudMat);
earthSystem.add(earthClouds);
const atmoHalo = new THREE.Mesh(
new THREE.SphereGeometry(2.96, 48, 48),
new THREE.ShaderMaterial({
transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float g = pow(max(0.0, 0.68 - dot(normalize(vN), normalize(vV))), 3.2); gl_FragColor = vec4(vec3(0.24, 0.72, 1.0), g * 0.88); }`
})
);
earthSystem.add(atmoHalo);
const orbitalSatellites = [];
const orbitalPackets = [];
const orbitSpecs = [
{ rx: 3.75, rz: 3.45, tiltX: 0.38, tiltZ: -0.25, col: 0x00ffc6 },
{ rx: 3.45, rz: 3.85, tiltX: -0.44, tiltZ: 0.32, col: 0x90e0ef },
{ rx: 4.15, rz: 3.65, tiltX: 0.16, tiltZ: 0.52, col: 0xf8c471 }
];
orbitSpecs.forEach((sp, oIdx) => {
const pts = [];
for (let k = 0; k <= 72; k++) {
const a = (k / 72) * Math.PI * 2;
const v = new THREE.Vector3(Math.cos(a) * sp.rx, 0, Math.sin(a) * sp.rz);
v.applyAxisAngle(new THREE.Vector3(1, 0, 0), sp.tiltX);
v.applyAxisAngle(new THREE.Vector3(0, 0, 1), sp.tiltZ);
pts.push(v);
}
const curve = new THREE.CatmullRomCurve3(pts, true);
earthSystem.add(new THREE.Line(
new THREE.BufferGeometry().setFromPoints(pts),
new THREE.LineBasicMaterial({ color: sp.col, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending })
));
const satGroup = new THREE.Group();
satGroup.add(new THREE.Mesh(
new THREE.OctahedronGeometry(0.14, 0),
new THREE.MeshPhysicalMaterial({ color: sp.col, emissive: 0x0a2e3e, roughness: 0.2, metalness: 0.85, clearcoat: 1.0 })
));
const satHalo = new THREE.Sprite(new THREE.SpriteMaterial({
map: oIdx === 2 ? goldFlare : iceFlare, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
}));
satHalo.scale.setScalar(0.65);
satGroup.add(satHalo);
earthSystem.add(satGroup);
orbitalSatellites.push({ group: satGroup, curve, t: oIdx * 0.33, speed: 0.095 + oIdx * 0.02 });
for (let p = 0; p < 3; p++) {
const pkt = new THREE.Sprite(new THREE.SpriteMaterial({
map: p % 2 === 0 ? goldFlare : greenFlare, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
}));
pkt.scale.setScalar(0.22);
earthSystem.add(pkt);
orbitalPackets.push({ sprite: pkt, curve, t: (p / 3 + oIdx * 0.17) % 1, speed: 0.28 + oIdx * 0.05 });
}
});
const crosslinkGeo = new THREE.BufferGeometry();
crosslinkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 3), 3));
earthSystem.add(new THREE.LineSegments(
crosslinkGeo,
new THREE.LineBasicMaterial({ color: 0x00ffc6, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending })
));
const galaxySystem = new THREE.Group();
galaxySystem.rotation.set(0.46, 0.0, -0.18);
cosmosRig.add(galaxySystem);
const GAL_STARS = 6800;
const gPos = new Float32Array(GAL_STARS * 3);
const gCol = new Float32Array(GAL_STARS * 3);
const gSiz = new Float32Array(GAL_STARS);
const ARMS = 4;
for (let i = 0; i < GAL_STARS; i++) {
const isBulge = i < GAL_STARS * 0.22;
let x, y, z, rNorm;
if (isBulge) {
const r = Math.pow(Math.random(), 2.2) * 3.8;
const th = Math.random() * Math.PI * 2;
const ph = Math.acos(2 * Math.random() - 1);
x = r * Math.sin(ph) * Math.cos(th);
y = r * Math.cos(ph) * 0.42;
z = r * Math.sin(ph) * Math.sin(th);
rNorm = r / 17.0;
} else {
const arm = i % ARMS;
const r = 1.6 + Math.pow(Math.random(), 1.35) * 15.8;
const spin = r * 0.42;
const armAng = (arm / ARMS) * Math.PI * 2 + spin;
const spread = (Math.random() - 0.5) * (0.45 + r * 0.15);
x = Math.cos(armAng) * r + Math.cos(armAng + 1.57) * spread;
z = Math.sin(armAng) * r + Math.sin(armAng + 1.57) * spread;
y = (Math.random() - 0.5) * (0.95 / (0.6 + r * 0.18));
rNorm = r / 17.4;
}
gPos[i * 3] = x; gPos[i * 3 + 1] = y; gPos[i * 3 + 2] = z;
if (rNorm < 0.20) {
gCol[i * 3] = 1.0; gCol[i * 3 + 1] = 0.90; gCol[i * 3 + 2] = 0.72;
} else if (i % 19 === 0) {
gCol[i * 3] = 0.96; gCol[i * 3 + 1] = 0.42; gCol[i * 3 + 2] = 0.78;
} else {
const mixT = Math.min(1, (rNorm - 0.18) / 0.82);
gCol[i * 3] = 0.98 * (1 - mixT) + 0.36 * mixT;
gCol[i * 3 + 1] = 0.84 * (1 - mixT) + 0.76 * mixT;
gCol[i * 3 + 2] = 0.68 * (1 - mixT) + 1.00 * mixT;
}
gSiz[i] = isBulge ? (0.45 + Math.random() * 0.75) : (0.25 + Math.pow(Math.random(), 2.1) * 1.15);
}
const galGeo = new THREE.BufferGeometry();
galGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
galGeo.setAttribute('aCol', new THREE.BufferAttribute(gCol, 3));
galGeo.setAttribute('aSize', new THREE.BufferAttribute(gSiz, 1));
const galAlphaU = { value: 0.0 };
const galaxyPoints = new THREE.Points(galGeo, new THREE.ShaderMaterial({
uniforms: { uTime, uAlpha: galAlphaU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
vertexShader: `
          attribute vec3 aCol; attribute float aSize; uniform float uTime; varying vec3 vC; varying float vA;
          void main() {
            vC = aCol;
            vA = 0.65 + 0.35 * sin(uTime * 1.6 + position.x * 0.7);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp((18.0 * aSize) / max(1.0, -mv.z * 0.24), 1.2, 11.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          uniform float uAlpha; varying vec3 vC; varying float vA;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
            gl_FragColor = vec4(vC, exp(-d * d * 18.0) * vA * uAlpha);
          }
        `
}));
galaxySystem.add(galaxyPoints);
const galCoreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
map: goldFlare, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
galCoreGlow.scale.set(11.0, 6.2, 1);
galaxySystem.add(galCoreGlow);
const universeSystem = new THREE.Group();
cosmosRig.add(universeSystem);
const NODE_COUNT = 84;
const webNodes = [];
for (let i = 0; i < NODE_COUNT; i++) {
const rad = 5.5 + Math.pow(Math.random(), 0.75) * 26.0;
const th = Math.random() * Math.PI * 2;
const ph = Math.acos(2 * Math.random() - 1);
webNodes.push(new THREE.Vector3(
rad * Math.sin(ph) * Math.cos(th),
rad * Math.cos(ph) * 0.62,
rad * Math.sin(ph) * Math.sin(th)
));
}
const webEdgeVerts = [];
for (let i = 0; i < NODE_COUNT; i++) {
for (let j = i + 1; j < NODE_COUNT; j++) {
const dist = webNodes[i].distanceTo(webNodes[j]);
if (dist < 10.2) {
webEdgeVerts.push(webNodes[i].x, webNodes[i].y, webNodes[i].z, webNodes[j].x, webNodes[j].y, webNodes[j].z);
}
}
}
const webLineMat = new THREE.LineBasicMaterial({
color: 0x4cc9f0, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
const webLines = new THREE.LineSegments(
new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(webEdgeVerts, 3)),
webLineMat
);
universeSystem.add(webLines);
const DIST_GAL = 520;
const uPos = new Float32Array(DIST_GAL * 3);
const uCol = new Float32Array(DIST_GAL * 3);
const uSiz = new Float32Array(DIST_GAL);
const uPal = [[0.98, 0.78, 0.44], [0.46, 0.88, 1.0], [0.74, 0.56, 1.0], [0.0, 1.0, 0.78]];
for (let i = 0; i < DIST_GAL; i++) {
const host = webNodes[i % NODE_COUNT];
const jx = (Math.random() - 0.5) * 4.2;
const jy = (Math.random() - 0.5) * 3.0;
const jz = (Math.random() - 0.5) * 4.2;
uPos[i * 3] = host.x + jx; uPos[i * 3 + 1] = host.y + jy; uPos[i * 3 + 2] = host.z + jz;
const c = uPal[i % uPal.length];
uCol[i * 3] = c[0]; uCol[i * 3 + 1] = c[1]; uCol[i * 3 + 2] = c[2];
uSiz[i] = 0.5 + Math.pow(Math.random(), 2.0) * 1.8;
}
const uniAlphaU = { value: 0.0 };
const uniGeo = new THREE.BufferGeometry();
uniGeo.setAttribute('position', new THREE.BufferAttribute(uPos, 3));
uniGeo.setAttribute('aCol', new THREE.BufferAttribute(uCol, 3));
uniGeo.setAttribute('aSize', new THREE.BufferAttribute(uSiz, 1));
const universeGalaxies = new THREE.Points(uniGeo, new THREE.ShaderMaterial({
uniforms: { uTime, uAlpha: uniAlphaU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
vertexShader: `
          attribute vec3 aCol; attribute float aSize; uniform float uTime; varying vec3 vC; varying float vA;
          void main() {
            vC = aCol;
            vA = 0.70 + 0.30 * sin(uTime * 2.0 + position.z * 0.4);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp((34.0 * aSize) / max(1.0, -mv.z * 0.20), 2.0, 18.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          uniform float uAlpha; varying vec3 vC; varying float vA;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
            float halo = exp(-d * d * 12.0);
            float core = exp(-d * d * 42.0);
            gl_FragColor = vec4(mix(vC, vec3(1.0), core * 0.55), halo * vA * uAlpha);
          }
        `
}));
universeSystem.add(universeGalaxies);
let cosmosM31Group = null;
let cosmosMilkyWayBand = null;
try {
if (typeof earthSphere !== 'undefined') earthSphere.rotation.z = 23.44 * Math.PI / 180;
if (typeof earthClouds !== 'undefined') earthClouds.rotation.z = 23.44 * Math.PI / 180;
if (typeof moonPivot !== 'undefined') moonPivot.rotation.z = 5.14 * Math.PI / 180;
if (typeof moonMesh !== 'undefined') {
moonMesh.scale.setScalar(1.08);
moonMesh.position.set(5.45, 0.92, 0.55);
}
const sunCv = document.createElement('canvas');
sunCv.width = 256; sunCv.height = 256;
const sCtx = sunCv.getContext('2d');
const sg = sCtx.createRadialGradient(128, 128, 2, 128, 128, 124);
sg.addColorStop(0, 'rgba(255, 253, 240, 1.0)');
sg.addColorStop(0.14, 'rgba(255, 236, 185, 0.82)');
sg.addColorStop(0.38, 'rgba(255, 195, 110, 0.24)');
sg.addColorStop(1, 'rgba(255, 160, 80, 0)');
sCtx.fillStyle = sg;
sCtx.fillRect(0, 0, 256, 256);
const sunCorona = new THREE.Sprite(new THREE.SpriteMaterial({
map: new THREE.CanvasTexture(sunCv),
blending: THREE.AdditiveBlending,
transparent: true,
depthWrite: false,
opacity: 0.92
}));
sunCorona.position.set(22, 9.5, -18);
sunCorona.scale.set(11.5, 11.5, 1);
earthSystem.add(sunCorona);
const MW_N = 14000;
const mwPos = new Float32Array(MW_N * 3);
const mwCol = new Float32Array(MW_N * 3);
const mwSpectral = [
new THREE.Color(0x9bb0ff),
new THREE.Color(0xcad7ff),
new THREE.Color(0xf8f7ff),
new THREE.Color(0xfff4ea),
new THREE.Color(0xffd2a1),
new THREE.Color(0xffb56c)
];
for (let i = 0; i < MW_N; i++) {
const lon = Math.random() * Math.PI * 2;
const u1 = (Math.random() + Math.random() + Math.random()) / 3 - 0.5;
let lat = u1 * 0.34;
const darkRift = Math.abs(lat) < 0.028 && Math.sin(lon * 3.0 + 0.7) > -0.2;
const R = 36 + Math.random() * 14;
mwPos[i * 3 + 0] = R * Math.cos(lat) * Math.cos(lon);
mwPos[i * 3 + 1] = R * Math.sin(lat);
mwPos[i * 3 + 2] = R * Math.cos(lat) * Math.sin(lon);
const sc = mwSpectral[Math.floor(Math.pow(Math.random(), 1.35) * mwSpectral.length)];
const dim = darkRift ? 0.24 : (0.55 + Math.random() * 0.45);
mwCol[i * 3 + 0] = sc.r * dim;
mwCol[i * 3 + 1] = sc.g * dim;
mwCol[i * 3 + 2] = sc.b * dim;
}
const mwGeo = new THREE.BufferGeometry();
mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPos, 3));
mwGeo.setAttribute('color', new THREE.BufferAttribute(mwCol, 3));
const milkyWayBand = new THREE.Points(mwGeo, new THREE.PointsMaterial({
size: 0.11,
vertexColors: true,
transparent: true,
opacity: 0.88,
blending: THREE.AdditiveBlending,
depthWrite: false
}));
milkyWayBand.rotation.z = 62.87 * Math.PI / 180;
milkyWayBand.rotation.x = 0.28;
w1.add(milkyWayBand);
cosmosMilkyWayBand = milkyWayBand;
const m31Group = new THREE.Group();
const M31_N = 4200;
const m31Pos = new Float32Array(M31_N * 3);
const m31Col = new Float32Array(M31_N * 3);
for (let i = 0; i < M31_N; i++) {
const arm = i % 2;
const rad = Math.pow(Math.random(), 1.55) * 4.8;
const theta = rad * 2.25 + arm * Math.PI + (Math.random() - 0.5) * (0.45 + rad * 0.14);
m31Pos[i * 3 + 0] = Math.cos(theta) * rad;
m31Pos[i * 3 + 1] = (Math.random() - 0.5) * 0.18 * Math.exp(-rad * 0.45);
m31Pos[i * 3 + 2] = Math.sin(theta) * rad;
const coreMix = Math.exp(-rad * 0.72);
m31Col[i * 3 + 0] = 0.58 + coreMix * 0.42;
m31Col[i * 3 + 1] = 0.70 + coreMix * 0.24;
m31Col[i * 3 + 2] = 1.0 - coreMix * 0.22;
}
const m31Geo = new THREE.BufferGeometry();
m31Geo.setAttribute('position', new THREE.BufferAttribute(m31Pos, 3));
m31Geo.setAttribute('color', new THREE.BufferAttribute(m31Col, 3));
m31Group.add(new THREE.Points(m31Geo, new THREE.PointsMaterial({
size: 0.085, vertexColors: true, transparent: true, opacity: 0.85,
blending: THREE.AdditiveBlending, depthWrite: false
})));
m31Group.position.set(-14.5, 6.2, -22.0);
m31Group.rotation.set(77 * Math.PI / 180, 0.35, -0.42);
w1.add(m31Group);
cosmosM31Group = m31Group;
const realNebulaMat = new THREE.ShaderMaterial({
transparent: true,
depthWrite: false,
blending: THREE.AdditiveBlending,
side: THREE.DoubleSide,
uniforms: { uTime: { value: 0 } },
vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
fragmentShader: `
            varying vec2 vUv;
            uniform float uTime;
            float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
            float noise(vec2 p){
              vec2 i = floor(p), f = fract(p);
              f = f*f*(3.0-2.0*f);
              return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
            }
            float fbm(vec2 p){
              float v = 0.0, a = 0.5;
              for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.04; a *= 0.5; }
              return v;
            }
            void main(){
              vec2 uv = vUv - 0.5;
              float r = length(uv);
              float mask = smoothstep(0.52, 0.12, r);
              float n1 = fbm(uv * 5.2 + vec2(0.0, uTime * 0.015));
              float n2 = fbm(uv * 9.6 - vec2(n1 * 1.4, -uTime * 0.01));
              vec3 hAlpha = vec3(0.86, 0.18, 0.34); // 656.3 nm H-alpha
              vec3 oIII   = vec3(0.14, 0.72, 0.84); // 500.7 nm O-III
              vec3 sII    = vec3(0.95, 0.64, 0.24); // 672.4 nm S-II
              vec3 col = mix(oIII, hAlpha, smoothstep(0.32, 0.74, n1));
              col = mix(col, sII, smoothstep(0.58, 0.86, n2) * 0.55);
              float alpha = mask * smoothstep(0.34, 0.82, n1 * 0.65 + n2 * 0.55) * 0.26;
              gl_FragColor = vec4(col, alpha);
            }
          `
});
const realNebulaMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 24), realNebulaMat);
realNebulaMesh.position.set(11.5, -4.2, -26.5);
realNebulaMesh.rotation.z = 0.32;
w1.add(realNebulaMesh);
if (typeof universeSystem !== 'undefined') {
const webPts = [];
const hubs = [];
for (let h = 0; h < 28; h++) {
hubs.push(new THREE.Vector3(
(Math.random() - 0.5) * 26,
(Math.random() - 0.5) * 18,
(Math.random() - 0.5) * 22
));
}
for (let a = 0; a < hubs.length; a++) {
for (let b = a + 1; b < hubs.length; b++) {
if (hubs[a].distanceTo(hubs[b]) < 9.5) {
webPts.push(hubs[a].x, hubs[a].y, hubs[a].z, hubs[b].x, hubs[b].y, hubs[b].z);
}
}
}
const webGeo = new THREE.BufferGeometry();
webGeo.setAttribute('position', new THREE.Float32BufferAttribute(webPts, 3));
const cosmicWeb = new THREE.LineSegments(webGeo, new THREE.LineBasicMaterial({
color: 0x67e8f9,
transparent: true,
opacity: 0.22,
blending: THREE.AdditiveBlending,
depthWrite: false
}));
universeSystem.add(cosmicWeb);
}
} catch (e) {
console.warn('[Cosmos V35 Upgrade]', e);
}
const cosmosPins = [
registerPin(2, -3.2, 4.1, -13.0, 'PLANET EARTH // LEO C2 MESH', '地球低軌道で通信途絶下でも同期する戦術衛星網', 'PLANET EARTH // LEO C2 MESH', 'Fault-tolerant orbital relay & CRDT ledger sync'),
registerPin(2, 0.2, 4.9, -15.0, 'MILKY WAY // 銀河系スケール境界', '10万光年の渦巻構造と決定論的KVM隔離境界', 'MILKY WAY // GALACTIC SCALE', '4-arm spiral telemetry & deterministic KVM boundaries'),
registerPin(2, 2.8, 4.6, -15.0, 'COSMIC WEB // 膨張する宇宙構造', '超銀河団フィラメントへ広がる多階層物理検証網', 'OBSERVABLE UNIVERSE // COSMIC WEB', 'Ever-expanding Hubble-flow filaments & boundary solvers')
];
const solarFlare = new THREE.Sprite(new THREE.SpriteMaterial({
map: goldFlare, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false
}));
solarFlare.position.set(2.55, 1.35, -0.35);
solarFlare.scale.set(5.4, 2.4, 1);
earthSystem.add(solarFlare);
const neighborPlanetsGroup = new THREE.Group();
cosmosRig.add(neighborPlanetsGroup);
const planetSpecs = [
{ r: 0.22, dist: 5.4, col: 0xd97742, ang: 0.6, ring: false },
{ r: 0.62, dist: 9.2, col: 0xd4a373, ang: 2.3, ring: false },
{ r: 0.48, dist: 12.6, col: 0xe8c48a, ang: 4.1, ring: true },
{ r: 0.34, dist: 15.8, col: 0x56cfe1, ang: 5.2, ring: false }
];
const cosmosPlanetBodies = [];
planetSpecs.forEach(ps => {
const orbPts = [];
for (let k = 0; k <= 64; k++) {
const a = (k / 64) * Math.PI * 2;
orbPts.push(new THREE.Vector3(Math.cos(a) * ps.dist, 0, Math.sin(a) * ps.dist));
}
neighborPlanetsGroup.add(new THREE.Line(
new THREE.BufferGeometry().setFromPoints(orbPts),
new THREE.LineBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending })
));
const pm = new THREE.Mesh(
new THREE.SphereGeometry(ps.r, 24, 18),
new THREE.MeshStandardMaterial({ color: ps.col, roughness: 0.65, metalness: 0.15 })
);
const restPos = new THREE.Vector3(Math.cos(ps.ang) * ps.dist, 0, Math.sin(ps.ang) * ps.dist);
pm.position.copy(restPos);
if (ps.ring) {
const rng = new THREE.Mesh(
new THREE.RingGeometry(ps.r * 1.45, ps.r * 2.35, 48),
new THREE.MeshBasicMaterial({ color: 0xf8c471, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
);
rng.rotation.x = Math.PI * 0.42;
pm.add(rng);
}
neighborPlanetsGroup.add(pm);
cosmosPlanetBodies.push({
mesh: pm,
restPos: restPos.clone(),
disp: new THREE.Vector3(),
vel: new THREE.Vector3()
});
});
const cosmosBhState = {
enabled: true,
massPreset: 0.75,
pressBoost: 1.0,
pointerActive: false,
ndc: new THREE.Vector2(0.18, 0.08),
screenUv: new THREE.Vector2(0.59, 0.54),
worldPos: new THREE.Vector3(2.2, 2.8, -15.0),
targetWorldPos: new THREE.Vector3(2.2, 2.8, -15.0),
rsWorld: 0.085,
spinA: 0.94,
accretedSolar: 0.0,
earthDisp: new THREE.Vector3(),
earthVel: new THREE.Vector3(),
galDisp: new THREE.Vector3(),
galVel: new THREE.Vector3(),
m31Disp: new THREE.Vector3(),
m31Vel: new THREE.Vector3(),
pinDisps: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()],
pinVels: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()]
};
const BH_PARTICLE_N = 1800;
const bhPosArr = new Float32Array(BH_PARTICLE_N * 3);
const bhVelArr = new Float32Array(BH_PARTICLE_N * 3);
const bhColArr = new Float32Array(BH_PARTICLE_N * 3);
const bhThermalArr = new Float32Array(BH_PARTICLE_N);
function respawnBhParticle(idx, outerBias) {
const rad = (outerBias ? 11.5 : 3.2) + Math.random() * 19.5;
const th = Math.random() * Math.PI * 2;
const u = (Math.random() - 0.5) * 2.0;
const s = Math.sqrt(Math.max(0, 1 - u * u));
const flatY = (Math.random() < 0.65) ? 0.34 : 0.85;
const px = rad * s * Math.cos(th);
const py = 2.55 + rad * u * flatY;
const pz = -15.0 + rad * s * Math.sin(th);
bhPosArr[idx * 3 + 0] = px;
bhPosArr[idx * 3 + 1] = py;
bhPosArr[idx * 3 + 2] = pz;
const vMag = 1.65 / Math.sqrt(Math.max(2.0, rad * 0.25));
bhVelArr[idx * 3 + 0] = -Math.sin(th) * vMag;
bhVelArr[idx * 3 + 1] = (Math.random() - 0.5) * 0.25;
bhVelArr[idx * 3 + 2] = Math.cos(th) * vMag;
bhThermalArr[idx] = 1.0;
const pal = [
[0.72, 0.88, 1.00],
[1.00, 0.86, 0.60],
[0.45, 0.96, 0.92],
[0.98, 0.65, 0.42],
[0.82, 0.70, 1.00]
][idx % 5];
bhColArr[idx * 3 + 0] = pal[0];
bhColArr[idx * 3 + 1] = pal[1];
bhColArr[idx * 3 + 2] = pal[2];
}
for (let i = 0; i < BH_PARTICLE_N; i++) respawnBhParticle(i, false);
const bhGeo = new THREE.BufferGeometry();
bhGeo.setAttribute('position', new THREE.BufferAttribute(bhPosArr, 3));
bhGeo.setAttribute('aCol', new THREE.BufferAttribute(bhColArr, 3));
bhGeo.setAttribute('aTherm', new THREE.BufferAttribute(bhThermalArr, 1));
const bhMatterUniforms = {
uTime: uTime,
uBhPos: { value: cosmosBhState.worldPos },
uRs: { value: 0.085 },
uActive: { value: 1.0 }
};
const bhMatterPts = new THREE.Points(bhGeo, new THREE.ShaderMaterial({
uniforms: bhMatterUniforms,
transparent: true,
depthWrite: false,
blending: THREE.AdditiveBlending,
vertexShader: `
          attribute vec3 aCol;
          attribute float aTherm;
          uniform vec3 uBhPos;
          uniform float uRs;
          uniform float uActive;
          varying vec3 vCol;
          varying float vAlpha;
          void main() {
            vec3 toBh = uBhPos - position;
            float dist = length(toBh);
            // Gravitational redshift g_red = sqrt(1 - r_s / r) near event horizon
            float gRed = (uActive > 0.01)
              ? sqrt(clamp(1.0 - (uRs / max(dist, uRs * 1.02)), 0.0, 1.0))
              : 1.0;
            // Relativistic Doppler & tidal compressional heating color shift
            vec3 hotBlue = vec3(0.76, 0.95, 1.0);
            vec3 hotGold = vec3(1.0, 0.78, 0.36);
            vec3 redHorizon = vec3(0.92, 0.18, 0.06);
            vec3 c = mix(aCol, hotGold, clamp((aTherm - 1.0) * 0.65, 0.0, 1.0));
            c = mix(c, hotBlue, clamp((aTherm - 1.65) * 0.85, 0.0, 1.0));
            c = mix(redHorizon, c, smoothstep(0.05, 0.55, gRed));
            vCol = c;
            vAlpha = clamp(gRed * (0.45 + 0.45 * min(aTherm, 2.0)), 0.0, 0.96);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float tidalSize = 1.0 + clamp((aTherm - 1.0) * 0.55, 0.0, 1.4);
            gl_PointSize = clamp((22.0 * tidalSize) / max(1.0, -mv.z * 0.22), 1.4, 9.5);
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          varying vec3 vCol;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float core = exp(-d * d * 22.0);
            gl_FragColor = vec4(vCol, core * vAlpha);
          }
        `
}));
w1.add(bhMatterPts);
function resetCosmosBlackHoleOrbits() {
cosmosBhState.accretedSolar = 0.0;
cosmosBhState.earthDisp.set(0, 0, 0); cosmosBhState.earthVel.set(0, 0, 0);
cosmosBhState.galDisp.set(0, 0, 0); cosmosBhState.galVel.set(0, 0, 0);
cosmosBhState.m31Disp.set(0, 0, 0); cosmosBhState.m31Vel.set(0, 0, 0);
cosmosPlanetBodies.forEach(pb => { pb.disp.set(0, 0, 0); pb.vel.set(0, 0, 0); pb.mesh.scale.set(1, 1, 1); });
cosmosBhState.pinDisps.forEach(v => v.set(0, 0));
cosmosBhState.pinVels.forEach(v => v.set(0, 0));
for (let i = 0; i < BH_PARTICLE_N; i++) respawnBhParticle(i, false);
bhGeo.attributes.position.needsUpdate = true;
bhGeo.attributes.aTherm.needsUpdate = true;
}
(function bindCosmosBlackHoleInput() {
const updateNdc = (clientX, clientY) => {
const w = Math.max(1, window.innerWidth);
const h = Math.max(1, window.innerHeight);
cosmosBhState.ndc.x = (clientX / w) * 2.0 - 1.0;
cosmosBhState.ndc.y = -((clientY / h) * 2.0 - 1.0);
cosmosBhState.pointerActive = true;
};
const isUiControl = (el) => !!(el && el.closest && el.closest('button, a, input, textarea, select, .cf-bh-tool, .offshoot-card, .spot-tabs, .plane-rail, header, footer, .modal-backdrop'));
window.addEventListener('pointermove', (ev) => {
if (activePlaneIdx !== 2) return;
updateNdc(ev.clientX, ev.clientY);
}, { passive: true });
window.addEventListener('pointerdown', (ev) => {
if (activePlaneIdx !== 2 || isUiControl(ev.target)) return;
updateNdc(ev.clientX, ev.clientY);
cosmosBhState.pressBoost = 1.9;
}, { passive: true });
const releaseBoost = () => { cosmosBhState.pressBoost = 1.0; };
window.addEventListener('pointerup', releaseBoost, { passive: true });
window.addEventListener('pointercancel', releaseBoost, { passive: true });
window.addEventListener('touchmove', (ev) => {
if (activePlaneIdx !== 2 || !ev.touches || !ev.touches.length) return;
if (isUiControl(ev.target)) return;
const tc = ev.touches[0];
updateNdc(tc.clientX, tc.clientY);
}, { passive: true });
const bindToolBtns = () => {
document.querySelectorAll('#cfBhPills .cf-bh-pill[data-bh-mass]').forEach(btn => {
btn.addEventListener('click', (e) => {
e.stopPropagation();
const m = parseFloat(btn.getAttribute('data-bh-mass') || '1');
cosmosBhState.massPreset = m;
cosmosBhState.enabled = m > 0.001;
document.querySelectorAll('#cfBhPills .cf-bh-pill[data-bh-mass]').forEach(b => b.classList.toggle('active', b === btn));
});
});
const rst = document.getElementById('cfBhResetBtn');
if (rst) {
rst.addEventListener('click', (e) => {
e.stopPropagation();
resetCosmosBlackHoleOrbits();
});
}
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindToolBtns, { once: true });
else setTimeout(bindToolBtns, 0);
})();
function makeSpiralGalaxyTex(hueA, hueB) {
const cv = document.createElement('canvas');
cv.width = 128; cv.height = 128;
const g = cv.getContext('2d');
const radG = g.createRadialGradient(64, 64, 2, 64, 64, 58);
radG.addColorStop(0, 'rgba(255,250,235,0.95)');
radG.addColorStop(0.25, hueA);
radG.addColorStop(0.6, hueB);
radG.addColorStop(1, 'rgba(0,0,0,0)');
g.fillStyle = radG;
g.fillRect(0, 0, 128, 128);
g.strokeStyle = hueA;
g.lineWidth = 2.0;
for (let arm = 0; arm < 2; arm++) {
g.beginPath();
for (let s = 0; s < 28; s++) {
const a = arm * Math.PI + s * 0.22;
const rr = 4 + s * 1.85;
const px = 64 + Math.cos(a) * rr, py = 64 + Math.sin(a) * rr * 0.62;
if (s === 0) g.moveTo(px, py); else g.lineTo(px, py);
}
g.stroke();
}
return new THREE.CanvasTexture(cv);
}
const distGalTexA = makeSpiralGalaxyTex('rgba(248,196,113,0.55)', 'rgba(120,180,255,0.18)');
const distGalTexB = makeSpiralGalaxyTex('rgba(144,224,239,0.55)', 'rgba(179,146,240,0.18)');
const distantSpiralSprites = [];
for (let i = 0; i < 24; i++) {
const host = webNodes[(i * 3) % webNodes.length];
const sp = new THREE.Sprite(new THREE.SpriteMaterial({
map: i % 2 === 0 ? distGalTexA : distGalTexB,
transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
sp.position.set(host.x * 1.05, host.y * 1.05, host.z * 1.05);
const sc = 1.6 + (i % 5) * 0.85;
sp.scale.set(sc * 1.35, sc * 0.85, 1);
universeSystem.add(sp);
distantSpiralSprites.push(sp);
}
const earthHarmonicCage = new THREE.Mesh(
new THREE.SphereGeometry(3.08, 18, 12),
new THREE.MeshBasicMaterial({ color: 0x5efce8, wireframe: true, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })
);
earthSystem.add(earthHarmonicCage);
const solarSolverGroup = new THREE.Group();
neighborPlanetsGroup.add(solarSolverGroup);
for (let aIdx = 0; aIdx < 3; aIdx++) {
const rStart = aIdx === 0 ? 3.2 : (aIdx === 1 ? 5.4 : 9.2);
const rEnd = aIdx === 0 ? 5.4 : (aIdx === 1 ? 9.2 : 12.6);
const arcPts = [];
for (let s = 0; s <= 40; s++) {
const u = s / 40;
const ang = aIdx * 1.7 + u * Math.PI;
const rr = THREE.MathUtils.lerp(rStart, rEnd, Math.sin(u * Math.PI * 0.5));
arcPts.push(new THREE.Vector3(Math.cos(ang) * rr, Math.sin(u * Math.PI) * 0.65, Math.sin(ang) * rr));
}
solarSolverGroup.add(new THREE.Line(
new THREE.BufferGeometry().setFromPoints(arcPts),
new THREE.LineBasicMaterial({ color: 0xf8c471, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending })
));
}
const galaxySolverGroup = new THREE.Group();
galaxySystem.add(galaxySolverGroup);
const galSolverMats = [];
[4.5, 8.5, 12.8, 16.4].forEach((rad, idx) => {
const rPts = [];
for (let k = 0; k <= 72; k++) {
const a = (k / 72) * Math.PI * 2;
rPts.push(new THREE.Vector3(Math.cos(a) * rad, 0.05, Math.sin(a) * rad));
}
const m = new THREE.LineBasicMaterial({
color: idx % 2 === 0 ? 0x00ffc6 : 0xf8c471,
transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
galaxySolverGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rPts), m));
galSolverMats.push(m);
});
const nfwHaloMat = new THREE.MeshBasicMaterial({
color: 0xb392f0, wireframe: true, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
const nfwHaloMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(16.8, 2), nfwHaloMat);
nfwHaloMesh.scale.set(1.0, 0.58, 1.0);
galaxySolverGroup.add(nfwHaloMesh);
const w2 = new THREE.Group();
w2.visible = false;
scene.add(w2);
worldGroups.push(w2);
const bioDustGeo = new THREE.BufferGeometry();
const bdP = new Float32Array(380 * 3);
for (let i = 0; i < 380; i++) {
bdP[i * 3] = (Math.random() - 0.5) * 26;
bdP[i * 3 + 1] = (Math.random() - 0.2) * 15;
bdP[i * 3 + 2] = 3 - Math.random() * 26;
}
bioDustGeo.setAttribute('position', new THREE.BufferAttribute(bdP, 3));
w2.add(new THREE.Points(bioDustGeo, new THREE.PointsMaterial({
color: 0x5eead4, size: 0.075, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
})));
const cellMemMat = new THREE.ShaderMaterial({
uniforms: { uTime }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
vertexShader: `
          uniform float uTime; varying vec3 vN; varying vec3 vV; varying float vW;
          void main() {
            vec3 p = position;
            vW = sin(p.x * 2.5 + uTime * 1.4) * cos(p.y * 2.5 - uTime * 1.1);
            p += normal * (vW * 0.09);
            vN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          varying vec3 vN; varying vec3 vV; varying float vW;
          void main() {
            float rim = 1.0 - abs(dot(normalize(vN), normalize(vV)));
            float mem = pow(rim, 2.8);
            vec3 col = mix(vec3(0.04, 0.38, 0.42), vec3(0.32, 0.96, 0.84), mem + vW * 0.25);
            col += vec3(0.95, 0.82, 0.50) * pow(rim, 5.5) * 0.45;
            gl_FragColor = vec4(col, clamp(mem * 0.82 + 0.08, 0.05, 0.88));
          }
        `
});
const mitosisGroup = new THREE.Group();
mitosisGroup.position.set(0, 2.45, -9.5);
w2.add(mitosisGroup);
const smoothSphere = new THREE.SphereGeometry(1.3, 48, 36);
const daughterL = new THREE.Mesh(smoothSphere, cellMemMat);
const daughterR = new THREE.Mesh(smoothSphere, cellMemMat);
mitosisGroup.add(daughterL); mitosisGroup.add(daughterR);
const nucMat = new THREE.MeshPhysicalMaterial({ color: 0xf8c471, emissive: 0x6b380c, roughness: 0.2, metalness: 0.25, clearcoat: 0.95, transparent: true, opacity: 0.86 });
const nucleusL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), nucMat);
const nucleusR = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), nucMat);
mitosisGroup.add(nucleusL); mitosisGroup.add(nucleusR);
const spindleGeo = new THREE.BufferGeometry();
const SPINDLE_STRANDS = 18;
const spindlePos = new Float32Array(SPINDLE_STRANDS * 2 * 3);
spindleGeo.setAttribute('position', new THREE.BufferAttribute(spindlePos, 3));
mitosisGroup.add(new THREE.LineSegments(spindleGeo, new THREE.LineBasicMaterial({
color: 0xf8c471, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending
})));
registerPin(3, 0, 4.15, -9.5, 'CELLULAR STUDY // 細胞分裂・顕微鏡QA', '偽陽性を排除するバイオ画像監査ソフト', 'CELLULAR STUDY // ASSAY QA', 'False-positive guard for live-cell imaging');
const rbcMat = new THREE.ShaderMaterial({
transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
vertexShader: `
          varying vec3 vN; varying vec3 vV;
          void main() {
            vec3 p = position; float r2 = p.x * p.x + p.z * p.z; p.y *= (0.24 + 0.42 * r2);
            vN = normalize(normalMatrix * normalize(vec3(p.x, p.y * 2.2, p.z)));
            vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          varying vec3 vN; varying vec3 vV;
          void main() {
            float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.9);
            gl_FragColor = vec4(mix(vec3(0.45,0.05,0.12), vec3(0.98,0.36,0.44), rim), clamp(0.22 + rim * 0.72, 0.15, 0.9));
          }
        `
});
const rbcList = [];
[[-4.7, 3.0, -10.5], [-5.8, 1.9, -12.0], [-4.0, 1.6, -11.2]].forEach((pos, idx) => {
const m = new THREE.Mesh(new THREE.SphereGeometry(0.82, 36, 24), rbcMat);
m.position.set(...pos); m.rotation.set(0.6 + idx * 0.4, idx * 0.5, 0.3);
w2.add(m); rbcList.push(m);
});
registerPin(3, -4.8, 4.0, -10.5, 'BIO-PHYSIOLOGY // 人体生理最適化', '睡眠・HRV・神経反応の統合リカバリ基盤', 'BIO-PHYSIOLOGY OPTIMIZATION', 'Closed-loop human recovery & readiness');
const immuneGroup = new THREE.Group();
immuneGroup.position.set(4.8, 2.85, -10.5);
immuneGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.92, 48, 36), new THREE.ShaderMaterial({
uniforms: { uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
vertexShader: `
          uniform float uTime; varying vec3 vN; varying vec3 vV;
          void main() {
            vec3 p = position;
            float ps = pow(abs(sin(p.x * 5.0 + uTime) * cos(p.y * 5.0 - uTime) * sin(p.z * 5.0)), 1.6);
            p += normal * (ps * 0.36); vN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
          }
        `,
fragmentShader: `
          varying vec3 vN; varying vec3 vV;
          void main() {
            float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
            gl_FragColor = vec4(mix(vec3(0.18,0.42,0.88), vec3(0.75,0.94,1.0), rim), 0.25 + rim * 0.72);
          }
        `
})));
const immCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: iceFlare, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
immCore.scale.setScalar(1.05); immuneGroup.add(immCore);
w2.add(immuneGroup);
registerPin(3, 4.8, 4.05, -10.5, 'CLINICAL LEDGER // バイオマーカー分離', '主観症状と客観センサー値の厳格分離', 'CLINICAL BIOMARKER LEDGER', 'Separates subjective logs from sensor data');
const bioBokehGroup = new THREE.Group();
for (let i = 0; i < 24; i++) {
const bk = new THREE.Sprite(new THREE.SpriteMaterial({
map: i % 2 === 0 ? greenFlare : iceFlare,
transparent: true,
opacity: 0.16 + Math.random() * 0.14,
blending: THREE.AdditiveBlending,
depthWrite: false
}));
bk.position.set((Math.random() - 0.5) * 14, 0.5 + Math.random() * 5.0, -1.0 - Math.random() * 4.5);
bk.scale.setScalar(0.85 + Math.random() * 1.45);
bioBokehGroup.add(bk);
}
w2.add(bioBokehGroup);
const chromatidMeshes = [];
const chromMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0x6b4208, roughness: 0.3, metalness: 0.2 });
for (let c = 0; c < 10; c++) {
const side = c % 2 === 0 ? -1 : 1;
const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), chromMat);
ch.rotation.z = side * 0.45;
mitosisGroup.add(ch);
chromatidMeshes.push({ mesh: ch, side, ang: (Math.floor(c / 2) / 5) * Math.PI * 2 });
}
const flowingRbcList = [];
for (let r = 0; r < 14; r++) {
const rbc = new THREE.Mesh(new THREE.SphereGeometry(0.36 + (r % 3) * 0.12, 22, 16), rbcMat);
const bx = -12 + (r / 14) * 24;
const by = 0.6 + ((r * 1.7) % 4.6);
const bz = -6.5 - (r % 5) * 2.1;
rbc.position.set(bx, by, bz);
w2.add(rbc);
flowingRbcList.push({ mesh: rbc, speed: 0.85 + (r % 4) * 0.35, baseY: by, phase: r * 0.9 });
}
const plateletList = [];
const platGeo = new THREE.IcosahedronGeometry(0.16, 0);
const platMat = new THREE.MeshStandardMaterial({ color: 0xf8c471, emissive: 0x4c2d08, roughness: 0.35, metalness: 0.25, transparent: true, opacity: 0.82 });
for (let p = 0; p < 18; p++) {
const pm = new THREE.Mesh(platGeo, platMat);
const px = (Math.random() - 0.5) * 16;
const py = 0.7 + Math.random() * 4.4;
const pz = -6.0 - Math.random() * 8.5;
pm.position.set(px, py, pz);
w2.add(pm);
plateletList.push({ mesh: pm, vx: 0.35 + Math.random() * 0.45, baseY: py, phase: p * 1.1 });
}
const fibrinPts = [];
for (let f = 0; f < 36; f++) {
const fx = (Math.random() - 0.5) * 16;
const fy = 0.5 + Math.random() * 4.8;
const fz = -6.5 - Math.random() * 8.5;
fibrinPts.push(fx, fy, fz, fx + (Math.random() - 0.5) * 3.2, fy + (Math.random() - 0.5) * 1.4, fz + (Math.random() - 0.5) * 2.0);
}
w2.add(new THREE.LineSegments(
new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(fibrinPts, 3)),
new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending })
));
const plasmaPos = new Float32Array(700 * 3);
for (let i = 0; i < 700; i++) {
plasmaPos[i * 3] = (Math.random() - 0.5) * 22;
plasmaPos[i * 3 + 1] = 0.2 + Math.random() * 6.0;
plasmaPos[i * 3 + 2] = -3.0 - Math.random() * 14.0;
}
const plasmaMatter = new THREE.Points(
new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(plasmaPos, 3)),
new THREE.PointsMaterial({ color: 0xfef3c7, size: 0.055, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
);
w2.add(plasmaMatter);
const cellManipGroup = new THREE.Group();
mitosisGroup.add(cellManipGroup);
const mutantLocusMat = new THREE.MeshStandardMaterial({
color: 0xfb7185, emissive: 0x881337, roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.96
});
const mutantLocusMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), mutantLocusMat);
cellManipGroup.add(mutantLocusMesh);
const mutantLocusFlare = new THREE.Sprite(new THREE.SpriteMaterial({
map: redFlare, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
}));
mutantLocusFlare.scale.setScalar(0.95);
cellManipGroup.add(mutantLocusFlare);
const repairedLocusFlare = new THREE.Sprite(new THREE.SpriteMaterial({
map: greenFlare, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
repairedLocusFlare.scale.setScalar(1.25);
cellManipGroup.add(repairedLocusFlare);
const cvScanRingMat = new THREE.MeshBasicMaterial({
color: 0x00ffc6, transparent: true, opacity: 0.68, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
});
const cvScanRing = new THREE.Mesh(new THREE.RingGeometry(1.48, 1.56, 64), cvScanRingMat);
cvScanRing.rotation.x = Math.PI * 0.5;
cellManipGroup.add(cvScanRing);
const manipBeamGeo = new THREE.BufferGeometry();
manipBeamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 3), 3));
const manipBeamMat = new THREE.LineBasicMaterial({
color: 0x5efce8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending
});
const manipBeamLines = new THREE.LineSegments(manipBeamGeo, manipBeamMat);
cellManipGroup.add(manipBeamLines);
const manipProbeMat = new THREE.MeshPhysicalMaterial({ color: 0x90e0ef, emissive: 0x0b3b4c, roughness: 0.2, metalness: 0.8, clearcoat: 1.0 });
const manipProbeL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 12), manipProbeMat);
const manipProbeR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 12), manipProbeMat);
manipProbeL.position.set(-1.65, 1.85, 0.55); manipProbeL.rotation.z = -0.68;
manipProbeR.position.set(1.65, 1.85, 0.55); manipProbeR.rotation.z = 0.68;
cellManipGroup.add(manipProbeL); cellManipGroup.add(manipProbeR);
const wellnessRings = [];
for (let wr = 0; wr < 3; wr++) {
const wRing = new THREE.Mesh(
new THREE.RingGeometry(0.85, 0.92, 48),
new THREE.MeshBasicMaterial({ color: wr % 2 === 0 ? 0x00ffc6 : 0xf8c471, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
wRing.position.set(-4.8, 2.25, -11.2);
w2.add(wRing);
wellnessRings.push({ mesh: wRing, phase: wr / 3 });
}
const rogueTargetGroup = new THREE.Group();
rogueTargetGroup.position.set(1.65, -0.35, 0.25);
const rogueCoreMat = new THREE.MeshStandardMaterial({
color: 0xf43f5e, emissive: 0x7f1d1d, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0.9
});
const rogueCoreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), rogueCoreMat);
const rogueTargetReticle = new THREE.Mesh(
new THREE.RingGeometry(0.56, 0.62, 32),
new THREE.MeshBasicMaterial({ color: 0x00ffc6, transparent: true, opacity: 0.75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
);
rogueTargetGroup.add(rogueCoreMesh);
rogueTargetGroup.add(rogueTargetReticle);
immuneGroup.add(rogueTargetGroup);
const immuneLockBeamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.65, -0.35, 0.25)]);
const immuneLockBeamMat = new THREE.LineBasicMaterial({ color: 0x00ffc6, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending });
immuneGroup.add(new THREE.Line(immuneLockBeamGeo, immuneLockBeamMat));
const contractileFurrowRing = new THREE.Mesh(
new THREE.TorusGeometry(1.22, 0.028, 12, 48),
new THREE.MeshBasicMaterial({ color: 0x5efce8, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
);
contractileFurrowRing.rotation.y = Math.PI * 0.5;
mitosisGroup.add(contractileFurrowRing);
const centrosomeMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
const centrosomePoleL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), centrosomeMat);
const centrosomePoleR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), centrosomeMat);
mitosisGroup.add(centrosomePoleL); mitosisGroup.add(centrosomePoleR);
const mitochondriaList = [];
const mitoGeo = (typeof THREE.CapsuleGeometry === 'function') ? new THREE.CapsuleGeometry(0.055, 0.12, 6, 10) : new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10);
const mitoMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0x78350f, roughness: 0.25, clearcoat: 0.9, transparent: true, opacity: 0.88 });
for (let m = 0; m < 14; m++) {
const mm = new THREE.Mesh(mitoGeo, mitoMat);
mitosisGroup.add(mm);
mitochondriaList.push({
mesh: mm,
side: m % 2 === 0 ? -1 : 1,
ang: (m / 14) * Math.PI * 2,
rad: 0.52 + (m % 3) * 0.22,
zOff: ((m % 5) - 2) * 0.18
});
}
const repairPackets = [];
for (let rp = 0; rp < 8; rp++) {
const sp = new THREE.Sprite(new THREE.SpriteMaterial({
map: rp % 2 === 0 ? greenFlare : iceFlare, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
sp.scale.setScalar(0.32);
cellManipGroup.add(sp);
repairPackets.push({ sprite: sp, side: rp % 2 === 0 ? -1 : 1, phase: rp / 8 });
}
const tissueRecipientCells = [];
const tissuePositions = [[-6.2, 3.45, -11.4], [-3.5, 3.35, -11.0], [-5.6, 0.85, -11.3], [-3.6, 0.95, -10.8], [-4.8, 2.35, -12.4]];
tissuePositions.forEach(([tx, ty, tz], idx) => {
const tMat = new THREE.MeshPhysicalMaterial({
color: 0x64748b, emissive: 0x1e293b, roughness: 0.26, metalness: 0.12, clearcoat: 0.9, transparent: false, opacity: 1.0, depthWrite: true
});
const tCell = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), tMat);
tCell.position.set(tx, ty, tz);
const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
tCell.add(nuc);
w2.add(tCell);
tissueRecipientCells.push({ mesh: tCell, mat: tMat, pos: new THREE.Vector3(tx, ty, tz), idx });
});
const o2StreamParticles = [];
for (let ox = 0; ox < 24; ox++) {
const oSp = new THREE.Sprite(new THREE.SpriteMaterial({
map: ox % 3 === 0 ? goldFlare : iceFlare, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
oSp.scale.setScalar(0.26);
w2.add(oSp);
o2StreamParticles.push({ sprite: oSp, srcIdx: ox % 3, dstIdx: ox % tissueRecipientCells.length, phase: (ox / 24) });
}
const pathogenSpikes = [];
const spikeGeo = new THREE.ConeGeometry(0.055, 0.26, 7);
for (let sk = 0; sk < 14; sk++) {
const phi = Math.acos(1 - 2 * (sk + 0.5) / 14);
const theta = Math.PI * (1 + Math.sqrt(5)) * sk;
const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)).normalize();
const spk = new THREE.Mesh(spikeGeo, rogueCoreMat);
spk.position.copy(dir).multiplyScalar(0.48);
spk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
rogueCoreMesh.add(spk);
pathogenSpikes.push(spk);
}
const effectorTCells = [];
const tCellMat = new THREE.MeshPhysicalMaterial({
color: 0x38bdf8, emissive: 0x0c4a6e, roughness: 0.20, metalness: 0.18, clearcoat: 1.0, transparent: false, opacity: 1.0, depthWrite: true
});
[[1.35, 0.95, 0.35], [1.45, -1.35, 0.30]].forEach(([ex, ey, ez], idx) => {
const tc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), tCellMat);
tc.position.set(ex, ey, ez);
immuneGroup.add(tc);
effectorTCells.push({ mesh: tc, home: new THREE.Vector3(ex, ey, ez), idx });
});
const lyticGranules = [];
for (let lg = 0; lg < 18; lg++) {
const gSp = new THREE.Sprite(new THREE.SpriteMaterial({
map: lg % 2 === 0 ? goldFlare : greenFlare, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
gSp.scale.setScalar(0.28);
immuneGroup.add(gSp);
lyticGranules.push({ sprite: gSp, killerIdx: lg % 3, phase: lg / 18 });
}
const w3 = new THREE.Group();
w3.visible = false;
scene.add(w3);
worldGroups.push(w3);
const brainAssembly = new THREE.Group();
brainAssembly.position.set(0, 2.45, -9.2);
w3.add(brainAssembly);
const brainHemisphereRecords = [];
function sculptCorticalVertex(nx, ny, nz, sideSign) {
let x = sideSign * (0.11 + Math.abs(nx) * 1.42);
let y = ny * 1.48;
let z = nz * 2.34;
if (z > 0.35) {
x *= (1.0 - (z - 0.35) * 0.11);
if (y < -0.15) y = -0.15 + (y + 0.15) * 0.38;
}
const tempMask = Math.exp(-Math.pow((z - 0.08) / 0.95, 2.0)) * Math.max(0.0, 1.0 - Math.max(0.0, y + 0.15) * 1.25);
x += sideSign * tempMask * 0.28;
if (y < -0.22) {
const occNotch = z < -0.55 ? 0.36 : 0.0;
y = -0.22 + (y + 0.22) * 0.44 - tempMask * 0.26 + occNotch;
}
const sylvianLine = y - (-0.10 - 0.24 * (z - 0.45));
const sylvianDepth = Math.exp(-Math.pow(sylvianLine / 0.13, 2.0)) * (Math.abs(x) > 0.72 && z > -0.85 && z < 1.15 ? 1.0 : 0.0);
x -= sideSign * sylvianDepth * 0.22;
y -= sylvianDepth * 0.05;
const centralLine = z - (0.05 - 0.28 * y);
const centralDepth = Math.exp(-Math.pow(centralLine / 0.11, 2.0)) * (y > 0.15 ? 1.0 : 0.0);
y -= centralDepth * 0.11;
x -= sideSign * centralDepth * 0.09;
const g1 = Math.sin(x * 10.5 + Math.cos(z * 7.2) * 2.1) * Math.cos(y * 9.6 + Math.sin(z * 6.4) * 1.9);
const g2 = Math.sin(z * 15.0 + y * 8.0) * 0.45;
const sulcusIndent = (g1 * 0.7 + g2 * 0.3);
const disp = 0.068 * sulcusIndent;
return {
x: x + sideSign * disp,
y: y + disp * 0.85,
z: z + disp * 0.85,
sulcusAO: 0.55 + 0.45 * THREE.MathUtils.clamp(sulcusIndent * 0.5 + 0.5 - sylvianDepth * 0.45 - centralDepth * 0.35, 0.0, 1.0)
};
}
function createAnatomicalHemispherePoints(sideSign) {
const PTS = 4200, pos = new Float32Array(PTS * 3), col = new Float32Array(PTS * 3), zones = new Uint8Array(PTS);
for (let i = 0; i < PTS; i++) {
const theta = Math.random() * Math.PI * 2, phi = Math.acos(2 * Math.random() - 1);
const nx = Math.sin(phi) * Math.cos(theta), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(theta);
const sv = sculptCorticalVertex(nx, ny, nz, sideSign);
const fx = sv.x, fy = sv.y, fz = sv.z;
pos[i * 3] = fx; pos[i * 3 + 1] = fy; pos[i * 3 + 2] = fz;
let zn = 4;
if (fy < -0.02 && fz > -0.35 && fz < 0.92 && Math.abs(fx) < 1.15) zn = 0;
else if ((Math.abs(fx) < 0.54 && fy > 0.18 && fz > -0.65 && fz < 1.05) || (Math.abs(fx) > 0.82 && Math.abs(fy + 0.04) < 0.30 && fz > -0.25 && fz < 0.78)) zn = 1;
else if (fz > 0.58 && fz < 1.55 && fy > -0.35 && fy < 0.42 && Math.abs(fx) < 0.86) zn = 2;
else if ((fz > 1.28 && fy >= -0.15 && fy < 0.62 && Math.abs(fx) < 0.72) || (fz < -0.32 && fz > -1.25 && fy > 0.08 && fy < 0.82 && Math.abs(fx) > 0.96)) zn = 3;
else zn = 4;
zones[i] = zn;
col[i * 3] = 0.22 * sv.sulcusAO; col[i * 3 + 1] = 0.52 * sv.sulcusAO; col[i * 3 + 2] = 0.76 * sv.sulcusAO;
}
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
g.setAttribute('color', new THREE.BufferAttribute(col, 3));
brainHemisphereRecords.push({ geo: g, zones, count: PTS });
return g;
}
const brainPointMat = new THREE.PointsMaterial({
size: 0.048, vertexColors: true, transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending, depthWrite: false
});
brainAssembly.add(new THREE.Points(createAnatomicalHemispherePoints(-1), brainPointMat));
brainAssembly.add(new THREE.Points(createAnatomicalHemispherePoints(1), brainPointMat));
const corticalShellFadeU = { value: 1.0 };
const corticalActiveColorU = { value: new THREE.Color(0x38bdf8) };
function createCorticalShell(sideSign) {
const geo = new THREE.SphereGeometry(1.0, 56, 42), p = geo.attributes.position;
const aoArr = new Float32Array(p.count);
for (let i = 0; i < p.count; i++) {
const sv = sculptCorticalVertex(p.getX(i), p.getY(i), p.getZ(i), sideSign);
p.setXYZ(i, sv.x, sv.y, sv.z);
aoArr[i] = sv.sulcusAO;
}
geo.setAttribute('aSulcusAO', new THREE.BufferAttribute(aoArr, 1));
geo.computeVertexNormals();
return new THREE.Mesh(geo, new THREE.ShaderMaterial({
uniforms: { uShellFade: corticalShellFadeU, uActCol: corticalActiveColorU },
transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
vertexShader: `
            attribute float aSulcusAO;
            varying vec3 vN;
            varying vec3 vV;
            varying float vAO;
            void main(){
              vAO = aSulcusAO;
              vN = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vV = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }`,
fragmentShader: `
            uniform float uShellFade;
            uniform vec3 uActCol;
            varying vec3 vN;
            varying vec3 vV;
            varying float vAO;
            void main(){
              float fres = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.15);
              vec3 sulcalTint = mix(vec3(0.06, 0.16, 0.30), uActCol, fres * 0.72) * vAO;
              gl_FragColor = vec4(sulcalTint, (0.06 + fres * 0.32) * vAO * uShellFade);
            }`
}));
}
brainAssembly.add(createCorticalShell(-1));
brainAssembly.add(createCorticalShell(1));
const cerebPts = new Float32Array(850 * 3);
for (let i = 0; i < 850; i++) {
const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
cerebPts[i * 3] = Math.sin(v) * Math.cos(u) * 1.15;
cerebPts[i * 3 + 1] = -0.86 + Math.cos(v) * 0.50;
cerebPts[i * 3 + 2] = -1.22 + Math.sin(v) * Math.sin(u) * 0.66;
}
const cerebGeo = new THREE.BufferGeometry();
cerebGeo.setAttribute('position', new THREE.BufferAttribute(cerebPts, 3));
const cerebPointMat = new THREE.PointsMaterial({
color: 0x5eead4, size: 0.045, transparent: true, opacity: 0.76, blending: THREE.AdditiveBlending, depthWrite: false
});
brainAssembly.add(new THREE.Points(cerebGeo, cerebPointMat));
const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.2, -0.3), new THREE.Vector3(0, -1.0, -0.45), new THREE.Vector3(0, -1.9, -0.6)]);
const outerStemMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x092438, roughness: 0.25, metalness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.42 });
brainAssembly.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 18, 0.22, 10, false), outerStemMat));
const brainHubs = [
new THREE.Vector3(0.55, 0.45, 1.75), new THREE.Vector3(-0.55, 0.45, 1.75),
new THREE.Vector3(0.85, 1.05, 0.15), new THREE.Vector3(-0.85, 1.05, 0.15),
new THREE.Vector3(0.65, -0.15, -0.1), new THREE.Vector3(-0.65, -0.15, -0.1),
new THREE.Vector3(0.60, 0.25, -1.75), new THREE.Vector3(-0.60, 0.25, -1.75),
new THREE.Vector3(0.0, -0.86, -1.22), new THREE.Vector3(0.0, -1.35, -0.5)
];
const brainTracts = [], tractLinePts = [];
for (let i = 0; i < brainHubs.length; i++) {
for (let j = i + 1; j < brainHubs.length; j++) {
if ((i + j) % 2 === 0 || Math.abs(i - j) <= 2) {
const mid = brainHubs[i].clone().lerp(brainHubs[j], 0.5).multiplyScalar(0.75);
const c = new THREE.CatmullRomCurve3([brainHubs[i], mid, brainHubs[j]]);
brainTracts.push(c);
const samples = c.getPoints(18);
for (let k = 0; k < samples.length - 1; k++) {
tractLinePts.push(samples[k].x, samples[k].y, samples[k].z, samples[k + 1].x, samples[k + 1].y, samples[k + 1].z);
}
}
}
}
const tractGeo = new THREE.BufferGeometry();
tractGeo.setAttribute('position', new THREE.Float32BufferAttribute(tractLinePts, 3));
brainAssembly.add(new THREE.LineSegments(tractGeo, new THREE.LineBasicMaterial({ color: 0xf8c471, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false })));
const brainSynapses = [];
for (let s = 0; s < 90; s++) {
const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: s % 2 === 0 ? goldFlare : iceFlare, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
sp.scale.setScalar(0.28); brainAssembly.add(sp);
brainSynapses.push({ sprite: sp, curve: brainTracts[s % brainTracts.length], t: Math.random(), speed: 0.28 + Math.random() * 0.4 });
}
const brainLocalPins = [
{ local: new THREE.Vector3(0.85, 0.95, 1.85), ja: ['マズロー第3階層 // 帰属と前頭前野', '毎日の指導とチーム運営による現実の信頼構築'], en: ['MASLOW TIER 3 // BELONGING & CORTEX', 'Structured human mentorship without ad extraction'] },
{ local: new THREE.Vector3(-1.35, 0.15, 0.1), ja: ['海馬 // SCCH リポジトリ同期', '26パス構文照合によるコード整合性維持'], en: ['HIPPOCAMPUS // SCCH MEMORY', '26-pass AST & dependency repo sync'] },
{ local: new THREE.Vector3(0.85, 0.65, -1.95), ja: ['視覚野 // 分割コホート視覚監査', 'バッチ差による偽陽性ドリフトを遮断'], en: ['VISUAL CORTEX // CV GUARD', 'Split-cohort false-positive vision QA'] },
{ local: new THREE.Vector3(-0.3, -1.15, -1.35), ja: ['小脳・脳幹 // Cockpit 隔離並列実行', '検出不具合を自動で回帰テストへ変換'], en: ['CEREBELLUM // COCKPIT HARNESS', 'Isolated multi-agent verification loop'] }
];
brainLocalPins.forEach(bp => {
const idx = spatialPinsData.length;
registerPin(4, 0, 0, 0, bp.ja[0], bp.ja[1], bp.en[0], bp.en[1]);
bp.pinRef = spatialPinsData[idx];
});
const maslowRings = [];
for (let r = 0; r < 3; r++) {
const ring = new THREE.Mesh(
new THREE.RingGeometry(1.1, 1.16, 64),
new THREE.MeshBasicMaterial({ color: r % 2 === 0 ? 0xf8c471 : 0x00ffc6, transparent: true, opacity: 0.25, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
ring.position.set(0, 2.15, -9.2);
ring.rotation.x = Math.PI * 0.44;
w3.add(ring);
maslowRings.push({ mesh: ring, phase: r / 3 });
}
const innerBrainGroup = new THREE.Group();
brainAssembly.add(innerBrainGroup);
const innerLaminarMats = [];
[0.42, 0.62, 0.80].forEach((sc, idx) => {
const lMat = new THREE.MeshBasicMaterial({
color: idx === 0 ? 0x00ffc6 : (idx === 1 ? 0x90e0ef : 0xf8c471),
wireframe: true,
transparent: true,
opacity: 0.0,
blending: THREE.AdditiveBlending,
depthWrite: false
});
const lMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35 * sc, 2), lMat);
lMesh.scale.set(1.15, 0.92, 1.48);
innerBrainGroup.add(lMesh);
innerLaminarMats.push(lMat);
});
const innerTractPts = [];
const innerTractCurves = [];
for (let k = 0; k < 85; k++) {
const th1 = Math.random() * Math.PI * 2, ph1 = Math.acos(2 * Math.random() - 1);
const th2 = Math.random() * Math.PI * 2, ph2 = Math.acos(2 * Math.random() - 1);
const r1 = 0.45 + Math.random() * 0.88, r2 = 0.45 + Math.random() * 0.88;
const pA = new THREE.Vector3(Math.sin(ph1) * Math.cos(th1) * r1 * 1.25, Math.cos(ph1) * r1 * 1.0, Math.sin(ph1) * Math.sin(th1) * r1 * 1.75);
const pB = new THREE.Vector3(Math.sin(ph2) * Math.cos(th2) * r2 * 1.25, Math.cos(ph2) * r2 * 1.0, Math.sin(ph2) * Math.sin(th2) * r2 * 1.75);
const mid = pA.clone().lerp(pB, 0.5).multiplyScalar(0.55);
const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
innerTractCurves.push(curve);
const pts = curve.getPoints(10);
for (let m = 0; m < pts.length - 1; m++) {
innerTractPts.push(pts[m].x, pts[m].y, pts[m].z, pts[m + 1].x, pts[m + 1].y, pts[m + 1].z);
}
}
const innerTractMat = new THREE.LineBasicMaterial({
color: 0x5efce8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
innerBrainGroup.add(new THREE.LineSegments(
new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(innerTractPts, 3)),
innerTractMat
));
const innerSynPos = new Float32Array(140 * 3);
const innerSynGeo = new THREE.BufferGeometry();
innerSynGeo.setAttribute('position', new THREE.BufferAttribute(innerSynPos, 3));
const innerSynMat = new THREE.PointsMaterial({
color: 0xffd166, size: 0.095, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
innerBrainGroup.add(new THREE.Points(innerSynGeo, innerSynMat));
const innerSynData = [];
for (let i = 0; i < 140; i++) {
innerSynData.push({ curve: innerTractCurves[i % innerTractCurves.length], t: Math.random(), speed: 0.42 + Math.random() * 0.65 });
}
const innerNucleiList = [];
const innerNucleiCoords = [
[0.0, 0.12, 0.05, 0xf8c471],
[-0.42, -0.05, 0.22, 0x00ffc6],
[0.42, -0.05, 0.22, 0x00ffc6],
[-0.38, 0.38, 1.05, 0x90e0ef],
[0.38, 0.38, 1.05, 0x90e0ef],
[0.0, 0.48, -0.55, 0xb392f0],
[-0.45, 0.18, -1.05, 0xf8c471],
[0.45, 0.18, -1.05, 0xf8c471]
];
const innerHubBridgePts = [];
innerNucleiCoords.forEach((nc, idx) => {
const nMat = new THREE.MeshBasicMaterial({ color: nc[3], transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
const nMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), nMat);
nMesh.position.set(nc[0], nc[1], nc[2]);
const nHalo = new THREE.Sprite(new THREE.SpriteMaterial({
map: idx % 2 === 0 ? goldFlare : greenFlare, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
nHalo.position.set(nc[0], nc[1], nc[2]);
nHalo.scale.setScalar(0.85);
innerBrainGroup.add(nMesh);
innerBrainGroup.add(nHalo);
innerNucleiList.push({ mesh: nMesh, mat: nMat, halo: nHalo, phase: idx * 0.9 });
for (let j = idx + 1; j < innerNucleiCoords.length; j++) {
innerHubBridgePts.push(nc[0], nc[1], nc[2], innerNucleiCoords[j][0], innerNucleiCoords[j][1], innerNucleiCoords[j][2]);
}
});
const innerHubBridgeMat = new THREE.LineBasicMaterial({
color: 0xf8c471, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
innerBrainGroup.add(new THREE.LineSegments(
new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(innerHubBridgePts, 3)),
innerHubBridgeMat
));
const EMOTION_STAGE_SPECS = [
{
hex: 0xfb7185, rgb: [0.98, 0.36, 0.48], css: '#FB7185',
rotY: -0.32, focusLocal: new THREE.Vector3(0.0, -0.32, 0.20), outerAlpha: 0.10,
eyebrowEn: 'EMOTION STAGE 01 / 05 // FEAR & THREAT VIGILANCE',
eyebrowJa: '感情ステージ 01 / 05 // 脅威検知・恐怖と防衛本能',
stimEn: 'STIMULUS: THREAT / ALARM', stimJa: '刺激: 危険・ストレス警報',
regEn: 'ACTIVE: Bilateral Amygdala + Brainstem Locus Coeruleus (Crimson)',
regJa: '発火部位: 両側扁桃体 ＋ 脳幹・青斑核（クリムゾン赤）',
descEn: 'Outer cortex fades translucent to reveal deep crimson Amygdala alarm nuclei firing 12ms survival signals down the autonomic brainstem.',
descJa: '外皮が透過し、深部で赤く脈打つ扁桃体と脳幹が露わになる。意識より速く危険を検知し自律神経を緊急覚醒させる防衛回路。',
nodes: [[-0.46, -0.28, 0.34, 0.24], [0.46, -0.28, 0.34, 0.24], [0.0, -1.05, -0.44, 0.22]]
},
{
hex: 0xc084fc, rgb: [0.76, 0.44, 0.99], css: '#C084FC',
rotY: 0.58, focusLocal: new THREE.Vector3(0.0, 0.28, 0.18), outerAlpha: 0.12,
eyebrowEn: 'EMOTION STAGE 02 / 05 // ISOLATION, GRIEF & SOCIAL PAIN',
eyebrowJa: '感情ステージ 02 / 05 // 孤独・喪失・社会的苦痛の記憶',
stimEn: 'STIMULUS: EXCLUSION / LOSS', stimJa: '刺激: 孤立・疎外・葛藤',
regEn: 'ACTIVE: Dorsal Anterior Cingulate (dACC) + Insula + Hippocampus (Violet)',
regJa: '発火部位: 前部帯状回(dACC) ＋ 島皮質 ＋ 海馬（バイオレット紫）',
descEn: 'Social isolation lights up the exact violet dACC and Insula pain matrix as a physical wound, encoding distress into Hippocampal memory.',
descJa: '孤独や疎外は物理的な怪我と同じ前部帯状回・島皮質を紫色に発火させ、海馬へ痛みの記憶を刻む。既存SNSが広告のために悪用した回路。',
nodes: [[0.0, 0.48, 0.36, 0.26], [-0.88, 0.04, 0.18, 0.22], [0.88, 0.04, 0.18, 0.22], [-0.44, -0.14, -0.18, 0.20], [0.44, -0.14, -0.18, 0.20]]
},
{
hex: 0xfbbf24, rgb: [0.99, 0.76, 0.16], css: '#FBBF24',
rotY: -0.68, focusLocal: new THREE.Vector3(0.0, 0.08, 0.72), outerAlpha: 0.11,
eyebrowEn: 'EMOTION STAGE 03 / 05 // CURIOSITY, HOPE & DOPAMINE DRIVE',
eyebrowJa: '感情ステージ 03 / 05 // 好奇心・希望・ドーパミン推進力',
stimEn: 'STIMULUS: GOAL / NOVELTY', stimJa: '刺激: 挑戦・報酬予測・発見',
regEn: 'ACTIVE: Nucleus Accumbens (Ventral Striatum) + VTA Pathway (Gold)',
regJa: '発火部位: 側坐核（腹側線条体）＋ 腹側被蓋野ドーパミン路（琥珀金）',
descEn: 'Meaningful challenge ignites golden dopaminergic bursts from the Ventral Striatum forward into frontal circuits, fueling relentless daily agency.',
descJa: '明確な目標と発見の喜びが腹側線条体（側坐核）を黄金色に点火し、前頭葉へドーパミン推進波を送って毎日の行動エネルギーを生む。',
nodes: [[-0.28, -0.02, 0.68, 0.24], [0.28, -0.02, 0.68, 0.24], [0.0, -0.46, -0.15, 0.21], [0.0, 0.25, 1.25, 0.22]]
},
{
hex: 0x34d399, rgb: [0.20, 0.90, 0.62], css: '#34D399',
rotY: 0.26, focusLocal: new THREE.Vector3(0.0, 0.34, 1.15), outerAlpha: 0.30,
eyebrowEn: 'EMOTION STAGE 04 / 05 // BELONGING, EMPATHY & TRUST (MASLOW ROW 3)',
eyebrowJa: '感情ステージ 04 / 05 // 帰属・共感・信頼（マズロー第3階層）',
stimEn: 'STIMULUS: BROTHERHOOD / P2P TRUST', stimJa: '刺激: 仲間の結束・対人信頼',
regEn: 'ACTIVE: Ventromedial Prefrontal (vmPFC) + Social TPJ + Limbic Calm (Emerald)',
regJa: '発火部位: 腹内側前頭前野(vmPFC) ＋ 側頭頭頂接合部(TPJ)（エメラルド緑）',
descEn: 'Real shoulder-to-shoulder mentorship lights emerald vmPFC & TPJ networks, quieting Amygdala fear through genuine human belonging.',
descJa: '現実に肩を並べる師弟・仲間の信頼がvmPFCとTPJをエメラルド色に共鳴させ、扁桃体の不安を鎮めてマズロー第3階層を満たす。',
nodes: [[-0.36, 0.24, 1.52, 0.26], [0.36, 0.24, 1.52, 0.26], [-1.08, 0.34, -0.58, 0.25], [1.08, 0.34, -0.58, 0.25]]
},
{
hex: 0x38bdf8, rgb: [0.24, 0.78, 0.99], css: '#38BDF8',
rotY: 2.35, focusLocal: new THREE.Vector3(0.0, 0.22, -0.45), outerAlpha: 0.56,
eyebrowEn: 'EMOTION STAGE 05 / 05 // SOVEREIGN FLOW & EXECUTIVE MASTERY',
eyebrowJa: '感情ステージ 05 / 05 // 主権的フロー状態・高次実行と運動統合',
stimEn: 'STIMULUS: HIGH-SPEED MASTERY', stimJa: '刺激: 238ms極限集中・創造的統合',
regEn: 'ACTIVE: dlPFC Executive + Visual Cortex + Cerebellar Loop (Sapphire-Cyan)',
regJa: '発火部位: 背外側前頭前野(dlPFC) ＋ 視覚野 ＋ 小脳運動ループ（サファイア青）',
descEn: 'Full-brain harmonic lock: executive dlPFC, occipital vision, and cerebellar timing fire in unified cyan synchrony for peak creation.',
descJa: '背外側前頭前野の論理判断、後頭葉の空間視覚、小脳の精密タイミングが青く一体同期し、迷いなき創造と238msの極限パフォーマンスを実現。',
nodes: [[-0.75, 0.82, 1.18, 0.25], [0.75, 0.82, 1.18, 0.25], [-0.58, 0.28, -1.78, 0.25], [0.58, 0.28, -1.78, 0.25], [0.0, -0.86, -1.22, 0.30]]
}
];
const stageDtiPathways = [
[
[[0.0, -1.12, -0.44], [-0.18, -0.62, -0.10], [-0.48, -0.28, 0.38]],
[[0.0, -1.12, -0.44], [ 0.18, -0.62, -0.10], [ 0.48, -0.28, 0.38]],
[[0.0, 0.08, 0.02], [-0.26, -0.10, 0.22], [-0.48, -0.28, 0.38]],
[[0.0, 0.08, 0.02], [ 0.26, -0.10, 0.22], [ 0.48, -0.28, 0.38]],
[[-0.48, -0.28, 0.38], [-0.36, 0.26, -0.18], [-0.12, 0.14, 0.12], [0.0, -0.45, -0.18]],
[[ 0.48, -0.28, 0.38], [ 0.36, 0.26, -0.18], [ 0.12, 0.14, 0.12], [0.0, -0.45, -0.18]]
],
[
[[-0.52, -0.22, 0.28], [-0.58, -0.06, -0.32], [-0.32, 0.34, -0.45], [-0.10, 0.38, 0.22]],
[[ 0.52, -0.22, 0.28], [ 0.58, -0.06, -0.32], [ 0.32, 0.34, -0.45], [ 0.10, 0.38, 0.22]],
[[-0.92, 0.02, 0.26], [-0.52, 0.28, 0.34], [ 0.0, 0.54, 0.42]],
[[ 0.92, 0.02, 0.26], [ 0.52, 0.28, 0.34], [ 0.0, 0.54, 0.42]],
[[ 0.0, 0.46, 1.02], [ 0.0, 0.62, 0.32], [ 0.0, 0.52, -0.52]]
],
[
[[0.0, -0.48, -0.16], [-0.16, -0.24, 0.28], [-0.28, -0.02, 0.72], [-0.58, 0.54, 1.38]],
[[0.0, -0.48, -0.16], [ 0.16, -0.24, 0.28], [ 0.28, -0.02, 0.72], [ 0.58, 0.54, 1.38]],
[[0.0, -0.48, -0.16], [-0.22, -0.12, 0.45], [-0.34, 0.18, 1.28]],
[[0.0, -0.48, -0.16], [ 0.22, -0.12, 0.45], [ 0.34, 0.18, 1.28]],
[[-0.28, -0.02, 0.72], [-0.42, 0.32, 0.48], [-0.35, 0.22, -0.12]],
[[ 0.28, -0.02, 0.72], [ 0.42, 0.32, 0.48], [ 0.35, 0.22, -0.12]]
],
[
[[-0.34, 0.22, 1.56], [-0.82, 0.46, 0.52], [-1.10, 0.36, -0.60]],
[[ 0.34, 0.22, 1.56], [ 0.82, 0.46, 0.52], [ 1.10, 0.36, -0.60]],
[[-0.34, 0.22, 1.56], [-0.44, -0.06, 0.92], [-0.48, -0.28, 0.38]],
[[ 0.34, 0.22, 1.56], [ 0.44, -0.06, 0.92], [ 0.48, -0.28, 0.38]],
[[-0.34, 0.22, 1.56], [ 0.0, 0.26, 1.32], [ 0.34, 0.22, 1.56]]
],
[
[[ 0.0, -0.88, -1.24], [ 0.0, -0.22, -0.45], [-0.22, 0.14, 0.05], [-0.76, 0.84, 1.18]],
[[ 0.0, -0.88, -1.24], [ 0.0, -0.22, -0.45], [ 0.22, 0.14, 0.05], [ 0.76, 0.84, 1.18]],
[[-0.60, 0.28, -1.82], [-0.88, 0.62, -0.48], [-0.76, 0.84, 1.18]],
[[ 0.60, 0.28, -1.82], [ 0.88, 0.62, -0.48], [ 0.76, 0.84, 1.18]],
[[-0.86, 0.68, 0.12], [-0.35, 0.42, 0.10], [ 0.35, 0.42, 0.10], [ 0.86, 0.68, 0.12]],
[[-0.60, 0.28, -1.82], [ 0.0, -0.88, -1.24], [ 0.60, 0.28, -1.82]]
]
];
const neuronCircuitSpikes = [];
const pyramidalSomaGeo = new THREE.ConeGeometry(0.052, 0.115, 5);
const boutonSphereGeo = new THREE.SphereGeometry(0.032, 10, 8);
const emotionAnatGroups = EMOTION_STAGE_SPECS.map((spec, sIdx) => {
const grp = new THREE.Group();
const mats = [];
const halos = [];
const tractMats = [];
const flareTex = sIdx === 0 ? redFlare : (sIdx === 1 ? purpleFlare : (sIdx === 2 ? goldFlare : (sIdx === 3 ? greenFlare : iceFlare)));
spec.nodes.forEach((nd, nIdx) => {
const m = new THREE.MeshPhysicalMaterial({
color: spec.hex, emissive: spec.hex, emissiveIntensity: 0.95,
roughness: 0.28, metalness: 0.15, clearcoat: 0.85,
transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
const mesh = new THREE.Mesh(new THREE.SphereGeometry(nd[3] * 0.82, 20, 16), m);
mesh.position.set(nd[0], nd[1], nd[2]);
if (sIdx === 0 && nIdx < 2) mesh.scale.set(0.85, 0.78, 1.25);
else if (sIdx === 1 && nIdx === 0) mesh.scale.set(0.75, 0.65, 1.85);
else if (sIdx === 2 && nIdx < 2) mesh.scale.set(0.82, 0.85, 1.42);
const hSp = new THREE.Sprite(new THREE.SpriteMaterial({
map: flareTex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
hSp.position.set(nd[0], nd[1], nd[2]);
hSp.scale.setScalar(nd[3] * 4.6);
grp.add(mesh);
grp.add(hSp);
mats.push(m);
halos.push(hSp);
});
const paths = stageDtiPathways[sIdx] || [];
paths.forEach((ptsArr, pIdx) => {
const baseCurve = new THREE.CatmullRomCurve3(ptsArr.map(v => new THREE.Vector3(v[0], v[1], v[2])));
for (let fb = 0; fb < 5; fb++) {
const offAng = (fb / 5) * Math.PI * 2;
const offR = fb === 0 ? 0.0 : 0.036;
const fPts = ptsArr.map((v, k) => new THREE.Vector3(
v[0] + Math.cos(offAng + k) * offR,
v[1] + Math.sin(offAng + k) * offR,
v[2] + Math.cos(offAng * 1.7) * offR * 0.6
));
const fCurve = new THREE.CatmullRomCurve3(fPts);
const tMat = new THREE.MeshBasicMaterial({
color: spec.hex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
if (fb === 0) {
const segN = 7;
for (let sg = 0; sg < segN; sg++) {
const u0 = (sg + 0.08) / segN, u1 = (sg + 0.86) / segN;
const p0 = fCurve.getPointAt(u0), pMid = fCurve.getPointAt((u0 + u1) * 0.5), p1 = fCurve.getPointAt(u1);
const myelinTube = new THREE.Mesh(
new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, pMid, p1]), 6, 0.017, 6, false),
tMat
);
grp.add(myelinTube);
}
} else {
const fLine = new THREE.Line(
new THREE.BufferGeometry().setFromPoints(fCurve.getPoints(22)),
tMat
);
grp.add(fLine);
}
tractMats.push(tMat);
}
const somaPos = baseCurve.getPointAt(0.0);
const axonDir = baseCurve.getTangentAt(0.02).normalize();
const somaMat = new THREE.MeshBasicMaterial({
color: 0xffffff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
const somaMesh = new THREE.Mesh(pyramidalSomaGeo, somaMat);
somaMesh.position.copy(somaPos);
somaMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axonDir);
grp.add(somaMesh);
tractMats.push(somaMat);
const dendVerts = [];
for (let d = 0; d < 6; d++) {
const da = (d / 6) * Math.PI * 2 + pIdx;
const dDir = new THREE.Vector3(Math.cos(da) * 0.16, Math.sin(da) * 0.16, (d % 2 === 0 ? -0.14 : 0.12)).addScaledVector(axonDir, -0.08);
const midD = somaPos.clone().add(dDir);
dendVerts.push(somaPos.x, somaPos.y, somaPos.z, midD.x, midD.y, midD.z);
for (let b = -1; b <= 1; b += 2) {
const tip = midD.clone().add(new THREE.Vector3(dDir.x * 0.65 + b * 0.05, dDir.y * 0.65 - b * 0.04, dDir.z * 0.65 + b * 0.04));
dendVerts.push(midD.x, midD.y, midD.z, tip.x, tip.y, tip.z);
}
}
const dendMat = new THREE.LineBasicMaterial({
color: spec.hex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
});
grp.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(dendVerts, 3)), dendMat));
tractMats.push(dendMat);
const termPos = baseCurve.getPointAt(1.0);
const termTan = baseCurve.getTangentAt(0.98).normalize();
const preBouton = new THREE.Mesh(boutonSphereGeo, somaMat);
preBouton.position.copy(termPos).addScaledVector(termTan, -0.025);
const postSpine = new THREE.Mesh(boutonSphereGeo, dendMat);
postSpine.position.copy(termPos).addScaledVector(termTan, 0.035);
grp.add(preBouton);
grp.add(postSpine);
const cleftBurst = new THREE.Sprite(new THREE.SpriteMaterial({
map: flareTex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
cleftBurst.position.copy(termPos);
cleftBurst.scale.setScalar(0.22);
grp.add(cleftBurst);
for (let spk = 0; spk < 2; spk++) {
const apSprite = new THREE.Sprite(new THREE.SpriteMaterial({
map: flareTex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
apSprite.scale.setScalar(0.19);
grp.add(apSprite);
neuronCircuitSpikes.push({
stageIdx: sIdx,
curve: baseCurve,
apSprite,
cleftBurst: spk === 0 ? cleftBurst : null,
somaMesh: spk === 0 ? somaMesh : null,
t: (pIdx * 0.21 + spk * 0.5) % 1.0,
speed: 0.62 + (pIdx % 3) * 0.18
});
}
});
innerBrainGroup.add(grp);
return { grp, mats, halos, tractMats, spec };
});
const holoHumanGroup = new THREE.Group();
holoHumanGroup.position.set(2.15, 0.92, -7.85);
holoHumanGroup.rotation.y = -0.38;
w3.add(holoHumanGroup);
const p5CharKeyLight = new THREE.PointLight(0xffe3c8, 2.95, 9.5, 1.15);
p5CharKeyLight.position.set(1.35, 2.35, 1.85);
holoHumanGroup.add(p5CharKeyLight);
const p5CharFillLight = new THREE.PointLight(0x9dc4ff, 1.45, 8.5, 1.15);
p5CharFillLight.position.set(-1.35, 1.35, 1.65);
holoHumanGroup.add(p5CharFillLight);
const p5CharRimLight = new THREE.PointLight(0x38bdf8, 2.55, 8.5, 1.15);
p5CharRimLight.position.set(-0.85, 2.25, -1.55);
holoHumanGroup.add(p5CharRimLight);
const holoPedestalMat = new THREE.MeshStandardMaterial({
color: 0x070c18, roughness: 0.22, metalness: 0.65, transparent: true, opacity: 0.72
});
const holoPedRing = new THREE.Mesh(new THREE.CircleGeometry(0.52, 64), holoPedestalMat);
holoPedRing.rotation.x = -Math.PI / 2;
holoPedRing.position.y = -0.01;
holoHumanGroup.add(holoPedRing);
const p5FootHaloMat = new THREE.MeshBasicMaterial({
color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide,
blending: THREE.AdditiveBlending, depthWrite: false
});
const holoPedInner = new THREE.Mesh(new THREE.RingGeometry(0.51, 0.545, 64), p5FootHaloMat);
holoPedInner.rotation.x = -Math.PI / 2;
holoPedInner.position.y = -0.005;
holoHumanGroup.add(holoPedInner);
const p5CharModelWrap = new THREE.Group();
holoHumanGroup.add(p5CharModelWrap);
const p5HumanRig = {
ready: false,
bones: {},
baseY: 0,
hipsRestY: 0
};
let _p5HumanLoadStarted = false;
function ensureRealisticP5HumanCharacter() {
if (_p5HumanLoadStarted || renderer.isFallback2D) return;
_p5HumanLoadStarted = true;
try {
const loader = createDracoGltfLoader();
const MODEL_URLS = [
'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r172/examples/models/gltf/Michelle.glb',
'https://threejs.org/examples/models/gltf/Michelle.glb',
'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r172/examples/models/gltf/Soldier.glb'
];
const tryLoad = (uIdx) => {
if (uIdx >= MODEL_URLS.length) return;
loader.load(
MODEL_URLS[uIdx],
(gltf) => {
const root = gltf.scene;
if (!root) return;
root.traverse((ch) => {
if (ch.isMesh) {
ch.castShadow = true;
ch.receiveShadow = true;
ch.frustumCulled = false;
const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
mats.forEach((m) => {
if (!m) return;
if (m.map) {
m.map.colorSpace = THREE.SRGBColorSpace;
m.map.anisotropy = 8;
}
if (m.color) m.color.setHex(0xffffff);
if (m.emissive) m.emissive.setHex(0x050303);
m.emissiveIntensity = 0.06;
if (typeof m.roughness === 'number') m.roughness = THREE.MathUtils.clamp(m.roughness, 0.36, 0.78);
if (typeof m.metalness === 'number') m.metalness = Math.min(m.metalness, 0.08);
if (typeof pbrStudioEnv !== 'undefined' && pbrStudioEnv) {
m.envMap = pbrStudioEnv;
m.envMapIntensity = 0.88;
}
m.needsUpdate = true;
});
}
});
const savedPos = holoHumanGroup.position.clone();
const savedRot = holoHumanGroup.rotation.clone();
holoHumanGroup.position.set(0, 0, 0);
holoHumanGroup.rotation.set(0, 0, 0);
p5CharModelWrap.add(root);
holoHumanGroup.updateMatrixWorld(true);
const bbox = new THREE.Box3().setFromObject(root);
const size = new THREE.Vector3();
const center = new THREE.Vector3();
bbox.getSize(size);
bbox.getCenter(center);
const targetH = 1.84;
const s = targetH / Math.max(0.25, size.y);
root.scale.multiplyScalar(s);
holoHumanGroup.updateMatrixWorld(true);
const bbox2 = new THREE.Box3().setFromObject(root);
const center2 = new THREE.Vector3();
bbox2.getCenter(center2);
root.position.x -= center2.x;
root.position.z -= center2.z;
root.position.y -= bbox2.min.y;
holoHumanGroup.updateMatrixWorld(true);
const boneMap = {};
root.traverse((node) => {
if (node.isBone) {
const clean = node.name.replace(/^mixamorig:?/i, '').replace(/^Character1_/i, '');
boneMap[clean] = node;
}
});
Object.keys(boneMap).forEach((k) => {
const b = boneMap[k];
b.userData.restLocalQuat = b.quaternion.clone();
b.userData.restCharQuat = b.getWorldQuaternion(new THREE.Quaternion());
});
const limbPairs = [
['LeftArm', 'LeftForeArm'],
['LeftForeArm', 'LeftHand'],
['RightArm', 'RightForeArm'],
['RightForeArm', 'RightHand'],
['LeftUpLeg', 'LeftLeg'],
['LeftLeg', 'LeftFoot'],
['RightUpLeg', 'RightLeg'],
['RightLeg', 'RightFoot']
];
const pA = new THREE.Vector3(), pB = new THREE.Vector3();
limbPairs.forEach(([parentK, childK]) => {
const bP = boneMap[parentK], bC = boneMap[childK];
if (bP && bC) {
bP.getWorldPosition(pA);
bC.getWorldPosition(pB);
const dir = pB.sub(pA);
if (dir.lengthSq() > 1e-6) {
bP.userData.restCharDir = dir.normalize().clone();
}
}
});
if (boneMap.Hips) {
p5HumanRig.hipsRestY = boneMap.Hips.position.y;
}
p5HumanRig.bones = boneMap;
p5HumanRig.ready = true;
holoHumanGroup.position.copy(savedPos);
holoHumanGroup.rotation.copy(savedRot);
holoHumanGroup.updateMatrixWorld(true);
},
undefined,
() => tryLoad(uIdx + 1)
);
};
tryLoad(0);
} catch (_) {}
}
const HOLO_EMOTION_POSES = [
{
spPitch: -0.06, spYaw: -0.08, spRoll: 0.02, hdPitch: 0.06, hdYaw: 0.18, hipDrop: -0.035,
uL: [0.30, -0.78, 0.42], fL: [-0.14, 0.36, 0.88],
uR: [-0.30, -0.78, 0.42], fR: [0.14, 0.36, 0.88],
thL: [0.06, -0.98, 0.15], shL: [0.05, -0.98, -0.14],
thR: [-0.08, -0.98, 0.12], shR: [-0.06, -0.98, -0.14]
},
{
spPitch: 0.16, spYaw: 0.02, spRoll: -0.03, hdPitch: 0.28, hdYaw: -0.08, hipDrop: -0.02,
uL: [0.20, -0.88, 0.34], fL: [-0.62, 0.12, 0.68],
uR: [-0.20, -0.88, 0.34], fR: [0.62, 0.08, 0.68],
thL: [0.04, -0.99, 0.05], shL: [0.04, -0.99, -0.06],
thR: [-0.05, -0.99, 0.04], shR: [-0.05, -0.99, -0.06]
},
{
spPitch: 0.07, spYaw: 0.10, spRoll: 0.02, hdPitch: -0.10, hdYaw: -0.10, hipDrop: 0.0,
uL: [0.22, -0.96, -0.04], fL: [0.14, -0.88, 0.44],
uR: [-0.26, -0.62, 0.72], fR: [-0.08, 0.22, 0.96],
thL: [0.05, -0.99, -0.04], shL: [0.05, -0.99, -0.08],
thR: [-0.08, -0.98, 0.12], shR: [-0.07, -0.99, -0.05]
},
{
spPitch: -0.02, spYaw: -0.04, spRoll: 0.03, hdPitch: -0.04, hdYaw: 0.04, hipDrop: 0.0,
uL: [0.30, -0.92, 0.16], fL: [0.24, -0.76, 0.58],
uR: [-0.30, -0.92, 0.16], fR: [-0.24, -0.76, 0.58],
thL: [0.07, -0.99, 0.04], shL: [0.07, -0.99, -0.04],
thR: [-0.04, -0.99, 0.02], shR: [-0.04, -0.99, -0.03]
},
{
spPitch: 0.0, spYaw: 0.05, spRoll: -0.02, hdPitch: -0.03, hdYaw: -0.04, hipDrop: 0.0,
uL: [0.21, -0.97, 0.03], fL: [0.12, -0.92, 0.36],
uR: [-0.21, -0.97, 0.03], fR: [-0.12, -0.92, 0.36],
thL: [0.06, -0.99, 0.03], shL: [0.06, -0.99, -0.03],
thR: [-0.06, -0.99, 0.03], shR: [-0.06, -0.99, -0.03]
}
];
let holoHumanStageLbl = null;
(function() {
const cv = document.createElement('canvas');
cv.width = 320; cv.height = 52;
const ctx = cv.getContext('2d');
ctx.fillStyle = 'rgba(4,9,20,0.82)'; ctx.fillRect(4, 4, 312, 44);
ctx.strokeStyle = 'rgba(56,189,248,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(5, 5, 310, 42);
ctx.fillStyle = '#f1f5f9'; ctx.font = 'bold 13px "JetBrains Mono", monospace';
ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
ctx.fillText('HUMAN SUBJECT // LIVE POSTURE', 160, 26);
const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.88, depthWrite: false }));
sp.position.set(0, -0.20, 0.25);
sp.scale.set(1.62, 0.27, 1);
holoHumanGroup.add(sp);
holoHumanStageLbl = sp;
})();
const mriSideGalleryGroup = new THREE.Group();
mriSideGalleryGroup.position.set(-3.35, 2.68, -8.85);
mriSideGalleryGroup.rotation.y = 0.28;
w3.add(mriSideGalleryGroup);
const MRI_HOTSPOT_MAP = [
{
hex: '#FB7185', label: 'fMRI // AMYGDALA + BRAINSTEM',
sag: [[134, 152, 26], [138, 196, 22]],
cor: [[98, 152, 23], [158, 152, 23], [128, 198, 20]],
axi: [[104, 134, 24], [152, 134, 24]]
},
{
hex: '#C084FC', label: 'fMRI // dACC + INSULA + HIPPOCAMPUS',
sag: [[112, 96, 30], [138, 146, 22]],
cor: [[128, 96, 25], [76, 132, 22], [180, 132, 22]],
axi: [[128, 94, 26], [78, 128, 22], [178, 128, 22]]
},
{
hex: '#FBBF24', label: 'fMRI // VENTRAL STRIATUM + VTA',
sag: [[102, 132, 27], [132, 166, 20]],
cor: [[112, 136, 24], [144, 136, 24]],
axi: [[112, 108, 25], [144, 108, 25]]
},
{
hex: '#34D399', label: 'fMRI // vmPFC + SOCIAL TPJ',
sag: [[74, 124, 32], [172, 106, 26]],
cor: [[116, 122, 26], [140, 122, 26], [72, 110, 24], [184, 110, 24]],
axi: [[128, 66, 30], [72, 156, 25], [184, 156, 25]]
},
{
hex: '#38BDF8', label: 'fMRI // dlPFC + VISUAL + CEREBELLUM',
sag: [[82, 86, 30], [194, 122, 28], [178, 174, 28]],
cor: [[86, 86, 26], [170, 86, 26], [102, 184, 24], [154, 184, 24]],
axi: [[92, 74, 26], [164, 74, 26], [128, 192, 32]]
}
];
function drawCorticalFoldPath(g, cx, cy, rx, ry, seed, freq1, amp1, freq2, amp2, steps) {
g.beginPath();
for (let i = 0; i <= steps; i++) {
const a = (i / steps) * Math.PI * 2;
const fold = 1.0 + Math.sin(a * freq1 + seed) * amp1 + Math.cos(a * freq2 - seed * 1.7) * amp2 + Math.sin(a * 17 + seed * 0.6) * (amp2 * 0.42);
const x = cx + Math.cos(a) * rx * fold;
const y = cy + Math.sin(a) * ry * fold;
if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
}
g.closePath();
}
function drawMriSliceCanvas(cv, viewType, stageIdx) {
const g = cv.getContext('2d');
const S = cv.width || 256;
g.save();
g.setTransform(1, 0, 0, 1, 0, 0);
g.clearRect(0, 0, S, S);
g.scale(S / 256, S / 256);
g.fillStyle = 'rgba(3, 7, 14, 0.90)';
g.fillRect(0, 0, 256, 256);
const sp = MRI_HOTSPOT_MAP[stageIdx] || MRI_HOTSPOT_MAP[0];
g.strokeStyle = 'rgba(148, 163, 184, 0.34)';
g.lineWidth = 1.2;
g.strokeRect(5, 5, 246, 246);
g.fillStyle = 'rgba(148, 163, 184, 0.45)';
for (let tk = 24; tk <= 232; tk += 20) {
g.fillRect(tk, 5, 0.8, 4); g.fillRect(tk, 247, 0.8, 4);
g.fillRect(5, tk, 4, 0.8); g.fillRect(247, tk, 4, 0.8);
}
g.save();
if (viewType === 'sag') {
g.strokeStyle = 'rgba(148, 163, 184, 0.28)';
g.lineWidth = 3.2;
g.beginPath(); g.ellipse(126, 114, 91, 70, -0.08, Math.PI * 0.82, Math.PI * 2.15); g.stroke();
g.strokeStyle = 'rgba(15, 23, 42, 0.95)';
g.lineWidth = 2.0;
g.beginPath(); g.ellipse(126, 114, 88, 67, -0.08, Math.PI * 0.82, Math.PI * 2.15); g.stroke();
g.fillStyle = 'rgba(203, 213, 225, 0.22)';
drawCorticalFoldPath(g, 126, 108, 82, 59, 0.4, 9, 0.045, 13, 0.028, 96);
g.fill();
const gmGrad = g.createRadialGradient(120, 104, 18, 126, 108, 82);
gmGrad.addColorStop(0.0, 'rgba(110, 122, 138, 0.96)');
gmGrad.addColorStop(0.72, 'rgba(162, 174, 190, 0.92)');
gmGrad.addColorStop(1.0, 'rgba(220, 228, 238, 0.86)');
g.fillStyle = gmGrad;
drawCorticalFoldPath(g, 126, 108, 79, 56, 0.4, 9, 0.046, 14, 0.030, 108);
g.fill();
g.strokeStyle = 'rgba(15, 23, 42, 0.82)';
g.lineWidth = 1.6;
g.stroke();
g.fillStyle = 'rgba(54, 64, 80, 0.92)';
drawCorticalFoldPath(g, 125, 109, 64, 42, 1.1, 7, 0.065, 12, 0.042, 84);
g.fill();
g.strokeStyle = 'rgba(10, 16, 28, 0.72)';
g.lineWidth = 1.7;
[
[[66, 118], [94, 110], [122, 98], [148, 88]],
[[104, 58], [116, 78], [126, 100]],
[[154, 68], [164, 92], [176, 114]],
[[78, 80], [100, 88], [116, 94]],
[[142, 112], [168, 122], [188, 130]]
].forEach(pts => {
g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
for (let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]);
g.stroke();
});
g.strokeStyle = 'rgba(218, 226, 236, 0.88)';
g.lineWidth = 6.5;
g.lineCap = 'round';
g.beginPath();
g.moveTo(92, 114);
g.bezierCurveTo(96, 92, 146, 92, 158, 114);
g.stroke();
g.strokeStyle = 'rgba(12, 18, 30, 0.82)';
g.lineWidth = 3.8;
g.beginPath();
g.moveTo(98, 118);
g.bezierCurveTo(106, 101, 142, 101, 150, 118);
g.stroke();
g.fillStyle = 'rgba(148, 160, 176, 0.85)';
g.beginPath(); g.ellipse(126, 126, 17, 11, -0.1, 0, Math.PI * 2); g.fill();
g.fillStyle = 'rgba(122, 136, 154, 0.88)';
g.beginPath();
g.moveTo(120, 134);
g.bezierCurveTo(116, 148, 114, 160, 122, 172);
g.lineTo(126, 206); g.lineTo(138, 206); g.lineTo(140, 166);
g.bezierCurveTo(144, 154, 140, 142, 134, 132);
g.closePath(); g.fill();
g.fillStyle = 'rgba(116, 128, 146, 0.88)';
g.beginPath(); g.ellipse(171, 164, 28, 22, 0.24, 0, Math.PI * 2); g.fill();
g.strokeStyle = 'rgba(16, 24, 40, 0.72)';
g.lineWidth = 1.25;
for (let f = -3; f <= 3; f++) {
g.beginPath();
g.moveTo(154, 162);
g.quadraticCurveTo(170, 162 + f * 5.2, 194, 164 + f * 4.4);
g.stroke();
}
g.strokeStyle = 'rgba(226, 232, 240, 0.72)';
g.lineWidth = 1.4;
g.beginPath(); g.moveTo(150, 162); g.lineTo(172, 156); g.moveTo(158, 160); g.lineTo(178, 172); g.stroke();
} else if (viewType === 'cor') {
g.strokeStyle = 'rgba(148, 163, 184, 0.28)';
g.lineWidth = 3.0;
g.beginPath(); g.ellipse(128, 118, 92, 82, 0, 0, Math.PI * 2); g.stroke();
[-1, 1].forEach(sgn => {
const cx = 128 + sgn * 36;
const gmGrad = g.createRadialGradient(cx, 112, 10, cx, 118, 56);
gmGrad.addColorStop(0.0, 'rgba(66, 78, 96, 0.96)');
gmGrad.addColorStop(0.68, 'rgba(156, 168, 186, 0.92)');
gmGrad.addColorStop(1.0, 'rgba(220, 228, 238, 0.85)');
g.fillStyle = gmGrad;
drawCorticalFoldPath(g, cx, 114, 39, 58, sgn * 0.9, 8, 0.055, 13, 0.036, 92);
g.fill();
g.strokeStyle = 'rgba(12, 18, 30, 0.84)';
g.lineWidth = 1.6;
g.stroke();
g.fillStyle = 'rgba(54, 66, 84, 0.90)';
drawCorticalFoldPath(g, cx - sgn * 2, 112, 26, 40, sgn * 1.4, 6, 0.075, 11, 0.048, 64);
g.fill();
g.strokeStyle = 'rgba(8, 14, 24, 0.86)';
g.lineWidth = 2.4;
g.beginPath();
g.moveTo(cx + sgn * 38, 116);
g.quadraticCurveTo(cx + sgn * 20, 122, cx + sgn * 16, 130);
g.stroke();
g.fillStyle = 'rgba(148, 160, 176, 0.72)';
g.beginPath(); g.ellipse(128 + sgn * 18, 124, 9, 13, -sgn * 0.22, 0, Math.PI * 2); g.fill();
});
g.fillStyle = 'rgba(4, 8, 16, 0.92)';
g.fillRect(126, 52, 4, 48);
g.fillStyle = 'rgba(220, 228, 238, 0.86)';
g.beginPath(); g.ellipse(128, 100, 22, 5.5, 0, 0, Math.PI * 2); g.fill();
g.fillStyle = 'rgba(4, 9, 18, 0.95)';
g.beginPath(); g.ellipse(115, 112, 9, 16, -0.35, 0, Math.PI * 2); g.fill();
g.beginPath(); g.ellipse(141, 112, 9, 16, 0.35, 0, Math.PI * 2); g.fill();
g.fillRect(126.5, 124, 3, 18);
g.fillStyle = 'rgba(116, 128, 146, 0.86)';
g.beginPath(); g.ellipse(104, 178, 22, 16, -0.15, 0, Math.PI * 2); g.fill();
g.beginPath(); g.ellipse(152, 178, 22, 16, 0.15, 0, Math.PI * 2); g.fill();
g.fillStyle = 'rgba(136, 148, 166, 0.88)';
g.beginPath(); if (g.roundRect) g.roundRect(117, 152, 22, 54, 8); else g.rect(117, 152, 22, 54); g.fill();
} else {
g.strokeStyle = 'rgba(148, 163, 184, 0.28)';
g.lineWidth = 3.2;
g.beginPath(); g.ellipse(128, 128, 86, 98, 0, 0, Math.PI * 2); g.stroke();
[-1, 1].forEach(sgn => {
const cx = 128 + sgn * 33;
const gmGrad = g.createRadialGradient(cx, 128, 12, cx, 128, 70);
gmGrad.addColorStop(0.0, 'rgba(64, 76, 94, 0.96)');
gmGrad.addColorStop(0.70, 'rgba(156, 168, 186, 0.92)');
gmGrad.addColorStop(1.0, 'rgba(220, 228, 238, 0.86)');
g.fillStyle = gmGrad;
drawCorticalFoldPath(g, cx, 128, 37, 74, sgn * 0.7, 10, 0.052, 15, 0.032, 104);
g.fill();
g.strokeStyle = 'rgba(10, 16, 28, 0.84)';
g.lineWidth = 1.6;
g.stroke();
g.fillStyle = 'rgba(54, 66, 84, 0.92)';
drawCorticalFoldPath(g, cx - sgn * 2, 128, 24, 54, sgn * 1.6, 8, 0.070, 12, 0.044, 72);
g.fill();
g.fillStyle = 'rgba(148, 162, 180, 0.78)';
g.beginPath(); g.ellipse(128 + sgn * 16, 134, 8, 14, -sgn * 0.12, 0, Math.PI * 2); g.fill();
g.strokeStyle = 'rgba(220, 228, 238, 0.45)';
g.lineWidth = 2.0;
g.beginPath();
g.moveTo(128 + sgn * 10, 112);
g.lineTo(128 + sgn * 21, 128);
g.lineTo(128 + sgn * 12, 144);
g.stroke();
});
g.fillStyle = 'rgba(4, 8, 16, 0.94)';
g.fillRect(126.5, 50, 3, 154);
g.fillStyle = 'rgba(5, 10, 20, 0.96)';
[-1, 1].forEach(sgn => {
g.beginPath(); g.ellipse(128 + sgn * 12, 102, 6, 17, sgn * 0.34, 0, Math.PI * 2); g.fill();
g.beginPath(); g.ellipse(128 + sgn * 15, 154, 7, 19, -sgn * 0.28, 0, Math.PI * 2); g.fill();
});
g.strokeStyle = 'rgba(218, 226, 236, 0.72)';
g.lineWidth = 4.0;
g.beginPath(); g.moveTo(114, 92); g.quadraticCurveTo(128, 86, 142, 92); g.stroke();
g.beginPath(); g.moveTo(112, 160); g.quadraticCurveTo(128, 168, 144, 160); g.stroke();
}
g.restore();
g.fillStyle = 'rgba(226, 232, 240, 0.045)';
for (let n = 0; n < 240; n++) {
const nx = ((n * 73 + stageIdx * 31) % 210) + 23;
const ny = ((n * 41 + stageIdx * 17) % 190) + 33;
g.fillRect(nx, ny, 1.2, 1.2);
}
const spots = sp[viewType] || [];
spots.forEach(([hx, hy, hr], idx) => {
const rg = g.createRadialGradient(hx, hy, 1, hx, hy, hr * 1.15);
rg.addColorStop(0.0, 'rgba(255,255,255,0.92)');
rg.addColorStop(0.32, sp.hex + 'CC');
rg.addColorStop(0.75, sp.hex + '44');
rg.addColorStop(1.0, 'rgba(0,0,0,0)');
g.fillStyle = rg;
g.beginPath(); g.arc(hx, hy, hr * 1.15, 0, Math.PI * 2); g.fill();
if (idx === 0) {
g.strokeStyle = sp.hex + '77';
g.lineWidth = 0.85;
g.setLineDash([3, 3]);
g.beginPath(); g.moveTo(hx, 16); g.lineTo(hx, 240); g.moveTo(16, hy); g.lineTo(240, hy); g.stroke();
g.setLineDash([]);
}
});
const viewTitle = viewType === 'sag' ? 'SAGITTAL T1/T2·fMRI' : (viewType === 'cor' ? 'CORONAL T1/T2·fMRI' : 'AXIAL T1/T2·fMRI');
g.font = 'bold 9.5px monospace';
g.fillStyle = sp.hex;
g.fillText(viewTitle, 11, 20);
g.font = '8px monospace';
g.fillStyle = 'rgba(226, 232, 240, 0.72)';
g.fillText('3.0T BOLD · STAGE 0' + (stageIdx + 1), 11, 242);
g.fillStyle = 'rgba(148, 163, 184, 0.75)';
if (viewType === 'sag') { g.fillText('S', 124, 34); g.fillText('A', 12, 130); g.fillText('P', 238, 130); }
else if (viewType === 'cor') { g.fillText('S', 124, 34); g.fillText('R', 12, 130); g.fillText('L', 238, 130); }
else { g.fillText('A', 124, 34); g.fillText('R', 12, 130); g.fillText('L', 238, 130); g.fillText('P', 124, 232); }
g.restore();
}
const mriSliceSpecs = [
{ view: 'sag', y: 1.05, z: 0.12, rotX: 0.04, rotY: 0.10 },
{ view: 'cor', y: -0.18, z: 0.0, rotX: 0.0, rotY: 0.05 },
{ view: 'axi', y: -1.40, z: 0.12, rotX: -0.06, rotY: 0.10 }
];
const mriPlates = mriSliceSpecs.map(ms => {
const cv = document.createElement('canvas');
cv.width = 512; cv.height = 512;
drawMriSliceCanvas(cv, ms.view, 0);
const tex = new THREE.CanvasTexture(cv);
const mat = new THREE.MeshBasicMaterial({
map: tex, transparent: true, opacity: 0.84, side: THREE.DoubleSide, depthWrite: false
});
const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), mat);
plate.position.set(0, ms.y, ms.z);
plate.rotation.set(ms.rotX, ms.rotY, 0);
const rimMat = new THREE.LineBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.62 });
const rim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.20, 1.20)), rimMat);
plate.add(rim);
mriSideGalleryGroup.add(plate);
return { cv, tex, mat, plate, rimMat, view: ms.view };
});
const brainMriSweepPlaneMat = new THREE.MeshBasicMaterial({
color: 0xfb7185, transparent: true, opacity: 0.09, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
});
const brainMriSweepPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.2), brainMriSweepPlaneMat);
brainAssembly.add(brainMriSweepPlane);
const mriTetherGeo = new THREE.BufferGeometry();
mriTetherGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 3), 3));
const mriTetherMat = new THREE.LineBasicMaterial({
color: 0xfb7185, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
});
w3.add(new THREE.LineSegments(mriTetherGeo, mriTetherMat));
let lastMriRenderedStage = -1;
document.querySelectorAll('.beh-stage-pill').forEach(btn => {
btn.addEventListener('click', e => {
e.stopPropagation();
const idx = Math.max(0, Math.min(4, parseInt(btn.getAttribute('data-emo-idx') || '0', 10) || 0));
if (activePlaneIdx === 4 && PLANES[4]) {
planeElapsed = ((idx + 0.12) / 5.0) * PLANES[4].duration;
}
});
});
const w4 = new THREE.Group();
w4.visible = false;
scene.add(w4);
worldGroups.push(w4);
const w4KeySpot = new THREE.PointLight(0xfff4e0, 1.55, 36); w4KeySpot.decay = 0;
w4KeySpot.position.set(5.5, 8.5, -4.0);
w4.add(w4KeySpot);
const w4CryoFill = new THREE.PointLight(0x67e8f9, 1.25, 34); w4CryoFill.decay = 0;
w4CryoFill.position.set(-6.5, 3.0, -5.5);
w4.add(w4CryoFill);
function buildPbrStudioEnvCube() {
const faces = [
{ top: '#1c2b3d', mid: '#0d1522', bot: '#05080f', spot: 'rgba(255, 232, 185, 0.85)', sx: 88, sy: 42 },
{ top: '#142d38', mid: '#0a1620', bot: '#04070d', spot: 'rgba(110, 235, 255, 0.82)', sx: 40, sy: 48 },
{ top: '#f8fafc', mid: '#64748b', bot: '#0f172a', spot: 'rgba(255, 250, 240, 0.98)', sx: 64, sy: 64 },
{ top: '#09101d', mid: '#050912', bot: '#020408', spot: 'rgba(56, 189, 248, 0.25)', sx: 64, sy: 64 },
{ top: '#1e293b', mid: '#0f172a', bot: '#050811', spot: 'rgba(248, 196, 113, 0.72)', sx: 64, sy: 34 },
{ top: '#162436', mid: '#0b1320', bot: '#04070e', spot: 'rgba(94, 252, 232, 0.55)', sx: 64, sy: 44 }
];
const canvases = faces.map(f => {
const cv = document.createElement('canvas');
cv.width = 128; cv.height = 128;
const g = cv.getContext('2d');
const lg = g.createLinearGradient(0, 0, 0, 128);
lg.addColorStop(0.0, f.top);
lg.addColorStop(0.52, f.mid);
lg.addColorStop(1.0, f.bot);
g.fillStyle = lg;
g.fillRect(0, 0, 128, 128);
const rg = g.createRadialGradient(f.sx, f.sy, 2, f.sx, f.sy, 54);
rg.addColorStop(0.0, f.spot);
rg.addColorStop(1.0, 'rgba(0,0,0,0)');
g.fillStyle = rg;
g.fillRect(0, 0, 128, 128);
return cv;
});
const cube = new THREE.CubeTexture(canvases);
cube.needsUpdate = true;
return cube;
}
var pbrStudioEnv = (typeof pmremEnvTex !== 'undefined' && pmremEnvTex) ? pmremEnvTex : buildPbrStudioEnvCube();
function buildPbrOrganicMicroTex(contrast, ribStripes) {
const cv = document.createElement('canvas');
cv.width = 256; cv.height = 256;
const g = cv.getContext('2d');
g.fillStyle = '#808080';
g.fillRect(0, 0, 256, 256);
for (let i = 0; i < 1600; i++) {
const x = (i * 73) % 256;
const y = (i * 137) % 256;
const rad = 2 + (i % 7) * 1.8;
const lum = Math.round(128 + ((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * contrast)));
const rg = g.createRadialGradient(x, y, 0, x, y, rad);
rg.addColorStop(0, `rgb(${lum},${lum},${lum})`);
rg.addColorStop(1, 'rgba(128,128,128,0)');
g.fillStyle = rg;
g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
}
if (ribStripes) {
for (let y = 0; y < 256; y += 16) {
g.fillStyle = 'rgba(215, 215, 215, 0.20)';
g.fillRect(0, y, 256, 5);
g.fillStyle = 'rgba(45, 45, 45, 0.20)';
g.fillRect(0, y + 8, 256, 4);
}
}
const tex = new THREE.CanvasTexture(cv);
tex.wrapS = THREE.RepeatWrapping;
tex.wrapT = THREE.RepeatWrapping;
tex.repeat.set(3, 3);
tex.needsUpdate = true;
return tex;
}
const pbrAtomMicroTex = buildPbrOrganicMicroTex(11, false);
const pbrBackboneTex = buildPbrOrganicMicroTex(14, true);
pbrBackboneTex.repeat.set(2, 18);
const dnaTowerGroup = new THREE.Group();
dnaTowerGroup.position.set(0.0, 0.0, -7.2);
w4.add(dnaTowerGroup);
const DNA_BP_COUNT = 58;
const DNA_Y_BOTTOM = -10.8;
const DNA_RISE_PER_BP = 0.36;
const DNA_HELIX_RAD = 1.62;
const DNA_TWIST_PER_BP = 0.58;
const DNA_MINOR_GROOVE_OFFSET = 2.24;
const strandAPts = [];
const strandBPts = [];
for (let s = 0; s <= DNA_BP_COUNT * 3; s++) {
const bpFloat = s / 3.0;
const y = DNA_Y_BOTTOM + bpFloat * DNA_RISE_PER_BP;
const a1 = bpFloat * DNA_TWIST_PER_BP;
const a2 = a1 + DNA_MINOR_GROOVE_OFFSET;
strandAPts.push(new THREE.Vector3(Math.cos(a1) * DNA_HELIX_RAD, y, Math.sin(a1) * DNA_HELIX_RAD));
strandBPts.push(new THREE.Vector3(Math.cos(a2) * DNA_HELIX_RAD, y, Math.sin(a2) * DNA_HELIX_RAD));
}
const pbrStrandAMat = new THREE.MeshPhysicalMaterial({
color: 0xd99b52, emissive: 0x1c0f04, roughness: 0.26, metalness: 0.42,
clearcoat: 0.92, clearcoatRoughness: 0.14, bumpMap: pbrBackboneTex, bumpScale: 0.032,
envMap: pbrStudioEnv, envMapIntensity: 1.35
});
const pbrStrandBMat = new THREE.MeshPhysicalMaterial({
color: 0x7dd3fc, emissive: 0x071926, roughness: 0.24, metalness: 0.38,
clearcoat: 0.94, clearcoatRoughness: 0.12, bumpMap: pbrBackboneTex, bumpScale: 0.032,
envMap: pbrStudioEnv, envMapIntensity: 1.35
});
dnaTowerGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandAPts), 180, 0.175, 14, false), pbrStrandAMat));
dnaTowerGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandBPts), 180, 0.175, 14, false), pbrStrandBMat));
const phosphateMat = new THREE.MeshPhysicalMaterial({
color: 0xf59e0b, emissive: 0x241203, roughness: 0.20, metalness: 0.55,
clearcoat: 1.0, clearcoatRoughness: 0.08, bumpMap: pbrAtomMicroTex, bumpScale: 0.02,
envMap: pbrStudioEnv, envMapIntensity: 1.45
});
const baseAdenineMat = new THREE.MeshPhysicalMaterial({
color: 0x38bdf8, emissive: 0x061a2c, roughness: 0.28, metalness: 0.18,
clearcoat: 0.85, bumpMap: pbrAtomMicroTex, bumpScale: 0.018, envMap: pbrStudioEnv, envMapIntensity: 1.2
});
const baseThymineMat = new THREE.MeshPhysicalMaterial({
color: 0xfbbf24, emissive: 0x241604, roughness: 0.28, metalness: 0.18,
clearcoat: 0.85, bumpMap: pbrAtomMicroTex, bumpScale: 0.018, envMap: pbrStudioEnv, envMapIntensity: 1.2
});
const baseGuanineMat = new THREE.MeshPhysicalMaterial({
color: 0x34d399, emissive: 0x052016, roughness: 0.28, metalness: 0.18,
clearcoat: 0.85, bumpMap: pbrAtomMicroTex, bumpScale: 0.018, envMap: pbrStudioEnv, envMapIntensity: 1.2
});
const baseCytosineMat = new THREE.MeshPhysicalMaterial({
color: 0xf472b6, emissive: 0x260818, roughness: 0.28, metalness: 0.18,
clearcoat: 0.85, bumpMap: pbrAtomMicroTex, bumpScale: 0.018, envMap: pbrStudioEnv, envMapIntensity: 1.2
});
const hBondCollarMat = new THREE.MeshPhysicalMaterial({
color: 0xf8fafc, emissive: 0x334155, roughness: 0.15, metalness: 0.1,
transparent: true, opacity: 0.82, clearcoat: 1.0, envMap: pbrStudioEnv
});
const phosSphereGeo = new THREE.SphereGeometry(0.235, 18, 14);
const hBondGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 10);
const yUpVec = new THREE.Vector3(0, 1, 0);
for (let i = 0; i < DNA_BP_COUNT; i++) {
const y = DNA_Y_BOTTOM + i * DNA_RISE_PER_BP;
const a1 = i * DNA_TWIST_PER_BP;
const a2 = a1 + DNA_MINOR_GROOVE_OFFSET;
const pA = new THREE.Vector3(Math.cos(a1) * DNA_HELIX_RAD, y, Math.sin(a1) * DNA_HELIX_RAD);
const pB = new THREE.Vector3(Math.cos(a2) * DNA_HELIX_RAD, y, Math.sin(a2) * DNA_HELIX_RAD);
const phA = new THREE.Mesh(phosSphereGeo, phosphateMat); phA.position.copy(pA);
const phB = new THREE.Mesh(phosSphereGeo, phosphateMat); phB.position.copy(pB);
dnaTowerGroup.add(phA); dnaTowerGroup.add(phB);
const mid = pA.clone().add(pB).multiplyScalar(0.5);
const chord = pB.clone().sub(pA);
const totalSpan = chord.length();
const dirUnit = chord.clone().normalize();
const halfLen = Math.max(0.2, (totalSpan - 0.34) * 0.5);
const isGC = (i % 3 === 0 || i % 5 === 0);
const baseCylL = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, halfLen, 12), isGC ? baseGuanineMat : baseAdenineMat);
baseCylL.position.copy(pA).lerp(mid, 0.46);
baseCylL.quaternion.setFromUnitVectors(yUpVec, dirUnit);
const baseCylR = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, halfLen, 12), isGC ? baseCytosineMat : baseThymineMat);
baseCylR.position.copy(pB).lerp(mid, 0.46);
baseCylR.quaternion.setFromUnitVectors(yUpVec, dirUnit);
const hBond = new THREE.Mesh(hBondGeo, hBondCollarMat);
hBond.position.copy(mid);
hBond.quaternion.setFromUnitVectors(yUpVec, dirUnit);
dnaTowerGroup.add(baseCylL); dnaTowerGroup.add(baseCylR); dnaTowerGroup.add(hBond);
}
const molecularStageGroup = new THREE.Group();
molecularStageGroup.position.set(0, 6.4, -10.2);
w4.add(molecularStageGroup);
function buildRealisticPbrIsomer(isClosedRingTHC) {
const mol = new THREE.Group();
const rawAtoms = [
[-1.2, 0.7, 0], [-0.5, 1.1, 0], [0.2, 0.7, 0], [0.2, -0.1, 0], [-0.5, -0.5, 0], [-1.2, -0.1, 0],
[0.9, 1.1, 0.15], [1.6, 1.5, 0.2], [2.3, 1.1, 0.1], [2.3, 0.3, -0.1], [1.6, -0.1, -0.15], [0.9, 0.3, 0],
[-0.5, 1.85, 0.1],
isClosedRingTHC ? [0.9, -0.5, -0.05] : [0.75, -0.82, 0.42],
[-1.9, -0.5, 0.1], [-2.5, -0.1, 0.2], [-3.1, -0.5, 0.1], [-3.7, -0.1, 0.2], [-4.3, -0.5, 0.1],
[1.6, 2.25, 0.35],
isClosedRingTHC ? [1.55, -0.85, -0.35] : [1.85, -0.95, -0.45],
isClosedRingTHC ? [0.55, -1.1, -0.25] : [2.45, -1.35, -0.65]
];
const atoms = rawAtoms.map(p => [p[0] + 0.92, p[1] - 0.28, p[2]]);
const bonds = [
[0,1,2],[1,2,1],[2,3,2],[3,4,1],[4,5,2],[5,0,1],
[2,11,1],[11,6,1],[6,7,2],[7,8,1],[8,9,1],[9,10,1],[10,11,1],
[1,12,1], [5,14,1],[14,15,1],[15,16,1],[16,17,1],[17,18,1], [7,19,1],[10,20,1]
];
if (isClosedRingTHC) bonds.push([3, 13, 1], [13, 10, 1], [10, 21, 1]);
else bonds.push([3, 13, 1], [20, 21, 2]);
const pbrBondMat = new THREE.MeshPhysicalMaterial({
color: 0xcbd5e1, roughness: 0.24, metalness: 0.78,
clearcoat: 0.85, clearcoatRoughness: 0.15, envMap: pbrStudioEnv, envMapIntensity: 1.4
});
const keyPyranBondMat = new THREE.MeshPhysicalMaterial({
color: isClosedRingTHC ? 0xf59e0b : 0x34d399,
emissive: isClosedRingTHC ? 0x3b1d04 : 0x062c1b,
roughness: 0.18, metalness: 0.55, clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.5
});
bonds.forEach(([i, j, order]) => {
const vA = new THREE.Vector3(...atoms[i]);
const vB = new THREE.Vector3(...atoms[j]);
const dir = new THREE.Vector3().subVectors(vB, vA);
const len = dir.length();
const unit = dir.clone().normalize();
const mid = vA.clone().add(vB).multiplyScalar(0.5);
const isKeyBond = (i === 13 || j === 13 || (i === 20 && j === 21));
const bMat = isKeyBond ? keyPyranBondMat : pbrBondMat;
if (order === 2) {
const perp = new THREE.Vector3(-unit.y, unit.x, 0.2).normalize().multiplyScalar(0.052);
[-1, 1].forEach(s => {
const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, len, 14), bMat);
cyl.position.copy(mid).addScaledVector(perp, s);
cyl.quaternion.setFromUnitVectors(yUpVec, unit);
mol.add(cyl);
});
} else {
const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, len, 14), bMat);
cyl.position.copy(mid);
cyl.quaternion.setFromUnitVectors(yUpVec, unit);
mol.add(cyl);
}
});
const pbrCarbonMat = new THREE.MeshPhysicalMaterial({
color: 0x334155, roughness: 0.22, metalness: 0.35, clearcoat: 0.96, clearcoatRoughness: 0.10,
bumpMap: pbrAtomMicroTex, bumpScale: 0.016, envMap: pbrStudioEnv, envMapIntensity: 1.55
});
const pbrOxygenMat = new THREE.MeshPhysicalMaterial({
color: 0xe11d48, emissive: 0x2b0510, roughness: 0.12, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.06,
bumpMap: pbrAtomMicroTex, bumpScale: 0.012, envMap: pbrStudioEnv, envMapIntensity: 1.65
});
const pbrHydrogenMat = new THREE.MeshPhysicalMaterial({
color: 0xf1f5f9, roughness: 0.20, metalness: 0.08, clearcoat: 0.92, envMap: pbrStudioEnv, envMapIntensity: 1.35
});
const vdwShellMat = new THREE.MeshPhysicalMaterial({
color: isClosedRingTHC ? 0xfbbf24 : 0x38bdf8, roughness: 0.15, metalness: 0.05,
transparent: true, opacity: 0.11, clearcoat: 1.0, depthWrite: false, envMap: pbrStudioEnv, envMapIntensity: 1.1
});
const cSphere = new THREE.SphereGeometry(0.195, 28, 22);
const oSphere = new THREE.SphereGeometry(0.245, 30, 24);
const hSphere = new THREE.SphereGeometry(0.125, 20, 16);
const vdwSphere = new THREE.SphereGeometry(0.56, 22, 18);
atoms.forEach((p, idx) => {
const isO = (idx === 12 || idx === 13);
const mesh = new THREE.Mesh(isO ? oSphere : cSphere, isO ? pbrOxygenMat : pbrCarbonMat);
mesh.position.set(...p);
mol.add(mesh);
if (idx === 12 || (!isClosedRingTHC && idx === 13)) {
const hMesh = new THREE.Mesh(hSphere, pbrHydrogenMat);
hMesh.position.set(p[0] + 0.24, p[1] + (idx === 12 ? 0.22 : -0.22), p[2] + 0.14);
mol.add(hMesh);
}
});
return mol;
}
const thcMol = buildRealisticPbrIsomer(true);
thcMol.position.set(-2.95, 1.55, 1.1);
thcMol.scale.setScalar(0.74);
molecularStageGroup.add(thcMol);
const cbdMol = buildRealisticPbrIsomer(false);
cbdMol.position.set(0.0, 0.45, 0.4);
cbdMol.scale.setScalar(0.95);
cbdMol.visible = false;
molecularStageGroup.add(cbdMol);
function buildAnandamidePbrCompound() {
const mol = new THREE.Group();
const rawPts = [];
const totalBackbone = 20;
for (let i = 0; i < totalBackbone; i++) {
const u = i / (totalBackbone - 1);
const theta = -2.15 + u * 4.15;
const rad = 1.62 + ((i % 2 === 0) ? 0.14 : -0.12);
const zWag = ((i % 3) - 1) * 0.16;
rawPts.push([Math.cos(theta) * rad, Math.sin(theta) * rad * 0.88 + 0.15, zWag]);
}
const c1 = rawPts[19];
rawPts.push([c1[0] + 0.48, c1[1] + 0.42, c1[2] + 0.18]);
rawPts.push([c1[0] + 0.56, c1[1] - 0.36, c1[2] - 0.12]);
rawPts.push([c1[0] + 1.18, c1[1] - 0.22, c1[2] + 0.10]);
rawPts.push([c1[0] + 1.68, c1[1] - 0.68, c1[2] - 0.08]);
rawPts.push([c1[0] + 2.24, c1[1] - 0.46, c1[2] + 0.16]);
let cx = 0, cy = 0, cz = 0;
rawPts.forEach(p => { cx += p[0]; cy += p[1]; cz += p[2]; });
cx /= rawPts.length; cy /= rawPts.length; cz /= rawPts.length;
const atoms = rawPts.map(p => [p[0] - cx, p[1] - cy, p[2] - cz]);
const cisDoubleIdx = new Set([4, 7, 10, 13]);
const bonds = [];
for (let i = 0; i < 19; i++) {
bonds.push([i, i + 1, cisDoubleIdx.has(i) ? 2 : 1]);
}
bonds.push([19, 20, 2], [19, 21, 1], [21, 22, 1], [22, 23, 1], [23, 24, 1]);
const bondMat = new THREE.MeshPhysicalMaterial({
color: 0xcbd5e1, roughness: 0.24, metalness: 0.72, clearcoat: 0.85, envMap: pbrStudioEnv, envMapIntensity: 1.35
});
const cisBondMat = new THREE.MeshPhysicalMaterial({
color: 0x38bdf8, emissive: 0x07263b, roughness: 0.18, metalness: 0.55, clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.5
});
const carbonMat = new THREE.MeshPhysicalMaterial({
color: 0x334155, roughness: 0.22, metalness: 0.35, clearcoat: 0.95, bumpMap: pbrAtomMicroTex, bumpScale: 0.015, envMap: pbrStudioEnv, envMapIntensity: 1.5
});
const oxygenMat = new THREE.MeshPhysicalMaterial({
color: 0xe11d48, emissive: 0x2b0510, roughness: 0.12, metalness: 0.15, clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.65
});
const nitrogenMat = new THREE.MeshPhysicalMaterial({
color: 0x2563eb, emissive: 0x081a4b, roughness: 0.14, metalness: 0.20, clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.65
});
const hydrogenMat = new THREE.MeshPhysicalMaterial({
color: 0xf1f5f9, roughness: 0.20, metalness: 0.08, clearcoat: 0.92, envMap: pbrStudioEnv, envMapIntensity: 1.35
});
bonds.forEach(([i, j, order]) => {
const vA = new THREE.Vector3(...atoms[i]);
const vB = new THREE.Vector3(...atoms[j]);
const dir = new THREE.Vector3().subVectors(vB, vA);
const len = dir.length();
const unit = dir.clone().normalize();
const mid = vA.clone().add(vB).multiplyScalar(0.5);
const bMat = (order === 2 || i === 21 || j === 21) ? cisBondMat : bondMat;
if (order === 2) {
const perp = new THREE.Vector3(-unit.y, unit.x, 0.18).normalize().multiplyScalar(0.048);
[-1, 1].forEach(s => {
const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, len, 12), bMat);
cyl.position.copy(mid).addScaledVector(perp, s);
cyl.quaternion.setFromUnitVectors(yUpVec, unit);
mol.add(cyl);
});
} else {
const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, len, 12), bMat);
cyl.position.copy(mid);
cyl.quaternion.setFromUnitVectors(yUpVec, unit);
mol.add(cyl);
}
});
const cGeo = new THREE.SphereGeometry(0.18, 22, 18);
const oGeo = new THREE.SphereGeometry(0.235, 24, 20);
const nGeo = new THREE.SphereGeometry(0.225, 24, 20);
const hGeo = new THREE.SphereGeometry(0.12, 16, 14);
atoms.forEach((p, idx) => {
const isO = (idx === 20 || idx === 24);
const isN = (idx === 21);
const mesh = new THREE.Mesh(isO ? oGeo : (isN ? nGeo : cGeo), isO ? oxygenMat : (isN ? nitrogenMat : carbonMat));
mesh.position.set(...p);
mol.add(mesh);
if (isN || idx === 24) {
const hMesh = new THREE.Mesh(hGeo, hydrogenMat);
hMesh.position.set(p[0] + 0.18, p[1] + (isN ? -0.20 : 0.20), p[2] + 0.12);
mol.add(hMesh);
}
});
return mol;
}
const anandamideMol = buildAnandamidePbrCompound();
anandamideMol.position.set(0.0, 0.45, 0.4);
anandamideMol.scale.setScalar(0.95);
anandamideMol.visible = false;
molecularStageGroup.add(anandamideMol);
const bgIsomerGalleryGroup = new THREE.Group();
w4.add(bgIsomerGalleryGroup);
const bgGallerySpecs = [
[-7.2, 8.9, -15.8, 0.36, true, 0.4, 0.2],
[-5.6, 5.4, -14.6, 0.32, false, -0.3, 0.5],
[-8.4, 6.8, -17.4, 0.30, true, 0.8, -0.3],
[5.8, 9.1, -15.6, 0.35, false, -0.5, -0.2],
[7.6, 6.2, -16.4, 0.33, true, 0.3, 0.6],
[-2.8, 9.6, -17.8, 0.28, false, 0.6, 0.1],
[2.9, 9.5, -17.6, 0.29, true, -0.7, 0.3],
[0.0, 4.8, -16.8, 0.30, false, 0.2, -0.4]
];
const bgGalleryMols = bgGallerySpecs.map(([bx, by, bz, bSc, isClosed, rx, ry], idx) => {
const bm = (idx === 7) ? buildAnandamidePbrCompound() : buildRealisticPbrIsomer(isClosed);
bm.position.set(bx, by, bz);
bm.scale.setScalar(bSc);
bm.rotation.set(rx, ry, idx * 0.4);
bgIsomerGalleryGroup.add(bm);
return { mol: bm, baseY: by, rx, ry, phase: idx * 0.85 };
});
const thcKeywayActionGroup = new THREE.Group();
thcKeywayActionGroup.visible = false;
molecularStageGroup.add(thcKeywayActionGroup);
const keywayOuterRing = new THREE.Mesh(
new THREE.TorusGeometry(1.72, 0.032, 12, 64),
new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
);
const keywayInnerLock = new THREE.Mesh(
new THREE.TorusGeometry(1.18, 0.025, 10, 6),
new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending })
);
thcKeywayActionGroup.add(keywayOuterRing);
thcKeywayActionGroup.add(keywayInnerLock);
const thcIgnitionWaves = [];
for (let w = 0; w < 3; w++) {
const wr = new THREE.Mesh(
new THREE.RingGeometry(1.25, 1.32, 48),
new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
thcKeywayActionGroup.add(wr);
thcIgnitionWaves.push({ mesh: wr, phase: w / 3 });
}
const cbdShieldActionGroup = new THREE.Group();
cbdShieldActionGroup.visible = false;
molecularStageGroup.add(cbdShieldActionGroup);
const cbdShieldDomeMat = new THREE.MeshPhysicalMaterial({
color: 0x34d399, emissive: 0x065f46, roughness: 0.15, metalness: 0.1,
transparent: true, opacity: 0.15, clearcoat: 1.0, wireframe: false, side: THREE.DoubleSide, depthWrite: false
});
const cbdShieldWireMat = new THREE.MeshBasicMaterial({
color: 0x6ee7b7, wireframe: true, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
});
const cbdDomeGeo = new THREE.IcosahedronGeometry(2.05, 1);
const cbdShieldDomeMesh = new THREE.Mesh(cbdDomeGeo, cbdShieldDomeMat);
cbdShieldDomeMesh.visible = false;
cbdShieldActionGroup.add(cbdShieldDomeMesh);
const cbdShieldWire = new THREE.Mesh(cbdDomeGeo, cbdShieldWireMat);
cbdShieldWire.visible = false;
cbdShieldActionGroup.add(cbdShieldWire);
const cbdDeflectParticles = [];
for (let dp = 0; dp < 14; dp++) {
const ang = (dp / 14) * Math.PI * 2;
const sp = new THREE.Sprite(new THREE.SpriteMaterial({
map: redFlare, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
}));
sp.scale.setScalar(0.36);
cbdShieldActionGroup.add(sp);
cbdDeflectParticles.push({ sprite: sp, ang, yOff: ((dp % 5) - 2) * 0.42, phase: dp / 14 });
}
const aeaSynapseActionGroup = new THREE.Group();
aeaSynapseActionGroup.visible = false;
molecularStageGroup.add(aeaSynapseActionGroup);
const synTerminalMat = new THREE.MeshPhysicalMaterial({
color: 0x38bdf8, emissive: 0x0c4a6e, roughness: 0.22, metalness: 0.25, transparent: true, opacity: 0.42, clearcoat: 1.0, depthWrite: false
});
const preSynBulb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), synTerminalMat);
preSynBulb.position.set(-2.95, 0.55, 0.45);
preSynBulb.rotation.z = -Math.PI * 0.5;
const postSynBulb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), synTerminalMat);
postSynBulb.position.set(2.95, 0.55, 0.45);
postSynBulb.rotation.z = Math.PI * 0.5;
aeaSynapseActionGroup.add(preSynBulb);
aeaSynapseActionGroup.add(postSynBulb);
const retrogradeMessengers = [];
for (let rm = 0; rm < 14; rm++) {
const mSp = new THREE.Sprite(new THREE.SpriteMaterial({
map: rm % 2 === 0 ? iceFlare : greenFlare, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
}));
mSp.scale.setScalar(0.30);
aeaSynapseActionGroup.add(mSp);
retrogradeMessengers.push({ sprite: mSp, phase: rm / 14, arcY: ((rm % 5) - 2) * 0.32 });
}
const ISOMER_COMPOUND_SPECS = [
{
css: '#FBBF24',
eyebrowEn: 'COMPOUND 01 / 04 // Δ9-THC STEREOISOMER',
eyebrowJa: '個別分子 01 / 04 // Δ9-THC（閉環立体異性体）',
roleEn: 'CLOSED PYRAN KEY', roleJa: '閉環アゴニスト鍵',
formulaEn: 'C21H30O2 · 314.46 g/mol · Closed Dihydropyran Ether (C-O-C)',
formulaJa: 'C21H30O2 · 314.46 g/mol · 閉環ジヒドロピランエーテル結合',
descEn: 'Solo inspection: one closed pyran ether bond locks Δ9-THC into a rigid planar tricyclic key that directly activates the CB1 orthosteric pocket.',
descJa: '単独構造解剖：ピラン環のエーテル結合が3環を平面に固定し、CB1受容体の中央ポケットを直接開く高親和性アゴニストの「鍵」として機能する。'
},
{
css: '#34D399',
eyebrowEn: 'COMPOUND 02 / 04 // CANNABIDIOL (CBD) ISOMER',
eyebrowJa: '個別分子 02 / 04 // カンナビジオール（CBD・開環異性体）',
roleEn: 'OPEN-RING SHIELD', roleJa: '開環アロステリック盾',
formulaEn: 'C21H30O2 · 314.46 g/mol · Cleaved Hydroxyl (-OH) + 68 deg Twist',
formulaJa: 'C21H30O2 · 314.46 g/mol · 開環ヒドロキシ基(-OH) ＋ 68度ねじれ',
descEn: 'Identical C21H30O2 atomic count, yet cleaving one bond twists the ring 68 deg out of plane, converting the molecule into a calming non-intoxicating allosteric shield.',
descJa: '原子数は同じ C21H30O2 ながら、1つの結合が開くだけで環が68度ねじれて非平面化。中央鍵穴には入らず外側から過剰刺激を和らげる「盾」へ反転する。'
},
{
css: '#38BDF8',
eyebrowEn: 'COMPOUND 03 / 04 // ANANDAMIDE (AEA · ENDOGENOUS)',
eyebrowJa: '個別分子 03 / 04 // アナンダミド（脳内内因性神経脂質）',
roleEn: 'NATIVE NEURO-LIPID', roleJa: '内因性シナプス伝達物質',
formulaEn: 'C22H37NO2 · 347.53 g/mol · 4-cis-Arachidonoyl Ethanolamide',
formulaJa: 'C22H37NO2 · 347.53 g/mol · 4シス二重結合アラキドノイル鎖',
descEn: 'The human brain’s own on-demand endocannabinoid: four cis C=C double bonds fold its 20-carbon tail into a dynamic hairpin messenger for neural balance.',
descJa: '人間の脳自身がオンデマンド合成する内因性カンナビノイド。4つのシス二重結合が炭素鎖を馬蹄形に折り曲げ、神経回路の恒常性と回復を司る。'
},
{
css: '#818CF8',
eyebrowEn: 'ACTION STAGE // 7-HELIX CB1 GPCR RECEPTOR LOCK',
eyebrowJa: '作用検証 // 7回膜貫通CB1受容体ロック＆細胞内信号',
roleEn: 'G-PROTEIN CASCADE', roleJa: '選択的ドッキング発火',
formulaEn: '7-TM Alpha-Helical Barrel · Orthosteric Lock -> Gi/o Signal',
formulaJa: '7回膜貫通αヘリックス束 · 立体選択ロック → 細胞内カスケード',
descEn: 'Selective structural gating in action: the planar closed-ring key seats cleanly inside the 7-helix receptor funnel to trigger golden intracellular cascades.',
descJa: '立体選択性の実演：平面閉環キーのみが細胞膜の7回膜貫通ファンネルへ正確に収まり、細胞内へ黄金のGタンパク質シグナル伝達を発火させる。'
},
{
css: '#F472B6',
eyebrowEn: 'TRANSITION FINALE // 2.0 nm B-DNA DOUBLE HELIX',
eyebrowJa: '最終トランジション // 2.0 nm B-DNA二重螺旋ポータル',
roleEn: 'NEXT-PLANE PORTAL', roleJa: '次次元への螺旋上昇',
formulaEn: 'Watson-Crick B-DNA · 2.0 nm Diameter · 0.34 nm Base-Pair Rise',
formulaJa: 'ワトソン・クリック型B-DNA · 直径2.0 nm · 塩基対間隔0.34 nm',
descEn: 'Appearing exclusively at the plane exit: shrinking to 2.0 nanometers to spiral up the Watson-Crick B-DNA double helix straight into Plane 07.',
descJa: '次章へ移行する最終局面にのみ出現：2.0ナノメートルへ縮小し、生命設計図B-DNA二重螺旋を駆け上がって第7章の都市ハイウェイへと突き抜ける。'
}
];
let lastIsomerHudKey = '';
function updateIsomerCompoundHud(stageIdx) {
const key = stageIdx + ':' + lang;
if (key === lastIsomerHudKey) return;
lastIsomerHudKey = key;
const sp = ISOMER_COMPOUND_SPECS[stageIdx] || ISOMER_COMPOUND_SPECS[0];
const isJa = lang === 'ja';
const hud = document.getElementById('isomerCompoundHud');
const eye = document.getElementById('ichStageEyebrow');
const role = document.getElementById('ichRoleBadge');
const form = document.getElementById('ichFormulaLine');
const desc = document.getElementById('ichCompoundDesc');
if (hud) hud.style.borderColor = sp.css + '66';
if (eye) { eye.textContent = isJa ? sp.eyebrowJa : sp.eyebrowEn; eye.style.color = sp.css; }
if (role) { role.textContent = isJa ? sp.roleJa : sp.roleEn; role.style.borderColor = sp.css + '80'; role.style.color = sp.css; }
if (form) form.textContent = isJa ? sp.formulaJa : sp.formulaEn;
if (desc) desc.textContent = isJa ? sp.descJa : sp.descEn;
const pillsJa = ['01·Δ9-THC', '02·CBD', '03·アナンダミド', '04·受容体作用', '05·DNA移行'];
const pillsEn = ['01·Δ9-THC', '02·CBD', '03·ANANDAMIDE', '04·CB1 LOCK', '05·DNA EXIT'];
document.querySelectorAll('.ich-stage-pill').forEach((b, idx) => {
b.classList.toggle('active', idx === stageIdx);
const lbl = document.getElementById('ichPill' + idx);
if (lbl) lbl.textContent = (isJa ? pillsJa : pillsEn)[idx];
});
}
document.querySelectorAll('.ich-stage-pill').forEach(btn => {
btn.addEventListener('click', e => {
e.stopPropagation();
const idx = Math.max(0, Math.min(4, parseInt(btn.getAttribute('data-comp-idx') || '0', 10) || 0));
const starts = [0.04, 0.26, 0.48, 0.69, 0.87];
if (activePlaneIdx === 5 && PLANES[5]) {
planeElapsed = starts[idx] * PLANES[5].duration;
spotlightReadingHold = false;
}
});
});
const gpcrGroup = new THREE.Group();
gpcrGroup.position.set(0, -0.15, 0.0);
const gpcrProteinMat = new THREE.MeshPhysicalMaterial({
color: 0x818cf8, emissive: 0x111336, roughness: 0.30, metalness: 0.22,
clearcoat: 0.88, clearcoatRoughness: 0.18, bumpMap: pbrAtomMicroTex, bumpScale: 0.028,
envMap: pbrStudioEnv, envMapIntensity: 1.35
});
const gpcrLoopMat = new THREE.MeshPhysicalMaterial({
color: 0xcbd5e1, roughness: 0.35, metalness: 0.25, clearcoat: 0.7, envMap: pbrStudioEnv
});
const helixTopPts = [];
for (let h = 0; h < 7; h++) {
const ang = (h / 7) * Math.PI * 2, hPts = [];
for (let k = 0; k <= 40; k++) {
const ty = (k / 40) * 2.5 - 1.25;
const rad = 0.78 + Math.sin((k / 40) * Math.PI) * 0.08;
hPts.push(new THREE.Vector3(
Math.cos(ang + k * 0.03) * rad + Math.cos(k * 0.65) * 0.14,
ty,
Math.sin(ang + k * 0.03) * rad + Math.sin(k * 0.65) * 0.14
));
}
helixTopPts.push(hPts[hPts.length - 1]);
gpcrGroup.add(new THREE.Mesh(
new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hPts), 44, 0.135, 12, false),
gpcrProteinMat
));
}
for (let h = 0; h < 6; h++) {
const p1 = helixTopPts[h], p2 = helixTopPts[h + 1];
const arch = p1.clone().add(p2).multiplyScalar(0.5);
arch.y += 0.26;
gpcrGroup.add(new THREE.Mesh(
new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p1, arch, p2]), 16, 0.045, 8, false),
gpcrLoopMat
));
}
molecularStageGroup.add(gpcrGroup);
const lipidBilayerGroup = new THREE.Group();
lipidBilayerGroup.position.set(0, -0.55, 0.0);
const lipidHeadMat = new THREE.MeshPhysicalMaterial({
color: 0x38bdf8, emissive: 0x061c28, roughness: 0.24, metalness: 0.18,
clearcoat: 0.95, clearcoatRoughness: 0.10, bumpMap: pbrAtomMicroTex, bumpScale: 0.015,
envMap: pbrStudioEnv, envMapIntensity: 1.35
});
const lipidTailMat = new THREE.MeshStandardMaterial({
color: 0xd4a373, roughness: 0.52, metalness: 0.12, envMap: pbrStudioEnv, envMapIntensity: 0.75
});
const lipidHeadGeo = new THREE.SphereGeometry(0.165, 16, 12);
const lipidTailGeo = new THREE.CylinderGeometry(0.026, 0.022, 0.48, 7);
for (let gx = -5; gx <= 5; gx++) {
for (let gz = -2; gz <= 2; gz++) {
const lx = gx * 0.88 + (gz % 2) * 0.22;
const lz = gz * 0.88;
if (Math.hypot(lx, lz) < 1.72) continue;
const waveY = Math.sin(lx * 0.6 + lz * 0.5) * 0.06;
const topH = new THREE.Mesh(lipidHeadGeo, lipidHeadMat); topH.position.set(lx, 0.58 + waveY, lz);
const botH = new THREE.Mesh(lipidHeadGeo, lipidHeadMat); botH.position.set(lx, -0.58 + waveY, lz);
lipidBilayerGroup.add(topH); lipidBilayerGroup.add(botH);
[-0.055, 0.055].forEach((ox, tIdx) => {
const tTop = new THREE.Mesh(lipidTailGeo, lipidTailMat);
tTop.position.set(lx + ox, 0.28 + waveY, lz);
tTop.rotation.z = (tIdx === 0 ? 0.09 : -0.09);
const tBot = new THREE.Mesh(lipidTailGeo, lipidTailMat);
tBot.position.set(lx + ox, -0.28 + waveY, lz);
tBot.rotation.z = (tIdx === 0 ? -0.09 : 0.09);
lipidBilayerGroup.add(tTop); lipidBilayerGroup.add(tBot);
});
}
}
molecularStageGroup.add(lipidBilayerGroup);
const eCloudGeo = new THREE.BufferGeometry();
const eCloudP = new Float32Array(650 * 3);
for (let i = 0; i < 650; i++) {
eCloudP[i * 3] = (Math.random() - 0.5) * 15.0;
eCloudP[i * 3 + 1] = -5.5 + Math.random() * 17.5;
eCloudP[i * 3 + 2] = -2.0 - Math.random() * 14.0;
}
eCloudGeo.setAttribute('position', new THREE.BufferAttribute(eCloudP, 3));
const electronCloud = new THREE.Points(eCloudGeo, new THREE.PointsMaterial({
color: 0xbae6fd, size: 0.052, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false
}));
w4.add(electronCloud);
const isomerScanRingMat = new THREE.MeshBasicMaterial({
color: 0xf8c471, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
});
const isomerScanRingL = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.41, 40), isomerScanRingMat);
const isomerScanRingR = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.41, 40), isomerScanRingMat);
molecularStageGroup.add(isomerScanRingL);
molecularStageGroup.add(isomerScanRingR);
const orthostericLockRingMat = new THREE.MeshBasicMaterial({
color: 0xf8c471, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
});
const orthostericLockRing = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.78, 48), orthostericLockRingMat);
orthostericLockRing.rotation.x = Math.PI * 0.5;
orthostericLockRing.position.set(0, 1.15, 0);
gpcrGroup.add(orthostericLockRing);
const allostericPocketMat = new THREE.MeshBasicMaterial({
color: 0x34d399, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
});
const allostericPocketRing = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.46, 36), allostericPocketMat);
allostericPocketRing.rotation.y = Math.PI * 0.38;
allostericPocketRing.position.set(1.08, 0.22, 0.32);
gpcrGroup.add(allostericPocketRing);
const CASCADE_N = 42;
const gpcrCascadeList = [];
const gpcrCascadeGroup = new THREE.Group();
molecularStageGroup.add(gpcrCascadeGroup);
for (let c = 0; c < CASCADE_N; c++) {
const sp = new THREE.Sprite(new THREE.SpriteMaterial({
map: c % 3 === 0 ? iceFlare : goldFlare,
transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
}));
sp.scale.setScalar(0.28 + (c % 3) * 0.12);
gpcrCascadeGroup.add(sp);
gpcrCascadeList.push({
sprite: sp, phase: c / CASCADE_N, ang: c * 2.39996,
spread: 0.40 + (c % 6) * 0.32, speed: 0.42 + (c % 4) * 0.14
});
}
registerPin(5, -2.6, 7.8, -8.8, 'Δ9-THC vs CBD (C₂₁H₃₀O₂) // PBR立体異性体', 'ピラン環1つの開閉で受容体ロックが反転', 'PBR STEREOISOMERS (C₂₁H₃₀O₂)', 'One closed pyran ring separates key from modulator');
registerPin(5, 0.0, 7.5, -9.6, 'CRYO-EM GPCR LOCK & SILICON // 1ビット境界', '受容体結合幾何学からHID→Windows境界監査へ', 'GPCR POCKET LOCK & KERNEL BOUNDARIES', 'Single-bond & single-bit hardware/OS precision');
registerPin(5, 0.0, 3.2, -6.8, 'FINALE: B-DNA DOUBLE HELIX // 2.0nm螺旋上昇', '細胞内シグナルが到達した核内DNA二重螺旋を上昇', 'FINALE: 2.0 nm B-DNA HELIX ASCENT', 'Climbing Watson-Crick base-pair rungs inside the nucleus');
const w5 = new THREE.Group();
w5.visible = false;
scene.add(w5);
worldGroups.push(w5);
const w5CityHemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b18, 0.85);
w5.add(w5CityHemi);
const w5PlazaWarmLight = new THREE.PointLight(0xffcf87, 1.45, 38); w5PlazaWarmLight.decay = 0;
w5PlazaWarmLight.position.set(1.5, 4.5, -10.5);
w5.add(w5PlazaWarmLight);
const w5ViaductRimLight = new THREE.PointLight(0x67e8f9, 1.15, 46); w5ViaductRimLight.decay = 0;
w5ViaductRimLight.position.set(6.5, 8.5, -16.5);
w5.add(w5ViaductRimLight);
const w5TwilightMat = new THREE.ShaderMaterial({
uniforms: { uTime: uTime },
side: THREE.BackSide,
depthWrite: false,
vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
fragmentShader: `
          precision highp float;
          uniform float uTime;
          varying vec3 vWorldPos;
          void main() {
            vec3 d = normalize(vWorldPos);
            float h = clamp(d.y * 1.45 + 0.14, 0.0, 1.0);
            vec3 zenith  = vec3(0.015, 0.025, 0.065);
            vec3 midSky  = vec3(0.055, 0.085, 0.175);
            vec3 horizon = vec3(0.32, 0.18, 0.12);
            vec3 sunset  = vec3(0.62, 0.34, 0.16);
            vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.32, h));
            col = mix(col, zenith, smoothstep(0.28, 0.85, h));
            // Westward Pacific coastal twilight glow
            float westGlow = pow(max(0.0, dot(normalize(vec2(d.x, d.z)), normalize(vec2(-0.65, -0.75)))), 4.0);
            float horizBand = exp(-abs(h - 0.08) * 9.5);
            col += sunset * westGlow * horizBand * 0.65;
            gl_FragColor = vec4(col, 1.0);
          }
        `
});
const w5TwilightDome = new THREE.Mesh(new THREE.SphereGeometry(118, 32, 20), w5TwilightMat);
w5TwilightDome.position.set(0, 6, -18);
w5.add(w5TwilightDome);
function buildSkyscraperFacadeTextures(seedShift, warmRatio) {
const colCv = document.createElement('canvas');
colCv.width = 256; colCv.height = 512;
const cg = colCv.getContext('2d');
const emCv = document.createElement('canvas');
emCv.width = 256; emCv.height = 512;
const eg = emCv.getContext('2d');
cg.fillStyle = '#09111e';
cg.fillRect(0, 0, 256, 512);
eg.fillStyle = '#000000';
eg.fillRect(0, 0, 256, 512);
const cols = 16, rows = 32;
const cw = 256 / cols, rh = 512 / rows;
for (let r = 0; r < rows; r++) {
cg.fillStyle = '#0d1726';
cg.fillRect(0, r * rh, 256, 3.2);
const floorActive = ((r * 37 + seedShift * 13) % 10) < 8;
for (let c = 0; c < cols; c++) {
const h = ((r * 73 + c * 151 + seedShift * 43) % 100) / 100;
const wx = c * cw + 1.8, wy = r * rh + 3.4, ww = cw - 3.2, wh = rh - 4.4;
if (floorActive && h < 0.56) {
const isWarm = ((r + c * 3 + seedShift) % 10) / 10 < warmRatio;
const bright = 0.55 + (h / 0.56) * 0.45;
if (isWarm) {
const rr = Math.round(255 * bright), gg = Math.round(214 * bright), bb = Math.round(145 * bright);
cg.fillStyle = `rgb(${rr},${gg},${bb})`;
eg.fillStyle = `rgb(${rr},${gg},${bb})`;
} else {
const rr = Math.round(175 * bright), gg = Math.round(224 * bright), bb = Math.round(255 * bright);
cg.fillStyle = `rgb(${rr},${gg},${bb})`;
eg.fillStyle = `rgb(${rr},${gg},${bb})`;
}
cg.fillRect(wx, wy, ww, wh);
eg.fillRect(wx, wy, ww, wh);
eg.fillStyle = 'rgba(10, 16, 28, 0.34)';
eg.fillRect(wx, wy + wh * 0.62, ww, 1.3);
} else {
cg.fillStyle = (h < 0.78) ? '#102036' : '#0b1626';
cg.fillRect(wx, wy, ww, wh);
}
}
}
const colTex = new THREE.CanvasTexture(colCv);
colTex.wrapS = THREE.RepeatWrapping; colTex.wrapT = THREE.RepeatWrapping;
const emTex = new THREE.CanvasTexture(emCv);
emTex.wrapS = THREE.RepeatWrapping; emTex.wrapT = THREE.RepeatWrapping;
return { colTex, emTex };
}
const facadeStyles = [
buildSkyscraperFacadeTextures(1, 0.68),
buildSkyscraperFacadeTextures(7, 0.42),
buildSkyscraperFacadeTextures(19, 0.80)
];
function buildRoadwayDeckTexture(lanes, edgeHex) {
const cv = document.createElement('canvas');
cv.width = 256; cv.height = 512;
const g = cv.getContext('2d');
g.fillStyle = '#151b26';
g.fillRect(0, 0, 256, 512);
for (let i = 0; i < 900; i++) {
const x = (i * 67) % 256, y = (i * 139) % 512;
g.fillStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)';
g.fillRect(x, y, 2, 3);
}
g.fillStyle = edgeHex || '#f8c471';
g.fillRect(10, 0, 5, 512);
g.fillRect(241, 0, 5, 512);
g.fillStyle = '#f59e0b';
g.fillRect(123, 0, 3, 512);
g.fillRect(130, 0, 3, 512);
g.fillStyle = 'rgba(241, 245, 249, 0.82)';
for (let ln = 1; ln < lanes; ln++) {
if (ln === lanes / 2) continue;
const lx = Math.round((ln / lanes) * 230) + 12;
for (let y = 12; y < 512; y += 48) {
g.fillRect(lx, y, 3, 24);
}
}
const tex = new THREE.CanvasTexture(cv);
tex.wrapS = THREE.ClampToEdgeWrapping;
tex.wrapT = THREE.RepeatWrapping;
tex.repeat.set(1, 22);
return tex;
}
const expressRoadTex = buildRoadwayDeckTexture(4, '#f8c471');
const blvdRoadTex = buildRoadwayDeckTexture(4, '#94a3b8');
const groundBasaltMat = new THREE.MeshPhysicalMaterial({
color: 0x0b101b, roughness: 0.30, metalness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.24,
envMap: pbrStudioEnv, envMapIntensity: 0.75
});
const cityGround = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), groundBasaltMat);
cityGround.rotation.x = -Math.PI / 2;
cityGround.position.set(2, 0.0, -18);
w5.add(cityGround);
const blvdMat = new THREE.MeshPhysicalMaterial({
map: blvdRoadTex, roughness: 0.34, metalness: 0.22, clearcoat: 0.45, envMap: pbrStudioEnv, envMapIntensity: 0.65
});
const ewBlvd = new THREE.Mesh(new THREE.PlaneGeometry(46, 1.68), blvdMat);
ewBlvd.rotation.x = -Math.PI / 2;
ewBlvd.rotation.z = 0;
ewBlvd.material.map.clone();
const ewBlvdTex = buildRoadwayDeckTexture(4, '#cbd5e1');
ewBlvdTex.rotation = Math.PI / 2;
ewBlvdTex.center.set(0.5, 0.5);
ewBlvdTex.repeat.set(1, 26);
ewBlvd.material = new THREE.MeshPhysicalMaterial({
map: ewBlvdTex, roughness: 0.32, metalness: 0.24, clearcoat: 0.48, envMap: pbrStudioEnv, envMapIntensity: 0.7
});
ewBlvd.position.set(2.0, 0.012, -11.4);
w5.add(ewBlvd);
[-2.2, 4.6, 10.8].forEach(ax => {
const nsAve = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 38), blvdMat);
nsAve.rotation.x = -Math.PI / 2;
nsAve.position.set(ax, 0.011, -17.5);
w5.add(nsAve);
});
const sidewalkMat = new THREE.MeshStandardMaterial({
color: 0x1e2636, roughness: 0.58, metalness: 0.16, envMap: pbrStudioEnv, envMapIntensity: 0.5
});
const sidewalkBlocks = [
[-5.8, -9.8, 5.4, 1.4], [1.2, -9.8, 5.1, 1.4], [7.7, -9.8, 4.5, 1.4],
[-5.8, -13.1, 5.4, 1.6], [1.2, -13.1, 5.1, 1.6], [7.7, -13.1, 4.5, 1.6],
[-5.8, -16.8, 5.4, 4.8], [1.2, -16.8, 5.1, 4.8], [7.7, -16.8, 4.5, 4.8],
[13.6, -16.5, 3.8, 8.4], [-10.8, -13.5, 3.4, 6.2]
];
sidewalkBlocks.forEach(([sx, sz, sw, sd]) => {
const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.032, sd), sidewalkMat);
slab.position.set(sx, 0.016, sz);
w5.add(slab);
});
const zebraMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.82 });
const zebraGeo = new THREE.PlaneGeometry(0.36, 0.09);
[[-2.2, -11.4], [4.6, -11.4], [1.2, -11.4]].forEach(([zx, zz]) => {
for (let s = -6; s <= 6; s++) {
const stripe = new THREE.Mesh(zebraGeo, zebraMat);
stripe.rotation.x = -Math.PI / 2;
stripe.position.set(zx + (zx === 1.2 ? 0 : 0.98), 0.016, zz + s * 0.125);
w5.add(stripe);
}
});
const lobbyGlassMat = new THREE.MeshPhysicalMaterial({
color: 0xffdfa8, emissive: 0xd99b43, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.1, clearcoat: 1.0
});
const podiumStoneMat = new THREE.MeshStandardMaterial({
color: 0x1a2232, roughness: 0.45, metalness: 0.35, envMap: pbrStudioEnv, envMapIntensity: 0.8
});
const mullionEdgeMat = new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.22 });
const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
const metroTowers = [
[-6.8, -14.2, 1.55, 1.35, 3.8, 0], [-4.5, -14.1, 1.45, 1.25, 4.9, 1],
[-0.3, -14.1, 1.50, 1.30, 5.6, 2], [2.4, -14.1, 1.55, 1.35, 6.4, 0],
[6.3, -14.2, 1.45, 1.30, 7.2, 1], [8.8, -14.3, 1.55, 1.35, 8.1, 2],
[-7.4, -17.2, 1.75, 1.65, 5.4, 2], [-4.6, -17.4, 1.65, 1.55, 6.8, 0],
[-0.4, -17.2, 1.80, 1.65, 8.4, 1], [2.5, -17.4, 1.85, 1.70, 9.6, 2],
[6.4, -17.2, 1.90, 1.75, 10.8, 0],[9.1, -17.5, 1.95, 1.80, 12.2, 1],
[12.8, -15.6, 1.75, 1.60, 8.8, 2], [13.8, -18.4, 1.95, 1.80, 11.4, 0],
[-9.5, -20.8, 2.1, 1.9, 6.2, 1], [-5.8, -21.5, 2.0, 1.9, 8.9, 2],
[-1.8, -21.8, 2.2, 2.0, 11.2, 0], [1.8, -22.2, 2.3, 2.1, 13.4, 1],
[5.6, -22.5, 2.4, 2.2, 14.8, 2], [9.6, -23.0, 2.5, 2.2, 15.8, 0],
[13.4, -22.8, 2.2, 2.0, 12.6, 1], [-11.4,-15.2, 1.6, 1.5, 4.4, 0],
[-6.2, -9.3, 1.6, 0.85, 1.35, 2], [7.8, -9.3, 1.7, 0.85, 1.45, 0]
];
const towerMaterials = facadeStyles.map(fs => new THREE.MeshPhysicalMaterial({
map: fs.colTex, emissive: 0xffffff, emissiveMap: fs.emTex, emissiveIntensity: 0.92,
roughness: 0.18, metalness: 0.65, clearcoat: 0.92, clearcoatRoughness: 0.12,
envMap: pbrStudioEnv, envMapIntensity: 1.25
}));
const _corridorAnchors = [
[-15.0, -8.8], [-12.5, -9.2], [-10.9, -9.4], [-9.4, -9.65], [-7.8, -9.85], [-6.2, -10.1],
[-4.7, -10.4], [-3.3, -10.7], [-1.8, -11.0], [-0.4, -11.3], [0.9, -11.7], [2.2, -12.1],
[3.5, -12.6], [4.8, -13.1], [6.0, -13.8], [7.1, -14.6], [8.3, -15.5], [9.4, -16.4],
[10.7, -17.8], [11.9, -19.1], [13.2, -20.6], [14.5, -22.0], [16.2, -23.9], [18.0, -25.8],
[20.0, -27.8], [1.5, -10.6], [2.5, -9.85], [3.5, -9.1], [4.6, -8.65], [5.8, -8.25], [7.5, -7.8]
];
metroTowers.forEach((rawSpec, idx) => {
let [tx, tz, wx, wz, h, styleIdx] = rawSpec;
const clearR = Math.hypot(wx, wz) * 0.5 + 1.65;
let blocked = false;
for (let pass = 0; pass < 2; pass++) {
let minD = 999, nearCx = 0, nearCz = 0;
for (let c = 0; c < _corridorAnchors.length; c++) {
const [cx, cz] = _corridorAnchors[c];
const dist = Math.hypot(tx - cx, tz - cz);
if (dist < minD) { minD = dist; nearCx = cx; nearCz = cz; }
}
if (minD < clearR) {
const dx = tx - nearCx, dz = tz - nearCz;
const len = Math.max(0.001, Math.hypot(dx, dz));
const push = (clearR - minD) + 1.1;
tx += (dx / len) * push;
tz += (dz / len) * push;
}
}
for (let c = 0; c < _corridorAnchors.length; c++) {
const [cx, cz] = _corridorAnchors[c];
if (Math.hypot(tx - cx, tz - cz) < clearR - 0.15) { blocked = true; break; }
}
if (blocked) return;
const bGrp = new THREE.Group();
bGrp.position.set(tx, 0, tz);
const lobbyH = Math.min(0.44, h * 0.35);
const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(wx * 0.90, lobbyH, wz * 0.90), lobbyGlassMat);
lobbyGlass.position.y = 0.03 + lobbyH * 0.5;
bGrp.add(lobbyGlass);
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([px, pz]) => {
const pier = new THREE.Mesh(new THREE.BoxGeometry(wx * 0.11, lobbyH + 0.06, wz * 0.11), podiumStoneMat);
pier.position.set(px * (wx * 0.45), 0.03 + (lobbyH + 0.06) * 0.5, pz * (wz * 0.45));
bGrp.add(pier);
});
const shaftH = Math.max(0.4, h - lobbyH);
const tMat = towerMaterials[styleIdx % towerMaterials.length];
const shaft = new THREE.Mesh(new THREE.BoxGeometry(wx, shaftH, wz), tMat);
shaft.position.y = 0.03 + lobbyH + shaftH * 0.5;
bGrp.add(shaft);
if (h > 4.5) {
const crownH = Math.min(1.35, h * 0.14);
const crown = new THREE.Mesh(new THREE.BoxGeometry(wx * 0.74, crownH, wz * 0.74), tMat);
crown.position.y = 0.03 + h + crownH * 0.5;
bGrp.add(crown);
const crownRim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(wx * 0.75, crownH, wz * 0.75)), mullionEdgeMat);
crownRim.position.copy(crown.position);
bGrp.add(crownRim);
if (h > 7.5) {
const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.035, 0.85, 8), podiumStoneMat);
spire.position.y = 0.03 + h + crownH + 0.42;
bGrp.add(spire);
const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), beaconMat);
beacon.position.y = 0.03 + h + crownH + 0.86;
bGrp.add(beacon);
}
}
w5.add(bGrp);
});
const skyBridgeGrp = new THREE.Group();
skyBridgeGrp.position.set(1.05, 1.38, -14.1);
const sbDeck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.44), podiumStoneMat);
const sbGlass = new THREE.Mesh(
new THREE.BoxGeometry(2.06, 0.26, 0.38),
new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.24, transparent: true, opacity: 0.38, roughness: 0.1, clearcoat: 1.0 })
);
sbGlass.position.y = 0.16;
const sbTruss = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.08, 0.28, 0.42)), new THREE.LineBasicMaterial({ color: 0xf8c471, transparent: true, opacity: 0.55 }));
sbTruss.position.y = 0.16;
skyBridgeGrp.add(sbDeck); skyBridgeGrp.add(sbGlass); skyBridgeGrp.add(sbTruss);
w5.add(skyBridgeGrp);
const laOcGroup = new THREE.Group();
w5.add(laOcGroup);
const laSunsetLight = new THREE.DirectionalLight(0xffb878, 1.35);
laSunsetLight.position.set(-28, 14, -10);
laOcGroup.add(laSunsetLight);
const laMarineLight = new THREE.HemisphereLight(0x4ea8de, 0x1b2234, 0.72);
laOcGroup.add(laMarineLight);
const pacificMat = new THREE.MeshPhysicalMaterial({
color: 0x061b33, emissive: 0x031124, roughness: 0.14, metalness: 0.45,
clearcoat: 1.0, clearcoatRoughness: 0.08, envMap: pbrStudioEnv, envMapIntensity: 1.6
});
const pacificPlane = new THREE.Mesh(new THREE.PlaneGeometry(34, 76), pacificMat);
pacificPlane.rotation.x = -Math.PI / 2;
pacificPlane.position.set(-29.5, 0.02, -18.0);
laOcGroup.add(pacificPlane);
const beachMat = new THREE.MeshStandardMaterial({ color: 0x3b3328, roughness: 0.92, metalness: 0.02 });
const beachStrip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.025, 76), beachMat);
beachStrip.position.set(-12.8, 0.012, -18.0);
laOcGroup.add(beachStrip);
const surfLine = new THREE.Mesh(
new THREE.PlaneGeometry(0.45, 76),
new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false })
);
surfLine.rotation.x = -Math.PI / 2;
surfLine.position.set(-14.2, 0.032, -18.0);
laOcGroup.add(surfLine);
const pierDeck = new THREE.Mesh(
new THREE.BoxGeometry(7.2, 0.08, 0.92),
new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.85 })
);
pierDeck.position.set(-17.4, 0.24, -15.5);
laOcGroup.add(pierDeck);
const pierPilingMat = new THREE.MeshStandardMaterial({ color: 0x2e231c, roughness: 0.92 });
for (let px = -14.2; px >= -20.6; px -= 1.05) {
[-0.36, 0.36].forEach(pz => {
const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.26, 6), pierPilingMat);
pil.position.set(px, 0.11, -15.5 + pz);
laOcGroup.add(pil);
if (Math.abs(px % 2.1) < 0.6) {
const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd280 }));
lamp.position.set(px, 0.36, -15.5 + pz);
laOcGroup.add(lamp);
}
});
}
const pierPav = new THREE.Mesh(
new THREE.CylinderGeometry(0.42, 0.46, 0.34, 12),
new THREE.MeshPhysicalMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.35, clearcoat: 0.9 })
);
pierPav.position.set(-20.4, 0.44, -15.5);
laOcGroup.add(pierPav);
const mtnMat = new THREE.MeshStandardMaterial({
color: 0x101726, emissive: 0x0b1220, roughness: 0.95, metalness: 0.08, flatShading: true
});
const ridgeSpecs = [
[-22, -33, 9.5, 5.2, 6.0], [-14, -34, 10.5, 6.8, 6.5], [-6, -34.5, 11.0, 7.6, 7.0],
[3, -35, 12.0, 6.4, 7.2], [12, -34.5, 11.5, 5.8, 6.8], [21, -33.5, 12.5, 7.4, 7.5],
[29, -32.5, 10.0, 6.2, 6.5]
];
ridgeSpecs.forEach(([mx, mz, mw, mh, md], idx) => {
const peak = new THREE.Mesh(new THREE.ConeGeometry(mw * 0.65, mh, 7), mtnMat);
peak.scale.set(1.35, 1.0, md / Math.max(1, mw * 0.65));
peak.position.set(mx, mh * 0.44, mz);
peak.rotation.y = idx * 0.7;
laOcGroup.add(peak);
});
const dtlaGlassBlue = new THREE.MeshPhysicalMaterial({
color: 0x1d3557, emissive: 0x0b1e36, roughness: 0.14, metalness: 0.85,
clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.65
});
const dtlaGoldMat = new THREE.MeshPhysicalMaterial({
color: 0x2c3648, emissive: 0x452c10, emissiveIntensity: 0.35, roughness: 0.16, metalness: 0.82,
clearcoat: 0.95, envMap: pbrStudioEnv, envMapIntensity: 1.5
});
const dtlaWhiteRim = new THREE.MeshBasicMaterial({ color: 0xfff8e7 });
const dtlaCyanLed = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
const wgGrp = new THREE.Group();
wgGrp.position.set(-11.2, 0.03, -24.2);
const wgShaft = new THREE.Mesh(new THREE.BoxGeometry(2.15, 11.4, 1.55), dtlaGlassBlue);
wgShaft.position.y = 5.7;
wgGrp.add(wgShaft);
const wgSail = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.2, 1.45), dtlaGoldMat);
wgSail.position.set(0, 11.8, 0);
wgSail.rotation.z = -0.18;
wgGrp.add(wgSail);
const wgLed = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.12, 0.14), dtlaCyanLed);
wgLed.position.set(0.05, 12.82, 0.72);
wgLed.rotation.z = -0.18;
wgGrp.add(wgLed);
const wgSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.09, 3.2, 8), dtlaWhiteRim);
wgSpire.position.set(0.68, 13.8, 0);
wgGrp.add(wgSpire);
laOcGroup.add(wgGrp);
const usbGrp = new THREE.Group();
usbGrp.position.set(-8.1, 0.03, -24.8);
const usbBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, 7.6, 2.0), dtlaGoldMat);
usbBase.position.y = 3.8;
usbGrp.add(usbBase);
const usbMid = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.05, 2.8, 16), dtlaGlassBlue);
usbMid.position.y = 8.9;
usbGrp.add(usbMid);
const usbCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.78, 1.6, 16), dtlaGlassBlue);
usbCrown.position.y = 11.0;
usbGrp.add(usbCrown);
const usbHalo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.055, 8, 28), dtlaWhiteRim);
usbHalo.rotation.x = Math.PI / 2;
usbHalo.position.y = 11.82;
usbGrp.add(usbHalo);
laOcGroup.add(usbGrp);
const aonMesh = new THREE.Mesh(
new THREE.BoxGeometry(1.72, 10.2, 1.48),
new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.14, metalness: 0.9, clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.4 })
);
aonMesh.position.set(-5.2, 5.13, -25.4);
laOcGroup.add(aonMesh);
const aonRim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.09, 1.52), new THREE.MeshBasicMaterial({ color: 0xf8c471 }));
aonRim.position.set(-5.2, 10.24, -25.4);
laOcGroup.add(aonRim);
const cryptoArena = new THREE.Mesh(
new THREE.CylinderGeometry(1.55, 1.72, 0.92, 24),
new THREE.MeshPhysicalMaterial({ color: 0x1e293b, emissive: 0x1d4ed8, emissiveIntensity: 0.36, roughness: 0.2, metalness: 0.75, clearcoat: 1.0 })
);
cryptoArena.position.set(-10.4, 0.49, -18.8);
laOcGroup.add(cryptoArena);
const cryptoRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.04, 8, 36), new THREE.MeshBasicMaterial({ color: 0x5efce8 }));
cryptoRing.rotation.x = Math.PI / 2;
cryptoRing.position.set(-10.4, 0.95, -18.8);
laOcGroup.add(cryptoRing);
const sixthStGrp = new THREE.Group();
sixthStGrp.position.set(11.4, 0.03, -15.2);
const sixthDeck = new THREE.Mesh(
new THREE.BoxGeometry(8.6, 0.11, 0.72),
new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 })
);
sixthDeck.position.set(3.8, 0.92, 0);
sixthStGrp.add(sixthDeck);
const archGlowGold = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.75, roughness: 0.25 });
const archGlowCyan = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.65, roughness: 0.25 });
for (let ai = 0; ai < 6; ai++) {
const ax = ai * 1.45;
const archH = 1.05 + (ai % 2) * 0.22;
[-0.34, 0.34].forEach((az, sIdx) => {
const rib = new THREE.Mesh(
new THREE.TorusGeometry(archH, 0.045, 10, 28, Math.PI),
sIdx === 0 ? archGlowGold : archGlowCyan
);
rib.position.set(ax, 0.92, az);
rib.rotation.x = sIdx === 0 ? 0.16 : -0.16;
sixthStGrp.add(rib);
});
const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.92, 8), podiumStoneMat);
pier.position.set(ax, 0.46, 0);
sixthStGrp.add(pier);
}
laOcGroup.add(sixthStGrp);
const disneyHallGrp = new THREE.Group();
disneyHallGrp.position.set(11.6, 0.03, -9.2);
const titaniumMat = new THREE.MeshPhysicalMaterial({
color: 0xe2e8f0, emissive: 0x1e293b, emissiveIntensity: 0.24,
roughness: 0.18, metalness: 0.92, clearcoat: 1.0, envMap: pbrStudioEnv, envMapIntensity: 1.65
});
[
[0, 0.72, 0, 1.35, 1.45, 0.22, -0.24],
[-0.65, 0.62, 0.25, 1.05, 1.22, -0.28, 0.18],
[0.68, 0.66, -0.18, 1.12, 1.30, 0.32, 0.22],
[0.12, 0.95, -0.35, 1.25, 1.55, -0.15, -0.12]
].forEach(([sx, sy, sz, rw, rh, ry, rz]) => {
const sail = new THREE.Mesh(new THREE.CylinderGeometry(rw * 0.65, rw, rh, 18, 1, true, 0, Math.PI * 0.85), titaniumMat);
sail.position.set(sx, sy, sz);
sail.rotation.set(0.12, ry, rz);
disneyHallGrp.add(sail);
});
laOcGroup.add(disneyHallGrp);
const griffithGrp = new THREE.Group();
griffithGrp.position.set(4.5, 4.35, -31.8);
const obsWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, emissive: 0x334155, emissiveIntensity: 0.35, roughness: 0.4 });
const obsCopperMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0d9488, emissiveIntensity: 0.45, metalness: 0.55, roughness: 0.3 });
const obsBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.75, 1.2), obsWallMat);
griffithGrp.add(obsBase);
const mainDome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), obsCopperMat);
mainDome.position.set(0, 0.38, 0.1);
griffithGrp.add(mainDome);
[-1.25, 1.25].forEach((dx) => {
const sideDome = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), obsCopperMat);
sideDome.position.set(dx, 0.38, 0.1);
griffithGrp.add(sideDome);
});
laOcGroup.add(griffithGrp);
const smWheelGrp = new THREE.Group();
smWheelGrp.position.set(-18.6, 1.48, -15.5);
smWheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 10, 32), new THREE.MeshBasicMaterial({ color: 0xf472b6 })));
smWheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.03, 8, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })));
laOcGroup.add(smWheelGrp);
const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
const palmFrondMat = new THREE.MeshStandardMaterial({ color: 0x1e5c3a, roughness: 0.75, side: THREE.DoubleSide });
[[-11.8, -10.5], [-9.2, -12.6], [-5.4, -10.2], [-1.0, -12.7], [3.2, -10.1], [7.2, -12.6], [10.4, -10.2], [13.2, -12.4]].forEach(([px, pz], idx) => {
const pH = 0.85 + (idx % 3) * 0.16;
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, pH, 6), palmTrunkMat);
trunk.position.set(px, pH * 0.5 + 0.02, pz);
trunk.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.08;
laOcGroup.add(trunk);
for (let fr = 0; fr < 6; fr++) {
const ang = (fr / 6) * Math.PI * 2;
const frond = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 4), palmFrondMat);
frond.position.set(px + Math.cos(ang) * 0.14, pH + 0.04, pz + Math.sin(ang) * 0.14);
frond.rotation.z = Math.cos(ang) * 1.15;
frond.rotation.x = Math.sin(ang) * 1.15;
laOcGroup.add(frond);
}
});
function makeDistrictLabel(text, accentHex, x, y, z) {
const cv = document.createElement('canvas');
cv.width = 256; cv.height = 56;
const ctx = cv.getContext('2d');
ctx.fillStyle = 'rgba(4, 9, 20, 0.78)';
ctx.fillRect(4, 4, 248, 48);
ctx.strokeStyle = accentHex;
ctx.lineWidth = 2.2;
ctx.strokeRect(5, 5, 246, 46);
ctx.fillStyle = accentHex;
ctx.font = 'bold 16px monospace';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText(text, 128, 28);
const tex = new THREE.CanvasTexture(cv);
const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.90, depthWrite: false }));
sp.position.set(x, y, z);
sp.scale.set(4.2, 0.92, 1);
laOcGroup.add(sp);
}
makeDistrictLabel('DTLA · WILSHIRE & US BANK', '#38bdf8', -8.2, 13.8, -24.5);
makeDistrictLabel('BUNKER HILL · DISNEY HALL', '#f8c471', 11.6, 2.8, -9.2);
makeDistrictLabel('6TH ST VIADUCT · ARTS DIST', '#5efce8', 15.2, 3.2, -15.2);
makeDistrictLabel('SANTA MONICA PIER · I-10 W', '#7dd3fc', -18.6, 3.1, -15.5);
function buildRibbonViaduct(curve, segs, roadWidth, deckMat, barrierHex, pierStep) {
const grp = new THREE.Group();
const pts = curve.getSpacedPoints(segs);
const pos = [], uvs = [], indices = [];
const girderPos = [], girderIndices = [];
const barLPos = [], barRPos = [], barIndices = [];
const up = new THREE.Vector3(0, 1, 0);
const halfW = roadWidth * 0.5;
const deckThick = 0.15;
const barH = 0.09, barW = 0.045;
for (let i = 0; i <= segs; i++) {
const p = pts[i];
const tan = curve.getTangent(i / segs).normalize();
const side = new THREE.Vector3().crossVectors(tan, up).normalize();
const pL = p.clone().addScaledVector(side, -halfW);
const pR = p.clone().addScaledVector(side, halfW);
pos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
uvs.push(0, (i / segs), 1, (i / segs));
const gL = p.clone().addScaledVector(side, -halfW * 0.78); gL.y -= deckThick;
const gR = p.clone().addScaledVector(side, halfW * 0.78); gR.y -= deckThick;
girderPos.push(pL.x, pL.y - 0.005, pL.z, pR.x, pR.y - 0.005, pR.z, gL.x, gL.y, gL.z, gR.x, gR.y, gR.z);
const bLo = pL.clone(); const bLi = pL.clone().addScaledVector(side, barW);
barLPos.push(bLo.x, bLo.y, bLo.z, bLi.x, bLi.y, bLi.z, bLo.x, bLo.y + barH, bLo.z, bLi.x, bLi.y + barH, bLi.z);
const bRi = pR.clone().addScaledVector(side, -barW); const bRo = pR.clone();
barRPos.push(bRi.x, bRi.y, bRi.z, bRo.x, bRo.y, bRo.z, bRi.x, bRi.y + barH, bRi.z, bRo.x, bRo.y + barH, bRo.z);
if (i < segs) {
const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
indices.push(a, c, b, b, c, d);
const ga = i * 4, gb = ga + 1, gc = ga + 2, gd = ga + 3;
const na = ga + 4, nb = ga + 5, nc = ga + 6, nd = ga + 7;
girderIndices.push(ga, gc, na, na, gc, nc, gc, gd, nc, nc, gd, nd, gb, nb, gd, gd, nb, nd);
barIndices.push(ga + 2, na + 2, ga + 3, ga + 3, na + 2, na + 3, ga + 1, ga + 3, na + 1, na + 1, ga + 3, na + 3, ga, na, ga + 2, ga + 2, na, na + 2);
}
}
const roadGeo = new THREE.BufferGeometry();
roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
roadGeo.setIndex(indices);
roadGeo.computeVertexNormals();
grp.add(new THREE.Mesh(roadGeo, deckMat));
const concreteMat = new THREE.MeshStandardMaterial({
color: 0x283244, roughness: 0.68, metalness: 0.18, side: THREE.DoubleSide, envMap: pbrStudioEnv, envMapIntensity: 0.55
});
const girGeo = new THREE.BufferGeometry();
girGeo.setAttribute('position', new THREE.Float32BufferAttribute(girderPos, 3));
girGeo.setIndex(girderIndices);
girGeo.computeVertexNormals();
grp.add(new THREE.Mesh(girGeo, concreteMat));
const barrierMat = new THREE.MeshStandardMaterial({
color: 0x3b475e, emissive: barrierHex, emissiveIntensity: 0.22, roughness: 0.45, metalness: 0.28, side: THREE.DoubleSide
});
[barLPos, barRPos].forEach(bArr => {
const bGeo = new THREE.BufferGeometry();
bGeo.setAttribute('position', new THREE.Float32BufferAttribute(bArr, 3));
bGeo.setIndex(barIndices);
bGeo.computeVertexNormals();
grp.add(new THREE.Mesh(bGeo, barrierMat));
});
const lampHeadMat = new THREE.MeshBasicMaterial({ color: 0xffe4b5 });
const poleSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.75 });
for (let i = pierStep; i < segs; i += pierStep) {
const p = pts[i];
const tan = curve.getTangent(i / segs).normalize();
const side = new THREE.Vector3().crossVectors(tan, up).normalize();
const yaw = Math.atan2(side.z, side.x);
const colH = p.y - deckThick;
if (colH > 0.14) {
const cap = new THREE.Mesh(new THREE.BoxGeometry(roadWidth * 0.86, 0.11, 0.24), concreteMat);
cap.position.set(p.x, p.y - deckThick - 0.05, p.z);
cap.rotation.y = -yaw;
grp.add(cap);
const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, colH, 10), concreteMat);
col.position.set(p.x, colH * 0.5, p.z);
grp.add(col);
const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.42), concreteMat);
foot.position.set(p.x, 0.035, p.z);
grp.add(foot);
}
[-1, 1].forEach(sSign => {
const baseP = p.clone().addScaledVector(side, sSign * (halfW - 0.02));
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.58, 6), poleSteelMat);
pole.position.set(baseP.x, baseP.y + 0.29, baseP.z);
grp.add(pole);
const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.016), poleSteelMat);
arm.position.set(baseP.x - side.x * sSign * 0.08, baseP.y + 0.58, baseP.z - side.z * sSign * 0.08);
arm.rotation.y = -yaw;
grp.add(arm);
const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), lampHeadMat);
bulb.position.set(baseP.x - side.x * sSign * 0.15, baseP.y + 0.57, baseP.z - side.z * sSign * 0.15);
bulb.rotation.y = -yaw;
grp.add(bulb);
});
}
return grp;
}
const mainlineCurve = new THREE.CatmullRomCurve3([
new THREE.Vector3(-12.5, 0.62, -9.2),
new THREE.Vector3(-6.2, 0.88, -10.1),
new THREE.Vector3(-0.4, 1.22, -11.3),
new THREE.Vector3(4.8, 1.85, -13.1),
new THREE.Vector3(9.4, 2.85, -16.4),
new THREE.Vector3(14.5, 4.15, -22.0)
]);
const expressDeckMat = new THREE.MeshPhysicalMaterial({
map: expressRoadTex, roughness: 0.34, metalness: 0.22, clearcoat: 0.45, envMap: pbrStudioEnv, envMapIntensity: 0.8
});
w5.add(buildRibbonViaduct(mainlineCurve, 96, 1.24, expressDeckMat, 0xf59e0b, 12));
(function buildCaltransGantries() {
const signSpecs = [
{ u: 0.24, route: 'I-110 N', dest: 'DOWNTOWN LA / PASADENA', sub: 'EXIT 22 · FIGUEROA ST / LA LIVE' },
{ u: 0.52, route: 'I-10 W', dest: 'SANTA MONICA / WESTSIDE', sub: 'WILSHIRE GRAND · US BANK TOWER' },
{ u: 0.78, route: 'US-101 N', dest: 'HOLLYWOOD / BUNKER HILL', sub: 'DISNEY HALL · 6TH ST VIADUCT' }
];
const trussMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.38, metalness: 0.82 });
signSpecs.forEach(sp => {
const pt = mainlineCurve.getPointAt(sp.u);
const tan = mainlineCurve.getTangentAt(sp.u).normalize();
const gantry = new THREE.Group();
gantry.position.set(pt.x, pt.y, pt.z);
gantry.lookAt(pt.x + tan.x, pt.y, pt.z + tan.z);
const spanW = 1.95;
const deckH = 1.18;
const colGeo = new THREE.CylinderGeometry(0.032, 0.038, deckH, 8);
const colL = new THREE.Mesh(colGeo, trussMat);
colL.position.set(-spanW * 0.5, deckH * 0.5 - 0.05, 0);
const colR = new THREE.Mesh(colGeo, trussMat);
colR.position.set(spanW * 0.5, deckH * 0.5 - 0.05, 0);
const beam = new THREE.Mesh(new THREE.BoxGeometry(spanW + 0.14, 0.075, 0.075), trussMat);
beam.position.set(0, deckH - 0.06, 0);
gantry.add(colL, colR, beam);
const cv = document.createElement('canvas');
cv.width = 512; cv.height = 192;
const ctx = cv.getContext('2d');
ctx.fillStyle = '#006B54';
ctx.fillRect(0, 0, 512, 192);
ctx.strokeStyle = '#F8FAFC';
ctx.lineWidth = 7;
ctx.strokeRect(8, 8, 496, 176);
ctx.fillStyle = '#1D4ED8';
ctx.fillRect(26, 26, 118, 46);
ctx.fillStyle = '#DC2626';
ctx.fillRect(26, 26, 118, 12);
ctx.fillStyle = '#FFFFFF';
ctx.font = 'bold 22px sans-serif';
ctx.fillText(sp.route, 38, 61);
ctx.fillStyle = '#FFFFFF';
ctx.font = 'bold 28px sans-serif';
ctx.fillText(sp.dest, 160, 62);
ctx.fillStyle = '#FACC15';
ctx.fillRect(26, 118, 460, 44);
ctx.fillStyle = '#0F172A';
ctx.font = 'bold 22px monospace';
ctx.fillText(sp.sub, 40, 148);
const tex = new THREE.CanvasTexture(cv);
const signMat = new THREE.MeshStandardMaterial({
map: tex,
emissive: 0x06362b,
emissiveMap: tex,
emissiveIntensity: 0.42,
roughness: 0.32,
metalness: 0.15
});
const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 0.04), signMat);
signBoard.position.set(0, deckH - 0.02, 0.04);
gantry.add(signBoard);
w5.add(gantry);
});
})();
const offRamp1 = new THREE.CatmullRomCurve3([
new THREE.Vector3(0.4, 1.26, -11.45),
new THREE.Vector3(2.4, 1.05, -9.85),
new THREE.Vector3(4.6, 0.68, -8.45),
new THREE.Vector3(7.2, 0.04, -8.10)
]);
const rampTex = buildRoadwayDeckTexture(2, '#34d399');
rampTex.repeat.set(1, 10);
const rampDeckMat = new THREE.MeshPhysicalMaterial({
map: rampTex, roughness: 0.36, metalness: 0.20, clearcoat: 0.42, envMap: pbrStudioEnv, envMapIntensity: 0.75
});
w5.add(buildRibbonViaduct(offRamp1, 44, 0.64, rampDeckMat, 0x10b981, 11));
const loopPts = [];
for (let k = 0; k <= 64; k++) {
const a = (k / 64) * Math.PI * 2;
loopPts.push(new THREE.Vector3(-4.2 + Math.cos(a) * 1.95, 0.48 + Math.sin(a * 2) * 0.06, -12.2 + Math.sin(a) * 1.15));
}
const trapLoopCurve = new THREE.CatmullRomCurve3(loopPts, true);
const loopTex = buildRoadwayDeckTexture(2, '#fb7185');
loopTex.repeat.set(1, 14);
w5.add(buildRibbonViaduct(trapLoopCurve, 64, 0.56, new THREE.MeshStandardMaterial({ map: loopTex, roughness: 0.45 }), 0xe11d48, 16));
const streetPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.7 });
const streetBulbMat = new THREE.MeshBasicMaterial({ color: 0xffdfa0 });
const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2c20, roughness: 0.85 });
const treeCanopyMat = new THREE.MeshStandardMaterial({ color: 0x16382b, roughness: 0.72, envMap: pbrStudioEnv, envMapIntensity: 0.4 });
for (let sx = -8.5; sx <= 10.5; sx += 1.65) {
if (Math.abs(sx - (-2.2)) < 0.9 || Math.abs(sx - 4.6) < 0.9) continue;
[-10.42, -12.38].forEach((sz, sideIdx) => {
const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.44, 6), streetPoleMat);
lp.position.set(sx, 0.25, sz);
w5.add(lp);
const gl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), streetBulbMat);
gl.position.set(sx, 0.48, sz);
w5.add(gl);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
map: goldFlare, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
}));
halo.position.set(sx, 0.48, sz);
halo.scale.setScalar(0.55);
w5.add(halo);
const tx = sx + 0.82;
if (Math.abs(tx - (-2.2)) > 0.85 && Math.abs(tx - 4.6) > 0.85) {
const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.22, 6), treeTrunkMat);
trk.position.set(tx, 0.14, sz + (sideIdx === 0 ? 0.14 : -0.14));
w5.add(trk);
const cnp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.145, 1), treeCanopyMat);
cnp.position.set(tx, 0.32, sz + (sideIdx === 0 ? 0.14 : -0.14));
cnp.scale.set(1.0, 1.22, 1.0);
w5.add(cnp);
}
});
}
const highwayVehicles = [];
const trappedCars = [];
const expressCars = [];
const carChassisGeo = new THREE.BoxGeometry(0.20, 0.078, 0.46);
const carCabinGeo = new THREE.BoxGeometry(0.168, 0.066, 0.23);
const busBodyGeo = new THREE.BoxGeometry(0.255, 0.24, 1.06);
const carGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x091322, roughness: 0.08, metalness: 0.9, clearcoat: 1.0 });
const busWindowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a3 });
const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
const headBeamGeo = new THREE.ConeGeometry(0.19, 0.78, 12, 1, true);
headBeamGeo.rotateX(Math.PI / 2);
const headBeamMat = new THREE.MeshBasicMaterial({
color: 0xfff3c4, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
});
const vehiclePaintColors = [0xe2e8f0, 0xf8fafc, 0x94a3b8, 0x38bdf8, 0xfbbf24, 0xf43f5e, 0xcbd5e1, 0x475569];
const vehiclePaintMats = vehiclePaintColors.map(hex => new THREE.MeshPhysicalMaterial({
color: hex, roughness: 0.18, metalness: 0.72, clearcoat: 1.0, clearcoatRoughness: 0.08, envMap: pbrStudioEnv, envMapIntensity: 1.45
}));
function createRealisticVehicle(paintIdx, isBus) {
const vg = new THREE.Group();
const pMat = vehiclePaintMats[paintIdx % vehiclePaintMats.length];
if (isBus) {
const bMesh = new THREE.Mesh(busBodyGeo, pMat);
bMesh.position.y = 0.14;
vg.add(bMesh);
const wStrip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.085, 0.88), busWindowMat);
wStrip.position.y = 0.17;
vg.add(wStrip);
} else {
const ch = new THREE.Mesh(carChassisGeo, pMat);
ch.position.y = 0.052;
vg.add(ch);
const cb = new THREE.Mesh(carCabinGeo, carGlassMat);
cb.position.set(0, 0.112, -0.02);
vg.add(cb);
const roof = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.012, 0.19), pMat);
roof.position.set(0, 0.146, -0.02);
vg.add(roof);
}
const zFront = isBus ? 0.535 : 0.232;
const zBack = isBus ? -0.535 : -0.232;
const xSpread = isBus ? 0.088 : 0.068;
[-1, 1].forEach(s => {
const hl = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.024, 0.016), headlightMat);
hl.position.set(s * xSpread, 0.058, zFront);
vg.add(hl);
});
const hlGlow = new THREE.Sprite(new THREE.SpriteMaterial({
map: iceFlare, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
}));
hlGlow.position.set(0, 0.062, zFront + 0.03);
hlGlow.scale.set(0.38, 0.22, 1);
vg.add(hlGlow);
const beam = new THREE.Mesh(headBeamGeo, headBeamMat);
beam.position.set(0, 0.032, zFront + 0.38);
vg.add(beam);
const tlBar = new THREE.Mesh(new THREE.BoxGeometry(xSpread * 2.35, 0.024, 0.018), taillightMat);
tlBar.position.set(0, 0.064, zBack);
vg.add(tlBar);
const tlGlow = new THREE.Sprite(new THREE.SpriteMaterial({
map: redFlare, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false
}));
tlGlow.position.set(0, 0.064, zBack - 0.03);
tlGlow.scale.set(0.32, 0.18, 1);
vg.add(tlGlow);
return vg;
}
const blvdEastCurve = new THREE.LineCurve3(new THREE.Vector3(-14.0, 0.015, -11.02), new THREE.Vector3(16.0, 0.015, -11.02));
const blvdWestCurve = new THREE.LineCurve3(new THREE.Vector3(16.0, 0.015, -11.78), new THREE.Vector3(-14.0, 0.015, -11.78));
const laneOffsets = [-0.42, -0.15, 0.15, 0.42];
for (let v = 0; v < 40; v++) {
const onRamp = (v % 7 === 0);
const laneIdx = v % 4;
const reverseDir = (!onRamp && laneIdx < 2);
const isBus = (!onRamp && v % 11 === 0);
const vg = createRealisticVehicle(v, isBus);
w5.add(vg);
highwayVehicles.push({
group: vg,
curve: onRamp ? offRamp1 : mainlineCurve,
laneOffset: onRamp ? ((v % 2 === 0) ? -0.14 : 0.14) : laneOffsets[laneIdx],
yOffset: 0.008,
reverse: reverseDir,
t: (v / 40 + (laneIdx * 0.17)) % 1,
speed: onRamp ? 0.085 : (isBus ? 0.095 : (0.125 + (v % 4) * 0.024))
});
}
for (let b = 0; b < 22; b++) {
const east = (b % 2 === 0);
const isBus = (b % 7 === 0);
const vg = createRealisticVehicle(b + 3, isBus);
w5.add(vg);
highwayVehicles.push({
group: vg,
curve: east ? blvdEastCurve : blvdWestCurve,
laneOffset: (b % 4 < 2) ? -0.16 : 0.16,
yOffset: 0.0,
reverse: false,
t: (b / 22) % 1,
speed: isBus ? 0.055 : (0.072 + (b % 3) * 0.016)
});
}
for (let c = 0; c < 16; c++) {
const vg = createRealisticVehicle(5, false);
w5.add(vg);
highwayVehicles.push({
group: vg,
curve: trapLoopCurve,
laneOffset: (c % 2 === 0) ? -0.12 : 0.12,
yOffset: 0.008,
reverse: false,
t: c / 16,
speed: 0.042
});
}
const PED_COUNT = 156;
const pedHeadGeo = new THREE.SphereGeometry(0.0135, 14, 12);
pedHeadGeo.scale(0.88, 1.08, 0.96);
const pedHairGeo = new THREE.SphereGeometry(0.0144, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62);
pedHairGeo.scale(0.92, 1.05, 1.02);
const pedNeckGeo = new THREE.CylinderGeometry(0.0055, 0.0068, 0.011, 8);
const pedTorsoGeo = new THREE.CylinderGeometry(0.020, 0.0155, 0.056, 12);
pedTorsoGeo.scale(1.16, 1.0, 0.66);
const pedPelvisGeo = new THREE.CylinderGeometry(0.0165, 0.0155, 0.022, 10);
pedPelvisGeo.scale(1.12, 1.0, 0.72);
const pedArmGeo = new THREE.CylinderGeometry(0.0056, 0.0042, 0.058, 8);
pedArmGeo.translate(0, -0.027, 0);
const pedLegGeo = new THREE.CylinderGeometry(0.0074, 0.0052, 0.076, 8);
pedLegGeo.translate(0, -0.038, 0);
const pedShoeGeo = new THREE.BoxGeometry(0.010, 0.0065, 0.022);
const pedCoatMat = new THREE.MeshPhysicalMaterial({ roughness: 0.52, metalness: 0.08, clearcoat: 0.15, envMap: pbrStudioEnv, envMapIntensity: 0.55 });
const pedPantsMat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 });
const pedSkinMat = new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0.02 });
const pedHairMat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.08 });
const pedShoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.25 });
const pedHeadInst = new THREE.InstancedMesh(pedHeadGeo, pedSkinMat, PED_COUNT);
const pedHairInst = new THREE.InstancedMesh(pedHairGeo, pedHairMat, PED_COUNT);
const pedNeckInst = new THREE.InstancedMesh(pedNeckGeo, pedSkinMat, PED_COUNT);
const pedTorsoInst = new THREE.InstancedMesh(pedTorsoGeo, pedCoatMat, PED_COUNT);
const pedPelvisInst = new THREE.InstancedMesh(pedPelvisGeo, pedPantsMat, PED_COUNT);
const pedArmLInst = new THREE.InstancedMesh(pedArmGeo, pedCoatMat, PED_COUNT);
const pedArmRInst = new THREE.InstancedMesh(pedArmGeo, pedCoatMat, PED_COUNT);
const pedLegLInst = new THREE.InstancedMesh(pedLegGeo, pedPantsMat, PED_COUNT);
const pedLegRInst = new THREE.InstancedMesh(pedLegGeo, pedPantsMat, PED_COUNT);
const pedShoeLInst = new THREE.InstancedMesh(pedShoeGeo, pedShoeMat, PED_COUNT);
const pedShoeRInst = new THREE.InstancedMesh(pedShoeGeo, pedShoeMat, PED_COUNT);
[pedHeadInst, pedHairInst, pedNeckInst, pedTorsoInst, pedPelvisInst, pedArmLInst, pedArmRInst, pedLegLInst, pedLegRInst, pedShoeLInst, pedShoeRInst].forEach(im => w5.add(im));
const coatPalette = [
new THREE.Color(0xe2e8f0), new THREE.Color(0xc89d74), new THREE.Color(0x2563eb),
new THREE.Color(0x334155), new THREE.Color(0xd97706), new THREE.Color(0x1f2937),
new THREE.Color(0xf8fafc), new THREE.Color(0xbe123c), new THREE.Color(0x0f766e)
];
const pantsPalette = [
new THREE.Color(0x1e293b), new THREE.Color(0x0f172a), new THREE.Color(0x334155),
new THREE.Color(0x3f3f46), new THREE.Color(0x1e3a5f), new THREE.Color(0x44403c)
];
const skinPalette = [
new THREE.Color(0xf5d7be), new THREE.Color(0xe5b892), new THREE.Color(0xc9936b),
new THREE.Color(0x9d6844), new THREE.Color(0x6b4228)
];
const hairPalette = [
new THREE.Color(0x111827), new THREE.Color(0x291d14), new THREE.Color(0x4a2f1d),
new THREE.Color(0x8c6239), new THREE.Color(0xcbd5e1)
];
for (let i = 0; i < PED_COUNT; i++) {
const coatC = coatPalette[i % coatPalette.length];
const pantsC = pantsPalette[(i * 3) % pantsPalette.length];
const skinC = skinPalette[(i * 7) % skinPalette.length];
const hairC = hairPalette[(i * 5) % hairPalette.length];
pedTorsoInst.setColorAt(i, coatC);
pedArmLInst.setColorAt(i, coatC);
pedArmRInst.setColorAt(i, coatC);
pedPelvisInst.setColorAt(i, pantsC);
pedLegLInst.setColorAt(i, pantsC);
pedLegRInst.setColorAt(i, pantsC);
pedHeadInst.setColorAt(i, skinC);
pedNeckInst.setColorAt(i, skinC);
pedHairInst.setColorAt(i, hairC);
}
[pedTorsoInst, pedArmLInst, pedArmRInst, pedPelvisInst, pedLegLInst, pedLegRInst, pedHeadInst, pedNeckInst, pedHairInst].forEach(im => {
if (im.instanceColor) im.instanceColor.needsUpdate = true;
});
const groundedWalkPaths = [
{ x0: -8.3, z0: -12.55, x1: -3.2, z1: -12.55, y: 0.032, spread: 0.24 },
{ x0: -1.3, z0: -12.55, x1: 3.7, z1: -12.55, y: 0.032, spread: 0.26 },
{ x0: 5.5, z0: -12.55, x1: 9.8, z1: -12.55, y: 0.032, spread: 0.24 },
{ x0: -8.2, z0: -10.22, x1: -3.2, z1: -10.22, y: 0.032, spread: 0.24 },
{ x0: -1.3, z0: -10.22, x1: 3.7, z1: -10.22, y: 0.032, spread: 0.26 },
{ x0: 5.5, z0: -10.22, x1: 9.8, z1: -10.22, y: 0.032, spread: 0.24 },
{ x0: -1.22, z0: -10.35, x1: -1.22, z1: -12.45, y: 0.016, spread: 0.14 },
{ x0: 1.20, z0: -10.35, x1: 1.20, z1: -12.45, y: 0.016, spread: 0.16 },
{ x0: 5.58, z0: -10.35, x1: 5.58, z1: -12.45, y: 0.016, spread: 0.14 },
{ x0: -1.2, z0: -15.4, x1: 3.6, z1: -15.4, y: 0.032, spread: 0.35 },
{ x0: 5.6, z0: -15.5, x1: 9.8, z1: -15.5, y: 0.032, spread: 0.35 },
{ x0: 0.05, z0: -14.10, x1: 2.05, z1: -14.10, y: 1.42, spread: 0.08 }
];
const pedestrians = [];
for (let i = 0; i < PED_COUNT; i++) {
const path = groundedWalkPaths[i % groundedWalkPaths.length];
const lat = (((i * 37) % 100) / 100 - 0.5) * 2.0 * path.spread;
const heightScale = 0.92 + ((i * 19) % 17) * 0.01;
pedestrians.push({
path,
u: ((i * 61) % 100) / 100,
dir: (i % 2 === 0) ? 1 : -1,
lat,
speed: 0.075 + ((i * 29) % 10) * 0.008,
phase: i * 0.73,
hScale: heightScale
});
}
const _pedDummy = new THREE.Object3D();
let lang = (function(){ try { const s = localStorage.getItem('heroin_digital_lang'); return (s === 'ja' || s === 'en') ? s : 'en'; } catch(_) { return 'en'; } })();
let activePlaneIdx = 0;
let planeElapsed = 0;
let paceScale = 1.0;
let targetPace = 1.0;
let lookX = 0, lookY = 0, curLookX = 0, curLookY = 0;
let touchStartY = null;
let isTransitioning = false;
const expFloor = new THREE.GridHelper(48, 44, 0xf4a261, 0x102236);
expFloor.position.set(2.0, -0.35, -12.0);
expFloor.material.transparent = true;
expFloor.material.opacity = 0.28;
w5.add(expFloor);
for (let el = 0; el < 4; el++) {
const beam = new THREE.Mesh(
new THREE.CylinderGeometry(0.06, 0.22, 18.0, 12, 1, true),
new THREE.MeshBasicMaterial({ color: el % 2 === 0 ? 0xf8c471 : 0x00ffc6, transparent: true, opacity: 0.18, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
beam.position.set(3.2 + el * 2.1, 8.2, -13.0 - el * 2.4);
w5.add(beam);
}
registerPin(6, 0.8, 0.95, -10.8, 'ロサンゼルス街路と人間尺度 // LA STREET REALITY', 'フィゲロア通りを歩く人々と車の等身大都市', 'LA STREET CANYON // LIVING SCALE', 'Figueroa & Wilshire sidewalks, lobbies & boulevard traffic');
registerPin(6, -3.8, 1.35, -12.0, '赤の渋滞周回ループ (年88時間損失)', '同じ出口を回り続ける惰性と渋滞の罠', 'COMMUTER GRIDLOCK LOOP (88 HRS/YR)', 'Circling yesterday’s exit vs. building on the mainline');
registerPin(6, 3.6, 1.65, -9.4, 'I-110 / I-10 構造高架と90日オフランプ', '実需と採算ゲートで都心広場へ接続する高架網', 'I-110 / I-10 VIADUCT & 90D OFF-RAMP', 'Caltrans structural piers & 30/60/90-day unit-margin gates');
registerPin(6, 6.8, 5.4, -16.5, 'DTLA摩天楼と6番街バイアダクトへ加速', 'B2B・B2C・非営利の3車線が複利合流する本線', 'DTLA SKYLINE & 6TH ST VIADUCT', 'B2B, D2C & Non-Profit lanes compounding across Los Angeles');
const w6 = new THREE.Group();
w6.visible = false;
scene.add(w6);
worldGroups.push(w6);
const plane08Config = {
scene,
camera,
renderer,
worldGroup: w6,
containerEl: (renderer && renderer.domElement && renderer.domElement.parentElement) || document.body,
enableHud: true,
onPostBufferResize: (bw, bh) => {
if (typeof optRT !== 'undefined') {
optRT.setSize(Math.max(1, bw), Math.max(1, bh));
if (typeof optPrevRT !== 'undefined') optPrevRT.setSize(Math.max(1, bw), Math.max(1, bh));
optUniforms.uRes.value.set(Math.max(1, bw), Math.max(1, bh));
}
},
onRequestTourSeek: (normProg) => {
const pl8 = PLANES[7];
if (pl8) {
planeElapsed = THREE.MathUtils.clamp(normProg, 0, 0.999) * pl8.duration;
}
}
};
let _p8Instance = null;
let _p8Promise = null;
let _p8WantMount = false;
let _p8PendingOpts = null;
let _p8PendingTakeControl = false;
const _ensurePlane08 = () => {
if (_p8Instance) return Promise.resolve(_p8Instance);
if (!_p8Promise) {
_p8Promise = import('./scenes/plane08-flight/index.js?v=68')
.then((mod) => {
_p8Instance = mod.createPlane08Flight(plane08Config);
if (_p8WantMount && !_p8Instance.isMounted) {
_p8Instance.mount(_p8PendingOpts || { startNearEnd: false });
}
if (_p8PendingTakeControl && _p8Instance.droneController) {
_p8PendingTakeControl = false;
_p8Instance.droneController.takeControl();
}
return _p8Instance;
})
.catch((err) => {
console.error('[Plane08] Failed to lazy-load flight module:', err);
_p8Promise = null;
return null;
});
}
return _p8Promise;
};
const plane08Flight = {
get isMounted() { return _p8Instance ? _p8Instance.isMounted : _p8WantMount; },
get droneController() {
if (_p8Instance) return _p8Instance.droneController;
return {
takeControl() {
_p8PendingTakeControl = true;
_p8WantMount = true;
_ensurePlane08();
}
};
},
mount(opts) {
_p8WantMount = true;
_p8PendingOpts = opts || { startNearEnd: false };
if (_p8Instance) {
if (!_p8Instance.isMounted) _p8Instance.mount(_p8PendingOpts);
} else {
_ensurePlane08();
}
},
unmount() {
_p8WantMount = false;
_p8PendingTakeControl = false;
if (_p8Instance && _p8Instance.isMounted) _p8Instance.unmount();
},
resize() {
return _p8Instance ? _p8Instance.resize() : false;
},
isHoldingPlane() {
return _p8Instance ? _p8Instance.isHoldingPlane() : false;
},
update(frame) {
if (_p8Instance && _p8Instance.isMounted) _p8Instance.update(frame);
}
};
const planeRail = document.getElementById('planeRail');
PLANES.forEach((pl, i) => {
const row = document.createElement('div');
row.className = 'plane-node notranslate' + (i === 0 ? ' active' : '');
row.setAttribute('translate', 'no');
row.title = `0${i + 1} · ${RAIL_TITLES[i]}`;
row.innerHTML =
`<span class="plane-seal notranslate" translate="no">${pl.kanji}</span>` +
`<span class="plane-meta notranslate" translate="no">` +
`<span class="plane-idx">PLANE 0${i + 1}</span>` +
`<span class="plane-name">${RAIL_TITLES[i]}</span>` +
`</span>`;
row.dataset.planeIdx = String(i);
row.dataset.kanji = pl.kanji;
row.addEventListener('click', () => {
if (i > 0 && typeof gatePuzzleUnlocked !== 'undefined' && !gatePuzzleUnlocked) {
if (typeof promptSolveGateCipher === 'function') promptSolveGateCipher();
return;
}
if (i !== activePlaneIdx) activateWorld(i, false, false);
});
planeRail.appendChild(row);
});
const fwHuge = document.getElementById('fwHuge');
const fwSub = document.getElementById('fwSub');
const pmvQuoteWrap = document.getElementById('pmvQuoteWrap');
const pmvQuoteEyebrow = document.getElementById('pmvQuoteEyebrow');
const pmvQuoteText = document.getElementById('pmvQuoteText');
const pmvQuoteTag = document.getElementById('pmvQuoteTag');
const beatPulseFrame = document.getElementById('beatPulseFrame');
const anamorphicSweep = document.getElementById('anamorphicSweep');
const pmvFlash = document.getElementById('pmvFlash');
function triggerAnamorphicSweep() {
anamorphicSweep.classList.remove('fire');
void anamorphicSweep.offsetWidth;
anamorphicSweep.classList.add('fire');
}
function triggerPmvFlash() {
pmvFlash.classList.add('hit');
setTimeout(() => pmvFlash.classList.remove('hit'), 110);
}
function updateFoundingQuote(idx) {
const q = FOUNDING_QUOTES[idx % FOUNDING_QUOTES.length];
pmvQuoteWrap.classList.add('swapping');
setTimeout(() => {
fwHuge.textContent = q.huge;
fwSub.textContent = q.sub;
pmvQuoteEyebrow.textContent = q.eye;
pmvQuoteText.textContent = lang === 'ja' ? q.ja : q.en;
pmvQuoteTag.textContent = q.tag;
pmvQuoteWrap.classList.remove('swapping');
}, 190);
}
const storyStage = document.getElementById('storyStage');
const planeTag = document.getElementById('planeTag');
const planePillar = document.getElementById('planePillar');
const planeTitle = document.getElementById('planeTitle');
const planeLead = document.getElementById('planeLead');
const offshootGrid = document.getElementById('offshootGrid');
const liveScaleBadge = document.getElementById('liveScaleBadge');
const planeCounter = document.getElementById('planeCounter');
const voyageFill = document.getElementById('voyageFill');
const paceNeedle = document.getElementById('paceNeedle');
const paceReadout = document.getElementById('paceReadout');
const apertureTransition = document.getElementById('apertureTransition');
function updatePinLanguage() {
spatialPinsData.forEach(p => {
const pair = lang === 'ja' ? p.ja : p.en;
p.el.querySelector('.pin-head').textContent = pair[0];
p.el.querySelector('.pin-sub').textContent = pair[1];
});
}
Object.assign(PLANE_EXAMPLES, EXTRA_PLANE_EXAMPLES);
const examplePopup = document.getElementById('examplePopup');
const exPopTag = document.getElementById('exPopTag');
const exPopTitle = document.getElementById('exPopTitle');
const exPopBody = document.getElementById('exPopBody');
const exPopCaption = document.getElementById('exPopCaption');
let popupOpen = false;
let aboutOpen = false;
let gateOpen = false;
let revealRunning = false;
function hideExamplePopup(dissipate) {
if (!popupOpen) return;
popupOpen = false;
examplePopup.classList.remove('open', 'expanded');
if (dissipate) {
examplePopup.classList.add('dissipating');
setTimeout(() => examplePopup.classList.remove('dissipating'), 360);
}
}
function showExamplePopup(refKey) {
const ref = PLANE_EXAMPLES[refKey];
if (!ref) return;
exPopTag.textContent = ref.tag;
exPopTitle.textContent = lang === 'ja' ? ref.titleJa : ref.titleEn;
exPopCaption.textContent = lang === 'ja' ? ref.captionJa : ref.captionEn;
if (ref.img) {
const pills = (ref.kpis || []).map(k => `<span class="ex-kpi-pill">${k}</span>`).join('');
const bullets = ((lang === 'ja' ? ref.bulletsJa : ref.bulletsEn) || [])
.map(b => `<li>${b}</li>`).join('');
exPopBody.innerHTML =
`<div class="ex-3d-wrap" id="ex3dWrap">` +
`<img src="${ref.img}" alt="${exPopTitle.textContent}" class="ex-pop-media" id="exPopImg" />` +
(pills ? `<div class="ex-kpi-strip">${pills}</div>` : '') +
(bullets ? `<ul class="ex-breakdown-list">${bullets}</ul>` : '') +
`</div>`;
const im = document.getElementById('exPopImg');
im.addEventListener('click', () => examplePopup.classList.toggle('expanded'));
examplePopup.onpointermove = ev => {
const rect = examplePopup.getBoundingClientRect();
const nx = ((ev.clientX - rect.left) / Math.max(1, rect.width)) - 0.5;
const ny = ((ev.clientY - rect.top) / Math.max(1, rect.height)) - 0.5;
examplePopup.style.setProperty('--pry', (nx * 14).toFixed(2) + 'deg');
examplePopup.style.setProperty('--prx', (-ny * 12).toFixed(2) + 'deg');
};
examplePopup.onpointerleave = () => {
examplePopup.style.setProperty('--pry', '0deg');
examplePopup.style.setProperty('--prx', '0deg');
};
} else {
exPopBody.innerHTML = `<div class="ex-wireframe-box">
            <svg viewBox="0 0 320 170" width="100%" height="100%" aria-hidden="true">
              <defs>
                <linearGradient id="wfGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#00ffc6" stop-opacity="0.7"/>
                  <stop offset="100%" stop-color="#f4a261" stop-opacity="0.7"/>
                </linearGradient>
              </defs>
              <g stroke="rgba(144,224,239,0.22)" stroke-width="1">
                <line x1="20" y1="140" x2="300" y2="140"/>
                <line x1="55" y1="120" x2="265" y2="120"/>
                <line x1="90" y1="100" x2="230" y2="100"/>
                <line x1="60" y1="140" x2="115" y2="85"/>
                <line x1="260" y1="140" x2="205" y2="85"/>
              </g>
              <polygon points="105,126 160,98 215,126 160,150" fill="rgba(0,255,198,0.08)" stroke="url(#wfGrad)" stroke-width="1.4"/>
              <rect x="128" y="64" width="64" height="44" fill="rgba(144,224,239,0.06)" stroke="#90e0ef" stroke-width="1.2" stroke-dasharray="3 2"/>
              <circle cx="132" cy="84" r="7" fill="#00ffc6"/>
              <circle cx="188" cy="74" r="7" fill="#fb7185"/>
              <line x1="132" y1="84" x2="188" y2="74" stroke="#f8c471" stroke-width="1.4" stroke-dasharray="4 3"/>
              <text x="16" y="24" fill="#00ffc6" font-family="JetBrains Mono,monospace" font-size="9">N3XUS FIGHT LAB · 3D REPLAY RECONSTRUCTION</text>
              <text x="16" y="38" fill="rgba(255,255,255,0.65)" font-family="JetBrains Mono,monospace" font-size="8.5">ORBIT / FOLLOW A / FOLLOW B / DUEL · 0.5× 1× 2×</text>
            </svg>
          </div>`;
}
examplePopup.classList.remove('dissipating', 'expanded');
examplePopup.classList.add('open');
popupOpen = true;
}
document.getElementById('exPopClose').addEventListener('click', () => hideExamplePopup(true));
const holoDock = document.getElementById('holoDock');
const holoDockStage = document.getElementById('holoDockStage');
const holoDockImg = document.getElementById('holoDockImg');
const holoDockTitle = document.getElementById('holoDockTitle');
const holoDockEyebrow = document.getElementById('holoDockEyebrow');
const holoDockHint = document.getElementById('holoDockHint');
const holoDockTabs = document.getElementById('holoDockTabs');
let activeDockRefKey = '0-0';
function renderHoloDock(planeIdx) {
if (!holoDock) return;
if (planeIdx === 7) {
holoDock.style.display = 'none';
return;
}
holoDock.style.display = '';
const keys = PLANE_DOCK_KEYS[planeIdx] || ['0-0'];
if (keys.indexOf(activeDockRefKey) === -1) activeDockRefKey = keys[0];
const item = PLANE_EXAMPLES[activeDockRefKey] || PLANE_EXAMPLES[keys[0]];
holoDockEyebrow.textContent = `3D ARTIFACT // 0${planeIdx + 1}`;
holoDockHint.textContent = lang === 'ja' ? '拡大表示 ↗' : 'INSPECT ↗';
holoDockImg.src = item.img;
holoDockImg.alt = lang === 'ja' ? item.titleJa : item.titleEn;
holoDockTitle.textContent = lang === 'ja' ? item.titleJa : item.titleEn;
if (keys.length > 1) {
holoDockTabs.style.display = 'flex';
holoDockTabs.innerHTML = keys.map((k, idx) =>
`<button type="button" class="holo-tab-btn${k === activeDockRefKey ? ' active' : ''}" data-dkey="${k}">0${idx + 1} · VIEW</button>`
).join('');
holoDockTabs.querySelectorAll('.holo-tab-btn').forEach(b => {
b.addEventListener('click', ev => {
ev.stopPropagation();
activeDockRefKey = b.getAttribute('data-dkey');
renderHoloDock(activePlaneIdx);
});
});
} else {
holoDockTabs.style.display = 'none';
holoDockTabs.innerHTML = '';
}
}
if (holoDock && holoDockStage) {
holoDockStage.addEventListener('click', () => showExamplePopup(activeDockRefKey));
holoDock.addEventListener('pointermove', ev => {
const r = holoDock.getBoundingClientRect();
const nx = ((ev.clientX - r.left) / Math.max(1, r.width)) - 0.5;
const ny = ((ev.clientY - r.top) / Math.max(1, r.height)) - 0.5;
holoDockStage.style.setProperty('--hry', (nx * 18).toFixed(2) + 'deg');
holoDockStage.style.setProperty('--hrx', (-ny * 14).toFixed(2) + 'deg');
});
holoDock.addEventListener('pointerleave', () => {
holoDockStage.style.setProperty('--hry', '0deg');
holoDockStage.style.setProperty('--hrx', '0deg');
});
}
let spotlightReadingHold = false;
function renderCards(copy) {
const seeMoreLbl = lang === 'ja' ? '3Dで見る ↗' : '3D Inspect ↗';
const holdHintLbl = lang === 'ja' ? '⏸ 閲覧中ホールド' : '⏸ HOLDING SPOTLIGHT';
const stepper = document.getElementById('spotlightStepper');
if (stepper) {
stepper.innerHTML = copy.offshoots.map((c, idx) => {
const fullSeed = (c.seed.split('//')[1] || c.seed).trim();
return `<button type="button" class="spot-step-btn${idx === 0 ? ' active' : ''}" data-sidx="${idx}" title="${escapeHtmlSafe('0' + (idx + 1) + ' · ' + fullSeed)}">` +
`<span class="autoscroll-h-port spot-step-port" data-autoscroll="horizontal"><span class="autoscroll-h-track spot-step-track">0${idx + 1} · ${escapeHtmlSafe(fullSeed)}</span></span>` +
`<span class="spot-step-progress" id="spotStepProg${idx}"></span>` +
`</button>`;
}).join('');
stepper.querySelectorAll('.spot-step-btn').forEach(btn => {
btn.addEventListener('click', () => {
const idx = parseInt(btn.dataset.sidx || '0', 10) || 0;
const curPl = PLANES[activePlaneIdx];
if (curPl) {
planeElapsed = (idx / 3) * curPl.duration + 40;
lastSubStageKey = '';
updateSequentialStageFocus(activePlaneIdx, idx, planeElapsed / curPl.duration);
}
});
});
}
const snapBtnLbl = lang === 'ja' ? '詳細を見る ↗' : 'Snapshot ↗';
offshootGrid.innerHTML = copy.offshoots.map((c, idx) => {
const refKey = activePlaneIdx + '-' + idx;
const refObj = PLANE_EXAMPLES[refKey];
const snapId = c.snapId || 'ai-factory';
let thumbHtml = '';
if (refObj && refObj.img) {
thumbHtml = `<button type="button" class="spot-thumb-btn see-more-btn" data-ref="${refKey}" title="${escapeHtmlSafe(seeMoreLbl)}">` +
`<img src="${refObj.img}" alt="" class="spot-thumb-img" loading="lazy" />` +
`<span class="mono text-[8.5px]" style="color:var(--ice);">${seeMoreLbl}</span>` +
`</button>`;
} else if (refObj) {
thumbHtml = `<button type="button" class="see-more-btn" data-ref="${refKey}">${seeMoreLbl}</button>`;
}
const actionsHtml = `<div class="spot-actions-col">` +
`<button type="button" class="spot-snap-btn open-snap-btn" data-snap="${escapeHtmlSafe(snapId)}" title="Open Investor Technical Project Snapshot">${snapBtnLbl}</button>` +
thumbHtml +
`</div>`;
return `<div class="offshoot-card ${idx === 0 ? 'stage-focused' : 'stage-dimmed'}">` +
`<div class="spot-card-main">` +
`<div class="flex items-center justify-between gap-2">` +
`<div class="autoscroll-h-port" data-autoscroll="horizontal" style="flex:1 1 auto;min-width:0;"><span class="autoscroll-h-track mono offshoot-seed">${escapeHtmlSafe(c.seed)}</span></div>` +
`<span class="spot-hold-pill">${holdHintLbl}</span>` +
`</div>` +
`<div class="autoscroll-v-port offshoot-product-port" data-autoscroll="vertical"><div class="autoscroll-v-track offshoot-product">${escapeHtmlSafe(c.product)}</div></div>` +
`<div class="offshoot-footer" style="margin-top:6px;">` +
`<div class="autoscroll-h-port" data-autoscroll="horizontal"><span class="autoscroll-h-track mono offshoot-gate">${escapeHtmlSafe(c.gate)}</span></div>` +
`</div>` +
`</div>` +
actionsHtml +
`</div>`;
}).join('');
offshootGrid.querySelectorAll('.offshoot-card').forEach(card => {
card.addEventListener('pointerenter', () => {
spotlightReadingHold = true;
filterHoverBoost = 1400;
});
card.addEventListener('pointerleave', () => {
spotlightReadingHold = false;
});
card.addEventListener('touchstart', () => { spotlightReadingHold = true; }, { passive: true });
card.addEventListener('touchend', () => { setTimeout(() => { spotlightReadingHold = false; }, 1200); }, { passive: true });
});
offshootGrid.querySelectorAll('.see-more-btn').forEach(btn => {
btn.addEventListener('click', e => {
e.stopPropagation();
showExamplePopup(btn.dataset.ref);
});
});
offshootGrid.querySelectorAll('.open-snap-btn').forEach(btn => {
btn.addEventListener('click', e => {
e.stopPropagation();
if (typeof window.openInvestorProjectSnapshot === 'function') {
window.openInvestorProjectSnapshot(btn.dataset.snap, e);
}
});
});
lastSubStageKey = '';
if (typeof window.refreshAutoScrollPorts === 'function') window.refreshAutoScrollPorts(true);
}
function getClientMode() {
const vw = window.innerWidth;
const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
const isTouch = coarse || ('ontouchstart' in window && vw <= 1180);
const tier = vw <= 680 ? 'mobile' : (vw <= 1180 ? 'tablet' : 'desktop');
return { tier, isTouch };
}
function hapticTap(ms) {
try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (_) {}
}
function applyLanguageChrome() {
try { localStorage.setItem('heroin_digital_lang', lang); } catch (_) {}
const cm = getClientMode();
document.documentElement.setAttribute('data-lang', lang);
document.documentElement.setAttribute('lang', lang);
document.documentElement.setAttribute('data-device', cm.tier);
document.documentElement.setAttribute('data-input', cm.isTouch ? 'touch' : 'mouse');
document.getElementById('lblJa').className = lang === 'ja' ? 'lang-active' : 'lang-dim';
document.getElementById('lblEn').className = lang === 'en' ? 'lang-active' : 'lang-dim';
const brandNameEl = document.getElementById('brandName');
if (brandNameEl) {
brandNameEl.textContent = lang === 'ja'
? 'BYTE & KAZZ // システム開発・日次現場運用'
: 'BYTE & KAZZ // SYSTEMS & DAILY OPERATIONS';
}
document.getElementById('brandSub').textContent = lang === 'ja'
? '毎日の現場運営をAIで拡張する · 検証ハーネス・3D計測・遠隔放送インフラ'
: 'DAILY OPERATIONS AUGMENTED BY AI · VERIFICATION, 3D TELEMETRY & LIVE INFRASTRUCTURE';
document.getElementById('paceSlowLbl').textContent = lang === 'ja' ? '戻/緩' : 'REV';
document.getElementById('paceFastLbl').textContent = lang === 'ja' ? '加速' : 'FAST';
const scrollEl = document.getElementById('scrollCueText');
if (scrollEl) {
if (cm.isTouch || cm.tier !== 'desktop') {
scrollEl.textContent = lang === 'ja'
? '上下スワイプで速度 · 左の印で移動'
: 'Swipe ↑/↓ pace · Tap seals to jump';
} else {
scrollEl.textContent = lang === 'ja'
? 'スクロール ↓ 加速 · ↑ 減速・戻る'
: 'Scroll ↓ faster · ↑ slow / rewind';
}
}
document.getElementById('aboutBtnLabel').textContent = cm.tier === 'mobile'
? (lang === 'ja' ? 'プロフィール' : 'ABOUT')
: (lang === 'ja' ? 'プロフィール' : 'ABOUT ME');
document.getElementById('sourcesBtn').textContent = lang === 'ja' ? '出典・データ' : 'SOURCES';
const vb = document.getElementById('vouchTriggerBtn');
if (vb) {
vb.textContent = cm.tier === 'mobile'
? (lang === 'ja' ? '応援+プラチナ券 ✦' : 'VOUCH +1 PLATINUM ✦')
: (lang === 'ja' ? '応援署名（プラチナ挑戦券+1）✦' : 'LEAVE VOUCH (+1 PLATINUM TICKET) ✦');
}
const mfb = document.getElementById('manifestoBtnLabel');
if (mfb) {
mfb.textContent = lang === 'ja' ? 'マニフェスト' : 'MANIFESTO';
}
const bSub = document.getElementById('brandSub');
if (bSub) {
bSub.textContent = lang === 'ja'
? '毎日の現場運営をAIで拡張する · 検証ハーネス・3D計測・遠隔放送インフラ'
: 'DAILY OPERATIONS AUGMENTED BY AI · VERIFICATION, 3D TELEMETRY & LIVE INFRASTRUCTURE';
}
const db = document.getElementById('dispatchBtnLabel');
if (db) {
db.textContent = cm.tier === 'mobile'
? (lang === 'ja' ? 'ブログ' : 'BLOG')
: (lang === 'ja' ? 'ブログ・掲示板' : 'DISPATCH / FORUM');
}
const abLbl = document.getElementById('arenaTriggerLbl');
const fpNow = (typeof vaultState !== 'undefined' && vaultState) ? vaultState.pityCount : 0;
if (abLbl) {
abLbl.textContent = cm.tier === 'mobile'
? (lang === 'ja' ? `抽選 ${fpNow}/9` : `FLIP ${fpNow}/9`)
: (lang === 'ja' ? `カード抽選 · ${fpNow}/9 保証` : `FLIP · ${fpNow}/9 FOUNDER`);
}
document.getElementById('briefingBtn').textContent = lang === 'ja' ? '支援・出資 ↗' : 'Donate | Invest ↗';
const awLbl = document.getElementById('awakeBtnLbl');
if (awLbl) {
const awakeOn = (typeof wakeLockUserEnabled === 'boolean') ? wakeLockUserEnabled : true;
awLbl.textContent = awakeOn
? (lang === 'ja' ? '常時ON' : 'AWAKE')
: (lang === 'ja' ? '自動消灯' : 'SLEEP OK');
}
const RAIL_TITLES_JA = ['門・起点', '多次元', '宇宙', '細胞', '大脳', '分子', '都市高速', '世界の空'];
document.querySelectorAll('#planeRail .plane-node').forEach((n, idx) => {
const nm = n.querySelector('.plane-name');
if (nm) nm.textContent = (lang === 'ja' ? RAIL_TITLES_JA[idx] : RAIL_TITLES[idx]) || nm.textContent;
const sub = n.querySelector('.plane-idx');
if (sub) sub.textContent = lang === 'ja' ? `第0${idx + 1}層` : `PLANE 0${idx + 1}`;
});
const ldBtn = document.getElementById('lookdevToggleBtn');
if (ldBtn) ldBtn.textContent = lang === 'ja' ? '画質・演出 [G]' : 'LOOK-DEV [G]';
const koanBtn = document.getElementById('koanHeaderLbl') || document.getElementById('koanTriggerBtn');
if (koanBtn) koanBtn.textContent = lang === 'ja' ? '公案 / 0x∅ PUZZLE' : '0x∅ HUMAN PUZZLE';
const tickerEl = document.querySelector('#valuesTickerWrap .values-ticker');
if (tickerEl) {
tickerEl.innerHTML = lang === 'ja'
? '<span>誠実 · 正しいことを貫く</span><span>信頼 · 約束した人のそばに立つ</span><span>実力 · 見せかけではなく結果で語る</span><span>自律 · 納得の上で選ぶ自由を尊重する</span><span>進化 · 仕組みを毎日磨き続ける</span><span>公正 · 生み出した価値に見合う対価を</span><span>責任 · 託された人と資源を守り抜く</span><span>真実 · 心地よい嘘より正確な現実を</span>'
: '<span>INTEGRITY · Doing what is right</span><span>LOYALTY · Standing by people you commit to</span><span>COMPETENCE · Genuine results over appearances</span><span>AUTONOMY · Respecting informed decisions</span><span>GROWTH · Continuously improving systems</span><span>FAIRNESS · Real value proportional to contribution</span><span>STEWARDSHIP · Owning people &amp; resources entrusted</span><span>TRUTH · Accurate reality over comfort</span>';
}
if (typeof syncVoyageUnlockHUD === 'function') syncVoyageUnlockHUD();
updatePinLanguage();
}
function triggerPmvTransitionAudio(targetPlaneIdx) {
if (!audioRunning || !audioCtx || !masterGain || !padBus) return;
try {
const now = audioCtx.currentTime;
const eqFreqs = [8800, 11200, 12800, 3600, 7200, 9800, 13200, 15200];
const targetHz = eqFreqs[targetPlaneIdx] || 9500;
if (planeEQ) {
planeEQ.frequency.cancelScheduledValues(now);
planeEQ.frequency.setValueAtTime(Math.max(400, planeEQ.frequency.value), now);
planeEQ.frequency.exponentialRampToValueAtTime(380, now + 0.14);
planeEQ.frequency.exponentialRampToValueAtTime(Math.min(15500, targetHz * 1.22), now + 0.30);
planeEQ.frequency.setTargetAtTime(targetHz, now + 0.34, 0.25);
}
const nLen = Math.floor(audioCtx.sampleRate * 0.42);
const nBuf = audioCtx.createBuffer(1, nLen, audioCtx.sampleRate);
const nData = nBuf.getChannelData(0);
for (let i = 0; i < nLen; i++) nData[i] = (Math.random() * 2 - 1) * Math.sin((i / nLen) * Math.PI);
const nSrc = audioCtx.createBufferSource();
nSrc.buffer = nBuf;
const bp = audioCtx.createBiquadFilter();
bp.type = 'bandpass';
bp.Q.value = 2.4;
bp.frequency.setValueAtTime(240, now);
bp.frequency.exponentialRampToValueAtTime(4600, now + 0.19);
bp.frequency.exponentialRampToValueAtTime(520, now + 0.40);
const wGain = audioCtx.createGain();
wGain.gain.setValueAtTime(0.0001, now);
wGain.gain.linearRampToValueAtTime(0.15, now + 0.18);
wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.41);
nSrc.connect(bp); bp.connect(wGain); wGain.connect(padBus);
if (reverbSend) wGain.connect(reverbSend);
nSrc.start(now); nSrc.stop(now + 0.42);
const hitT = now + 0.17;
const subOsc = audioCtx.createOscillator();
const subGain = audioCtx.createGain();
subOsc.type = 'sine';
subOsc.frequency.setValueAtTime(118, hitT);
subOsc.frequency.exponentialRampToValueAtTime(36, hitT + 0.28);
subGain.gain.setValueAtTime(0.0001, hitT);
subGain.gain.linearRampToValueAtTime(0.32, hitT + 0.012);
subGain.gain.exponentialRampToValueAtTime(0.0001, hitT + 0.44);
subOsc.connect(subGain);
subGain.connect(drumBus || padBus);
subOsc.start(hitT); subOsc.stop(hitT + 0.46);
const rootHz = MODERN_CHORDS[targetPlaneIdx % MODERN_CHORDS.length].keys[2] * 2;
const chOsc = audioCtx.createOscillator();
const chGain = audioCtx.createGain();
chOsc.type = 'triangle';
chOsc.frequency.setValueAtTime(rootHz, hitT);
chOsc.frequency.exponentialRampToValueAtTime(rootHz * 1.5, hitT + 0.09);
chGain.gain.setValueAtTime(0.0001, hitT);
chGain.gain.linearRampToValueAtTime(0.045, hitT + 0.015);
chGain.gain.exponentialRampToValueAtTime(0.0001, hitT + 0.52);
chOsc.connect(chGain); chGain.connect(padBus);
if (reverbSend) chGain.connect(reverbSend);
chOsc.start(hitT); chOsc.stop(hitT + 0.55);
const snapOsc = audioCtx.createOscillator();
const snapGain = audioCtx.createGain();
snapOsc.type = 'sawtooth';
snapOsc.frequency.setValueAtTime(1950, hitT);
snapOsc.frequency.exponentialRampToValueAtTime(140, hitT + 0.045);
snapGain.gain.setValueAtTime(0.0001, hitT);
snapGain.gain.linearRampToValueAtTime(0.085, hitT + 0.004);
snapGain.gain.exponentialRampToValueAtTime(0.0001, hitT + 0.055);
snapOsc.connect(snapGain); snapGain.connect(drumBus || padBus);
snapOsc.start(hitT); snapOsc.stop(hitT + 0.06);
const afterT = now + 0.34;
const aftOsc = audioCtx.createOscillator();
const aftGain = audioCtx.createGain();
aftOsc.type = 'sine';
aftOsc.frequency.setValueAtTime(84, afterT);
aftOsc.frequency.exponentialRampToValueAtTime(34, afterT + 0.16);
aftGain.gain.setValueAtTime(0.0001, afterT);
aftGain.gain.linearRampToValueAtTime(0.14, afterT + 0.01);
aftGain.gain.exponentialRampToValueAtTime(0.0001, afterT + 0.19);
aftOsc.connect(aftGain); aftGain.connect(drumBus || padBus);
aftOsc.start(afterT); aftOsc.stop(afterT + 0.20);
} catch (_) {}
}
function evalPmvVelocityGraph(u) {
const x = Math.max(0, Math.min(1, u));
let prog;
if (x < 0.46) {
const k = x / 0.46;
prog = 0.48 * Math.pow(k, 5.2);
} else if (x < 0.50) {
prog = 0.48 + ((x - 0.46) / 0.04) * 0.06;
} else {
const k = (x - 0.50) / 0.50;
prog = 0.54 + 0.46 * (1.0 - Math.pow(1.0 - k, 5.4));
}
const primarySpike = Math.exp(-Math.pow((x - 0.48) * 5.8, 2.0)) * 1.12;
const aftershockBounce = Math.exp(-Math.pow((x - 0.76) * 13.5, 2.0)) * 0.36;
const preCoil = Math.exp(-Math.pow((x - 0.16) * 11.0, 2.0)) * 0.22;
const vel = Math.min(1.22, primarySpike + aftershockBounce + preCoil);
return { prog, vel };
}
function activateWorld(newIdx, startNearEnd, instant) {
const wrappedIdx = (newIdx + PLANES.length) % PLANES.length;
const prevIdx = activePlaneIdx;
const forwardStep = ((wrappedIdx - prevIdx + PLANES.length) % PLANES.length) <= 3 && !startNearEnd;
const dirSign = forwardStep ? 1.0 : -1.0;
const transMode = (prevIdx === 5 && wrappedIdx === 6 && forwardStep)
? 5
: (forwardStep ? ((prevIdx * 2 + 1) % 7) : (wrappedIdx % 7));
const switchScene = () => {
if (activePlaneIdx === 7 && wrappedIdx !== 7 && plane08Flight.isMounted) {
plane08Flight.unmount();
}
activePlaneIdx = wrappedIdx;
document.documentElement.setAttribute('data-plane', String(activePlaneIdx));
const pl = PLANES[activePlaneIdx];
planeElapsed = startNearEnd ? pl.duration * 0.88 : 0;
worldGroups.forEach((wg, i) => { wg.visible = (i === activePlaneIdx); });
if (activePlaneIdx === 7 && !plane08Flight.isMounted) {
plane08Flight.mount({ startNearEnd: Boolean(startNearEnd) });
}
renderer.setClearColor(pl.bgHex, 1);
scene.fog.color.setHex(pl.bgHex);
scene.fog.density = pl.fogDensity;
if (activePlaneIdx !== 7 && Math.abs(camera.fov - 50) > 0.05) { camera.fov = 50; camera.updateProjectionMatrix(); }
Array.from(planeRail.children).forEach((el, i) => el.classList.toggle('active', i === activePlaneIdx));
const segWrap = document.getElementById('jumpSegments');
if (segWrap) Array.from(segWrap.children).forEach((el, i) => el.classList.toggle('active', i === activePlaneIdx));
if (planeEQ && audioCtx && !pmvTransActive) {
const eqFreqs = [8800, 11200, 12800, 3600, 7200, 9800, 13200, 15200];
planeEQ.frequency.setTargetAtTime(eqFreqs[activePlaneIdx] || 9500, audioCtx.currentTime, 0.35);
}
setTextIfChanged(liveScaleBadge, pl.scaleLabel);
setTextIfChanged(planeCounter, String(activePlaneIdx + 1).padStart(2, '0') + ' / ' + String(PLANES.length).padStart(2, '0'));
const copy = pl[lang];
planeTag.textContent = copy.tag;
planePillar.textContent = copy.pillar;
planeTitle.textContent = copy.title;
planeLead.textContent = copy.lead;
const msEl = document.getElementById('marketStatBadge');
if (msEl && PLANE_MARKET_STATS[activePlaneIdx]) msEl.textContent = PLANE_MARKET_STATS[activePlaneIdx][lang];
activeDockRefKey = (PLANE_DOCK_KEYS[activePlaneIdx] || ['0-0'])[0];
renderCards(copy);
renderHoloDock(activePlaneIdx);
updateFoundingQuote(activePlaneIdx);
};
if (instant) {
pmvTransActive = false;
optUniforms.uTransActive.value = 0.0;
optUniforms.uTransVel.value = 0.0;
switchScene();
return;
}
if (isTransitioning) return;
hideExamplePopup(true);
const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reducedMotion) {
isTransitioning = true;
storyStage.classList.add('fading');
setTimeout(() => {
switchScene();
storyStage.classList.remove('fading');
isTransitioning = false;
}, 220);
return;
}
if (!renderer.isFallback2D && !webglContextLost) {
try {
renderer.setRenderTarget(optPrevRT);
renderer.render(scene, camera);
renderer.setRenderTarget(null);
} catch (_) {
renderer.setRenderTarget(null);
}
}
isTransitioning = true;
pmvTransActive = true;
pmvTransElapsed = 0.0;
const syncBpm = THREE.MathUtils.clamp(136 * (0.85 + Math.min(1.6, Math.abs(paceScale)) * 0.15), 112, 168);
pmvTransDuration = (60.0 / syncBpm) * 1.5;
optUniforms.uTransActive.value = 1.0;
optUniforms.uTransProg.value = 0.0;
optUniforms.uTransVel.value = 0.0;
optUniforms.uTransMode.value = transMode;
optUniforms.uTransDir.value = dirSign;
transitionPunch = 0.85;
pmvCamFovKick = (transMode === 2 || transMode === 4 || transMode === 0) ? 13.5 : 9.5;
pmvCamRoll = ((transMode === 1 || transMode === 4) ? 0.092 : 0.046) * dirSign;
pmvCamZKick = (transMode === 0 || transMode === 2 || transMode === 4) ? 2.1 : 1.35;
kickPulse = Math.max(kickPulse, 0.92);
const scopeTop = document.getElementById('pmvScopeTop');
const scopeBot = document.getElementById('pmvScopeBot');
if (scopeTop) scopeTop.classList.add('active');
if (scopeBot) scopeBot.classList.add('active');
const targetPl = PLANES[wrappedIdx];
const stampEl = document.getElementById('pmvImpactStamp');
const stampK = document.getElementById('pmvStampKanji');
const stampC = document.getElementById('pmvStampCode');
if (stampEl && stampK && stampC && targetPl) {
stampK.textContent = targetPl.kanji;
stampC.textContent = targetPl.scaleLabel.replace('·', '//');
stampEl.classList.remove('fire');
void stampEl.offsetWidth;
stampEl.classList.add('fire');
}
triggerWarpBurst(transMode, dirSign);
triggerPmvTransitionAudio(wrappedIdx);
storyStage.classList.add('fading');
worldGroups.forEach((wg, i) => { wg.visible = (i === wrappedIdx); });
renderer.setClearColor(targetPl.bgHex, 1);
scene.fog.color.setHex(targetPl.bgHex);
scene.fog.density = targetPl.fogDensity;
setTimeout(() => {
switchScene();
requestAnimationFrame(() => {
storyStage.classList.remove('fading');
});
}, 160);
setTimeout(() => {
if (scopeTop) scopeTop.classList.remove('active');
if (scopeBot) scopeBot.classList.remove('active');
}, 470);
setTimeout(() => {
pmvTransActive = false;
optUniforms.uTransActive.value = 0.0;
optUniforms.uTransVel.value = 0.0;
isTransitioning = false;
}, Math.round(pmvTransDuration * 1000));
}
let lastPaceTopStr = '', lastPaceCol = '';
function updatePaceHUD() {
let pct;
if (paceScale >= 1.0) pct = 42 + ((paceScale - 1.0) / 2.8) * 50;
else pct = 42 - ((1.0 - paceScale) / 3.2) * 36;
pct = Math.max(6, Math.min(94, pct));
const topStr = pct.toFixed(1) + '%';
if (topStr !== lastPaceTopStr) { lastPaceTopStr = topStr; paceNeedle.style.top = topStr; }
const pCol = paceScale < 0 ? '#90E0EF' : (paceScale > 1.4 ? '#F8C471' : '#F4A261');
if (pCol !== lastPaceCol) { lastPaceCol = pCol; paceNeedle.style.backgroundColor = pCol; }
setTextIfChanged(paceReadout, paceScale.toFixed(1) + '×');
const bpmEl = document.getElementById('liveBpmPill');
if (bpmEl) {
const tf = computeTempoFactorFromPace(paceScale);
const shownBpm = Math.round(BPM * tf);
setTextIfChanged(bpmEl, (paceScale < -0.05 ? '↺ ' : '') + shownBpm + ' BPM');
bpmEl.classList.toggle('fast', paceScale > 1.32);
bpmEl.classList.toggle('reverse', paceScale < -0.05);
bpmEl.classList.toggle('encore', voyageLoopStage >= 2);
}
const loopPill = document.getElementById('voyageLoopPill');
if (loopPill) {
const stageNamesEn = ['LOOP 1/4 · JAZZ', 'LOOP 2/4 · SYNTH+VOX', 'LOOP 3/4 · ORCH+BRASS', 'LOOP 4/4 · APEX CHOP'];
const stageNamesJa = ['1/4周 · JAZZ', '2/4周 · SYNTH+声', '3/4周 · 弦楽+金管', '4/4周 · CHOP極致'];
const stIdx = Math.max(1, Math.min(4, voyageLoopStage));
const stStr = String(stIdx);
if (loopPill.getAttribute('data-stage') !== stStr) loopPill.setAttribute('data-stage', stStr);
setTextIfChanged(loopPill, (lang === 'ja' ? stageNamesJa : stageNamesEn)[stIdx - 1]);
}
}
const volumeSliderEl = document.getElementById('volumeSlider');
const audioMuteBtnEl = document.getElementById('audioMuteBtn');
const gateMuteToggleEl = document.getElementById('gateMuteToggle');
const voyageLoopPillEl = document.getElementById('voyageLoopPill');
function setVoyageMusicalStage(nextStage, announceToast) {
voyageLoopStage = Math.max(1, Math.min(4, nextStage));
encoreAudioActive = voyageLoopStage >= 2;
if (chopGateGain && audioCtx) {
chopGateGain.gain.cancelScheduledValues(audioCtx.currentTime);
chopGateGain.gain.setValueAtTime(1.0, audioCtx.currentTime);
}
if (manipFilter && audioCtx) {
manipFilter.frequency.cancelScheduledValues(audioCtx.currentTime);
manipFilter.frequency.setValueAtTime(17500, audioCtx.currentTime);
manipFilter.Q.setValueAtTime(0.85, audioCtx.currentTime);
}
updatePaceHUD();
if (typeof syncVoyageUnlockHUD === 'function') syncVoyageUnlockHUD();
if (announceToast && typeof showUnlockToast === 'function') {
const descEn = [
'♫ VOYAGE 1 / 4 · JAZZ NOCTURNE: Swung Fender Rhodes F#m11, fingerpicked guitar, bowed cello, ambient choir & brushed ride.',
'♫ VOYAGE 2 / 4 · SYNTH & VOCAL CHOPS: Added Walking Upright Contrabass, Juno Poly-Synth & 16th Arp, Pitched Vocal Chops & Clave!',
'♫ VOYAGE 3 / 4 · SYMPHONIC BRASS & STRINGS: Added Legato + Spiccato Strings, French Horns, Jazz Brass Section & Muted Trumpet Solo!',
'♫ VOYAGE 4 / 4 · CHOPPED JAZZ-SYMPHONY APEX: Live MPC Beat-Chopping, Stutter Slicer, DJ Filter Throws & Full Fusion Drive!'
];
const descJa = [
'♫ 航海 1 / 4 · JAZZ NOCTURNE：F♯m11ローズピアノ、ギター、チェロ、アンビエント合唱、ジャズライドの基礎楽章。',
'♫ 航海 2 / 4 · SYNTH & VOCAL CHOPS：ウッドベースウォーキング、ポリシンセ＆アルペジオ、ボーカルチョップ、クラーベが重層化！',
'♫ 航海 3 / 4 · ORCHESTRA & JAZZ BRASS：オーケストラ弦楽（レガート＋スピッカート）、ホルン＆ジャズブラス隊、ミュートトランペット独奏が解放！',
'♫ 航海 4 / 4 · CHOPPED APEX：リアルタイムMPCビートチョップ、スタッタースライス、DJフィルター操作が全開する最高潮ミックス！'
];
showUnlockToast((lang === 'ja' ? descJa : descEn)[voyageLoopStage - 1]);
}
}
volumeSliderEl.addEventListener('input', e => {
const v = Number(e.target.value);
setVolume(v);
playMelodicVolumeTone(v, false);
});
if (audioMuteBtnEl) {
audioMuteBtnEl.addEventListener('click', () => {
const cur = Number(volumeSliderEl.value || 0);
const nextVol = cur > 1 ? 0 : (lastUnmutedVol || 65);
volumeSliderEl.value = String(nextVol);
setVolume(nextVol);
if (nextVol > 1) playMelodicVolumeTone(nextVol, true);
});
}
if (gateMuteToggleEl) {
gateMuteToggleEl.addEventListener('click', () => {
const gs = document.getElementById('gateVolSlider');
const cur = Number(gs ? gs.value : 65);
const nextVol = cur > 1 ? 0 : 65;
if (gs) gs.value = String(nextVol);
const pctEl = document.getElementById('gateVolPct');
if (pctEl) pctEl.textContent = nextVol > 0 ? (nextVol + '%') : 'MUTED';
gateMuteToggleEl.classList.toggle('is-muted', nextVol === 0);
gateMuteToggleEl.setAttribute('aria-pressed', String(nextVol > 0));
gateMuteToggleEl.textContent = nextVol > 0
? (lang === 'ja' ? '音声 ON · タップでミュート' : 'AUDIO ON · TAP TO MUTE')
: (lang === 'ja' ? 'ミュート中 · タップで音声 ON' : 'MUTED · TAP TO UNMUTE');
volumeSliderEl.value = String(nextVol);
if (!gateOpen) setVolume(nextVol);
playMelodicVolumeTone(nextVol, true);
});
}
document.getElementById('langToggle').addEventListener('click', () => {
lang = lang === 'ja' ? 'en' : 'ja';
applyLanguageChrome();
if (typeof syncKoanLanguage === 'function') syncKoanLanguage();
const copy = PLANES[activePlaneIdx][lang];
planeTag.textContent = copy.tag;
planePillar.textContent = copy.pillar;
planeTitle.textContent = copy.title;
planeLead.textContent = copy.lead;
renderCards(copy);
renderHoloDock(activePlaneIdx);
updateFoundingQuote(activePlaneIdx);
});
let _lastCipherWheelNudgeMs = 0;
window.addEventListener('wheel', e => {
if (e.target && e.target.closest) {
const vPort = e.target.closest('.autoscroll-v-port.is-overflowing');
if (vPort && typeof window.__manualScrubAutoScroll === 'function') {
window.__manualScrubAutoScroll(vPort, e.deltaY);
return;
}
}
if (!gateOpen && !revealRunning && activePlaneIdx === 0 && typeof gatePuzzleUnlocked !== 'undefined' && !gatePuzzleUnlocked && e.deltaY > 28 && planeElapsed >= 10.5) {
const nowMs = performance.now();
if (nowMs - _lastCipherWheelNudgeMs > 2200) {
_lastCipherWheelNudgeMs = nowMs;
if (typeof promptSolveGateCipher === 'function') promptSolveGateCipher();
}
}
spotlightReadingHold = false;
const delta = Math.max(-180, Math.min(180, e.deltaY));
targetPace = Math.max(-2.2, Math.min(3.8, targetPace + delta * 0.006));
}, { passive: true });
let touchStartX = null, touchSwipeLocked = false;
const TOUCH_SCROLL_EXCLUSION = '.offshoot-grid, .about-modal, .arena-modal, .dealroom-modal, .dispatch-modal, .sources-popover, .gate-card, .syringe-stage, .vouch-wall, .voyage-unlock-widget';
window.addEventListener('touchstart', e => {
if (!e.touches || e.touches.length !== 1) return;
if (e.target && e.target.closest && e.target.closest(TOUCH_SCROLL_EXCLUSION)) {
touchStartY = null; touchStartX = null; return;
}
touchStartY = e.touches[0].clientY;
touchStartX = e.touches[0].clientX;
touchSwipeLocked = false;
}, { passive: true });
window.addEventListener('touchmove', e => {
if (touchStartY === null || !e.touches || e.touches.length !== 1) return;
const curY = e.touches[0].clientY;
const curX = e.touches[0].clientX;
const dy = touchStartY - curY;
const dx = (touchStartX !== null) ? (curX - touchStartX) : 0;
if (!touchSwipeLocked && Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.8) {
touchSwipeLocked = true;
hapticTap(12);
activateWorld(activePlaneIdx + (dx < 0 ? 1 : -1), false, false);
touchStartY = null; touchStartX = null;
return;
}
spotlightReadingHold = false;
touchStartY = curY;
targetPace = Math.max(-2.2, Math.min(3.8, targetPace + dy * 0.014));
}, { passive: true });
window.addEventListener('touchend', () => { touchStartY = null; touchStartX = null; touchSwipeLocked = false; }, { passive: true });
window.addEventListener('pointermove', e => {
lookX = ((e.clientX / window.innerWidth) * 2 - 1) * 1.25;
lookY = (-(e.clientY / window.innerHeight) * 2 + 1) * 0.65;
const card = e.target && e.target.closest ? e.target.closest('.offshoot-card') : null;
if (card) {
const r = card.getBoundingClientRect();
card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
}
}, { passive: true });
window.addEventListener('deviceorientation', e => {
if (window.innerWidth > 1180 || e.gamma === null || e.beta === null) return;
lookX = Math.max(-1.1, Math.min(1.1, (e.gamma / 30)));
lookY = Math.max(-0.6, Math.min(0.6, ((e.beta - 45) / 40)));
}, { passive: true });
function getPortraitFovOffset() {
const aspect = window.innerWidth / Math.max(1, window.innerHeight);
return aspect < 0.85 ? (0.85 - aspect) * 24 : 0;
}
window.addEventListener('resize', () => {
const vw = window.innerWidth;
const devProfile = vw <= 680 ? 'mobile' : (vw <= 1180 ? 'tablet' : 'desktop');
document.documentElement.setAttribute('data-device', devProfile);
if (activePlaneIdx === 7 && plane08Flight.resize()) {
applyLanguageChrome();
return;
}
const targetFov = devProfile === 'mobile' ? 63 : (devProfile === 'tablet' ? 58 : 56);
const maxDpr = devProfile === 'mobile' ? 1.15 : (devProfile === 'tablet' ? 1.25 : 1.35);
if (activePlaneIdx !== 7 && Math.abs(camera.fov - targetFov) > 0.1) camera.fov = targetFov;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
camera.aspect = vw / Math.max(1, window.innerHeight);
camera.updateProjectionMatrix();
renderer.setSize(vw, window.innerHeight);
if (typeof optRT !== 'undefined') {
const optDpr = 1.0;
const rtW = Math.max(1, Math.floor(vw * optDpr));
const rtH = Math.max(1, Math.floor(window.innerHeight * optDpr));
optRT.setSize(rtW, rtH);
if (typeof optPrevRT !== 'undefined') optPrevRT.setSize(rtW, rtH);
optUniforms.uRes.value.set(vw, window.innerHeight);
}
applyLanguageChrome();
});
var webglContextLost = false;
function ensureFallback2dMounted() {
if (!fallback2dEngine) {
fallback2dEngine = createCanvas2dWorldFallback();
const hostEl = document.getElementById('planeCanvas');
if (hostEl && fallback2dEngine.domElement && !fallback2dEngine.domElement.parentNode) {
hostEl.appendChild(fallback2dEngine.domElement);
}
}
fallback2dEngine.setSize(window.innerWidth, window.innerHeight);
if (fallback2dEngine.domElement) fallback2dEngine.domElement.style.display = 'block';
return fallback2dEngine;
}
if (renderer && !renderer.isFallback2D && renderer.domElement && renderer.domElement.addEventListener) {
renderer.domElement.addEventListener('webglcontextlost', e => {
if (e && e.preventDefault) e.preventDefault();
webglContextLost = true;
ensureFallback2dMounted();
}, false);
renderer.domElement.addEventListener('webglcontextrestored', () => {
webglContextLost = false;
if (fallback2dEngine && fallback2dEngine.domElement) fallback2dEngine.domElement.style.display = 'none';
}, false);
}
const clock = new THREE.Clock();
const projVec = new THREE.Vector3();
let lastWallClockMs = performance.now();
let humanEntropyEvents = 1;
['wheel', 'pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach(ev => {
window.addEventListener(ev, e => {
if (!e || e.isTrusted !== false) humanEntropyEvents = Math.min(9999, humanEntropyEvents + 1);
}, { passive: true });
});
function animate() {
requestAnimationFrame(animate);
const nowWallMs = performance.now();
const rawWallDt = Math.max(0, Math.min(100, nowWallMs - lastWallClockMs));
lastWallClockMs = nowWallMs;
const anyModalBlocking = (gateOpen || revealRunning || aboutOpen || briefingOpen || arenaOpen || dispatchOpen || vouchOpen || koanOpen);
if (document.hidden || anyModalBlocking) {
clock.getDelta();
return;
}
const dt = Math.min(clock.getDelta(), 0.05);
if (typeof window.__stepAutoScrollEngine === 'function' && !reducedMotionAutoScroll) {
window.__stepAutoScrollEngine(dt);
}
const t = clock.elapsedTime;
if (activePlaneIdx === 4 && typeof ensureRealisticP5HumanCharacter === 'function') ensureRealisticP5HumanCharacter();
targetPace += (1.0 - targetPace) * dt * 0.085;
paceScale += (targetPace - paceScale) * 0.1;
updatePaceHUD();
const _ldSpd = (typeof window.__lookdevMotionScale === 'number' ? window.__lookdevMotionScale : 1.0);
uTime.value += dt * (0.7 + Math.abs(paceScale) * 0.42) * _ldSpd;
if (typeof w0SdfUniforms !== 'undefined') {
w0SdfUniforms.uTime.value += dt * _ldSpd;
w0SdfUniforms.uMouse.value.x += (w0SdfTargetMouse.x - w0SdfUniforms.uMouse.value.x) * Math.min(1, dt * 4.5);
w0SdfUniforms.uMouse.value.y += (w0SdfTargetMouse.y - w0SdfUniforms.uMouse.value.y) * Math.min(1, dt * 4.5);
}
if (typeof tessRayUniforms !== 'undefined') {
tessRayUniforms.uTime.value += dt * _ldSpd;
if (typeof w0SdfUniforms !== 'undefined') tessRayUniforms.uMouse.value.copy(w0SdfUniforms.uMouse.value);
}
if (typeof moonPivot !== 'undefined') {
moonPivot.rotation.y += dt * 0.24 * _ldSpd;
}
if (typeof thcKeywayActionGroup !== 'undefined') thcKeywayActionGroup.visible = false;
if (typeof cbdShieldActionGroup !== 'undefined') cbdShieldActionGroup.visible = false;
const _p1Enter = document.getElementById('plane01EnterWrap');
if (_p1Enter) _p1Enter.classList.toggle('hidden-enter', activePlaneIdx !== 0);
const _p1Lock = document.getElementById('plane01GateLock');
if (_p1Lock) {
const hideLock = (typeof gatePuzzleUnlocked !== 'undefined' && gatePuzzleUnlocked) || activePlaneIdx !== 0;
_p1Lock.classList.toggle('hidden-lock', hideLock);
}
if (typeof portalMembraneUniforms !== 'undefined') {
portalMembraneUniforms.uTime.value = t;
const targetOpen = (typeof gatePuzzleUnlocked !== 'undefined' && gatePuzzleUnlocked) ? 1.0 : 0.0;
portalMembraneUniforms.uOpen.value += (targetOpen - portalMembraneUniforms.uOpen.value) * Math.min(1, dt * 3.5);
}
if (typeof portalCipherRingGroups !== 'undefined' && typeof gateRingSteps !== 'undefined') {
const curPl0 = PLANES[0];
const p0Prog = (activePlaneIdx === 0 && curPl0) ? Math.max(0, Math.min(1, planeElapsed / curPl0.duration)) : 0;
const flyClear = 1.0 - THREE.MathUtils.smoothstep(p0Prog, 0.64, 0.94) * 0.88;
const isUnlocked = (typeof gatePuzzleUnlocked !== 'undefined' && gatePuzzleUnlocked);
const hexOverdrive = isUnlocked ? 1.38 : 1.0;
for (let ri = 0; ri < 3; ri++) {
const rg = portalCipherRingGroups[ri];
if (!rg) continue;
const targetAng = -((gateRingSteps[ri] || 0) * Math.PI * 0.5);
portalCipherCurZ[ri] += (targetAng - portalCipherCurZ[ri]) * Math.min(1, dt * 10);
const aligned = ((gateRingSteps[ri] || 0) % 4) === 0;
if (ri === 0) {
rg.rotation.x = (t * 0.72 * hexOverdrive + Math.sin(t * 0.45) * 0.28) * flyClear;
rg.rotation.y = (Math.cos(t * 0.51) * 0.62 * hexOverdrive) * flyClear;
rg.rotation.z = portalCipherCurZ[0] + (isUnlocked ? t * 0.44 : Math.sin(t * 0.65) * 0.14);
} else if (ri === 1) {
rg.rotation.x = (Math.sin(t * 0.63 + 1.1) * 0.74 * hexOverdrive) * flyClear;
rg.rotation.y = (-t * 0.92 * hexOverdrive) * flyClear;
rg.rotation.z = portalCipherCurZ[1] - (isUnlocked ? t * 0.58 : Math.cos(t * 0.72) * 0.16);
} else {
rg.rotation.x = (-t * 1.12 * hexOverdrive) * flyClear;
rg.rotation.y = (t * 0.84 * hexOverdrive) * flyClear;
rg.rotation.z = portalCipherCurZ[2] + t * (isUnlocked ? 1.18 : 0.42);
}
if (rg.userData.beaconMat) {
rg.userData.beaconMat.emissive.setHex(aligned ? 0x5efce8 : portalCipherSpec[ri].col);
rg.userData.beaconMat.emissiveIntensity = aligned ? 2.8 : 1.7;
}
}
if (typeof hextechInnerGyros !== 'undefined') {
for (let hi = 0; hi < hextechInnerGyros.length; hi++) {
const hg = hextechInnerGyros[hi];
const sp = hg.userData.spd * hexOverdrive;
hg.rotation.x = (hi === 0 ? t * sp : Math.sin(t * 0.9 + hi) * 0.85) * flyClear;
hg.rotation.y = (hi === 1 ? t * sp : Math.cos(t * 0.8 + hi) * 0.85) * flyClear;
hg.rotation.z = (hi === 2 ? t * sp : t * sp * 0.45);
}
}
let alignedCount = 0;
for (let ri = 0; ri < 3; ri++) { if (((gateRingSteps[ri] || 0) % 4) === 0) alignedCount++; }
if (typeof portalGears !== 'undefined') {
const boost = alignedCount === 3 ? 1.55 : (alignedCount === 2 ? 1.15 : 0.85);
for (let gi = 0; gi < portalGears.length; gi++) {
const g = portalGears[gi];
const engaged = alignedCount >= g.tier;
g.engageT += ((engaged ? 1.0 : 0.0) - g.engageT) * Math.min(1, dt * 6.5);
g.mesh.position.x = THREE.MathUtils.lerp(g.restX, g.meshX, g.engageT);
g.mesh.position.y = THREE.MathUtils.lerp(g.restY, g.meshY, g.engageT);
const targetSpd = engaged ? g.baseSpeed * boost : (g.tier === 1 ? 0.12 : 0.0);
g.curSpeed += (targetSpd - g.curSpeed) * Math.min(1, dt * 4.5);
g.mesh.rotation.z += g.curSpeed * g.dir * dt;
g.mesh.rotation.x = Math.sin(t * 1.15 + gi * 0.9) * 0.34 * (0.35 + 0.65 * g.engageT);
g.mesh.rotation.y = Math.cos(t * 0.95 + gi * 1.2) * 0.34 * (0.35 + 0.65 * g.engageT);
g.mesh.material.emissiveIntensity = engaged ? (1.1 + 0.55 * alignedCount + 0.25 * Math.sin(t * 6.0 + gi)) : 0.14;
g.dialMat.opacity = engaged ? 0.92 : 0.22;
}
for (let ci = 0; ci < portalEnergyConduits.length; ci++) {
const cd = portalEnergyConduits[ci];
const live = alignedCount >= cd.tier;
cd.mesh.material.opacity = live ? (0.55 + 0.35 * Math.sin(t * 8.0 + ci)) : 0.06;
}
}
if (typeof portalDriftPts !== 'undefined') {
portalDriftPts.rotation.z = t * (0.14 + alignedCount * 0.18);
}
}
const _pcd = document.getElementById('portalCipherDock');
const _arrGate = document.getElementById('arrivalGate');
const _crtOpen = _arrGate && !_arrGate.classList.contains('hidden');
if (_pcd) {
const recentlyUnlocked = (typeof portalUnlockTimestamp !== 'undefined' && portalUnlockTimestamp > 0 && (performance.now() - portalUnlockTimestamp) < 2200);
const hidePcd = _crtOpen || activePlaneIdx !== 0 || (typeof gatePuzzleUnlocked !== 'undefined' && gatePuzzleUnlocked && !recentlyUnlocked);
_pcd.classList.toggle('hidden-portal-dock', hidePcd);
}
if (activePlaneIdx === 0 && typeof gatePuzzleUnlocked !== 'undefined' && !gatePuzzleUnlocked && planeElapsed > 12.0) {
planeElapsed = 12.0;
}
if (typeof lookdevDustPts !== 'undefined') {
lookdevDustPts.rotation.y += dt * 0.022 * _ldSpd;
lookdevDustPts.position.y = Math.sin(uTime.value * 0.35) * 0.28;
}
bassPulse *= 0.91;
kickPulse *= 0.84;
snarePulse *= 0.80;
if (audioRunning && analyser && fftData) {
analyser.getByteFrequencyData(fftData);
const subE = (fftData[1] + fftData[2] + fftData[3]) / (3 * 255);
const midE = (fftData[8] + fftData[12] + fftData[16]) / (3 * 255);
kickPulse = Math.max(kickPulse, subE * 0.92);
snarePulse = Math.max(snarePulse, midE * 0.78);
drawMiniFFT(fftData);
}
const curPlForAnticip = PLANES[activePlaneIdx];
const rawProgAnticip = curPlForAnticip ? Math.max(0, Math.min(1, planeElapsed / curPlForAnticip.duration)) : 0;
const preCutCoil = (!isTransitioning && paceScale > 0.1 && rawProgAnticip > 0.93)
? Math.pow((rawProgAnticip - 0.93) / 0.07, 2.0) * 4.8
: 0.0;
pmvCamFovKick *= Math.exp(-dt * 7.5);
pmvCamRoll *= Math.exp(-dt * 8.2);
pmvCamZKick *= Math.exp(-dt * 7.2);
const targetFov = (56 + getPortraitFovOffset()) - kickPulse * 0.34 + preCutCoil + pmvCamFovKick;
if (activePlaneIdx !== 7 && Math.abs(camera.fov - targetFov) > 0.01) {
camera.fov += (targetFov - camera.fov) * 0.28;
camera.updateProjectionMatrix();
}
const targetBeatOp = Math.min(0.08, kickPulse * 0.065 + snarePulse * 0.02);
if (Math.abs(targetBeatOp - (beatPulseFrame.__lastOp || 0)) > 0.006) {
beatPulseFrame.__lastOp = targetBeatOp;
beatPulseFrame.style.opacity = targetBeatOp.toFixed(3);
}
fwHuge.style.transform = `translate3d(${Math.round(curLookX * -10)}px, ${Math.round(Math.sin(t * 0.25) * 3)}px, 0)`;
const curPlane = PLANES[activePlaneIdx];
if (!isTransitioning && !aboutOpen && !briefingOpen && !arenaOpen && !dispatchOpen && !vouchOpen && !koanOpen && !popupOpen && !spotlightReadingHold && !gateOpen && !revealRunning && !worldLocked && !document.hidden) planeElapsed += dt * 1000 * paceScale;
const progress = Math.max(0, Math.min(1, planeElapsed / curPlane.duration));
const _vfScale = Math.max(0, Math.min(1, progress)).toFixed(4);
if (voyageFill.__lastSc !== _vfScale) {
voyageFill.__lastSc = _vfScale;
voyageFill.style.transform = `scaleX(${_vfScale})`;
}
if (!isTransitioning && !aboutOpen && !briefingOpen && !arenaOpen && !dispatchOpen && !vouchOpen && !koanOpen && !gateOpen && !revealRunning && !worldLocked && !document.hidden && humanEntropyEvents > 0) {
accrueVerifiedPlaneDwell(activePlaneIdx, rawWallDt);
}
if (!isTransitioning && !(activePlaneIdx === 7 && plane08Flight.isHoldingPlane())) {
if (planeElapsed >= curPlane.duration) {
if (activePlaneIdx === PLANES.length - 1) {
voyagePasses = Math.min(4, voyagePasses + 1);
if (voyageLoopStage < 4) {
setVoyageMusicalStage(voyageLoopStage + 1, false);
} else {
syncVoyageUnlockHUD();
updatePaceHUD();
hasPromptedVouchOnce = true;
}
activateWorld(0, false, false);
} else {
activateWorld(activePlaneIdx + 1, false, false);
}
}
else if (planeElapsed < -150) activateWorld(activePlaneIdx - 1, true, false);
}
curLookX += (lookX - curLookX) * 0.045;
curLookY += (lookY - curLookY) * 0.045;
const subStageIdx = Math.min(2, Math.floor(progress * 3));
updateSequentialStageFocus(activePlaneIdx, subStageIdx, progress);
if (activePlaneIdx === 0) {
const seamTension = THREE.MathUtils.smoothstep(progress, 0.18, 0.44);
const openT = THREE.MathUtils.smoothstep(progress, 0.38, 0.74);
const flyThroughT = THREE.MathUtils.smoothstep(progress, 0.60, 1.00);
const approachZ = THREE.MathUtils.lerp(11.4, 5.8, THREE.MathUtils.smoothstep(progress, 0.0, 0.58));
const camZ = THREE.MathUtils.lerp(approachZ, -3.55, flyThroughT);
const camX = THREE.MathUtils.lerp(Math.sin(progress * Math.PI) * 0.28, -2.55, flyThroughT * 0.85);
const camY = THREE.MathUtils.lerp(1.86, 2.68, flyThroughT);
camera.position.set(camX, camY, camZ);
camera.lookAt(
THREE.MathUtils.lerp(0, -0.4, flyThroughT) + curLookX * 1.15,
THREE.MathUtils.lerp(2.05, 2.75, flyThroughT) + curLookY * 0.65,
THREE.MathUtils.lerp(-9.5, -10.5, flyThroughT)
);
gateForgeSparks.position.y = (t * 0.42) % 2.2;
gateLightShaft.material.opacity = 0.04 + seamTension * 0.05 + openT * 0.11;
w0LeftWing.position.x = -openT * 6.4; w0LeftWing.rotation.y = openT * 0.76;
w0RightWing.position.x = openT * 6.4; w0RightWing.rotation.y = -openT * 0.76;
gateArchGroup.rotation.z = 0;
gateArchGroup.scale.setScalar(1.0 + seamTension * 0.06 + openT * 0.28);
w0Flare.material.opacity = (0.42 + seamTension * 0.50) * (1.0 - openT * 0.78);
const portalReveal = 0.22 + openT * 0.78;
gateTunnelFrames.forEach(fr => {
fr.line.rotation.z = (fr.idx % 2 === 0 ? 1 : -1) * (t * 0.18 + fr.tNorm * 0.65);
fr.line.material.opacity = fr.baseOp * portalReveal * (0.82 + 0.18 * Math.sin(t * 2.4 - fr.idx * 0.4));
});
gateWarpRailsMat.opacity = 0.08 + openT * 0.34;
gatePreviewGlow.material.opacity = 0.12 + openT * 0.48;
gatePreviewGoldCore.material.opacity = 0.14 + openT * 0.52;
gatePrevTessMat.opacity = 0.18 + openT * 0.76;
gatePreviewTessGroup.position.z = THREE.MathUtils.lerp(-14.2, -10.5, flyThroughT);
const pAXW = t * 0.52, pAYW = t * 0.37, pAXY = t * 0.21;
const cXW0 = Math.cos(pAXW), sXW0 = Math.sin(pAXW);
const cYW0 = Math.cos(pAYW), sYW0 = Math.sin(pAYW);
const cXY0 = Math.cos(pAXY), sXY0 = Math.sin(pAXY);
const prevProj = [];
for (let i = 0; i < 16; i++) {
let [x, y, z, w4] = TESS_VERTS_4D[i];
let nx = x * cXW0 - w4 * sXW0, nw = x * sXW0 + w4 * cXW0; x = nx; w4 = nw;
let ny = y * cYW0 - w4 * sYW0; nw = y * sYW0 + w4 * cYW0; y = ny; w4 = nw;
nx = x * cXY0 - y * sXY0; ny = x * sXY0 + y * cXY0; x = nx; y = ny;
const persp = (1.65 + openT * 0.50) / (2.85 - w4 * 0.85);
prevProj.push([x * persp, y * persp, z * persp]);
}
const gpPos = gatePrevEdgeGeo.attributes.position.array;
const gpCol = gatePrevEdgeGeo.attributes.color.array;
for (let e = 0; e < TESS_EDGES.length; e++) {
const [ia, ib, dimBit] = TESS_EDGES[e];
const va = prevProj[ia], vb = prevProj[ib];
gpPos[e * 6] = va[0]; gpPos[e * 6 + 1] = va[1]; gpPos[e * 6 + 2] = va[2];
gpPos[e * 6 + 3] = vb[0]; gpPos[e * 6 + 4] = vb[1]; gpPos[e * 6 + 5] = vb[2];
if (dimBit === 3) {
gpCol[e * 6] = 0.76; gpCol[e * 6 + 1] = 0.54; gpCol[e * 6 + 2] = 0.98;
gpCol[e * 6 + 3] = 0.0; gpCol[e * 6 + 4] = 1.0; gpCol[e * 6 + 5] = 0.78;
} else {
gpCol[e * 6] = 0.98; gpCol[e * 6 + 1] = 0.77; gpCol[e * 6 + 2] = 0.44;
gpCol[e * 6 + 3] = 0.56; gpCol[e * 6 + 4] = 0.88; gpCol[e * 6 + 5] = 0.96;
}
}
gatePrevEdgeGeo.attributes.position.needsUpdate = true;
gatePrevEdgeGeo.attributes.color.needsUpdate = true;
} else if (activePlaneIdx === 1) {
const aXW = t * 0.52 + progress * 1.6;
const aYW = t * 0.37 - progress * 1.1;
const aZW = Math.sin(t * 0.29) * 0.65;
const aXY = t * 0.21;
const cosXW = Math.cos(aXW), sinXW = Math.sin(aXW);
const cosYW = Math.cos(aYW), sinYW = Math.sin(aYW);
const cosZW = Math.cos(aZW), sinZW = Math.sin(aZW);
const cosXY = Math.cos(aXY), sinXY = Math.sin(aXY);
const projected3D = [];
for (let i = 0; i < 16; i++) {
let [x, y, z, w4d] = TESS_VERTS_4D[i];
let nx = x * cosXW - w4d * sinXW;
let nw = x * sinXW + w4d * cosXW;
x = nx; w4d = nw;
let ny = y * cosYW - w4d * sinYW;
nw = y * sinYW + w4d * cosYW;
y = ny; w4d = nw;
let nz = z * cosZW - w4d * sinZW;
nw = z * sinZW + w4d * cosZW;
z = nz; w4d = nw;
nx = x * cosXY - y * sinXY;
ny = x * sinXY + y * cosXY;
x = nx; y = ny;
const wDist = 2.85;
const persp = 2.15 / (wDist - w4d * 0.85);
const px = x * persp, py = y * persp, pz = z * persp;
projected3D.push([px, py, pz, w4d]);
tessVertexNodes[i].position.set(px, py, pz);
tessVertexNodes[i].scale.setScalar(0.75 + (w4d + 1.4) * 0.28 + kickPulse * 0.14);
}
const ePos = tessEdgeGeo.attributes.position.array;
const eCol = tessEdgeGeo.attributes.color.array;
for (let e = 0; e < TESS_EDGES.length; e++) {
const [ia, ib, dimBit] = TESS_EDGES[e];
const va = projected3D[ia], vb = projected3D[ib];
ePos[e * 6] = va[0]; ePos[e * 6 + 1] = va[1]; ePos[e * 6 + 2] = va[2];
ePos[e * 6 + 3] = vb[0]; ePos[e * 6 + 4] = vb[1]; ePos[e * 6 + 5] = vb[2];
const hueShift = 0.5 + 0.5 * Math.sin(t * 1.6 + e * 0.25);
if (dimBit === 3) {
eCol[e * 6] = 0.72 + hueShift * 0.26; eCol[e * 6 + 1] = 0.45 + (1 - hueShift) * 0.48; eCol[e * 6 + 2] = 0.96;
eCol[e * 6 + 3] = 0.24; eCol[e * 6 + 4] = 0.96; eCol[e * 6 + 5] = 0.88;
} else {
eCol[e * 6] = 0.98; eCol[e * 6 + 1] = 0.76; eCol[e * 6 + 2] = 0.42;
eCol[e * 6 + 3] = 0.56; eCol[e * 6 + 4] = 0.88; eCol[e * 6 + 5] = 0.96;
}
}
tessEdgeGeo.attributes.position.needsUpdate = true;
tessEdgeGeo.attributes.color.needsUpdate = true;
const fPos = tessFaceGeo.attributes.position.array;
const fCol = tessFaceGeo.attributes.color.array;
for (let f = 0; f < TESS_QUAD_FACES.length; f++) {
const [i0, i1, i2, i3] = TESS_QUAD_FACES[f];
const triOrder = [i0, i1, i2, i0, i2, i3];
const isWBridgeFace = f >= 6;
for (let k = 0; k < 6; k++) {
const v = projected3D[triOrder[k]];
const base = (f * 6 + k) * 3;
fPos[base] = v[0]; fPos[base + 1] = v[1]; fPos[base + 2] = v[2];
if (isWBridgeFace) {
fCol[base] = 0.08; fCol[base + 1] = 0.92; fCol[base + 2] = 0.82;
} else {
fCol[base] = 0.96; fCol[base + 1] = 0.74; fCol[base + 2] = 0.40;
}
}
}
tessFaceGeo.attributes.position.needsUpdate = true;
tessFaceGeo.attributes.color.needsUpdate = true;
tessSliceGroup.position.y = Math.sin(t * 1.15) * 1.85;
tessSliceGroup.rotation.z = Math.sin(t * 0.4) * 0.16;
const prunePhase = THREE.MathUtils.smoothstep(progress, 0.36, 0.76);
const btPos = tessBranchTetherGeo.attributes.position.array;
const btCol = tessBranchTetherGeo.attributes.color.array;
tessChildBranches.forEach((cb, bIdx) => {
const orbitA = cb.baseAng + t * 0.28;
const curRad = cb.isVerifiedWinner
? THREE.MathUtils.lerp(cb.rad, 2.75, prunePhase)
: THREE.MathUtils.lerp(cb.rad, 4.45, prunePhase);
const bx = Math.cos(orbitA) * curRad;
const by = cb.yBias + Math.sin(t * 1.1 + bIdx) * 0.26;
const bz = Math.sin(orbitA) * curRad * 0.72;
cb.group.position.set(bx, by, bz);
cb.outerBox.rotation.set(t * 0.8 + bIdx, t * 0.6, 0);
cb.innerBox.rotation.set(-t * 1.1, t * 0.9 + bIdx, t * 0.5);
const aliveAlpha = cb.isVerifiedWinner ? 1.0 : Math.max(0.06, 1.0 - prunePhase * 0.94);
const sc = cb.isVerifiedWinner ? (1.0 + prunePhase * 0.32) : Math.max(0.22, 1.0 - prunePhase * 0.78);
cb.group.scale.setScalar(sc);
cb.outerBox.material.opacity = 0.82 * aliveAlpha;
cb.innerBox.material.opacity = 0.90 * aliveAlpha;
cb.childFlare.material.opacity = (cb.isVerifiedWinner ? 0.85 : 0.55) * aliveAlpha;
const anchorV = projected3D[(bIdx * 3) % 16];
btPos[bIdx * 6] = anchorV[0]; btPos[bIdx * 6 + 1] = anchorV[1]; btPos[bIdx * 6 + 2] = anchorV[2];
btPos[bIdx * 6 + 3] = bx; btPos[bIdx * 6 + 4] = by; btPos[bIdx * 6 + 5] = bz;
if (cb.isVerifiedWinner) {
btCol[bIdx * 6] = 0.98; btCol[bIdx * 6 + 1] = 0.80; btCol[bIdx * 6 + 2] = 0.44;
btCol[bIdx * 6 + 3] = 0.0; btCol[bIdx * 6 + 4] = 1.0; btCol[bIdx * 6 + 5] = 0.78;
} else {
btCol[bIdx * 6] = 0.98 * aliveAlpha; btCol[bIdx * 6 + 1] = 0.26 * aliveAlpha; btCol[bIdx * 6 + 2] = 0.38 * aliveAlpha;
btCol[bIdx * 6 + 3] = 0.55 * aliveAlpha; btCol[bIdx * 6 + 4] = 0.12 * aliveAlpha; btCol[bIdx * 6 + 5] = 0.20 * aliveAlpha;
}
});
tessBranchTetherGeo.attributes.position.needsUpdate = true;
tessBranchTetherGeo.attributes.color.needsUpdate = true;
tessMandalaGroup.rotation.z = -t * 0.24;
tessMandalaGroup.rotation.y = Math.sin(t * 0.35) * 0.45;
tessCoreGroup.rotation.y = Math.sin(progress * Math.PI * 2) * 0.36;
tessGlyphGroup.rotation.y = t * 0.045;
const glyphActReveal = 0.05 + 0.14 * THREE.MathUtils.smoothstep(progress, 0.35, 0.82);
tessTechGlyphs.forEach(g => {
g.mesh.position.y = g.baseY + Math.sin(t * 0.8 + g.phase) * 0.18;
g.mesh.rotation.z += dt * g.spin;
g.mesh.material.opacity = glyphActReveal;
});
const cAngle = THREE.MathUtils.lerp(-0.48, 0.52, progress);
const cDist = 7.4 - Math.sin(progress * Math.PI) * 1.65;
camera.position.set(
-0.4 + Math.sin(cAngle) * cDist * 0.62,
2.75 + Math.sin(progress * Math.PI * 2) * 0.38,
-10.5 + Math.cos(cAngle) * cDist
);
const foldCycle = progress < 0.44
? THREE.MathUtils.smoothstep(progress, 0.10, 0.38)
: (1.0 - 0.32 * Math.pow(Math.max(0, Math.sin((progress - 0.44) * Math.PI * 1.8)), 2));
const netVis = 1.0 - foldCycle * 0.78;
tessNetCells.forEach((cell, idx) => {
const u = 1.0 - foldCycle;
const targetScale = idx === 0 ? THREE.MathUtils.lerp(0.92, 1.0, u) : (idx === 7 ? THREE.MathUtils.lerp(1.88, 1.0, u) : THREE.MathUtils.lerp(1.36, 1.0, u));
cell.group.position.set(cell.ox * u * 1.12, cell.oy * u * 1.12, cell.oz * u * 1.12);
const hingeAng = (1.0 - u) * (Math.PI * 0.5);
if (idx === 1) cell.group.rotation.set(0, 0, -hingeAng * 0.35);
else if (idx === 2) cell.group.rotation.set(0, 0, hingeAng * 0.35);
else if (idx === 3 || idx === 4 || idx === 7) cell.group.rotation.set(hingeAng * 0.35, t * 0.18 * (1 - u), 0);
else if (idx === 5 || idx === 6) cell.group.rotation.set(0, hingeAng * 0.35, 0);
cell.group.scale.setScalar(targetScale);
cell.faceMat.opacity = 0.05 + u * 0.17;
cell.wireMat.opacity = 0.18 + u * 0.72;
});
const epArr = tessEdgePulseGeo.attributes.position.array;
const ecArr = tessEdgePulseGeo.attributes.color.array;
const shArr = tessShadowGeo.attributes.position.array;
for (let e = 0; e < TESS_EDGES.length; e++) {
const [ia, ib, dimBit] = TESS_EDGES[e];
const va = projected3D[ia], vb = projected3D[ib];
const uPulse = (t * (0.65 + (e % 5) * 0.12) + e * 0.13) % 1.0;
epArr[e * 3] = va[0] + (vb[0] - va[0]) * uPulse;
epArr[e * 3 + 1] = va[1] + (vb[1] - va[1]) * uPulse;
epArr[e * 3 + 2] = va[2] + (vb[2] - va[2]) * uPulse;
if (dimBit === 3) { ecArr[e * 3] = 0.86; ecArr[e * 3 + 1] = 0.58; ecArr[e * 3 + 2] = 1.0; }
else if (dimBit === 0) { ecArr[e * 3] = 0.35; ecArr[e * 3 + 1] = 0.98; ecArr[e * 3 + 2] = 0.92; }
else { ecArr[e * 3] = 0.98; ecArr[e * 3 + 1] = 0.80; ecArr[e * 3 + 2] = 0.44; }
shArr[e * 6] = va[0] * 1.08; shArr[e * 6 + 1] = tessShadowFloorY + 0.01; shArr[e * 6 + 2] = va[2] * 1.08;
shArr[e * 6 + 3] = vb[0] * 1.08; shArr[e * 6 + 4] = tessShadowFloorY + 0.01; shArr[e * 6 + 5] = vb[2] * 1.08;
}
tessEdgePulseGeo.attributes.position.needsUpdate = true;
tessEdgePulseGeo.attributes.color.needsUpdate = true;
tessShadowGeo.attributes.position.needsUpdate = true;
const prArr = tessProjectionRayGeo.attributes.position.array;
for (let r = 0; r < 8; r++) {
const vr = projected3D[r * 2];
prArr[r * 6] = vr[0]; prArr[r * 6 + 1] = vr[1]; prArr[r * 6 + 2] = vr[2];
prArr[r * 6 + 3] = vr[0] * 1.08; prArr[r * 6 + 4] = tessShadowFloorY; prArr[r * 6 + 5] = vr[2] * 1.08;
}
tessProjectionRayGeo.attributes.position.needsUpdate = true;
camera.lookAt(-0.4 + curLookX * 1.15, 2.55 + curLookY * 0.65, -10.5);
} else if (activePlaneIdx === 2) {
const spdBoost = 0.75 + Math.abs(paceScale) * 0.55;
deepStarfield.rotation.y = t * 0.012;
earthSphere.rotation.y = t * 0.14;
earthClouds.rotation.y = t * 0.19;
earthHarmonicCage.rotation.y = -t * 0.22;
orbitalSatellites.forEach(sat => {
sat.t = (sat.t + dt * sat.speed * spdBoost) % 1;
sat.curve.getPointAt(sat.t, sat.group.position);
sat.group.rotation.y += dt * 1.4;
});
const clArr = crosslinkGeo.attributes.position.array;
for (let i = 0; i < 3; i++) {
const a = orbitalSatellites[i].group.position;
const b = orbitalSatellites[(i + 1) % 3].group.position;
clArr[i * 6] = a.x; clArr[i * 6 + 1] = a.y; clArr[i * 6 + 2] = a.z;
clArr[i * 6 + 3] = b.x; clArr[i * 6 + 4] = b.y; clArr[i * 6 + 5] = b.z;
}
crosslinkGeo.attributes.position.needsUpdate = true;
orbitalPackets.forEach(pkt => {
pkt.t = (pkt.t + dt * pkt.speed * spdBoost) % 1;
pkt.curve.getPointAt(pkt.t, pkt.sprite.position);
});
const toGalaxy = THREE.MathUtils.smoothstep(progress, 0.28, 0.48);
const toUniverse = THREE.MathUtils.smoothstep(progress, 0.66, 0.84);
const earthScale = Math.max(0.012, THREE.MathUtils.lerp(0.84, 0.024, toGalaxy) * (1.0 - toUniverse * 0.65));
earthSystem.scale.setScalar(earthScale);
earthSystem.position.set(THREE.MathUtils.lerp(0, 4.4, toGalaxy), THREE.MathUtils.lerp(0, 0.2, toGalaxy), THREE.MathUtils.lerp(0, 1.8, toGalaxy));
earthSystem.visible = toUniverse < 0.88;
const solarFade = THREE.MathUtils.smoothstep(progress, 0.16, 0.30) * (1.0 - THREE.MathUtils.smoothstep(progress, 0.50, 0.66));
neighborPlanetsGroup.visible = solarFade > 0.01;
neighborPlanetsGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.20, toGalaxy));
neighborPlanetsGroup.rotation.y = t * 0.08;
const galAppear = THREE.MathUtils.smoothstep(progress, 0.28, 0.46);
const galScale = THREE.MathUtils.lerp(0.24, 1.05, galAppear) * THREE.MathUtils.lerp(1.0, 0.18, toUniverse);
galaxySystem.scale.setScalar(galScale);
galaxySystem.rotation.y = t * 0.075;
galAlphaU.value = galAppear * (1.0 - toUniverse * 0.30);
galCoreGlow.material.opacity = galAlphaU.value * 0.72;
const galSolverVis = galAppear * (1.0 - toUniverse * 0.85);
galSolverMats.forEach((m, idx) => { m.opacity = galSolverVis * (0.28 + 0.12 * Math.sin(t * 2.0 + idx)); });
nfwHaloMat.opacity = galSolverVis * 0.11;
const hubbleFlow = 0.76 + THREE.MathUtils.smoothstep(progress, 0.58, 1.0) * 0.86 + Math.sin(t * 0.4) * 0.02;
universeSystem.scale.setScalar(hubbleFlow);
universeSystem.rotation.y = -t * 0.028;
universeSystem.rotation.x = Math.sin(t * 0.12) * 0.08;
uniAlphaU.value = toUniverse * 0.98;
webLineMat.opacity = toUniverse * 0.32;
distantSpiralSprites.forEach((sp, idx) => {
sp.material.opacity = toUniverse * (0.58 + 0.22 * Math.sin(t * 0.9 + idx));
});
earthSystem.updateMatrixWorld();
if (cosmosPins[0] && earthSystem.visible) {
cosmosPins[0].pos.copy(orbitalSatellites[0].group.position).add(new THREE.Vector3(0, 0.65, 0)).applyMatrix4(earthSystem.matrixWorld);
}
let cX, cY, cZ, lX, lY, lZ;
if (progress < 0.34) {
const u = THREE.MathUtils.smoothstep(progress, 0.0, 0.34);
cX = THREE.MathUtils.lerp(-2.4, 0.8, u);
cY = THREE.MathUtils.lerp(3.1, 4.6, u);
cZ = THREE.MathUtils.lerp(-6.8, -3.6, u);
lX = 0.0; lY = 2.4; lZ = -15.0;
} else if (progress < 0.68) {
const u = THREE.MathUtils.smoothstep(progress, 0.34, 0.68);
cX = THREE.MathUtils.lerp(0.8, -3.2, u);
cY = THREE.MathUtils.lerp(4.6, 9.6, u);
cZ = THREE.MathUtils.lerp(-3.6, 4.5, u);
lX = 0.0; lY = THREE.MathUtils.lerp(2.4, 2.7, u); lZ = -15.0;
} else {
const u = THREE.MathUtils.smoothstep(progress, 0.68, 1.0);
cX = THREE.MathUtils.lerp(-3.2, 4.4, u);
cY = THREE.MathUtils.lerp(9.6, 11.4, u);
cZ = THREE.MathUtils.lerp(4.5, 16.5, u);
lX = 0.0; lY = 2.6; lZ = -15.0;
}
camera.position.set(cX, cY, cZ);
camera.lookAt(lX + curLookX * 1.35, lY + curLookY * 0.80, lZ);
camera.updateMatrixWorld();
const anyModalBlocking = (aboutOpen || briefingOpen || arenaOpen || dispatchOpen || vouchOpen || koanOpen || popupOpen || gateOpen || revealRunning);
const idleScale = cosmosBhState.pointerActive ? 1.0 : 0.38;
const effMass = (!anyModalBlocking && cosmosBhState.enabled)
? (cosmosBhState.massPreset * cosmosBhState.pressBoost * idleScale)
: 0.0;
const camDir = new THREE.Vector3();
camera.getWorldDirection(camDir);
const focalAnchor = new THREE.Vector3(0, 2.55, -15.0);
if (!cosmosBhState.pointerActive) {
cosmosBhState.ndc.set(-0.44 + Math.sin(t * 0.28) * 0.05, 0.26 + Math.cos(t * 0.22) * 0.04);
}
const bhRay = new THREE.Vector3(cosmosBhState.ndc.x, cosmosBhState.ndc.y, 0.5).unproject(camera).sub(camera.position).normalize();
const denom = bhRay.dot(camDir);
if (Math.abs(denom) > 0.001) {
const rayT = THREE.MathUtils.clamp(focalAnchor.clone().sub(camera.position).dot(camDir) / denom, 5.0, 42.0);
cosmosBhState.targetWorldPos.copy(camera.position).addScaledVector(bhRay, rayT);
}
cosmosBhState.worldPos.lerp(cosmosBhState.targetWorldPos, Math.min(1.0, dt * 16.0));
const bhProj = cosmosBhState.worldPos.clone().project(camera);
cosmosBhState.screenUv.set(bhProj.x * 0.5 + 0.5, bhProj.y * 0.5 + 0.5);
const camToBhDist = Math.max(4.0, camera.position.distanceTo(cosmosBhState.worldPos));
const rs3D = 0.095 * effMass;
cosmosBhState.rsWorld = rs3D;
const fovRad = THREE.MathUtils.degToRad(camera.fov);
const visibleHeightAtBh = 2.0 * camToBhDist * Math.tan(fovRad * 0.5);
const rsScreen = rs3D / Math.max(1.0, visibleHeightAtBh);
optUniforms.uBhActive.value += ((effMass > 0.01 ? 1.0 : 0.0) - optUniforms.uBhActive.value) * Math.min(1.0, dt * 8.0);
optUniforms.uBhUv.value.copy(cosmosBhState.screenUv);
optUniforms.uBhRs.value = THREE.MathUtils.clamp(rsScreen, 0.0028, 0.022);
optUniforms.uBhSpin.value = cosmosBhState.spinA;
bhMatterUniforms.uBhPos.value.copy(cosmosBhState.worldPos);
bhMatterUniforms.uRs.value = Math.max(0.025, rs3D);
bhMatterUniforms.uActive.value = optUniforms.uBhActive.value;
const simDt = Math.min(0.033, dt);
const GM = 4.6 * effMass;
const rHill = 3.15 + 1.55 * effMass;
const spinA = cosmosBhState.spinA;
const bhX = cosmosBhState.worldPos.x, bhY = cosmosBhState.worldPos.y, bhZ = cosmosBhState.worldPos.z;
const sxAxis = 0.22, syAxis = 0.95, szAxis = 0.22;
for (let i = 0; i < BH_PARTICLE_N; i++) {
const i3 = i * 3;
let px = bhPosArr[i3], py = bhPosArr[i3 + 1], pz = bhPosArr[i3 + 2];
let vx = bhVelArr[i3], vy = bhVelArr[i3 + 1], vz = bhVelArr[i3 + 2];
const dx = bhX - px, dy = bhY - py, dz = bhZ - pz;
const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
if (effMass > 0.01) {
if (r <= Math.max(0.085, rs3D * 1.08)) {
cosmosBhState.accretedSolar += 0.03 * cosmosBhState.massPreset;
respawnBhParticle(i, true);
continue;
}
const hillEnv = 1.0 - THREE.MathUtils.smoothstep(r, rHill * 0.45, rHill * 1.55);
if (hillEnv <= 0.002) {
px += vx * simDt * 0.25; py += vy * simDt * 0.25; pz += vz * simDt * 0.25;
bhThermalArr[i] += (1.0 - bhThermalArr[i]) * simDt * 2.5;
bhPosArr[i3] = px; bhPosArr[i3 + 1] = py; bhPosArr[i3 + 2] = pz;
continue;
}
const invR = 1.0 / Math.max(r, 0.001);
const rx = dx * invR, ry = dy * invR, rz = dz * invR;
const effDenom = Math.max(r - rs3D, 0.16 + rs3D * 0.35);
const aPW = Math.min(82.0, (GM / (effDenom * effDenom + 0.14)) * hillEnv);
const tx = -(syAxis * rz - szAxis * ry);
const ty = -(szAxis * rx - sxAxis * rz);
const tz = -(sxAxis * ry - syAxis * rx);
const aKerr = Math.min(95.0, (2.4 * GM * spinA * Math.max(0.25, rs3D)) / (r * r * r + 0.65));
const inDisk = r < Math.max(3.5, rs3D * 9.5);
const drag = inDisk ? 0.65 : 0.08;
vx += (rx * aPW + tx * aKerr - vx * drag) * simDt;
vy += (ry * aPW + ty * aKerr - vy * drag) * simDt;
vz += (rz * aPW + tz * aKerr - vz * drag) * simDt;
const speed2 = vx * vx + vy * vy + vz * vz;
bhThermalArr[i] = Math.min(2.6, 0.85 + Math.sqrt(speed2) * 0.14 + (rs3D * 2.2) / Math.max(r, 0.25));
} else {
const cx = -px, cz = -15.0 - pz;
const cr = Math.max(1.5, Math.hypot(cx, cz));
vx += (cx / cr) * 0.18 * simDt;
vz += (cz / cr) * 0.18 * simDt;
bhThermalArr[i] += (1.0 - bhThermalArr[i]) * simDt * 2.0;
}
px += vx * simDt;
py += vy * simDt;
pz += vz * simDt;
if (Math.abs(px) > 42 || Math.abs(py - 2.55) > 32 || Math.abs(pz + 15.0) > 42) {
respawnBhParticle(i, true);
continue;
}
bhPosArr[i3] = px; bhPosArr[i3 + 1] = py; bhPosArr[i3 + 2] = pz;
bhVelArr[i3] = vx; bhVelArr[i3 + 1] = vy; bhVelArr[i3 + 2] = vz;
}
bhGeo.attributes.position.needsUpdate = true;
bhGeo.attributes.aTherm.needsUpdate = true;
const integrateCelestialBody = (worldAnchor, dispVec, velVec, springK, massScale, targetMesh, baseScale) => {
if (effMass > 0.01) {
const curX = worldAnchor.x + dispVec.x;
const curY = worldAnchor.y + dispVec.y;
const curZ = worldAnchor.z + dispVec.z;
const dx = bhX - curX, dy = bhY - curY, dz = bhZ - curZ;
const r = Math.max(0.35, Math.hypot(dx, dy, dz));
const bodyHill = 1.0 - THREE.MathUtils.smoothstep(r, rHill * 0.55, rHill * 1.35);
const denomPW = Math.max(r - rs3D, 0.45);
const pull = Math.min(22.0, ((GM * 0.72 * massScale) / (denomPW * denomPW + 0.65)) * bodyHill);
const invR = 1.0 / r;
const rx = dx * invR, ry = dy * invR, rz = dz * invR;
const swirl = pull * 0.36 * spinA;
velVec.x += (rx * pull - rz * swirl - dispVec.x * springK - velVec.x * 1.85) * simDt;
velVec.y += (ry * pull - dispVec.y * springK - velVec.y * 1.85) * simDt;
velVec.z += (rz * pull + rx * swirl - dispVec.z * springK - velVec.z * 1.85) * simDt;
if (targetMesh) {
const tidal = THREE.MathUtils.clamp((GM * 0.16) / (r * r * r + 1.4), 0.0, 0.68);
const sPar = baseScale * (1.0 + tidal);
const sPerp = baseScale / Math.sqrt(1.0 + tidal);
targetMesh.scale.set(
THREE.MathUtils.lerp(sPerp, sPar, Math.abs(rx)),
THREE.MathUtils.lerp(sPerp, sPar, Math.abs(ry)),
THREE.MathUtils.lerp(sPerp, sPar, Math.abs(rz))
);
}
} else {
velVec.x += (-dispVec.x * (springK * 1.6) - velVec.x * 2.6) * simDt;
velVec.y += (-dispVec.y * (springK * 1.6) - velVec.y * 2.6) * simDt;
velVec.z += (-dispVec.z * (springK * 1.6) - velVec.z * 2.6) * simDt;
if (targetMesh) targetMesh.scale.setScalar(baseScale);
}
dispVec.addScaledVector(velVec, simDt);
dispVec.clampLength(0, 11.5);
};
const earthBaseWorld = new THREE.Vector3(earthSystem.position.x, 2.55 + earthSystem.position.y, -15.0 + earthSystem.position.z);
integrateCelestialBody(earthBaseWorld, cosmosBhState.earthDisp, cosmosBhState.earthVel, 2.4, 1.0, earthSystem, earthScale);
earthSystem.position.add(cosmosBhState.earthDisp);
const cosRotY = Math.cos(neighborPlanetsGroup.rotation.y), sinRotY = Math.sin(neighborPlanetsGroup.rotation.y);
const npScale = neighborPlanetsGroup.scale.x || 1.0;
cosmosPlanetBodies.forEach((pb) => {
const wx = (pb.restPos.x * cosRotY + pb.restPos.z * sinRotY) * npScale;
const wz = (-pb.restPos.x * sinRotY + pb.restPos.z * cosRotY) * npScale;
const worldP = new THREE.Vector3(wx, 2.55, -15.0 + wz);
integrateCelestialBody(worldP, pb.disp, pb.vel, 2.0, 1.25, pb.mesh, 1.0);
pb.mesh.position.set(
pb.restPos.x + (pb.disp.x * cosRotY - pb.disp.z * sinRotY) / Math.max(0.15, npScale),
pb.restPos.y + pb.disp.y / Math.max(0.15, npScale),
pb.restPos.z + (pb.disp.x * sinRotY + pb.disp.z * cosRotY) / Math.max(0.15, npScale)
);
});
integrateCelestialBody(new THREE.Vector3(0, 2.55, -15.0), cosmosBhState.galDisp, cosmosBhState.galVel, 2.8, 0.75, null, galScale);
galaxySystem.position.copy(cosmosBhState.galDisp);
if (cosmosM31Group) {
integrateCelestialBody(new THREE.Vector3(-14.5, 6.2, -22.0), cosmosBhState.m31Disp, cosmosBhState.m31Vel, 2.2, 0.95, cosmosM31Group, 1.0);
cosmosM31Group.position.set(-14.5 + cosmosBhState.m31Disp.x, 6.2 + cosmosBhState.m31Disp.y, -22.0 + cosmosBhState.m31Disp.z);
}
if (cosmosMilkyWayBand) {
cosmosMilkyWayBand.position.set(cosmosBhState.galDisp.x * 0.45, cosmosBhState.galDisp.y * 0.45, cosmosBhState.galDisp.z * 0.45);
}
const bhReadEl = document.getElementById('cfBhReadout');
if (bhReadEl) {
const solarM = (24.0 * effMass + cosmosBhState.accretedSolar).toFixed(1);
const rsKm = (2.953 * (24.0 * effMass + cosmosBhState.accretedSolar)).toFixed(0);
setTextIfChanged(bhReadEl, effMass > 0.01
? `M=${solarM}M☉ · r_s=${rsKm}km · +${cosmosBhState.accretedSolar.toFixed(1)}M☉`
: (lang === 'ja' ? '特異点オフ' : 'SINGULARITY OFF'));
}
} else if (activePlaneIdx === 3) {
let targetX = 0, targetZ = -9.5, camX = 0, camZ = -1.6, camYOff = 0;
if (progress < 0.16) {
const zIn = THREE.MathUtils.smoothstep(progress, 0.0, 0.16);
const diveEase = 1.0 - Math.pow(1.0 - zIn, 3.0);
camX = THREE.MathUtils.lerp(1.4, 0.0, diveEase);
camYOff = THREE.MathUtils.lerp(1.55, 0.0, diveEase);
camZ = THREE.MathUtils.lerp(5.8, -1.6, diveEase);
targetX = 0.0; targetZ = -9.5;
camera.fov = THREE.MathUtils.lerp(74, 56 + getPortraitFovOffset(), diveEase);
camera.updateProjectionMatrix();
} else if (progress < 0.36) {
const u = THREE.MathUtils.smoothstep(progress, 0.16, 0.36);
camX = THREE.MathUtils.lerp(0.0, -0.7, u);
camZ = THREE.MathUtils.lerp(-1.6, -3.1, u);
targetX = 0.0; targetZ = -9.5;
} else if (progress < 0.68) {
const u = THREE.MathUtils.smoothstep(progress, 0.36, 0.68);
camX = THREE.MathUtils.lerp(-0.7, -4.6, u);
camZ = THREE.MathUtils.lerp(-3.1, -4.2, u);
targetX = THREE.MathUtils.lerp(0.0, -4.8, u);
targetZ = THREE.MathUtils.lerp(-9.5, -10.8, u);
} else {
const u = THREE.MathUtils.smoothstep(progress, 0.68, 1.0);
camX = THREE.MathUtils.lerp(-4.6, 4.5, u);
camZ = THREE.MathUtils.lerp(-4.2, -3.8, u);
targetX = THREE.MathUtils.lerp(-4.8, 4.8, u);
targetZ = -10.5;
}
camera.position.set(camX, 2.35 + camYOff + Math.sin(t * 0.6) * 0.08, camZ);
camera.lookAt(targetX + curLookX * 1.1, 2.35 + curLookY * 0.65, targetZ);
const sMit = progress < 0.38 ? 1.14 : 0.78;
mitosisGroup.scale.lerp(new THREE.Vector3(sMit, sMit, sMit), 0.08);
const sImm = progress >= 0.66 ? 1.18 : 0.76;
immuneGroup.scale.lerp(new THREE.Vector3(sImm, sImm, sImm), 0.08);
const repairPct = THREE.MathUtils.smoothstep(progress, 0.08, 0.28);
const div = THREE.MathUtils.smoothstep(progress, 0.20, 0.58);
const sep = 0.16 + div * 1.48;
daughterL.position.x = -sep; daughterR.position.x = sep;
const stretch = 1.0 + Math.sin(div * Math.PI) * 0.28;
daughterL.scale.set(stretch, 1.0 - div * 0.12, 1.0 - div * 0.12);
daughterR.scale.set(stretch, 1.0 - div * 0.12, 1.0 - div * 0.12);
nucleusL.position.set(-sep * 1.05, 0, 0.2); nucleusR.position.set(sep * 1.05, 0, 0.2);
const locusX = sep * 0.68, locusY = 0.22, locusZ = 0.28;
mutantLocusMesh.position.set(locusX, locusY, locusZ);
mutantLocusMesh.rotation.set(t * 1.8, t * 1.4, 0);
mutantLocusMat.color.setRGB(
THREE.MathUtils.lerp(0.98, 0.0, repairPct),
THREE.MathUtils.lerp(0.28, 1.0, repairPct),
THREE.MathUtils.lerp(0.42, 0.78, repairPct)
);
mutantLocusMat.emissive.setRGB(
THREE.MathUtils.lerp(0.55, 0.04, repairPct),
THREE.MathUtils.lerp(0.06, 0.45, repairPct),
THREE.MathUtils.lerp(0.14, 0.36, repairPct)
);
mutantLocusFlare.position.set(locusX, locusY, locusZ);
mutantLocusFlare.material.opacity = (1.0 - repairPct) * 0.92;
repairedLocusFlare.position.set(locusX, locusY, locusZ);
repairedLocusFlare.material.opacity = repairPct * 0.95;
const beamActive = THREE.MathUtils.smoothstep(progress, 0.03, 0.10) * (1.0 - THREE.MathUtils.smoothstep(progress, 0.32, 0.42));
cvScanRing.position.y = Math.sin(t * 2.2) * 0.95;
cvScanRingMat.opacity = beamActive * 0.62;
manipBeamMat.opacity = beamActive * (0.65 + 0.35 * Math.sin(t * 14.0));
const mbArr = manipBeamGeo.attributes.position.array;
mbArr[0] = -1.55; mbArr[1] = 1.65; mbArr[2] = 0.52;
mbArr[3] = locusX; mbArr[4] = locusY; mbArr[5] = locusZ;
mbArr[6] = 1.55; mbArr[7] = 1.65; mbArr[8] = 0.52;
mbArr[9] = locusX; mbArr[10] = locusY; mbArr[11] = locusZ;
manipBeamGeo.attributes.position.needsUpdate = true;
const wellVis = THREE.MathUtils.smoothstep(progress, 0.32, 0.44) * (1.0 - THREE.MathUtils.smoothstep(progress, 0.64, 0.74));
wellnessRings.forEach(wr => {
const cyc = (t * 0.48 + wr.phase) % 1.0;
wr.mesh.scale.setScalar(0.65 + cyc * 2.4);
wr.mesh.material.opacity = wellVis * (1.0 - cyc) * 0.55;
wr.mesh.lookAt(camera.position);
});
const immAct = THREE.MathUtils.smoothstep(progress, 0.68, 0.94);
immuneLockBeamMat.opacity = THREE.MathUtils.smoothstep(progress, 0.66, 0.75) * 0.85;
rogueTargetReticle.rotation.z = t * 2.2;
rogueCoreMesh.scale.setScalar(Math.max(0.18, 1.0 - immAct * 0.78));
rogueCoreMat.opacity = Math.max(0.15, 0.92 - immAct * 0.72);
rogueCoreMat.color.setRGB(
THREE.MathUtils.lerp(0.96, 0.34, immAct),
THREE.MathUtils.lerp(0.24, 0.92, immAct),
THREE.MathUtils.lerp(0.36, 0.88, immAct)
);
const spArr = spindleGeo.attributes.position.array;
for (let s = 0; s < SPINDLE_STRANDS; s++) {
const ang = (s / SPINDLE_STRANDS) * Math.PI * 2;
const bowY = Math.cos(ang) * (0.65 - div * 0.35), bowZ = Math.sin(ang) * (0.65 - div * 0.35);
spArr[s * 6] = -sep * 1.1; spArr[s * 6 + 1] = bowY * 0.25; spArr[s * 6 + 2] = bowZ * 0.25;
spArr[s * 6 + 3] = sep * 1.1; spArr[s * 6 + 4] = bowY; spArr[s * 6 + 5] = bowZ;
}
spindleGeo.attributes.position.needsUpdate = true;
chromatidMeshes.forEach(cm => {
const pull = sep * 0.72;
cm.mesh.position.set(cm.side * pull, Math.cos(cm.ang) * (0.34 - div * 0.14), Math.sin(cm.ang) * (0.34 - div * 0.14));
});
rbcList.forEach((m, idx) => { m.rotation.y += dt * (0.45 + idx * 0.15); m.rotation.x += dt * 0.22; });
flowingRbcList.forEach(fr => {
fr.mesh.position.x += dt * fr.speed * (0.8 + Math.abs(paceScale) * 0.4);
if (fr.mesh.position.x > 12) fr.mesh.position.x = -12;
fr.mesh.position.y = fr.baseY + Math.sin(t * 1.1 + fr.phase) * 0.22;
fr.mesh.rotation.x += dt * 0.65;
fr.mesh.rotation.z += dt * 0.48;
});
plateletList.forEach(pl => {
pl.mesh.position.x += dt * pl.vx;
if (pl.mesh.position.x > 9) pl.mesh.position.x = -9;
pl.mesh.position.y = pl.baseY + Math.cos(t * 1.6 + pl.phase) * 0.16;
pl.mesh.rotation.y += dt * 1.2;
});
const pinchRadius = Math.max(0.22, 1.18 - Math.sin(div * Math.PI * 0.85) * 0.72);
contractileFurrowRing.scale.setScalar(pinchRadius);
contractileFurrowRing.material.opacity = (1.0 - div * 0.72) * 0.44;
centrosomePoleL.position.set(-sep * 1.22, 0, 0.15);
centrosomePoleR.position.set(sep * 1.22, 0, 0.15);
mitochondriaList.forEach((mt, idx) => {
const orbitA = mt.ang + t * 0.65 * mt.side;
mt.mesh.position.set(
mt.side * sep + Math.cos(orbitA) * mt.rad * 0.82,
Math.sin(orbitA) * mt.rad * 0.68,
mt.zOff
);
mt.mesh.rotation.set(orbitA, t * 0.8, 0.4);
});
repairPackets.forEach(rp => {
const uP = (t * 1.65 + rp.phase) % 1.0;
const sx = rp.side * 1.55, sy = 1.65, sz = 0.52;
rp.sprite.position.set(
THREE.MathUtils.lerp(sx, locusX, uP),
THREE.MathUtils.lerp(sy, locusY, uP),
THREE.MathUtils.lerp(sz, locusZ, uP)
);
rp.sprite.material.opacity = beamActive * Math.sin(uP * Math.PI) * 0.95;
});
const oxyCharge = THREE.MathUtils.smoothstep(progress, 0.34, 0.62);
tissueRecipientCells.forEach((tc, idx) => {
const pulse = 1.0 + Math.sin(t * 3.2 + idx) * 0.05 * oxyCharge;
tc.mesh.scale.setScalar(pulse);
tc.mat.color.setRGB(
THREE.MathUtils.lerp(0.45, 0.16, oxyCharge),
THREE.MathUtils.lerp(0.26, 0.92, oxyCharge),
THREE.MathUtils.lerp(0.32, 0.68, oxyCharge)
);
tc.mat.emissive.setRGB(
THREE.MathUtils.lerp(0.12, 0.06, oxyCharge),
THREE.MathUtils.lerp(0.05, 0.36, oxyCharge),
THREE.MathUtils.lerp(0.08, 0.24, oxyCharge)
);
});
o2StreamParticles.forEach(op => {
const uO = (t * 0.88 + op.phase) % 1.0;
const srcPos = rbcList[op.srcIdx].position;
const dstPos = tissueRecipientCells[op.dstIdx].pos;
op.sprite.position.lerpVectors(srcPos, dstPos, uO);
op.sprite.position.y += Math.sin(uO * Math.PI) * 0.28;
op.sprite.material.opacity = wellVis * Math.sin(uO * Math.PI) * 0.92;
});
const tConverge = THREE.MathUtils.smoothstep(progress, 0.64, 0.80);
const targetLocal = rogueTargetGroup.position;
effectorTCells.forEach(tc => {
const dockPos = targetLocal.clone().lerp(tc.home, 1.0 - tConverge * 0.46);
tc.mesh.position.copy(dockPos);
tc.mesh.scale.setScalar(0.95 + Math.sin(t * 4.2 + tc.idx) * 0.07);
});
const lyticVis = THREE.MathUtils.smoothstep(progress, 0.66, 0.74);
lyticGranules.forEach(lg => {
const uL = (t * 1.55 + lg.phase) % 1.0;
const origin = lg.killerIdx === 0 ? new THREE.Vector3(0, 0, 0) : effectorTCells[lg.killerIdx - 1].mesh.position;
lg.sprite.position.lerpVectors(origin, targetLocal, uL);
lg.sprite.position.y += Math.sin(uL * Math.PI) * 0.16;
lg.sprite.material.opacity = lyticVis * Math.sin(uL * Math.PI) * 0.95;
});
plasmaMatter.rotation.y = t * 0.015;
immuneGroup.rotation.y = Math.sin(t * 0.35) * 0.24;
} else if (activePlaneIdx === 4) {
const emoFloat = Math.max(0, Math.min(4.999, progress * 5.0));
const emoIdx = Math.floor(emoFloat);
const nextEmoIdx = Math.min(4, emoIdx + 1);
const stageBlend = THREE.MathUtils.smoothstep(emoFloat - emoIdx, 0.72, 1.0);
const curEmo = EMOTION_STAGE_SPECS[emoIdx];
const nxtEmo = EMOTION_STAGE_SPECS[nextEmoIdx];
const targetRotY = THREE.MathUtils.lerp(curEmo.rotY, nxtEmo.rotY, stageBlend);
brainAssembly.rotation.y += ((targetRotY + curLookX * 0.16) - brainAssembly.rotation.y) * 0.08;
brainAssembly.rotation.x = 0.16 + Math.sin(t * 0.45) * 0.05;
const targetOuterAlpha = THREE.MathUtils.lerp(curEmo.outerAlpha, nxtEmo.outerAlpha, stageBlend);
corticalShellFadeU.value += (targetOuterAlpha - corticalShellFadeU.value) * 0.10;
brainPointMat.opacity = 0.44 + corticalShellFadeU.value * 0.50;
const isFlowStage = (emoIdx === 4) ? 1.0 : (emoIdx === 3 ? stageBlend : 0.0);
cerebPointMat.opacity = THREE.MathUtils.lerp(0.16, 0.92, isFlowStage);
cerebPointMat.color.setHex(isFlowStage > 0.4 ? 0x38bdf8 : 0x475569);
const isFearStage = (emoIdx === 0) ? (1.0 - stageBlend * 0.7) : 0.0;
outerStemMat.opacity = THREE.MathUtils.lerp(0.14, 0.88, isFearStage);
outerStemMat.color.setHex(isFearStage > 0.35 ? 0xfb7185 : 0x38bdf8);
const pulseWave = 0.82 + 0.18 * Math.sin(t * 5.2);
if (!window.__lastBrainColorMs || (nowWallMs - window.__lastBrainColorMs) >= 44 || window.__lastBrainEmoIdx !== emoIdx) {
window.__lastBrainColorMs = nowWallMs;
window.__lastBrainEmoIdx = emoIdx;
brainHemisphereRecords.forEach(rec => {
const cArr = rec.geo.attributes.color.array;
const zArr = rec.zones;
for (let i = 0; i < rec.count; i++) {
const zn = zArr[i];
const zSpec = EMOTION_STAGE_SPECS[zn];
let act = 0.0;
if (zn === emoIdx) act = (1.0 - stageBlend) * pulseWave;
else if (zn === nextEmoIdx) act = stageBlend * pulseWave;
else if (emoIdx === 4) act = 0.38;
cArr[i * 3] = THREE.MathUtils.lerp(0.10, zSpec.rgb[0], act);
cArr[i * 3 + 1] = THREE.MathUtils.lerp(0.16, zSpec.rgb[1], act);
cArr[i * 3 + 2] = THREE.MathUtils.lerp(0.28, zSpec.rgb[2], act);
}
rec.geo.attributes.color.needsUpdate = true;
});
}
corticalActiveColorU.value.setHex(curEmo.hex);
const stageWeights = [0, 0, 0, 0, 0];
emotionAnatGroups.forEach((eg, idx) => {
let w = 0.0;
if (idx === emoIdx) w = 1.0 - stageBlend;
else if (idx === nextEmoIdx) w = stageBlend;
stageWeights[idx] = w;
const throb = 0.82 + 0.18 * Math.sin(t * 6.0 + idx);
eg.mats.forEach(m => { m.opacity = (0.03 + w * 0.88) * throb; });
if (eg.tractMats) {
eg.tractMats.forEach(tm => { tm.opacity = (0.05 + w * 0.82) * throb; });
}
eg.halos.forEach(h => {
h.material.opacity = w * 0.92 * throb;
h.scale.setScalar((0.72 + w * 0.58) * 1.25);
});
});
const apStepSpeed = 0.72 + Math.abs(paceScale) * 0.45;
for (let si = 0; si < neuronCircuitSpikes.length; si++) {
const ns = neuronCircuitSpikes[si];
const sw = stageWeights[ns.stageIdx] || 0.0;
if (sw <= 0.02) {
ns.apSprite.material.opacity = 0.0;
if (ns.cleftBurst) ns.cleftBurst.material.opacity = 0.0;
continue;
}
ns.t = (ns.t + dt * ns.speed * apStepSpeed) % 1.0;
const nodePhase = ns.t * 7.0;
const saltatoryU = THREE.MathUtils.clamp((Math.floor(nodePhase) + THREE.MathUtils.smoothstep(nodePhase - Math.floor(nodePhase), 0.12, 0.88)) / 7.0, 0.0, 1.0);
ns.curve.getPointAt(saltatoryU, ns.apSprite.position);
ns.apSprite.material.opacity = sw * (0.55 + 0.45 * Math.sin(nodePhase * Math.PI));
ns.apSprite.scale.setScalar(0.16 + 0.09 * Math.sin(nodePhase * Math.PI));
if (ns.somaMesh) {
const somaFlash = ns.t < 0.16 ? (1.0 - ns.t / 0.16) : 0.0;
ns.somaMesh.scale.setScalar(1.0 + somaFlash * 0.55);
}
if (ns.cleftBurst) {
const cleftFire = ns.t > 0.82 ? Math.sin(((ns.t - 0.82) / 0.18) * Math.PI) : 0.0;
ns.cleftBurst.material.opacity = sw * cleftFire * 0.98;
ns.cleftBurst.scale.setScalar(0.18 + cleftFire * 0.46);
}
}
innerTractMat.color.setHex(curEmo.hex);
innerTractMat.opacity = 0.09 + (1.0 - corticalShellFadeU.value) * 0.11;
innerSynMat.color.setHex(curEmo.hex);
innerSynMat.opacity = 0.94;
innerHubBridgeMat.color.setHex(curEmo.hex);
innerHubBridgeMat.opacity = 0.08;
innerLaminarMats.forEach((m, idx) => { m.opacity = (1.0 - corticalShellFadeU.value) * (0.14 - idx * 0.03); });
innerNucleiList.forEach(nd => {
nd.mat.opacity = 0.25;
nd.halo.material.opacity = 0.18;
});
maslowRings.forEach(mr => {
const cyc = (t * 0.28 + mr.phase) % 1.0;
mr.mesh.scale.setScalar(0.8 + cyc * 3.4);
mr.mesh.material.color.setHex(curEmo.hex);
mr.mesh.material.opacity = (1.0 - cyc) * (emoIdx === 3 ? 0.48 : 0.16);
});
const synBoost = 0.65 + Math.abs(paceScale) * 0.6;
brainSynapses.forEach((s, idx) => {
s.t = (s.t + dt * s.speed * synBoost) % 1;
s.curve.getPointAt(s.t, s.sprite.position);
s.sprite.scale.setScalar(0.18 + 0.12 * Math.sin(t * 8.0 + idx));
s.sprite.material.opacity = 0.22 + corticalShellFadeU.value * 0.55;
});
const isArr = innerSynGeo.attributes.position.array;
const tmpV = new THREE.Vector3();
for (let i = 0; i < innerSynData.length; i++) {
const d = innerSynData[i];
d.t = (d.t + dt * d.speed * synBoost) % 1;
d.curve.getPointAt(d.t, tmpV);
isArr[i * 3] = tmpV.x; isArr[i * 3 + 1] = tmpV.y; isArr[i * 3 + 2] = tmpV.z;
}
innerSynGeo.attributes.position.needsUpdate = true;
brainAssembly.updateMatrixWorld();
const worldFocusA = curEmo.focusLocal.clone().applyMatrix4(brainAssembly.matrixWorld);
const worldFocusB = nxtEmo.focusLocal.clone().applyMatrix4(brainAssembly.matrixWorld);
const worldFocus = worldFocusA.lerp(worldFocusB, stageBlend);
const zoomClose = (emoIdx <= 2) ? -3.15 : -3.05;
camera.position.x += ((worldFocus.x * 0.25) - camera.position.x) * 0.08;
camera.position.y += ((2.48 + (worldFocus.y - 2.45) * 0.22) - camera.position.y) * 0.08;
camera.position.z += (zoomClose - camera.position.z) * 0.07;
camera.lookAt(worldFocus.x + curLookX * 0.75, worldFocus.y - 0.58 + curLookY * 0.42, worldFocus.z);
brainLocalPins.forEach(bp => bp.pinRef.pos.copy(bp.local).applyMatrix4(brainAssembly.matrixWorld));
if (lastMriRenderedStage !== emoIdx) {
lastMriRenderedStage = emoIdx;
mriPlates.forEach(mp => {
drawMriSliceCanvas(mp.cv, mp.view, emoIdx);
mp.tex.needsUpdate = true;
mp.rimMat.color.setHex(curEmo.hex);
});
brainMriSweepPlaneMat.color.setHex(curEmo.hex);
mriTetherMat.color.setHex(curEmo.hex);
}
mriSideGalleryGroup.scale.setScalar(0.76);
mriSideGalleryGroup.position.set(worldFocus.x - 1.98, 2.92 + Math.sin(t * 0.7) * 0.04, worldFocus.z + 0.55);
mriSideGalleryGroup.lookAt(camera.position.x + 0.85, camera.position.y, camera.position.z);
brainMriSweepPlane.position.set(0, 0, Math.sin(t * 0.95) * 1.45);
const mtArr = mriTetherGeo.attributes.position.array;
mriPlates.forEach((mp, idx) => {
const wp = new THREE.Vector3();
mp.plate.getWorldPosition(wp);
mtArr[idx * 6] = wp.x + 0.58; mtArr[idx * 6 + 1] = wp.y; mtArr[idx * 6 + 2] = wp.z;
mtArr[idx * 6 + 3] = worldFocus.x; mtArr[idx * 6 + 4] = worldFocus.y; mtArr[idx * 6 + 5] = worldFocus.z;
});
mriTetherGeo.attributes.position.needsUpdate = true;
holoHumanGroup.position.set(worldFocus.x + 2.35, 0.98, worldFocus.z + 0.72);
holoHumanGroup.lookAt(camera.position.x - 0.85, 1.45, camera.position.z);
holoHumanGroup.updateMatrixWorld(true);
p5CharRimLight.color.setHex(curEmo.hex);
p5FootHaloMat.color.setHex(curEmo.hex);
holoPedInner.rotation.z = -t * 0.45;
if (p5HumanRig.ready) {
const pA = HOLO_EMOTION_POSES[emoIdx] || HOLO_EMOTION_POSES[4];
const pB = HOLO_EMOTION_POSES[nextEmoIdx] || pA;
const bS = (k) => THREE.MathUtils.lerp(pA[k], pB[k], stageBlend);
const bV = (k, out) => out.set(
THREE.MathUtils.lerp(pA[k][0], pB[k][0], stageBlend),
THREE.MathUtils.lerp(pA[k][1], pB[k][1], stageBlend),
THREE.MathUtils.lerp(pA[k][2], pB[k][2], stageBlend)
).normalize();
const breath = Math.sin(t * (emoIdx === 0 ? 4.2 : 1.85)) * (emoIdx === 0 ? 0.022 : 0.012);
const sway = Math.sin(t * 0.95) * 0.018;
const scanHead = (emoIdx === 0) ? Math.sin(t * 3.2) * 0.14 : Math.sin(t * 0.7) * 0.035;
const slerpAlpha = Math.min(1.0, dt * 6.5);
const qRoot = holoHumanGroup.getWorldQuaternion(new THREE.Quaternion());
const qParentWorld = new THREE.Quaternion();
const qDeltaChar = new THREE.Quaternion();
const qDesiredChar = new THREE.Quaternion();
const qTargetLocal = new THREE.Quaternion();
const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const tmpVec = new THREE.Vector3();
const applyEulerCharBone = (bone, rx, ry, rz) => {
if (!bone || !bone.parent || !bone.userData.restCharQuat) return;
bone.parent.getWorldQuaternion(qParentWorld);
tmpEuler.set(rx, ry, rz, 'YXZ');
qDeltaChar.setFromEuler(tmpEuler);
qDesiredChar.copy(qDeltaChar).multiply(bone.userData.restCharQuat);
qTargetLocal.copy(qParentWorld).invert().multiply(qRoot).multiply(qDesiredChar);
bone.quaternion.slerp(qTargetLocal, slerpAlpha);
bone.updateMatrixWorld(true);
};
const applyDirCharBone = (bone, targetDir) => {
if (!bone || !bone.parent || !bone.userData.restCharQuat || !bone.userData.restCharDir) return;
bone.parent.getWorldQuaternion(qParentWorld);
qDeltaChar.setFromUnitVectors(bone.userData.restCharDir, targetDir);
qDesiredChar.copy(qDeltaChar).multiply(bone.userData.restCharQuat);
qTargetLocal.copy(qParentWorld).invert().multiply(qRoot).multiply(qDesiredChar);
bone.quaternion.slerp(qTargetLocal, slerpAlpha);
bone.updateMatrixWorld(true);
};
const B = p5HumanRig.bones;
if (B.Hips && p5HumanRig.hipsRestY) {
B.Hips.position.y = p5HumanRig.hipsRestY * (1.0 + bS('hipDrop') + breath * 0.35);
applyEulerCharBone(B.Hips, 0, sway * 0.6, sway * 0.45);
}
applyEulerCharBone(B.Spine, bS('spPitch') * 0.45 + breath * 0.35, bS('spYaw') * 0.4, bS('spRoll') * 0.5);
applyEulerCharBone(B.Spine1, bS('spPitch') * 0.35 + breath * 0.45, bS('spYaw') * 0.35, bS('spRoll') * 0.3);
applyEulerCharBone(B.Spine2, bS('spPitch') * 0.25 + breath * 0.55, bS('spYaw') * 0.25, 0);
applyEulerCharBone(B.Neck, bS('hdPitch') * 0.4, bS('hdYaw') * 0.4 + scanHead * 0.4, 0);
applyEulerCharBone(B.Head, bS('hdPitch') * 0.65, bS('hdYaw') * 0.65 + scanHead * 0.65, sway * 0.3);
applyDirCharBone(B.LeftArm, bV('uL', tmpVec));
applyDirCharBone(B.LeftForeArm, bV('fL', tmpVec));
applyDirCharBone(B.RightArm, bV('uR', tmpVec));
applyDirCharBone(B.RightForeArm, bV('fR', tmpVec));
applyDirCharBone(B.LeftUpLeg, bV('thL', tmpVec));
applyDirCharBone(B.LeftLeg, bV('shL', tmpVec));
applyDirCharBone(B.RightUpLeg, bV('thR', tmpVec));
applyDirCharBone(B.RightLeg, bV('shR', tmpVec));
}
if (typeof updateBrainEmotionHud === 'function') {
updateBrainEmotionHud(emoIdx);
}
} else if (activePlaneIdx === 5) {
const w4Pins = spatialPinsData.filter(p => p.planeIdx === 5);
let compStageIdx = 0;
if (progress < 0.22) compStageIdx = 0;
else if (progress < 0.44) compStageIdx = 1;
else if (progress < 0.65) compStageIdx = 2;
else if (progress < 0.84) compStageIdx = 3;
else compStageIdx = 4;
updateIsomerCompoundHud(compStageIdx);
const toDnaExitT = THREE.MathUtils.smoothstep(progress, 0.81, 0.875);
const dnaClimbT = THREE.MathUtils.smoothstep(progress, 0.86, 1.00);
molecularStageGroup.visible = progress < 0.855;
thcMol.visible = (progress < 0.235) || (progress >= 0.64 && progress < 0.855);
cbdMol.visible = (progress >= 0.215 && progress < 0.455);
anandamideMol.visible = (progress >= 0.435 && progress < 0.660);
gpcrGroup.visible = (progress >= 0.64 && progress < 0.855);
lipidBilayerGroup.visible = (progress >= 0.64 && progress < 0.855);
gpcrCascadeGroup.visible = (progress >= 0.71 && progress < 0.855);
dnaTowerGroup.visible = (progress >= 0.835);
bgIsomerGalleryGroup.visible = (progress < 0.845);
thcKeywayActionGroup.visible = false;
cbdShieldActionGroup.visible = false;
aeaSynapseActionGroup.visible = (compStageIdx === 2);
if (bgIsomerGalleryGroup.visible) {
bgGalleryMols.forEach(bg => {
bg.mol.position.y = bg.baseY + Math.sin(t * 0.45 + bg.phase) * 0.24;
bg.mol.rotation.y = bg.ry + Math.sin(t * 0.28 + bg.phase) * 0.32;
bg.mol.rotation.x = bg.rx + Math.cos(t * 0.22 + bg.phase) * 0.14;
});
}
if (thcKeywayActionGroup.visible) {
thcKeywayActionGroup.position.set(thcMol.position.x, 0.52, 0.65);
keywayOuterRing.rotation.z = t * 0.35;
keywayInnerLock.rotation.z = -t * 0.48;
thcIgnitionWaves.forEach(w => {
const cyc = (t * 0.55 + w.phase) % 1.0;
w.mesh.scale.setScalar(0.9 + cyc * 1.65);
w.mesh.material.opacity = (1.0 - cyc) * 0.52;
});
}
if (cbdShieldActionGroup.visible) {
cbdShieldActionGroup.position.set(cbdMol.position.x, 0.52, 0.82);
cbdShieldWire.rotation.y = t * 0.22;
cbdShieldWire.rotation.x = Math.sin(t * 0.3) * 0.15;
cbdDeflectParticles.forEach(dp => {
const cyc = (t * 0.72 + dp.phase) % 1.0;
const hit = cyc > 0.52;
const r = hit
? THREE.MathUtils.lerp(2.08, 3.25, (cyc - 0.52) / 0.48)
: THREE.MathUtils.lerp(3.65, 2.08, cyc / 0.52);
dp.sprite.material.map = hit ? greenFlare : redFlare;
dp.sprite.position.set(Math.cos(dp.ang + cyc * 0.4) * r, dp.yOff + (hit ? (cyc - 0.52) * 0.6 : 0), Math.sin(dp.ang) * 0.45);
dp.sprite.material.opacity = Math.sin(cyc * Math.PI) * 0.90;
});
}
if (aeaSynapseActionGroup.visible) {
aeaSynapseActionGroup.position.set(anandamideMol.position.x, 0.0, 0.4);
retrogradeMessengers.forEach(rm => {
const cyc = (t * 0.65 + rm.phase) % 1.0;
rm.sprite.position.set(
THREE.MathUtils.lerp(2.45, -2.45, cyc),
0.55 + Math.sin(cyc * Math.PI) * rm.arcY * 1.4,
0.45 + Math.cos(cyc * Math.PI) * 0.22
);
rm.sprite.material.opacity = Math.sin(cyc * Math.PI) * 0.92;
});
}
const stageBaseY = 7.05 + toDnaExitT * 6.5;
molecularStageGroup.position.set(0.0, stageBaseY, -9.4);
const gentleTurn = Math.sin(t * 0.45) * 0.24;
const gentleTilt = Math.cos(t * 0.34) * 0.08;
if (compStageIdx === 0) {
const enter0 = THREE.MathUtils.smoothstep(progress, 0.0, 0.04);
const exit0 = THREE.MathUtils.smoothstep(progress, 0.18, 0.225);
thcMol.position.set(-exit0 * 4.2, 0.52, 0.85);
thcMol.scale.setScalar(0.96 * (0.85 + 0.15 * enter0) * (1.0 - exit0 * 0.35));
thcMol.rotation.set(0.16 + gentleTilt, gentleTurn, -0.05);
isomerScanRingMat.opacity = (1.0 - exit0) * 0.76;
isomerScanRingL.position.set(thcMol.position.x + 1.62, thcMol.position.y - 0.68, thcMol.position.z + 0.22);
isomerScanRingR.position.set(0, -99, 0);
orthostericLockRingMat.opacity = 0.0;
allostericPocketMat.opacity = 0.0;
} else if (compStageIdx === 1) {
const enter1 = THREE.MathUtils.smoothstep(progress, 0.22, 0.265);
const exit1 = THREE.MathUtils.smoothstep(progress, 0.40, 0.445);
cbdMol.position.set((1.0 - enter1) * 4.0 - exit1 * 4.0, 0.52, 0.85);
cbdMol.scale.setScalar(0.96 * (0.75 + 0.25 * enter1) * (1.0 - exit1 * 0.35));
cbdMol.rotation.set(0.18 + gentleTilt, -0.15 + gentleTurn, 0.08);
isomerScanRingMat.opacity = enter1 * (1.0 - exit1) * 0.76;
isomerScanRingR.position.set(cbdMol.position.x + 1.52, cbdMol.position.y - 0.94, cbdMol.position.z + 0.38);
isomerScanRingL.position.set(0, -99, 0);
orthostericLockRingMat.opacity = 0.0;
allostericPocketMat.opacity = 0.0;
} else if (compStageIdx === 2) {
const enter2 = THREE.MathUtils.smoothstep(progress, 0.44, 0.485);
const exit2 = THREE.MathUtils.smoothstep(progress, 0.61, 0.655);
anandamideMol.position.set((1.0 - enter2) * 4.0 - exit2 * 4.0, 0.55, 0.95);
anandamideMol.scale.setScalar(1.04 * (0.75 + 0.25 * enter2) * (1.0 - exit2 * 0.35));
anandamideMol.rotation.set(0.22 + gentleTilt, gentleTurn * 1.15, 0.10);
isomerScanRingMat.opacity = enter2 * (1.0 - exit2) * 0.68;
isomerScanRingL.position.set(anandamideMol.position.x + 1.05, anandamideMol.position.y - 0.35, anandamideMol.position.z + 0.25);
isomerScanRingR.position.set(0, -99, 0);
orthostericLockRingMat.opacity = 0.0;
allostericPocketMat.opacity = 0.0;
} else {
isomerScanRingMat.opacity = 0.0;
const recEnter = THREE.MathUtils.smoothstep(progress, 0.65, 0.71);
const dockLock = THREE.MathUtils.smoothstep(progress, 0.69, 0.77);
gpcrGroup.position.set(0.0, 0.15 - (1.0 - recEnter) * 2.2, 0.0);
lipidBilayerGroup.position.set(0.0, -0.38 - (1.0 - recEnter) * 2.2, 0.0);
gpcrGroup.rotation.y = Math.sin(t * 0.25) * 0.12;
lipidBilayerGroup.rotation.y = Math.sin(t * 0.15) * 0.04;
thcMol.position.set(0.0, THREE.MathUtils.lerp(2.35, 1.48, dockLock), 0.0);
thcMol.scale.setScalar(THREE.MathUtils.lerp(0.56, 0.40, dockLock));
thcMol.rotation.set(0.12, gentleTurn * 0.3, -1.22);
const lockedGlow = dockLock * (1.0 - toDnaExitT);
orthostericLockRingMat.opacity = lockedGlow * 0.82;
allostericPocketMat.opacity = 0.0;
gpcrCascadeList.forEach(cp => {
const cyc = (t * cp.speed + cp.phase) % 1.0;
const rSpread = cyc * cp.spread * 1.35;
cp.sprite.position.set(
Math.cos(cp.ang + cyc * 0.8) * rSpread,
-0.80 - cyc * 2.5,
Math.sin(cp.ang + cyc * 0.8) * rSpread * 0.65
);
cp.sprite.material.opacity = lockedGlow * (1.0 - cyc * 0.82) * 0.85;
});
}
if (dnaTowerGroup.visible) {
dnaTowerGroup.position.set(0.0, -1.2, -6.8);
dnaTowerGroup.rotation.y = t * 0.22 + dnaClimbT * 2.85;
}
const diveEase = Math.pow(dnaClimbT, 1.55);
const dnaFlyY = THREE.MathUtils.lerp(7.55, -8.35, diveEase);
if (w4Pins[0]) w4Pins[0].pos.set(-1.8, stageBaseY + 2.35, -9.2);
if (w4Pins[1]) w4Pins[1].pos.set(0.0, stageBaseY + 2.35, -9.4);
if (w4Pins[2]) w4Pins[2].pos.set(0.0, dnaFlyY - 2.4, -6.8);
const isReceptorStage = THREE.MathUtils.smoothstep(progress, 0.64, 0.72);
const stageCamX = Math.sin(t * 0.16) * 0.14;
const stageCamY = THREE.MathUtils.lerp(7.72, 7.65, isReceptorStage);
const stageCamZ = THREE.MathUtils.lerp(-3.15, -2.75, isReceptorStage);
const stageLookY = THREE.MathUtils.lerp(7.10, 5.75, isReceptorStage);
const spiralTheta = diveEase * 3.8 - 0.35;
const dnaBarrelRad = THREE.MathUtils.lerp(1.85, 0.52, THREE.MathUtils.smoothstep(progress, 0.83, 0.92));
const dnaCamX = Math.sin(spiralTheta) * dnaBarrelRad;
const dnaCamY = dnaFlyY;
const dnaCamZ = -6.8 + Math.cos(spiralTheta) * dnaBarrelRad;
const dnaLookX = Math.sin(spiralTheta + 0.65) * (dnaBarrelRad * 0.45);
const dnaLookY = dnaFlyY - 4.6;
const dnaLookZ = -6.8 + Math.cos(spiralTheta + 0.65) * (dnaBarrelRad * 0.45);
if (progress > 0.83) {
const targetDnaFov = (56 + getPortraitFovOffset()) + diveEase * 14.0;
camera.fov += (targetDnaFov - camera.fov) * 0.22;
camera.updateProjectionMatrix();
}
camera.position.set(
THREE.MathUtils.lerp(stageCamX, dnaCamX, toDnaExitT),
THREE.MathUtils.lerp(stageCamY, dnaCamY, toDnaExitT),
THREE.MathUtils.lerp(stageCamZ, dnaCamZ, toDnaExitT)
);
camera.lookAt(
THREE.MathUtils.lerp(0.0, dnaLookX, toDnaExitT) + curLookX * 0.65,
THREE.MathUtils.lerp(stageLookY, dnaLookY, toDnaExitT) + curLookY * 0.32,
THREE.MathUtils.lerp(-9.4, dnaLookZ, toDnaExitT)
);
electronCloud.position.y = Math.sin(t * 0.18) * 0.22;
} else if (activePlaneIdx === 6) {
if (Math.abs(camera.fov - 50) > 0.05) { camera.fov = 50; camera.updateProjectionMatrix(); }
let camX, camY, camZ, lookX5, lookY5, lookZ5;
if (progress < 0.34) {
const u = THREE.MathUtils.smoothstep(progress, 0.0, 0.34);
camX = THREE.MathUtils.lerp(-2.4, 3.8, u);
camY = THREE.MathUtils.lerp(0.44, 0.56, u);
camZ = THREE.MathUtils.lerp(-8.35, -8.55, u);
lookX5 = THREE.MathUtils.lerp(0.6, 5.2, u);
lookY5 = THREE.MathUtils.lerp(0.38, 0.85, u);
lookZ5 = THREE.MathUtils.lerp(-12.4, -14.2, u);
} else if (progress < 0.68) {
const u = THREE.MathUtils.smoothstep(progress, 0.34, 0.68);
camX = THREE.MathUtils.lerp(3.8, 7.6, u);
camY = THREE.MathUtils.lerp(0.56, 2.55, u);
camZ = THREE.MathUtils.lerp(-8.55, -7.2, u);
lookX5 = THREE.MathUtils.lerp(5.2, 4.2, u);
lookY5 = THREE.MathUtils.lerp(0.85, 2.15, u);
lookZ5 = THREE.MathUtils.lerp(-14.2, -18.5, u);
} else {
const u = THREE.MathUtils.smoothstep(progress, 0.68, 1.0);
camX = THREE.MathUtils.lerp(7.6, -1.5, u);
camY = THREE.MathUtils.lerp(2.55, 6.85, u);
camZ = THREE.MathUtils.lerp(-7.2, -1.8, u);
lookX5 = THREE.MathUtils.lerp(4.2, -1.8, u);
lookY5 = THREE.MathUtils.lerp(2.15, 2.45, u);
lookZ5 = THREE.MathUtils.lerp(-18.5, -20.5, u);
}
camera.position.set(camX, camY, camZ);
camera.lookAt(lookX5 + curLookX * 0.85, lookY5 + curLookY * 0.42, lookZ5);
for (let i = 0; i < pedestrians.length; i++) {
const p = pedestrians[i];
const wk = p.path;
const dx = wk.x1 - wk.x0, dz = wk.z1 - wk.z0;
const pathLen = Math.max(0.2, Math.hypot(dx, dz));
p.u += (dt * p.speed * p.dir * (0.85 + Math.abs(paceScale) * 0.25)) / pathLen;
if (p.u > 1.0) { p.u = 1.0; p.dir = -1; }
else if (p.u < 0.0) { p.u = 0.0; p.dir = 1; }
const nx = -dz / pathLen, nz = dx / pathLen;
const px = wk.x0 + dx * p.u + nx * p.lat;
const pz = wk.z0 + dz * p.u + nz * p.lat;
const strideBob = Math.abs(Math.sin(t * 7.2 + p.phase)) * 0.008;
const heading = Math.atan2(dx * p.dir, dz * p.dir);
const hs = p.hScale;
const walkCycle = t * 7.4 + p.phase;
const swing = Math.sin(walkCycle) * 0.46;
const cosH = Math.cos(heading), sinH = Math.sin(heading);
const rX = cosH, rZ = -sinH;
const fX = sinH, fZ = cosH;
_pedDummy.position.set(px, wk.y + 0.088 * hs + strideBob, pz);
_pedDummy.rotation.set(0, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedPelvisInst.setMatrixAt(i, _pedDummy.matrix);
_pedDummy.position.set(px, wk.y + 0.125 * hs + strideBob, pz);
_pedDummy.rotation.set(0.03, heading, Math.sin(walkCycle) * 0.03);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedTorsoInst.setMatrixAt(i, _pedDummy.matrix);
_pedDummy.position.set(px, wk.y + 0.156 * hs + strideBob, pz);
_pedDummy.rotation.set(0, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedNeckInst.setMatrixAt(i, _pedDummy.matrix);
_pedDummy.position.set(px, wk.y + 0.170 * hs + strideBob, pz);
_pedDummy.rotation.set(0, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedHeadInst.setMatrixAt(i, _pedDummy.matrix);
_pedDummy.position.set(px - fX * 0.0015 * hs, wk.y + 0.172 * hs + strideBob, pz - fZ * 0.0015 * hs);
_pedDummy.rotation.set(-0.08, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedHairInst.setMatrixAt(i, _pedDummy.matrix);
const shOff = 0.0255 * hs;
_pedDummy.position.set(px - rX * shOff, wk.y + 0.146 * hs + strideBob, pz - rZ * shOff);
_pedDummy.rotation.order = 'YXZ';
_pedDummy.rotation.set(-swing * 0.85, heading, 0.06);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedArmLInst.setMatrixAt(i, _pedDummy.matrix);
_pedDummy.position.set(px + rX * shOff, wk.y + 0.146 * hs + strideBob, pz + rZ * shOff);
_pedDummy.rotation.set(swing * 0.85, heading, -0.06);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedArmRInst.setMatrixAt(i, _pedDummy.matrix);
const hipOff = 0.0105 * hs;
_pedDummy.position.set(px - rX * hipOff, wk.y + 0.080 * hs + strideBob * 0.5, pz - rZ * hipOff);
_pedDummy.rotation.set(swing, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedLegLInst.setMatrixAt(i, _pedDummy.matrix);
_pedDummy.position.set(px + rX * hipOff, wk.y + 0.080 * hs + strideBob * 0.5, pz + rZ * hipOff);
_pedDummy.rotation.set(-swing, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedLegRInst.setMatrixAt(i, _pedDummy.matrix);
const footStrideL = Math.sin(walkCycle) * 0.028 * hs;
const footLiftL = Math.max(0, Math.cos(walkCycle)) * 0.008 * hs;
_pedDummy.position.set(px - rX * hipOff + fX * footStrideL, wk.y + 0.004 * hs + footLiftL, pz - rZ * hipOff + fZ * footStrideL);
_pedDummy.rotation.set(0, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedShoeLInst.setMatrixAt(i, _pedDummy.matrix);
const footStrideR = -footStrideL;
const footLiftR = Math.max(0, -Math.cos(walkCycle)) * 0.008 * hs;
_pedDummy.position.set(px + rX * hipOff + fX * footStrideR, wk.y + 0.004 * hs + footLiftR, pz + rZ * hipOff + fZ * footStrideR);
_pedDummy.rotation.set(0, heading, 0);
_pedDummy.scale.set(hs, hs, hs);
_pedDummy.updateMatrix();
pedShoeRInst.setMatrixAt(i, _pedDummy.matrix);
}
[pedHeadInst, pedHairInst, pedNeckInst, pedTorsoInst, pedPelvisInst, pedArmLInst, pedArmRInst, pedLegLInst, pedLegRInst, pedShoeLInst, pedShoeRInst].forEach(im => {
im.instanceMatrix.needsUpdate = true;
});
const vPos = new THREE.Vector3();
const vTan = new THREE.Vector3();
const vSide = new THREE.Vector3();
const vUp = new THREE.Vector3(0, 1, 0);
const vLook = new THREE.Vector3();
const spdMult = 0.8 + Math.abs(paceScale) * 0.35;
for (let i = 0; i < highwayVehicles.length; i++) {
const v = highwayVehicles[i];
if (v.reverse) {
v.t -= dt * v.speed * spdMult;
if (v.t < 0) v.t += 1;
} else {
v.t = (v.t + dt * v.speed * spdMult) % 1;
}
v.curve.getPointAt(v.t, vPos);
v.curve.getTangentAt(v.t, vTan).normalize();
vSide.crossVectors(vTan, vUp).normalize();
vPos.addScaledVector(vSide, v.laneOffset);
vPos.y += v.yOffset;
v.group.position.copy(vPos);
vLook.copy(vPos).addScaledVector(vTan, v.reverse ? -1.0 : 1.0);
v.group.lookAt(vLook);
}
} else if (activePlaneIdx === 7) {
if (!plane08Flight.isMounted) {
plane08Flight.mount({ startNearEnd: false });
}
plane08Flight.update({
dt,
elapsed: t,
tourProgress: progress,
paceScale
});
}
const w = window.innerWidth, h = window.innerHeight;
const placedBoxes = [];
const planePins = spatialPinsData.filter(p => p.planeIdx === activePlaneIdx);
const activePinSlot = planePins.length ? Math.min(planePins.length - 1, Math.floor(progress * planePins.length)) : 0;
spatialPinsData.forEach(pin => {
let targetOp = 0;
if (pin.planeIdx === activePlaneIdx && !isTransitioning) {
projVec.copy(pin.pos).project(camera);
if (projVec.z <= 1.0 && projVec.z >= -1.0) {
let sx = (projVec.x * 0.5 + 0.5) * w;
let sy = (-projVec.y * 0.5 + 0.5) * h;
const nowPinMs = performance.now();
if (!window.__cachedStoryTop || (nowPinMs - (window.__cachedStoryTopTs || 0)) > 400) {
const sRect = storyStage ? storyStage.getBoundingClientRect() : null;
window.__cachedStoryTop = (sRect && sRect.top > 120) ? sRect.top : (h * 0.54);
window.__cachedStoryTopTs = nowPinMs;
}
const maxPinY = Math.max(135, window.__cachedStoryTop - 36);
const rightSafeX = (activePlaneIdx === 2 || activePlaneIdx === 4 || activePlaneIdx === 5) ? Math.min(w - 132, w - 465) : (w - 132);
if (sx < 610 && sy < 186) sy = 190;
const fadeX = Math.min(THREE.MathUtils.smoothstep(sx, 155, 195), 1.0 - THREE.MathUtils.smoothstep(sx, rightSafeX - 40, rightSafeX));
const fadeY = Math.min(THREE.MathUtils.smoothstep(sy, 86, 114), 1.0 - THREE.MathUtils.smoothstep(sy, maxPinY - 34, maxPinY));
const edgeWeight = fadeX * fadeY;
if (edgeWeight > 0.02) {
for (let b = 0; b < placedBoxes.length; b++) {
const other = placedBoxes[b];
if (Math.abs(sx - other.x) < 200 && Math.abs(sy - other.y) < 42) sy = other.y + 44;
}
if (sy >= 86 && sy <= maxPinY) {
placedBoxes.push({ x: sx, y: sy });
if (activePlaneIdx === 2 && typeof cosmosBhState !== 'undefined' && cosmosBhState.enabled && optUniforms.uBhActive.value > 0.05) {
const bhPx = cosmosBhState.screenUv.x * w;
const bhPy = (1.0 - cosmosBhState.screenUv.y) * h;
const pdx = bhPx - sx, pdy = bhPy - sy;
const pDist = Math.max(32.0, Math.hypot(pdx, pdy));
if (pDist < 195.0) {
const pEnv = 1.0 - THREE.MathUtils.smoothstep(pDist, 75.0, 195.0);
const pPull = Math.min(48.0, ((64000.0 * cosmosBhState.massPreset * cosmosBhState.pressBoost) / (pDist * pDist + 1200.0)) * pEnv);
sx += (pdx / pDist) * pPull - (pdy / pDist) * pPull * 0.24;
sy += (pdy / pDist) * pPull + (pdx / pDist) * pPull * 0.24;
}
}
pin.__sx = (pin.__sx === undefined) ? sx : (pin.__sx + (sx - pin.__sx) * 0.32);
pin.__sy = (pin.__sy === undefined) ? sy : (pin.__sy + (sy - pin.__sy) * 0.32);
pin.el.style.transform = `translate3d(${pin.__sx.toFixed(1)}px, ${pin.__sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
const isSpotlight = (planePins.indexOf(pin) === activePinSlot);
pin.el.classList.toggle('pin-spotlight', isSpotlight);
targetOp = isSpotlight ? (0.96 * edgeWeight) : 0;
}
}
}
}
if (pin.planeIdx !== activePlaneIdx || isTransitioning) {
pin.__op = 0;
} else {
pin.__op = (pin.__op || 0) + (targetOp - (pin.__op || 0)) * 0.28;
}
if (pin.__op < 0.015) {
if (!pin.el.classList.contains('pin-hidden')) {
pin.el.classList.add('pin-hidden');
pin.el.style.opacity = '0';
}
} else {
pin.el.classList.remove('pin-hidden');
pin.el.style.opacity = pin.__op.toFixed(3);
}
});
const introPresence = 1.0 - THREE.MathUtils.smoothstep(progress, 0.20, 0.42);
if (pmvQuoteWrap && !pmvQuoteWrap.classList.contains('swapping')) {
pmvQuoteWrap.style.opacity = (0.14 + introPresence * 0.86).toFixed(2);
}
if (fwHuge && fwHuge.parentElement) {
fwHuge.parentElement.style.opacity = (0.08 + introPresence * 0.92).toFixed(2);
}
window.__bg2dAccum = (window.__bg2dAccum || 0) + dt;
if (window.__bg2dAccum >= 0.042) {
const bgDt = window.__bg2dAccum;
window.__bg2dAccum = 0;
renderPsychedelicHomage(t, bgDt);
updateLexiconParticles(bgDt);
}
const scaleHud = document.getElementById('opticalScaleHud');
const cfHud = document.getElementById('cosmosFormulaHud');
if (scaleHud) {
const showScale = (activePlaneIdx >= 2 && activePlaneIdx <= 7 && !isTransitioning && !gateOpen && !revealRunning);
scaleHud.classList.toggle('visible', showScale);
if (showScale) {
let nextScaleTxt = '';
if (activePlaneIdx === 2) {
if (progress < 0.25) {
const km = Math.round(12742 * (1 + Math.round(progress * 20) * 0.4));
nextScaleTxt = `SCALE // ${km.toLocaleString()} KM · PLANET EARTH LEO`;
} else if (progress < 0.50) {
nextScaleTxt = 'SCALE // 4.5 × 10^9 KM · SOLAR SYSTEM RESONANCE';
} else if (progress < 0.75) {
nextScaleTxt = 'SCALE // 1.0 × 10^18 KM (105,700 LY) · MILKY WAY';
} else {
nextScaleTxt = 'SCALE // 8.8 × 10^23 KM (93B LY) · OBSERVABLE UNIVERSE';
}
} else if (activePlaneIdx === 3) {
if (progress < 0.36) nextScaleTxt = 'BIO-AI // CV SCAN & OPTICAL-TWEEZER CHROMATID REPAIR';
else if (progress < 0.68) nextScaleTxt = 'WELLNESS // HRV · O2 & 238ms COGNITIVE READINESS';
else nextScaleTxt = 'PRECISION MED // AI-GUIDED LEUKOCYTE TARGET NEUTRALIZATION';
} else if (activePlaneIdx === 4) {
const pctShell = Math.round(corticalShellFadeU.value * 20) * 5;
nextScaleTxt = `CORTEX SHELL OPACITY: ${pctShell}% · INNER CONNECTOME FOCUS`;
} else if (activePlaneIdx === 5) {
if (progress < 0.22) nextScaleTxt = 'SOLO 01 // Δ9-THC (C21H30O2 · CLOSED PYRAN KEY)';
else if (progress < 0.44) nextScaleTxt = 'SOLO 02 // CANNABIDIOL · CBD (C21H30O2 · OPEN-RING SHIELD)';
else if (progress < 0.65) nextScaleTxt = 'SOLO 03 // ANANDAMIDE · AEA (C22H37NO2 · NATIVE NEURO-LIPID)';
else if (progress < 0.84) nextScaleTxt = 'ACTION // CB1 7-HELIX GPCR SELECTIVE LOCK & CASCADE';
else nextScaleTxt = 'EXIT PORTAL // 2.0 nm B-DNA DOUBLE HELIX TRANSITION';
} else if (activePlaneIdx === 6) {
if (progress < 0.34) nextScaleTxt = 'LOS ANGELES // FIGUEROA & WILSHIRE · HUMAN STREET SCALE';
else if (progress < 0.68) nextScaleTxt = 'LOS ANGELES // I-110 HARBOR & I-10 SANTA MONICA VIADUCT';
else nextScaleTxt = 'LOS ANGELES // DTLA SKYLINE & 6TH ST VIADUCT METROPOLIS';
} else if (activePlaneIdx === 7) {
nextScaleTxt = window.__w6ActiveScaleTag || 'SKY 01 / 06 // ORANGE COUNTY, CA · COSTA MESA SOUTH COAST';
}
setTextIfChanged(scaleHud, nextScaleTxt);
}
}
const behHud = document.getElementById('brainEmotionHud');
if (behHud) {
behHud.classList.toggle('visible', activePlaneIdx === 4 && !isTransitioning && !gateOpen && !revealRunning);
}
const ichHud = document.getElementById('isomerCompoundHud');
if (ichHud) {
ichHud.classList.toggle('visible', activePlaneIdx === 5 && !isTransitioning && !gateOpen && !revealRunning);
}
if (cfHud) {
const showCf = (activePlaneIdx === 2 && !isTransitioning && !gateOpen && !revealRunning);
cfHud.classList.toggle('visible', showCf);
if (showCf && typeof updateCosmosFormulaTelemetry === 'function') {
updateCosmosFormulaTelemetry(progress, t);
}
}
transitionPunch = Math.max(0, transitionPunch - dt * 2.45);
if (transitionPunch > 0.001 || Math.abs(pmvCamZKick) > 0.002) {
camera.position.z -= (transitionPunch * 0.95 + pmvCamZKick * 0.65);
}
if (Math.abs(pmvCamRoll) > 0.0004) {
camera.rotation.z += pmvCamRoll;
}
if (pmvTransActive) {
pmvTransElapsed += dt;
const rawU = Math.min(1.0, pmvTransElapsed / Math.max(0.15, pmvTransDuration));
const g = evalPmvVelocityGraph(rawU);
optUniforms.uTransActive.value = 1.0;
optUniforms.uTransProg.value = g.prog;
optUniforms.uTransVel.value = g.vel;
if (rawU >= 1.0) {
pmvTransActive = false;
optUniforms.uTransActive.value = 0.0;
optUniforms.uTransVel.value = 0.0;
}
} else {
const preCutVel = (!isTransitioning && paceScale > 0.1 && progress > 0.94)
? ((progress - 0.94) / 0.06) * 0.24
: 0.0;
optUniforms.uTransActive.value = 0.0;
optUniforms.uTransVel.value = preCutVel;
}
if (activePlaneIdx !== 2 && typeof optUniforms !== 'undefined' && optUniforms.uBhActive) {
optUniforms.uBhActive.value *= Math.max(0.0, 1.0 - dt * 10.0);
}
const speedStress = Math.min(1.0, Math.max(0, (Math.abs(paceScale) - 1.0) / 2.2));
optUniforms.uChroma.value = 0.00022 + speedStress * 0.0022;
const _ldBloomK = (typeof window.__lookdevBloomScale === 'number' ? window.__lookdevBloomScale : 1.0);
optUniforms.uBloom.value = (0.34 + kickPulse * 0.06 + (activePlaneIdx === 2 ? 0.10 : 0.0)) * _ldBloomK;
optUniforms.uVignette.value = activePlaneIdx === 3 ? 0.48 : 0.24;
optUniforms.uPunch.value = transitionPunch;
if (renderer.isFallback2D || webglContextLost) {
const fb = renderer.isFallback2D ? renderer : ensureFallback2dMounted();
const mx = (typeof w0SdfUniforms !== 'undefined' && w0SdfUniforms.uMouse) ? w0SdfUniforms.uMouse.value.x : 0;
const my = (typeof w0SdfUniforms !== 'undefined' && w0SdfUniforms.uMouse) ? w0SdfUniforms.uMouse.value.y : 0;
fb.renderFallbackWorld({
time: t,
planeIdx: activePlaneIdx,
lookX: mx,
lookY: my,
gateRingSteps: typeof gateRingSteps !== 'undefined' ? gateRingSteps : [1, 2, 3],
gatePuzzleUnlocked: typeof gatePuzzleUnlocked !== 'undefined' ? gatePuzzleUnlocked : false
});
} else {
try {
const useOptPost = (activePlaneIdx === 7)
? (pmvTransActive || transitionPunch > 0.012)
: (pmvTransActive || transitionPunch > 0.012 || _ldBloomK > 0.02);
if (useOptPost) {
renderer.setRenderTarget(optRT);
renderer.render(scene, camera);
renderer.setRenderTarget(null);
renderer.render(optScene, optCam);
} else {
renderer.setRenderTarget(null);
renderer.render(scene, camera);
}
} catch (_) {
try {
renderer.setRenderTarget(null);
renderer.render(scene, camera);
} catch (__) {}
}
}
}
(function initLookDevStudio() {
const toggleBtn = document.getElementById('lookdevToggleBtn');
const panel = document.getElementById('lookdevPanel');
const closeBtn = document.getElementById('lookdevCloseBtn');
const expSlider = document.getElementById('ldExpSlider');
const spdSlider = document.getElementById('ldSpdSlider');
const rghSlider = document.getElementById('ldRghSlider');
const expVal = document.getElementById('ldExpVal');
const spdVal = document.getElementById('ldSpdVal');
const rghVal = document.getElementById('ldRghVal');
const snap4kBtn = document.getElementById('ldSnap4kBtn');
const recWebmBtn = document.getElementById('ldRecWebmBtn');
const recBadge = document.getElementById('lookdevRecBadge');
const recText = document.getElementById('lookdevRecText');
function toggleLookDev(forceState) {
if (!panel || !toggleBtn) return;
const next = typeof forceState === 'boolean' ? forceState : !panel.classList.contains('open');
panel.classList.toggle('open', next);
toggleBtn.classList.toggle('open', next);
}
if (toggleBtn) toggleBtn.addEventListener('click', () => toggleLookDev());
if (closeBtn) closeBtn.addEventListener('click', () => toggleLookDev(false));
if (expSlider) {
expSlider.addEventListener('input', () => {
const v = parseFloat(expSlider.value) || 1.16;
if (expVal) expVal.textContent = v.toFixed(2);
if ('toneMappingExposure' in renderer) renderer.toneMappingExposure = v;
if (typeof w0SdfUniforms !== 'undefined') w0SdfUniforms.uExposure.value = v;
if (typeof keyLight !== 'undefined') keyLight.intensity = 1.55 * (v / 1.16);
if (typeof rimLight !== 'undefined') rimLight.intensity = 1.15 * (v / 1.16);
});
}
if (spdSlider) {
spdSlider.addEventListener('input', () => {
const v = parseFloat(spdSlider.value) || 1.0;
if (spdVal) spdVal.textContent = v.toFixed(2) + 'x';
window.__lookdevMotionScale = v;
});
}
if (rghSlider) {
rghSlider.addEventListener('input', () => {
const v = parseFloat(rghSlider.value) || 0.36;
if (rghVal) rghVal.textContent = v.toFixed(2);
window.__lookdevRoughness = v;
if (typeof w0SdfUniforms !== 'undefined') w0SdfUniforms.uRoughness.value = v;
try {
scene.traverse(obj => {
if (obj && obj.isMesh && obj.material) {
const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
for (let i = 0; i < mats.length; i++) {
const m = mats[i];
if (m && typeof m.roughness === 'number') {
if (typeof m.userData._origRoughness !== 'number') {
m.userData._origRoughness = m.roughness;
}
m.roughness = Math.max(0.05, Math.min(0.98, m.userData._origRoughness * (v / 0.36)));
}
}
}
});
} catch (_) {}
});
}
function capture4kPng() {
try {
const prevW = window.innerWidth;
const prevH = Math.max(1, window.innerHeight);
const prevPr = renderer.getPixelRatio ? renderer.getPixelRatio() : 1;
const prevAspect = camera.aspect;
const gl = renderer.getContext ? renderer.getContext() : null;
const maxDim = gl ? gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) : 4096;
const outW = Math.min(3840, maxDim || 3840);
const outH = Math.round(outW * (2160 / 3840));
renderer.setPixelRatio(1);
renderer.setSize(outW, outH, false);
camera.aspect = outW / outH;
camera.updateProjectionMatrix();
renderer.setRenderTarget(null);
renderer.render(scene, camera);
const dataUrl = renderer.domElement.toDataURL('image/png');
const a = document.createElement('a');
a.download = 'heroin-digital-4k.png';
a.href = dataUrl;
document.body.appendChild(a);
a.click();
a.remove();
renderer.setPixelRatio(prevPr);
renderer.setSize(prevW, prevH, false);
camera.aspect = prevAspect;
camera.updateProjectionMatrix();
renderer.render(scene, camera);
} catch (err) {
console.warn('4K PNG capture skipped:', err);
}
}
let isRecordingWebm = false;
function record10sWebm() {
if (isRecordingWebm) return;
if (!renderer.domElement || typeof renderer.domElement.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
alert('WebM canvas recording is not supported in this browser.');
return;
}
try {
isRecordingWebm = true;
const stream = renderer.domElement.captureStream(60);
const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
let mimeType = '';
for (let i = 0; i < mimeCandidates.length; i++) {
if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mimeCandidates[i])) {
mimeType = mimeCandidates[i];
break;
}
}
const recorder = mimeType ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8000000 }) : new MediaRecorder(stream);
const chunks = [];
recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
recorder.onstop = () => {
isRecordingWebm = false;
if (recBadge) recBadge.classList.remove('active');
if (recWebmBtn) recWebmBtn.textContent = '10s WEBM [R]';
const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.download = 'heroin-digital-10s-loop.webm';
a.href = url;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 4000);
};
recorder.start();
let remain = 10;
if (recBadge) recBadge.classList.add('active');
if (recText) recText.textContent = 'REC 10s (60FPS)';
if (recWebmBtn) recWebmBtn.textContent = 'REC 10s...';
const tick = setInterval(() => {
remain--;
if (remain > 0) {
if (recText) recText.textContent = 'REC ' + remain + 's (60FPS)';
if (recWebmBtn) recWebmBtn.textContent = 'REC ' + remain + 's...';
} else {
clearInterval(tick);
if (recorder.state !== 'inactive') recorder.stop();
}
}, 1000);
} catch (err) {
isRecordingWebm = false;
if (recBadge) recBadge.classList.remove('active');
console.warn('WebM record failed:', err);
}
}
const blmSlider = document.getElementById('ldBlmSlider');
const blmVal = document.getElementById('ldBlmVal');
const envSlider = document.getElementById('ldEnvSlider');
const envVal = document.getElementById('ldEnvVal');
if (blmSlider) {
blmSlider.addEventListener('input', () => {
const v = parseFloat(blmSlider.value);
window.__lookdevBloomScale = isNaN(v) ? 1.0 : v;
if (blmVal) blmVal.textContent = window.__lookdevBloomScale.toFixed(2) + 'x';
});
}
function applyEnvIntensity(val) {
window.__lookdevEnvIntensity = val;
try {
worldGroups.forEach(grp => {
if (!grp || !grp.traverse) return;
grp.traverse(obj => {
if (!obj || !obj.isMesh || !obj.material) return;
const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
for (let i = 0; i < mats.length; i++) {
const m = mats[i];
if (m && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
const baseK = (typeof m.metalness === 'number' && m.metalness > 0.35) ? 1.0 : 0.72;
m.envMapIntensity = val * baseK;
}
}
});
});
} catch (_) {}
}
if (envSlider) {
envSlider.addEventListener('input', () => {
const v = parseFloat(envSlider.value) || 1.25;
if (envVal) envVal.textContent = v.toFixed(2);
applyEnvIntensity(v);
});
}
(function ascendAllWorldAssets() {
try {
let upgradedCount = 0;
worldGroups.forEach(grp => {
if (!grp || !grp.traverse) return;
grp.traverse(obj => {
if (!obj || !obj.isMesh || !obj.material) return;
const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
let isOpaqueHero = true;
for (let i = 0; i < mats.length; i++) {
const m = mats[i];
if (!m) continue;
if (m.transparent || m.opacity < 0.95) isOpaqueHero = false;
if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
if (!m.envMap && typeof pmremEnvTex !== 'undefined' && pmremEnvTex) {
m.envMap = pmremEnvTex;
}
const isMetal = (typeof m.metalness === 'number' && m.metalness > 0.35);
m.envMapIntensity = isMetal ? 1.32 : 0.92;
if (m.isMeshPhysicalMaterial && typeof m.clearcoat === 'number' && m.clearcoat < 0.2 && !m.transparent) {
m.clearcoat = 0.24;
m.clearcoatRoughness = 0.28;
}
m.needsUpdate = true;
upgradedCount++;
}
}
if (isOpaqueHero && !obj.isInstancedMesh) {
obj.castShadow = true;
obj.receiveShadow = true;
}
});
});
window.__v28UpgradedMaterials = upgradedCount;
if (typeof gateCorridor !== 'undefined') gateCorridor.visible = false;
if (typeof gateArchGroup !== 'undefined') {
gateArchGroup.children.forEach(ch => { ch.visible = true; });
}
if (typeof webLines !== 'undefined') webLines.visible = false;
if (typeof galaxyPoints !== 'undefined') galaxyPoints.visible = false;
if (typeof galaxySolverGroup !== 'undefined') galaxySolverGroup.visible = false;
if (typeof distantSpiralSprites !== 'undefined') {
distantSpiralSprites.forEach(sp => { sp.visible = false; });
}
if (typeof w1 !== 'undefined') {
w1.traverse(obj => {
if (!obj) return;
if (obj.isLineSegments || (obj.isLine && obj.parent !== earthSystem)) {
obj.visible = false;
}
});
}
if (typeof wTess !== 'undefined') {
wTess.traverse(obj => {
if (!obj || obj === tessRayMesh || obj === tessCoreGroup || obj === wTess) return;
if (obj.isLine || obj.isLineSegments || (obj.isMesh && obj !== tessRayMesh)) {
obj.visible = false;
}
});
}
if (typeof w2 !== 'undefined') {
const smoothCellGeo = new THREE.SphereGeometry(0.32, 28, 22);
smoothCellGeo.scale(1.0, 0.42, 1.0);
const smoothCellMat = new THREE.MeshPhysicalMaterial({
color: 0xb91c1c,
emissive: 0x2a0608,
emissiveIntensity: 0.22,
roughness: 0.22,
metalness: 0.04,
clearcoat: 0.92,
clearcoatRoughness: 0.14,
envMap: (typeof pmremEnvTex !== 'undefined' && pmremEnvTex) ? pmremEnvTex : null,
envMapIntensity: 1.25
});
const bannedPoly = new Set(['ConeGeometry', 'IcosahedronGeometry', 'DodecahedronGeometry', 'OctahedronGeometry', 'TetrahedronGeometry', 'BoxGeometry']);
w2.traverse(obj => {
if (!obj || !obj.isMesh || !obj.geometry) return;
if (bannedPoly.has(obj.geometry.type)) {
obj.geometry = smoothCellGeo;
obj.material = smoothCellMat;
}
});
}
(function ascendPlane07LosAngeles() {
if (typeof w5 === 'undefined') return;
try {
const glassCv = document.createElement('canvas');
glassCv.width = 512; glassCv.height = 1024;
const gx = glassCv.getContext('2d');
const bgGrad = gx.createLinearGradient(0, 0, 0, 1024);
bgGrad.addColorStop(0, '#0c1322');
bgGrad.addColorStop(0.5, '#080e1a');
bgGrad.addColorStop(1, '#050811');
gx.fillStyle = bgGrad;
gx.fillRect(0, 0, 512, 1024);
const emCv = document.createElement('canvas');
emCv.width = 512; emCv.height = 1024;
const ex = emCv.getContext('2d');
ex.fillStyle = '#000000';
ex.fillRect(0, 0, 512, 1024);
const cols = 16, rows = 44;
const cw = 512 / cols, rh = 1024 / rows;
for (let r = 1; r < rows - 1; r++) {
if (r % 13 === 0) continue;
const floorLitProb = (r < 6 || r > rows - 8) ? 0.16 : 0.28;
for (let c = 0; c < cols; c++) {
const hash = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
const rnd = hash - Math.floor(hash);
if (rnd < floorLitProb) {
const warm = rnd < floorLitProb * 0.62;
const lum = 0.45 + (rnd / floorLitProb) * 0.55;
const colStr = warm
? `rgba(255, ${Math.round(212 * lum)}, ${Math.round(148 * lum)}, ${0.65 * lum})`
: `rgba(${Math.round(165 * lum)}, ${Math.round(215 * lum)}, 255, ${0.52 * lum})`;
gx.fillStyle = colStr;
gx.fillRect(c * cw + 3, r * rh + 4, cw - 6, rh - 8);
ex.fillStyle = colStr;
ex.fillRect(c * cw + 3, r * rh + 4, cw - 6, rh - 8);
}
}
}
gx.strokeStyle = 'rgba(22, 32, 48, 0.92)';
gx.lineWidth = 2;
for (let c = 0; c <= cols; c++) {
gx.beginPath(); gx.moveTo(c * cw, 0); gx.lineTo(c * cw, 1024); gx.stroke();
}
for (let r = 0; r <= rows; r++) {
gx.beginPath(); gx.moveTo(0, r * rh); gx.lineTo(512, r * rh); gx.stroke();
}
const glassMap = new THREE.CanvasTexture(glassCv);
glassMap.wrapS = THREE.RepeatWrapping;
glassMap.wrapT = THREE.RepeatWrapping;
const glassEmMap = new THREE.CanvasTexture(emCv);
glassEmMap.wrapS = THREE.RepeatWrapping;
glassEmMap.wrapT = THREE.RepeatWrapping;
const hqTowerMat = new THREE.MeshPhysicalMaterial({
color: 0x162033,
map: glassMap,
emissive: 0xffd29d,
emissiveMap: glassEmMap,
emissiveIntensity: 0.72,
roughness: 0.16,
metalness: 0.82,
clearcoat: 1.0,
clearcoatRoughness: 0.10,
envMap: (typeof pmremEnvTex !== 'undefined' && pmremEnvTex) ? pmremEnvTex : null,
envMapIntensity: 1.55
});
const roadCv = document.createElement('canvas');
roadCv.width = 512; roadCv.height = 512;
const rx = roadCv.getContext('2d');
rx.fillStyle = '#12161f';
rx.fillRect(0, 0, 512, 512);
for (let i = 0; i < 4200; i++) {
const ax = (i * 73) % 512, ay = (i * 137) % 512;
rx.fillStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)';
rx.fillRect(ax, ay, 2, 2);
}
rx.fillStyle = '#2d3544';
rx.fillRect(0, 0, 34, 512);
rx.fillRect(478, 0, 34, 512);
rx.fillStyle = '#eab308';
rx.fillRect(250, 0, 4, 512);
rx.fillRect(258, 0, 4, 512);
rx.fillStyle = 'rgba(241, 245, 249, 0.82)';
for (let y = 0; y < 512; y += 64) {
rx.fillRect(142, y, 5, 30);
rx.fillRect(365, y, 5, 30);
}
const hqRoadTex = new THREE.CanvasTexture(roadCv);
hqRoadTex.wrapS = THREE.RepeatWrapping;
hqRoadTex.wrapT = THREE.RepeatWrapping;
hqRoadTex.repeat.set(1, 16);
if (typeof expressDeckMat !== 'undefined') {
expressDeckMat.map = hqRoadTex;
expressDeckMat.color.setHex(0xffffff);
expressDeckMat.roughness = 0.26;
expressDeckMat.metalness = 0.14;
expressDeckMat.clearcoat = 0.72;
expressDeckMat.clearcoatRoughness = 0.18;
expressDeckMat.needsUpdate = true;
}
const basinCv = document.createElement('canvas');
basinCv.width = 1024; basinCv.height = 1024;
const bx = basinCv.getContext('2d');
bx.fillStyle = '#050810';
bx.fillRect(0, 0, 1024, 1024);
bx.strokeStyle = 'rgba(248, 184, 96, 0.24)';
bx.lineWidth = 2;
for (let g = 0; g <= 1024; g += 32) {
bx.beginPath(); bx.moveTo(g, 0); bx.lineTo(g, 1024); bx.stroke();
bx.beginPath(); bx.moveTo(0, g); bx.lineTo(1024, g); bx.stroke();
}
for (let k = 0; k < 1800; k++) {
const px = (k * 197) % 1024, py = (k * 313) % 1024;
const distC = Math.hypot(px - 512, py - 512) / 512;
if (distC < 0.92) {
bx.fillStyle = (k % 5 === 0) ? 'rgba(94, 252, 232, 0.35)' : 'rgba(255, 200, 118, 0.45)';
bx.fillRect(px, py, 2.2, 2.2);
}
}
const basinTex = new THREE.CanvasTexture(basinCv);
const basinPlane = new THREE.Mesh(
new THREE.PlaneGeometry(140, 140),
new THREE.MeshStandardMaterial({
map: basinTex,
emissive: 0xffb86c,
emissiveMap: basinTex,
emissiveIntensity: 0.65,
roughness: 0.85,
metalness: 0.1
})
);
basinPlane.rotation.x = -Math.PI / 2;
basinPlane.position.set(2.0, -0.42, -16.0);
basinPlane.receiveShadow = true;
w5.add(basinPlane);
const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a44 });
const beaconGeo = new THREE.SphereGeometry(0.055, 8, 8);
let beaconCount = 0;
w5.traverse(obj => {
if (!obj || !obj.isMesh || !obj.geometry || !obj.material) return;
if (obj.geometry.type === 'BoxGeometry' && obj.geometry.parameters) {
const p = obj.geometry.parameters;
if (p.height && p.height > 2.2 && p.width && p.width > 0.35 && p.width < 6.0) {
obj.material = hqTowerMat;
obj.castShadow = true;
obj.receiveShadow = true;
if (p.height > 5.5 && beaconCount < 14) {
const b = new THREE.Mesh(beaconGeo, beaconMat);
b.position.set(0, p.height * 0.5 + 0.08, 0);
obj.add(b);
beaconCount++;
}
}
}
});
if (typeof hemiLight !== 'undefined') hemiLight.intensity = 0.42;
if (typeof keyLight !== 'undefined') keyLight.intensity = 1.72;
if (typeof rimLight !== 'undefined') rimLight.intensity = 1.28;
} catch (err) {
console.warn('Plane 07 LA ascension skipped:', err);
}
})();
window.loadHeroGlb = function(planeIndex, glbUrl, opts) {
if (!window.THREE || typeof THREE.GLTFLoader !== 'function') {
console.warn('Attach THREE.GLTFLoader to load custom .glb assets.');
return Promise.reject(new Error('GLTFLoader not loaded'));
}
const targetGrp = worldGroups[planeIndex];
if (!targetGrp) return Promise.reject(new Error('Invalid plane index'));
return new Promise((resolve, reject) => {
const loader = typeof createDracoGltfLoader === 'function' ? createDracoGltfLoader() : new THREE.GLTFLoader();
loader.load(glbUrl, gltf => {
const model = gltf.scene;
if (opts && opts.scale) model.scale.setScalar(opts.scale);
if (opts && opts.position) model.position.set(opts.position[0], opts.position[1], opts.position[2]);
model.traverse(c => {
if (c.isMesh) {
c.castShadow = true;
c.receiveShadow = true;
if (c.material && typeof pmremEnvTex !== 'undefined' && pmremEnvTex) c.material.envMap = pmremEnvTex;
}
});
targetGrp.add(model);
resolve(model);
}, undefined, reject);
});
};
if (typeof wTess !== 'undefined') {
wTess.traverse(obj => {
if (obj && obj.isLineSegments && obj.geometry && obj.geometry.attributes && obj.geometry.attributes.position) {
if (obj.geometry.attributes.position.count > 160) obj.visible = false;
}
});
}
if (typeof earthSystem !== 'undefined') {
earthSystem.traverse(obj => {
if (obj && (obj.isLine || obj.isLineSegments)) obj.visible = false;
});
}
if (typeof w2 !== 'undefined') {
w2.traverse(obj => {
if (!obj) return;
if (obj.isMesh && obj.geometry && obj.geometry.type === 'RingGeometry') obj.visible = false;
if (obj.isMesh && obj.material && obj.material.isMeshBasicMaterial && !obj.material.wireframe) {
const origCol = obj.material.color ? obj.material.color.clone() : new THREE.Color(0xb91c1c);
obj.material = new THREE.MeshPhysicalMaterial({
color: origCol,
roughness: 0.24,
metalness: 0.04,
clearcoat: 0.88,
clearcoatRoughness: 0.16,
envMap: (typeof pmremEnvTex !== 'undefined' && pmremEnvTex) ? pmremEnvTex : null,
envMapIntensity: 1.15
});
}
});
}
if (typeof thcKeywayActionGroup !== 'undefined') thcKeywayActionGroup.visible = false;
if (typeof cbdShieldActionGroup !== 'undefined') cbdShieldActionGroup.visible = false;
if (typeof w4 !== 'undefined') {
w4.traverse(obj => {
if (obj && obj.isMesh && obj.geometry) {
const gt = obj.geometry.type;
if (gt === 'RingGeometry' || gt === 'TorusGeometry' || gt === 'CircleGeometry' || gt === 'IcosahedronGeometry') {
obj.visible = false;
}
}
});
}
if (typeof expFloor !== 'undefined') expFloor.visible = false;
if (typeof w5 !== 'undefined') {
w5.children.forEach(ch => {
if (ch && ch.isMesh && ch.geometry && ch.geometry.type === 'CylinderGeometry' && ch.material && ch.material.blending === THREE.AdditiveBlending) {
ch.visible = false;
}
});
}
const bEn = document.getElementById('gateLangEn');
const bJa = document.getElementById('gateLangJa');
if (bEn && bJa) {
bEn.classList.toggle('active', lang === 'en');
bJa.classList.toggle('active', lang === 'ja');
}
if (typeof applyLanguageChrome === 'function') applyLanguageChrome();
} catch (e) {
console.warn('v28 ascension pass skipped:', e);
}
})();
if (snap4kBtn) snap4kBtn.addEventListener('click', capture4kPng);
if (recWebmBtn) recWebmBtn.addEventListener('click', record10sWebm);
window.addEventListener('keydown', (e) => {
if (e.metaKey || e.ctrlKey || e.altKey) return;
const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
const k = (e.key || '').toLowerCase();
if (k === 'g') {
e.preventDefault();
toggleLookDev();
} else if (k === 's') {
e.preventDefault();
capture4kPng();
} else if (k === 'r') {
e.preventDefault();
record10sWebm();
}
});
})();
const aboutBackdrop = document.getElementById('aboutBackdrop');
const aboutSectionLead = document.getElementById('aboutSectionLead');
const aboutDynamicGrid = document.getElementById('aboutDynamicGrid');
const aboutExecCallout = document.getElementById('aboutExecCallout');
let currentAboutShot = 'values';
function setAboutShot(key) {
currentAboutShot = key;
const d = ABOUT_DOSSIER[key];
document.getElementById('aboutModalTitle').textContent = lang === 'ja'
? '核となる価値観・性格特性・盲点ガバナンス'
: 'Core Values, Personality & Blind-Spot Governance';
aboutSectionLead.textContent = lang === 'ja' ? d.leadJa : d.leadEn;
aboutExecCallout.textContent = lang === 'ja' ? d.calloutJa : d.calloutEn;
aboutDynamicGrid.innerHTML = d.items.map(it =>
`<div class="about-item-card">` +
`<div class="about-item-head">` +
`<span class="about-item-title">${lang === 'ja' ? it.jaT : it.enT}</span>` +
`<span class="about-item-num">${it.num}</span>` +
`</div>` +
(it.blind ? `<span class="about-blind-tag">${lang === 'ja' ? 'STRENGTH → MITIGATED RISK' : 'STRENGTH → GOVERNED RISK'}</span>` : '') +
`<div class="about-item-desc">${lang === 'ja' ? it.jaD : it.enD}</div>` +
`</div>`
).join('');
const mount = document.getElementById('aboutWorkedWithMount');
if (mount) {
if (d.showLogos) {
mount.innerHTML = window.PARTNER_LOGOS_TEMPLATE_HTML || '';
} else if (d.showReposHub) {
const isJa = (lang === 'ja');
let _rtVault = window.__HEROIN_RT_VAULT || null;
const loadRedteamVault = async () => {
if (_rtVault) return _rtVault;
const mod = await import('./data/redteam-vault.js?v=68');
_rtVault = mod.REDTEAM_GITHUB_VAULT || null;
window.__HEROIN_RT_VAULT = _rtVault;
return _rtVault;
};
loadRedteamVault().catch(() => {});
const vaultReady = true;
mount.innerHTML = `
              <div style="margin-top:12px; display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:10px;">
                <div style="padding:12px; border-radius:10px; border:1px solid rgba(52,211,153,0.35); background:rgba(6,28,24,0.68);">
                  <div class="mono text-[9.5px] tracking-[0.14em]" style="color:#6EE7B7;">SAFE GITHUB // PUBLIC + PRIVATE XPLOC</div>
                  <div class="text-[12px] mt-1" style="color:#F8FAFC; font-weight:600;">github.com/ClickLatency</div>
                  <div class="text-[11px] mt-1 leading-[1.45]" style="color:#CBD5E1;">
                    ${isJa ? '公開オープン開発＆ツール群。XPLOCポータルはこの安全アカウント配下の非公開リポジトリとして隔離運用。' : 'Open-book public builds & tooling. XPLOC Website/Portal stays private on this same safe account.'}
                  </div>
                  <a href="https://github.com/ClickLatency" target="_blank" rel="noopener noreferrer" class="arena-btn" style="display:inline-flex; margin-top:10px; text-decoration:none;">
                    ${isJa ? 'CLICKLATENCY GITHUBを開く ↗' : 'OPEN CLICKLATENCY GITHUB ↗'}
                  </a>
                </div>
                <div style="padding:12px; border-radius:10px; border:1px solid rgba(248,113,113,0.4); background:rgba(36,10,16,0.72);">
                  <div class="mono text-[9.5px] tracking-[0.14em]" style="color:#FCA5A5;">RESTRICTED GITHUB // PEN-TEST &amp; RED-TEAM VAULT</div>
                  <div class="text-[11px] mt-1 leading-[1.45]" style="color:#E2E8F0;">
                    ${vaultReady
? (isJa ? 'AES-256-GCMで暗号化保護中。パスワードを入力して復号アクセス。' : 'Encrypted with AES-256-GCM. Enter passphrase to decrypt and reveal the private security GitHub.')
: (isJa ? '暗号化ゲート待機中。ローカルで seal_redteam_vault.mjs を実行して別GitHub URLとパスワードを封印してください。' : 'Vault ready to seal. Run seal_redteam_vault.mjs locally to encrypt your second GitHub URL with a passphrase.')}
                  </div>
                  <div style="display:flex; gap:6px; margin-top:8px;">
                    <input type="password" id="redteamVaultPass" autocomplete="off" placeholder="${isJa ? 'パスワードを入力...' : 'Enter vault passphrase...'}" style="flex:1; min-width:0; padding:7px 9px; border-radius:7px; border:1px solid rgba(255,255,255,0.2); background:rgba(0,0,0,0.45); color:#F8FAFC; font-family:'JetBrains Mono',monospace; font-size:11px;" />
                    <button type="button" id="redteamVaultUnlockBtn" class="arena-btn" style="border-color:rgba(248,113,113,0.55); color:#FECACA;">${isJa ? '復号' : 'UNLOCK'}</button>
                  </div>
                  <div id="redteamVaultOut" class="mono text-[10.5px] mt-2" style="color:#FCA5A5;"></div>
                </div>
                <div style="padding:12px; border-radius:10px; border:1px solid rgba(56,189,248,0.4); background:rgba(8,22,36,0.72);">
                  <div class="mono text-[9.5px] tracking-[0.14em]" style="color:#5EFCE8;">PLANE 08 · SKY // DRONE WORLD ENGINE</div>
                  <div class="text-[11px] mt-1 leading-[1.45]" style="color:#CBD5E1;">
                    ${isJa ? 'Google 3D Tiles・キー不要3D衛星地球・.glb/.splatドロップ・Omni/Project Genie出力を即時起動。' : 'Google 3D Tiles + Keyless 3D Satellite Earth + .glb/.splat/.ply drop-in + Omni/Project Genie PNG & JSON export.'}
                  </div>
                  <a href="plane07-drone-engine.html" target="_blank" rel="noopener noreferrer" class="arena-btn" style="display:inline-flex; margin-top:10px; text-decoration:none; border-color:rgba(56,189,248,0.55); color:#BAE6FD;">
                    ${isJa ? 'DRONE WORLD ENGINEを起動 ↗' : 'LAUNCH DRONE WORLD ENGINE ↗'}
                  </a>
                </div>
              </div>
            `;
const passInput = document.getElementById('redteamVaultPass');
const unlockBtn = document.getElementById('redteamVaultUnlockBtn');
const outEl = document.getElementById('redteamVaultOut');
const b64ToBytes = (b64) => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const runUnlock = async () => {
if (!outEl) return;
const REDTEAM_GITHUB_VAULT = await loadRedteamVault().catch(() => null);
if (!(REDTEAM_GITHUB_VAULT && REDTEAM_GITHUB_VAULT.sealed && REDTEAM_GITHUB_VAULT.ctB64)) {
outEl.style.color = '#FDE68A';
outEl.textContent = isJa
? '未封印: Mac上で node seal_redteam_vault.mjs を実行してください。'
: 'Not sealed yet: run node seal_redteam_vault.mjs on your Mac to lock your second GitHub URL.';
return;
}
const pw = (passInput?.value || '').trim();
if (!pw) {
outEl.style.color = '#FCA5A5';
outEl.textContent = isJa ? 'パスワードを入力してください。' : 'Enter passphrase.';
return;
}
try {
const enc = new TextEncoder();
const keyMat = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
const aesKey = await crypto.subtle.deriveKey(
{ name: 'PBKDF2', salt: b64ToBytes(REDTEAM_GITHUB_VAULT.saltB64), iterations: REDTEAM_GITHUB_VAULT.iterations || 150000, hash: 'SHA-256' },
keyMat,
{ name: 'AES-GCM', length: 256 },
false,
['decrypt']
);
const plainBuf = await crypto.subtle.decrypt(
{ name: 'AES-GCM', iv: b64ToBytes(REDTEAM_GITHUB_VAULT.ivB64) },
aesKey,
b64ToBytes(REDTEAM_GITHUB_VAULT.ctB64)
);
const payload = JSON.parse(new TextDecoder().decode(plainBuf));
const safeUrl = (typeof payload.url === 'string' && /^https:\/\/github\.com\//i.test(payload.url)) ? payload.url : '';
if (!safeUrl) throw new Error('Invalid vault payload');
if (passInput) passInput.value = '';
outEl.style.color = '#6EE7B7';
outEl.innerHTML = '';
const a = document.createElement('a');
a.href = safeUrl;
a.target = '_blank';
a.rel = 'noopener noreferrer';
a.style.cssText = 'color:#6EE7B7; text-decoration:underline; font-weight:700;';
a.textContent = (payload.handle ? `${payload.handle} - ` : '') + safeUrl + ' ↗';
outEl.appendChild(a);
if (payload.note) {
const n = document.createElement('div');
n.style.cssText = 'color:#CBD5E1; margin-top:4px; font-family:inherit;';
n.textContent = payload.note;
outEl.appendChild(n);
}
} catch (_) {
outEl.style.color = '#FCA5A5';
outEl.textContent = isJa ? 'パスワードが一致しません。' : 'Access denied: invalid passphrase.';
}
};
unlockBtn?.addEventListener('click', runUnlock);
passInput?.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); runUnlock(); } });
} else {
mount.innerHTML = '';
}
}
document.querySelectorAll('.about-tab').forEach(t => t.classList.toggle('active', t.getAttribute('data-shot') === key));
}
function openAbout() {
aboutOpen = true;
try { setAboutShot(currentAboutShot); } catch (err) { console.warn('setAboutShot error:', err); }
if (aboutBackdrop) aboutBackdrop.classList.add('open');
}
function closeAbout() {
aboutOpen = false;
aboutBackdrop.classList.remove('open');
}
document.getElementById('aboutTrigger').addEventListener('click', openAbout);
document.getElementById('valuesTickerWrap').addEventListener('click', openAbout);
document.getElementById('aboutCloseBtn').addEventListener('click', closeAbout);
aboutBackdrop.addEventListener('click', e => { if (e.target === aboutBackdrop) closeAbout(); });
document.querySelectorAll('.about-tab').forEach(t => t.addEventListener('click', () => setAboutShot(t.getAttribute('data-shot'))));
window.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAbout(); hideExamplePopup(true); } });
const REVEAL_KEY = 'kazz_reveal_played_v49_desk_crt';
function hasRevealPlayed() {
try {
if (localStorage.getItem(REVEAL_KEY) === '1') return true;
} catch (_) {}
return document.cookie.indexOf(REVEAL_KEY + '=1') !== -1;
}
function markRevealPlayedForever() {
try { localStorage.setItem(REVEAL_KEY, '1'); } catch (_) {}
document.cookie = REVEAL_KEY + '=1; max-age=315360000; path=/; SameSite=Lax';
}
const arrivalGate = document.getElementById('arrivalGate');
const gateLangJa = document.getElementById('gateLangJa');
const gateLangEn = document.getElementById('gateLangEn');
const gateVolSlider = document.getElementById('gateVolSlider');
const gateVolPct = document.getElementById('gateVolPct');
const gateEnterBtn = document.getElementById('gateEnterBtn');
const syringeStage = document.getElementById('syringeStage');
const syringeCanvas = document.getElementById('injectSyringeCanvas');
const syringeHintLbl = document.getElementById('syringeHintLbl');
const syringePct = document.getElementById('syringePct');
let syringeActivated = false;
let syringeHolding = false;
let syringeFill = 1.0;
let syringeMorph = 0.0;
let syringeCompleted = false;
let syringeRafId = null;
let syringeParticles = [];
let syringeDroplets = [];
let lastSyringeTs = 0;
function syncGateCopy() {
const cm = getClientMode();
const isJa = (lang === 'ja');
const stEl = document.getElementById('gateStatusText');
if (stEl) stEl.textContent = isJa ? '全8次元 · Welcome to Kazz’s Playground' : '8 WORLDS · Welcome to Kazz’s Playground';
document.getElementById('gateHeadline').textContent = isJa
? '8つの次元と、進化する音楽の航海へ'
: 'Enter Eight Worlds & Four Evolving Musical Movements';
document.getElementById('gateSub').textContent = isJa
? '音量を触れるたび、楽曲と同じ F♯m11 ジャズ和音が共鳴します。I N J E C T（または下の即時突入）で5秒間の文明逆再生カウントダウンを起動。'
: 'Touch any volume level to hear an on-pitch F#m11 chord tone tuned to the score, then launch the 5-second reverse-civilization countdown.';
document.getElementById('gateVolLbl').textContent = isJa ? 'HARMONIC SOUNDCHECK / 音量試聴' : 'HARMONIC SOUNDCHECK / VOLUME';
const qlBtn = document.getElementById('gateQuickLaunchBtn');
if (qlBtn) qlBtn.textContent = isJa ? '⚡ 即時カウントダウン突入 (5.00s) ↗' : '⚡ INSTANT 5s COUNTDOWN LAUNCH ↗';
gateEnterBtn.textContent = 'I N J E C T';
if (syringeHintLbl) {
if (cm.isTouch || cm.tier !== 'desktop') {
syringeHintLbl.textContent = isJa ? 'TOUCH & HOLD // タッチ長押しで和音注入' : 'TOUCH & HOLD // DRAIN HARMONIC SERUM';
} else {
syringeHintLbl.textContent = isJa ? 'CLICK & HOLD // クリック長押しで和音注入' : 'CLICK & HOLD // DRAIN HARMONIC SERUM';
}
}
gateLangJa.classList.toggle('active', isJa);
gateLangEn.classList.toggle('active', !isJa);
}
// Sony Trinitron P22 Phosphor Broadcast Vectorscope & F#m11 Harmonic Phase-Lock Telemetry Gauge
function drawHorizontalSyringe(sCtx, fillAmt, morphAmt, jitterX, jitterY, timeSec) {
const W = 360, H = 104;
const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
if (syringeCanvas && (syringeCanvas.width !== Math.round(W * dpr) || syringeCanvas.height !== Math.round(H * dpr))) {
syringeCanvas.width = Math.round(W * dpr);
syringeCanvas.height = Math.round(H * dpr);
}
sCtx.save();
sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
sCtx.clearRect(0, 0, W, H);
sCtx.imageSmoothingEnabled = true;
sCtx.imageSmoothingQuality = 'high';

if (morphAmt < 1) {
for (let i = 0; i < syringeParticles.length; i++) {
const pt = syringeParticles[i];
const k = Math.min(1, Math.max(0, (morphAmt - pt.delay) / (1 - pt.delay + 0.001)));
const ease = 1 - Math.pow(1 - k, 3);
const x = pt.sx + (pt.tx - pt.sx) * ease;
const y = pt.sy + (pt.ty - pt.sy) * ease;
sCtx.globalAlpha = (1 - ease) * 0.78;
sCtx.fillStyle = pt.col;
sCtx.beginPath();
sCtx.arc(x, y, 1.3 + (1 - ease) * 0.85, 0, Math.PI * 2);
sCtx.fill();
}
sCtx.globalAlpha = Math.max(0, (morphAmt - 0.22) / 0.78);
} else {
sCtx.globalAlpha = 1;
}

const lockProg = Math.max(0, Math.min(1, 1 - fillAmt));
const ox = jitterX * 0.45;
const oy = jitterY * 0.45;
sCtx.translate(ox, oy);

// 1. Recessed P22 Broadcast Vectorscope / Oscilloscope CRT Sub-Aperture
const panelG = sCtx.createLinearGradient(0, 4, 0, H - 4);
panelG.addColorStop(0.0, 'rgba(3, 10, 14, 0.92)');
panelG.addColorStop(0.5, 'rgba(5, 16, 20, 0.88)');
panelG.addColorStop(1.0, 'rgba(2, 7, 11, 0.94)');
sCtx.fillStyle = panelG;
sCtx.beginPath();
sCtx.roundRect(4, 4, W - 8, H - 8, 5);
sCtx.fill();
sCtx.strokeStyle = syringeHolding ? 'rgba(94, 252, 232, 0.56)' : 'rgba(248, 196, 113, 0.34)';
sCtx.lineWidth = 1.0;
sCtx.stroke();

// 2. Left Circular X-Y Lissajous Phase-Lock Vectorscope (x=46, y=46, r=30)
const vcx = 46, vcy = 46, vr = 30;
sCtx.strokeStyle = 'rgba(110, 231, 183, 0.22)';
sCtx.lineWidth = 0.8;
sCtx.beginPath();
sCtx.arc(vcx, vcy, vr, 0, Math.PI * 2);
sCtx.stroke();
sCtx.beginPath();
sCtx.arc(vcx, vcy, vr * 0.55, 0, Math.PI * 2);
sCtx.stroke();
sCtx.beginPath();
sCtx.moveTo(vcx - vr - 3, vcy);
sCtx.lineTo(vcx + vr + 3, vcy);
sCtx.moveTo(vcx, vcy - vr - 3);
sCtx.lineTo(vcx, vcy + vr + 3);
sCtx.stroke();

// Live X-Y Lissajous harmonic trace converging from drifting 3:2 figure into 1:1 phase-locked circle
const driftRatio = 1 + (1 - lockProg) * 0.5;
const phaseSlip = timeSec * (2.6 - lockProg * 2.1) + (1 - lockProg) * 1.9;
sCtx.save();
sCtx.shadowColor = lockProg > 0.65 ? '#5efce8' : '#34d399';
sCtx.shadowBlur = 6 + lockProg * 6;
sCtx.strokeStyle = lockProg > 0.75 ? '#a7f3d0' : '#34d399';
sCtx.lineWidth = 1.45;
sCtx.beginPath();
for (let s = 0; s <= 56; s++) {
const u = (s / 56) * Math.PI * 2;
const lx = Math.cos(u * driftRatio + phaseSlip) * (vr * (0.64 + lockProg * 0.14));
const ly = Math.sin(u + Math.sin(timeSec * 2.2) * 0.25 * (1 - lockProg)) * (vr * (0.64 + lockProg * 0.14));
if (s === 0) sCtx.moveTo(vcx + lx, vcy + ly);
else sCtx.lineTo(vcx + lx, vcy + ly);
}
sCtx.stroke();
sCtx.restore();

// 3. Right Dual-Trace Broadcast Waveform & Graticule Window (x=88..346, y=15..74)
const sx0 = 88, sy0 = 15, sw = 258, sh = 59, scy = sy0 + sh * 0.5;
sCtx.fillStyle = 'rgba(2, 8, 12, 0.74)';
sCtx.fillRect(sx0, sy0, sw, sh);

// Calibrated Tektronix/PVM 8x4 etched phosphor graticule grid + center ticks
sCtx.strokeStyle = 'rgba(94, 252, 232, 0.11)';
sCtx.lineWidth = 0.7;
sCtx.beginPath();
for (let gx = 1; gx < 8; gx++) {
const px = sx0 + (gx / 8) * sw;
sCtx.moveTo(px, sy0);
sCtx.lineTo(px, sy0 + sh);
}
for (let gy = 1; gy < 4; gy++) {
const py = sy0 + (gy / 4) * sh;
sCtx.moveTo(sx0, py);
sCtx.lineTo(sx0 + sw, py);
}
sCtx.stroke();

sCtx.strokeStyle = 'rgba(248, 196, 113, 0.24)';
sCtx.beginPath();
sCtx.moveTo(sx0, scy);
sCtx.lineTo(sx0 + sw, scy);
sCtx.stroke();
for (let tk = 0; tk <= 32; tk++) {
const tx = sx0 + (tk / 32) * sw;
sCtx.fillStyle = 'rgba(248, 196, 113, 0.34)';
sCtx.fillRect(tx, scy - 2, 0.8, 4);
}

// Reference F#m11 Target Carrier Waveform (Amber P22 Phosphor Trace)
sCtx.strokeStyle = 'rgba(248, 196, 113, 0.56)';
sCtx.lineWidth = 1.15;
sCtx.beginPath();
for (let i = 0; i <= 86; i++) {
const u = i / 86;
const px = sx0 + u * sw;
const env = Math.sin(u * Math.PI);
const refY = scy + (Math.sin(u * 18.85 - timeSec * 5.2) * 0.68 + Math.sin(u * 37.7 - timeSec * 10.4) * 0.32) * 19.5 * (0.35 + 0.65 * env);
if (i === 0) sCtx.moveTo(px, refY);
else sCtx.lineTo(px, refY);
}
sCtx.stroke();

// Live Operator Signal Trace (Emerald-Cyan P22 Phosphor Beam pulling into exact phase lock)
const detune = (1 - lockProg);
sCtx.save();
sCtx.shadowColor = '#34d399';
sCtx.shadowBlur = 7 + lockProg * 7;
sCtx.strokeStyle = syringeHolding ? '#6ee7b7' : '#38bdf8';
sCtx.lineWidth = 1.75;
sCtx.beginPath();
for (let i = 0; i <= 86; i++) {
const u = i / 86;
const px = sx0 + u * sw;
const env = Math.sin(u * Math.PI);
const phaseOff = detune * (2.5 + Math.sin(timeSec * 2.3) * 1.4);
const freqMod = 18.85 + detune * 4.8;
const flutter = detune * Math.sin(u * 53.0 + timeSec * 17.0) * 4.2;
const sigY = scy + ((Math.sin(u * freqMod - timeSec * 5.2 + phaseOff) * 0.68 + Math.sin(u * (freqMod * 2.0) - timeSec * 10.4 + phaseOff * 1.5) * 0.32) * 19.5 * (0.35 + 0.65 * env)) + flutter;
if (i === 0) sCtx.moveTo(px, sigY);
else sCtx.lineTo(px, sigY);
}
sCtx.stroke();
sCtx.restore();

// Scope border & broadcast telemetry readouts
sCtx.strokeStyle = 'rgba(110, 231, 183, 0.28)';
sCtx.lineWidth = 0.9;
sCtx.strokeRect(sx0 + 0.5, sy0 + 0.5, sw - 1, sh - 1);

sCtx.font = '600 7px "JetBrains Mono", monospace';
sCtx.fillStyle = 'rgba(248, 196, 113, 0.88)';
sCtx.fillText('XY // PHASE', 14, 88);
sCtx.fillStyle = 'rgba(167, 243, 208, 0.90)';
sCtx.fillText('CH1: F#m11 370Hz', sx0 + 5, sy0 + 9);
const dbErr = ((1 - lockProg) * -18.4).toFixed(1);
sCtx.fillStyle = lockProg > 0.8 ? '#6ee7b7' : 'rgba(226, 232, 240, 0.78)';
sCtx.fillText(`Δφ ${(detune * 94).toFixed(0)}° · ${dbErr}dB`, sx0 + sw - 80, sy0 + 9);

// 4. Calibrated Bottom Phase-Lock Telemetry Progress Bar (x=88..346, y=82..90)
const barX = sx0, barY = 82, barW = sw, barH = 8;
sCtx.fillStyle = 'rgba(8, 18, 26, 0.92)';
sCtx.fillRect(barX, barY, barW, barH);
sCtx.strokeStyle = 'rgba(148, 163, 184, 0.30)';
sCtx.lineWidth = 0.8;
sCtx.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);

const fillW = Math.max(0, Math.min(barW - 2, lockProg * (barW - 2)));
if (fillW > 0.5) {
const barG = sCtx.createLinearGradient(barX + 1, 0, barX + 1 + barW, 0);
barG.addColorStop(0.0, '#059669');
barG.addColorStop(0.6, '#34d399');
barG.addColorStop(1.0, '#f8c471');
sCtx.fillStyle = barG;
sCtx.fillRect(barX + 1, barY + 1, fillW, barH - 2);

// Phosphor leading beam cursor
sCtx.fillStyle = '#ffffff';
sCtx.fillRect(barX + fillW, barY, 2.2, barH);
}
for (let seg = 1; seg < 16; seg++) {
const sx = barX + (seg / 16) * barW;
sCtx.fillStyle = 'rgba(2, 8, 14, 0.65)';
sCtx.fillRect(sx, barY + 1, 1, barH - 2);
}

// 5. Phosphor Spark Pulses emitted from leading lock cursor
for (let d = 0; d < syringeDroplets.length; d++) {
const dr = syringeDroplets[d];
sCtx.globalAlpha = Math.max(0, dr.life) * 0.85;
sCtx.fillStyle = dr.col;
sCtx.beginPath();
sCtx.arc(dr.x, dr.y, dr.r || 1.2, 0, Math.PI * 2);
sCtx.fill();
}
sCtx.restore();
}
let syringeWallIntervalId = 0;
function stopSyringeWallTimer() {
if (syringeWallIntervalId) {
clearInterval(syringeWallIntervalId);
syringeWallIntervalId = 0;
}
}
function stepSyringeClock() {
if (!syringeActivated || syringeCompleted) {
stopSyringeWallTimer();
return;
}
const nowMs = performance.now();
if (!lastSyringeTs) lastSyringeTs = nowMs;
const rawDt = (nowMs - lastSyringeTs) / 1000;
if (rawDt < 0.004) return;
const dt = Math.min(0.35, rawDt);
lastSyringeTs = nowMs;
if (syringeMorph < 1) {
syringeMorph = Math.min(1, syringeMorph + dt * 3.8);
}
if (syringeHolding) {
const speed = 0.78 + (1 - syringeFill) * 0.36;
syringeFill = Math.max(0, syringeFill - dt * speed);
window.__arrivalAudioPulse = Math.max(window.__arrivalAudioPulse || 0, 0.48 + (1 - syringeFill) * 0.65);
if (Math.random() < 0.85) {
const curX = 89 + (1 - syringeFill) * 256;
syringeDroplets.push({
x: curX,
y: 86 + (Math.random() - 0.5) * 4.0,
vx: 36 + Math.random() * 78,
vy: -14 + (Math.random() - 0.5) * 24,
r: 0.7 + Math.random() * 1.15,
life: 0.75,
col: Math.random() < 0.4 ? '#f8c471' : (Math.random() < 0.65 ? '#6ee7b7' : '#a7f3d0')
});
}
} else if (syringeMorph >= 0.85 && syringeFill < 1) {
syringeFill = Math.min(1, syringeFill + dt * 0.16);
}
for (let i = syringeDroplets.length - 1; i >= 0; i--) {
const dr = syringeDroplets[i];
dr.x += dr.vx * dt;
dr.y += dr.vy * dt;
dr.vy += 18 * dt;
dr.life -= dt * 2.8;
if (dr.life <= 0 || dr.x > 356) syringeDroplets.splice(i, 1);
}
const lockPct = Math.min(100, Math.max(0, Math.round((1 - syringeFill) * 100)));
syringePct.textContent = lockPct + '% SYNC';
if (syringeHintLbl) {
if (syringeHolding) {
syringeHintLbl.textContent = lang === 'ja' ? 'PHASE-LOCKING // 同期中・長押し維持' : 'PHASE-LOCKING // KEEP HOLDING';
} else if (syringeFill < 0.98) {
syringeHintLbl.textContent = lang === 'ja' ? 'HOLD TO COMPLETE SYNC // 100%まで長押し' : 'HOLD TO COMPLETE 100% PHASE LOCK';
} else {
syringeHintLbl.textContent = lang === 'ja' ? 'HOLD TO SYNC // 長押しで信号同期' : 'HOLD TO SYNC // GATE-01';
}
}
const jitterAmp = syringeHolding ? (0.30 + (1 - syringeFill) * 0.85) : 0;
const jx = (Math.random() - 0.5) * jitterAmp * 1.2;
const jy = (Math.random() - 0.5) * jitterAmp * 0.9;
const sCtx = syringeCanvas.getContext('2d');
drawHorizontalSyringe(sCtx, syringeFill, syringeMorph, jx, jy, nowMs * 0.001);
if (syringeHolding) {
const drainProg = 1 - syringeFill;
const stepNoteIdx = Math.min(MELODIC_VOL_LADDER.length - 1, Math.floor(drainProg * MELODIC_VOL_LADDER.length));
if (stepNoteIdx !== window.__lastSyringeNoteIdx) {
window.__lastSyringeNoteIdx = stepNoteIdx;
const curGateVol = Number(gateVolSlider.value || 0);
if (curGateVol > 1) {
const pctForLadder = Math.round(((stepNoteIdx + 0.5) / MELODIC_VOL_LADDER.length) * 99) + 1;
playMelodicVolumeTone(pctForLadder, true, curGateVol);
}
}
}
if (syringeFill <= 0.001) {
syringeCompleted = true;
syringeHolding = false;
stopSyringeWallTimer();
syringeStage.classList.remove('holding');
runOneTimeGrandReveal(Number(gateVolSlider.value));
}
}
function tickSyringeLoop() {
if (!syringeActivated || syringeCompleted) return;
stepSyringeClock();
if (!syringeCompleted) {
syringeRafId = requestAnimationFrame(tickSyringeLoop);
}
}
function activateSyringeMorph(autoHoldNow) {
if (syringeActivated) {
if (autoHoldNow) setSyringeHold(true);
return;
}
syringeActivated = true;
const chosenVol = Number(gateVolSlider.value);
document.getElementById('volumeSlider').value = String(chosenVol);
try { setVolume(chosenVol); } catch (_) {}
syringeParticles = [];
for (let x = 20; x < 340; x += 8) {
for (let y = 30; y < 74; y += 8) {
const isEdge = x < 44 || x > 316 || y < 38 || y > 66;
const targetX = 88 + ((x - 20) / 320) * 188;
const targetY = 34 + ((y - 30) / 44) * 34;
syringeParticles.push({
sx: x + (Math.random() - 0.5) * 16,
sy: y + (Math.random() - 0.5) * 16,
tx: targetX,
ty: targetY,
delay: Math.random() * 0.28,
col: isEdge ? '#f4a261' : (Math.random() < 0.65 ? '#00ffc6' : '#a8f0ff')
});
}
}
if (autoHoldNow) setSyringeHold(true);
gateEnterBtn.classList.add('dissolving');
stopSyringeWallTimer();
lastSyringeTs = performance.now();
syringeWallIntervalId = setInterval(stepSyringeClock, 36);
setTimeout(() => {
gateEnterBtn.style.display = 'none';
syringeStage.classList.add('active');
if (syringeHolding) syringeStage.classList.add('holding');
if (!syringeCompleted) {
syringeRafId = requestAnimationFrame(tickSyringeLoop);
}
}, 160);
}
function setSyringeHold(state) {
if (!syringeActivated || syringeCompleted) return;
syringeHolding = state;
syringeStage.classList.toggle('holding', state);
}
if (syringeStage) {
syringeStage.addEventListener('pointerdown', e => {
e.preventDefault();
hapticTap(14); setSyringeHold(true);
});
syringeStage.addEventListener('mousedown', e => {
e.preventDefault();
setSyringeHold(true);
});
syringeStage.addEventListener('keydown', e => {
if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); hapticTap(14); setSyringeHold(true); }
});
syringeStage.addEventListener('keyup', e => {
if (e.code === 'Space' || e.code === 'Enter') { setSyringeHold(false); }
});
}
['pointerup', 'pointercancel', 'mouseup', 'blur'].forEach(ev => {
window.addEventListener(ev, () => {
if (syringeHolding) setSyringeHold(false);
}, { passive: true });
});
function applyGateVolumeSelection(v, forceTone) {
const clamped = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
gateVolSlider.value = String(clamped);
gateVolPct.textContent = clamped <= 1 ? 'MUTED' : (clamped + '%');
document.getElementById('volumeSlider').value = String(clamped);
if (gateMuteToggleEl) {
gateMuteToggleEl.classList.toggle('is-muted', clamped <= 1);
gateMuteToggleEl.setAttribute('aria-pressed', String(clamped > 1));
gateMuteToggleEl.textContent = clamped > 1
? (lang === 'ja' ? '音声 ON · タップでミュート' : 'AUDIO ON · TAP TO MUTE')
: (lang === 'ja' ? 'ミュート中 · タップで音声 ON' : 'MUTED · TAP TO UNMUTE');
}
playMelodicVolumeTone(clamped, !!forceTone);
}
gateLangJa.addEventListener('click', () => {
lang = 'ja'; applyLanguageChrome(); syncGateCopy(); renderGatePuzzle();
applyGateVolumeSelection(gateVolSlider.value, true);
});
gateLangEn.addEventListener('click', () => {
lang = 'en'; applyLanguageChrome(); syncGateCopy(); renderGatePuzzle();
applyGateVolumeSelection(gateVolSlider.value, true);
});
gateVolSlider.addEventListener('input', e => {
applyGateVolumeSelection(e.target.value, false);
});
document.querySelectorAll('#gateVolPresets .gate-vol-pad').forEach(btn => {
btn.addEventListener('click', () => {
applyGateVolumeSelection(btn.getAttribute('data-vol'), true);
});
});
var gatePuzzleUnlocked = false;
var gateRingSteps = [1, 2, 3];
const gatePuzzleBox = document.getElementById('plane01GateLock');
const gatePuzzleTitle = document.getElementById('gatePuzzleTitle');
const gatePuzzleStatus = document.getElementById('gatePuzzleStatus');
const gateActionSlotEl = document.getElementById('gateActionSlot');
const gateDialCoreEl = document.getElementById('gateDialCore');
function playGatePuzzleChime(ringIdx, unlockedNow) {
try {
const activeVol = Number((document.getElementById('volumeSlider') || gateVolSlider || {}).value || 0);
if (activeVol <= 1) return;
if (unlockedNow) {
playMelodicVolumeTone(65, true, activeVol);
setTimeout(() => playMelodicVolumeTone(82, true, activeVol), 110);
setTimeout(() => playMelodicVolumeTone(100, true, activeVol), 230);
} else {
const noteVols = [28, 65, 82];
playMelodicVolumeTone(noteVols[ringIdx % 3] || 65, true, activeVol);
}
} catch (_) {}
}
function renderGatePuzzle() {
const isJa = (lang === 'ja');
const allAligned = gateRingSteps.every(s => (s % 4) === 0);
gatePuzzleUnlocked = allAligned;
for (let r = 0; r < 3; r++) {
const deg = (gateRingSteps[r] % 4) * 90;
const aligned = (gateRingSteps[r] % 4) === 0;
const gEl = document.getElementById('gateDialRing' + r);
const nEl = document.getElementById('gateDialNotch' + r);
const bEl = document.getElementById('gateRingBtn' + r);
const sEl = document.getElementById('gateRingState' + r);
if (gEl) gEl.style.transform = `rotate(${deg}deg)`;
if (nEl) nEl.setAttribute('fill', aligned ? '#5EFCE8' : (r === 0 ? '#F8C471' : (r === 1 ? '#38BDF8' : '#A78BFA')));
if (bEl) bEl.classList.toggle('aligned', aligned);
if (sEl) sEl.textContent = aligned ? '✓ LOCKED IN' : '↻ 90°';
}
if (gateDialCoreEl) {
gateDialCoreEl.setAttribute('fill', allAligned ? '#5EFCE8' : '#0F172A');
gateDialCoreEl.setAttribute('stroke', allAligned ? '#5EFCE8' : '#F8C471');
}
if (gatePuzzleBox) gatePuzzleBox.classList.toggle('unlocked', allAligned);
if (gateActionSlotEl) gateActionSlotEl.classList.remove('gate-locked');
if (gatePuzzleBox) gatePuzzleBox.classList.toggle('hidden-lock', allAligned || activePlaneIdx !== 0);
if (gatePuzzleTitle) {
gatePuzzleTitle.textContent = allAligned
? (isJa ? 'ゲート解除完了 // 突入可能 ✦' : 'GATE CIPHER SOLVED // READY TO ENTER ✦')
: (isJa ? 'ゲート解除パズル // 3つの光を12時に揃えよ' : 'GATE CIPHER // ALIGN ALL 3 BEACONS TO 12 O\'CLOCK');
}
if (typeof syncPlaneRailLocks === 'function') syncPlaneRailLocks(allAligned);
const pcdTitle = document.getElementById('pcdTitle');
const pcdStatus = document.getElementById('pcdStatus');
if (pcdTitle) pcdTitle.textContent = allAligned
? (isJa ? 'ゲート解放完了 // デジタル領域へ接続 ✦' : 'BARRIER OPEN // CROSSING INTO REALM ✦')
: (isJa ? 'ゲート境界 // 3つのリングを12時に揃えて開く' : 'GATE BARRIER // ALIGN 3 EMBEDDED RINGS TO 12 O\'CLOCK');
if (pcdStatus) {
pcdStatus.textContent = allAligned ? (isJa ? '解放済 · 全機関稼働 ✦' : 'OPEN · FULL POWER ✦') : (isJa ? '施錠中' : 'SEALED');
pcdStatus.style.color = allAligned ? '#5EFCE8' : '#FB7185';
}
const _alCnt = gateRingSteps.filter(s => (s % 4) === 0).length;
const _pct = Math.round((_alCnt / 3) * 100);
const _gl = document.getElementById('pcdGearLabel');
const _ep = document.getElementById('pcdEnergyPct');
const _ef = document.getElementById('pcdEnergyFill');
if (_gl) _gl.textContent = isJa ? `歯車連動: ${_alCnt} / 3 段階` : `GEARS COUPLED: ${_alCnt} / 3 TIERS`;
if (_ep) { _ep.textContent = `${_pct}% PWR`; _ep.style.color = _alCnt === 3 ? '#5EFCE8' : '#F8C471'; }
if (_ef) _ef.style.width = `${_pct}%`;
for (let pr = 0; pr < 3; pr++) {
const al = (gateRingSteps[pr] % 4) === 0;
const pb = document.getElementById('pcdRingBtn' + pr);
const ps = document.getElementById('pcdRingState' + pr);
if (pb) pb.classList.toggle('aligned', al);
if (ps) ps.textContent = al ? (isJa ? '✓ 揃った' : '✓ LOCKED') : '↻ 90°';
}
if (gatePuzzleStatus) {
gatePuzzleStatus.textContent = allAligned ? (isJa ? '解除済 ✦' : 'UNLOCKED ✦') : (isJa ? '施錠中' : 'LOCKED');
gatePuzzleStatus.style.color = allAligned ? '#5EFCE8' : '#FB7185';
}
}
const LOCK_SVG_MINI = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
let _prevRailUnlocked = false;
function syncPlaneRailLocks(unlocked) {
const nodes = document.querySelectorAll('#planeRail .plane-node');
nodes.forEach((node, idx) => {
if (idx === 0) return;
const seal = node.querySelector('.plane-seal');
node.classList.toggle('plane-locked', !unlocked);
if (seal) {
if (!unlocked) {
seal.innerHTML = LOCK_SVG_MINI;
} else {
seal.textContent = node.dataset.kanji || (PLANES[idx] ? PLANES[idx].kanji : '');
if (!_prevRailUnlocked) {
node.classList.remove('plane-just-unlocked');
void node.offsetWidth;
node.classList.add('plane-just-unlocked');
}
}
}
});
_prevRailUnlocked = unlocked;
}
let _promptTimer = null;
function promptSolveGateCipher() {
const pcdDock = document.getElementById('portalCipherDock');
if (pcdDock) {
pcdDock.classList.remove('hidden-portal-dock', 'nudge');
void pcdDock.offsetWidth;
pcdDock.classList.add('nudge');
clearTimeout(_promptTimer);
_promptTimer = setTimeout(() => pcdDock.classList.remove('nudge'), 900);
}
if (typeof showUnlockToast === 'function') {
showUnlockToast(lang === 'ja'
? '🔒 3Dゲートリング（または右上パネル）を12時に揃えて第02〜08層を解放'
: '🔒 Align all 3 embedded 3D Gate Rings (or top-right dock) to 12 o\'clock to unlock Planes 02 - 08');
}
try {
const activeVol = Number((document.getElementById('volumeSlider') || gateVolSlider || {}).value || 0);
if (activeVol > 1) playMelodicVolumeTone(28, true, activeVol);
} catch (_) {}
}
const p1EnterBtn = document.getElementById('plane01EnterBtn');
if (p1EnterBtn) {
p1EnterBtn.addEventListener('click', () => {
if (!gatePuzzleUnlocked) {
promptSolveGateCipher();
} else {
activateWorld(1, false, false);
}
});
}
let cipher3dAngles = [Math.PI * 0.5, Math.PI, Math.PI * 1.5];
let cipher3dTargets = [Math.PI * 0.5, Math.PI, Math.PI * 1.5];
(function init3dGateCipher() {
const cv = document.getElementById('gateCipher3dCanvas');
if (!cv) return;
const ctx = cv.getContext('2d');
if (!ctx) return;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const S = 210;
cv.width = S * dpr;
cv.height = S * dpr;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
const ringSpecs = [
{ r: 78, w: 9.5, col: '#F8C471', hi: '#FFF2CC', dark: '#5C3A0E' },
{ r: 54, w: 8.5, col: '#38BDF8', hi: '#E0F7FF', dark: '#0B3A54' },
{ r: 32, w: 7.5, col: '#A78BFA', hi: '#F3E8FF', dark: '#2E1065' }
];
let hoverX = 0, hoverY = 0, curTiltX = 0.24, curTiltY = 0;
const stageEl = document.getElementById('cipher3dStage');
if (stageEl) {
stageEl.addEventListener('pointermove', ev => {
const rc = stageEl.getBoundingClientRect();
hoverX = ((ev.clientX - rc.left) / rc.width - 0.5) * 0.58;
hoverY = ((ev.clientY - rc.top) / rc.height - 0.5) * 0.58;
});
stageEl.addEventListener('pointerleave', () => { hoverX = 0; hoverY = 0; });
stageEl.addEventListener('click', () => {
const nextIdx = gateRingSteps.findIndex(s => (s % 4) !== 0);
if (nextIdx >= 0) rotateGateRing(nextIdx);
});
}
function proj3d(x, y, z, rx, ry) {
const cy = Math.cos(ry), sy = Math.sin(ry);
const x1 = x * cy + z * sy;
const z1 = -x * sy + z * cy;
const cx = Math.cos(rx), sx = Math.sin(rx);
const y2 = y * cx - z1 * sx;
const z2 = y * sx + z1 * cx;
const fov = 320;
const sc = fov / (fov + z2 + 40);
return { sx: S * 0.5 + x1 * sc, sy: S * 0.5 + y2 * sc, z: z2, sc };
}
let cLast = performance.now();
function tickCipher3d(now) {
requestAnimationFrame(tickCipher3d);
const lockEl = document.getElementById('plane01GateLock');
if (!lockEl || lockEl.classList.contains('hidden-lock')) return;
const dt = Math.min(0.05, (now - cLast) / 1000);
cLast = now;
curTiltY += (hoverX + Math.sin(now * 0.0012) * 0.18 - curTiltY) * Math.min(1, dt * 6);
curTiltX += (0.26 + hoverY + Math.cos(now * 0.0009) * 0.12 - curTiltX) * Math.min(1, dt * 6);
ctx.clearRect(0, 0, S, S);
const bgG = ctx.createRadialGradient(S * 0.5, S * 0.5, 4, S * 0.5, S * 0.5, 96);
bgG.addColorStop(0, gatePuzzleUnlocked ? 'rgba(94,252,232,0.34)' : 'rgba(56,189,248,0.16)');
bgG.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = bgG;
ctx.fillRect(0, 0, S, S);
const segs = 48;
for (let rIdx = 0; rIdx < 3; rIdx++) {
const sp = ringSpecs[rIdx];
const aligned = (gateRingSteps[rIdx] % 4) === 0;
const target = (gateRingSteps[rIdx] % 4) * (Math.PI * 0.5);
cipher3dTargets[rIdx] = target;
let diff = cipher3dTargets[rIdx] - cipher3dAngles[rIdx];
while (diff > Math.PI) diff -= Math.PI * 2;
while (diff < -Math.PI) diff += Math.PI * 2;
cipher3dAngles[rIdx] += diff * Math.min(1, dt * 11);
const sec = now * 0.001;
const ringTiltX = rIdx === 0 ? (sec * 0.85) : (rIdx === 1 ? Math.sin(sec * 0.7) * 0.65 : -sec * 1.1);
const ringTiltY = rIdx === 1 ? (-sec * 0.95) : (rIdx === 0 ? Math.cos(sec * 0.6) * 0.55 : sec * 0.8);
for (let s = 0; s < segs; s++) {
const a0 = (s / segs) * Math.PI * 2;
const a1 = ((s + 1) / segs) * Math.PI * 2;
const p0 = proj3d(Math.sin(a0) * sp.r, -Math.cos(a0) * sp.r, 0, ringTiltX, ringTiltY);
const p1 = proj3d(Math.sin(a1) * sp.r, -Math.cos(a1) * sp.r, 0, ringTiltX, ringTiltY);
const depthShade = Math.max(0.35, Math.min(1.0, 0.72 - p0.z * 0.004));
ctx.strokeStyle = aligned ? '#5EFCE8' : sp.col;
ctx.globalAlpha = depthShade * (aligned ? 0.95 : 0.78);
ctx.lineWidth = sp.w * p0.sc;
ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(p0.sx, p0.sy);
ctx.lineTo(p1.sx, p1.sy);
ctx.stroke();
ctx.strokeStyle = aligned ? '#FFFFFF' : sp.hi;
ctx.globalAlpha = depthShade * 0.36;
ctx.lineWidth = Math.max(1.2, sp.w * 0.25 * p0.sc);
ctx.beginPath();
ctx.moveTo(p0.sx, p0.sy - 1.2);
ctx.lineTo(p1.sx, p1.sy - 1.2);
ctx.stroke();
}
ctx.globalAlpha = 1;
const bAng = cipher3dAngles[rIdx];
const bp = proj3d(Math.sin(bAng) * sp.r, -Math.cos(bAng) * sp.r, 8, ringTiltX, ringTiltY);
const gemR = (aligned ? 8.8 + Math.sin(now * 0.008) * 1.1 : 7.4) * bp.sc;
const gGlow = ctx.createRadialGradient(bp.sx, bp.sy, 1, bp.sx, bp.sy, gemR * 2.5);
gGlow.addColorStop(0, aligned ? 'rgba(94,252,232,0.95)' : sp.hi);
gGlow.addColorStop(0.45, aligned ? 'rgba(94,252,232,0.45)' : 'rgba(248,196,113,0.35)');
gGlow.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = gGlow;
ctx.beginPath();
ctx.arc(bp.sx, bp.sy, gemR * 2.5, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = aligned ? '#5EFCE8' : sp.col;
ctx.strokeStyle = '#FFFFFF';
ctx.lineWidth = 1.6;
ctx.beginPath();
ctx.arc(bp.sx, bp.sy, gemR, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
}
const cRad = 13 + Math.sin(now * 0.004) * 1.4;
const coreG = ctx.createRadialGradient(S * 0.5 - 3, S * 0.5 - 3, 2, S * 0.5, S * 0.5, cRad);
coreG.addColorStop(0, gatePuzzleUnlocked ? '#E0FFFA' : '#FFE4B5');
coreG.addColorStop(0.55, gatePuzzleUnlocked ? '#0D9488' : '#1E293B');
coreG.addColorStop(1, '#020617');
ctx.fillStyle = coreG;
ctx.strokeStyle = gatePuzzleUnlocked ? '#5EFCE8' : '#F8C471';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(S * 0.5, S * 0.5, cRad, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
}
requestAnimationFrame(tickCipher3d);
})();
function rotateGateRing(ringIdx) {
if (gatePuzzleUnlocked) return;
gateRingSteps[ringIdx] = (gateRingSteps[ringIdx] + 1) % 4;
const solvedNow = gateRingSteps.every(s => (s % 4) === 0);
gateCymaticPulse = solvedNow ? 1.85 : 0.85;
playGatePuzzleChime(ringIdx, solvedNow);
renderGatePuzzle();
if (solvedNow) {
syncPlaneRailLocks(true);
const eb = document.getElementById('plane01EnterBtn');
const el = document.getElementById('plane01EnterLabel');
const ei = document.getElementById('plane01EnterIcon');
if (eb) eb.classList.add('ready');
if (el) el.textContent = 'ENTER FORGE ▸';
if (ei) ei.textContent = '✦';
if (typeof fireArenaSparks === 'function') fireArenaSparks(window.innerWidth * 0.78, 220, 48);
portalUnlockTimestamp = performance.now();
planeElapsed = 0.0;
if (typeof showUnlockToast === 'function') {
showUnlockToast(lang === 'ja'
? '全ギア連動・ゲート解放 ✦ Plane 01 フルループを開始します'
: 'ALL GEARS ENGAGED · GATE OPEN ✦ Starting full Plane 01 read-through');
}
}
}
function resetGatePuzzle() {
gatePuzzleUnlocked = false;
gateRingSteps = [1, 2, 3];
renderGatePuzzle();
}
document.querySelectorAll('#plane01GateLock .gate-ring-btn').forEach(btn => {
btn.addEventListener('click', () => rotateGateRing(Number(btn.getAttribute('data-ring'))));
});
const gateDialSvgEl = document.getElementById('gateDialSvg');
if (gateDialSvgEl) {
gateDialSvgEl.addEventListener('click', () => {
const nextUnaligned = gateRingSteps.findIndex(s => (s % 4) !== 0);
if (nextUnaligned >= 0) rotateGateRing(nextUnaligned);
});
}
resetGatePuzzle();
const gateQuickLaunchBtn = document.getElementById('gateQuickLaunchBtn');
if (gateQuickLaunchBtn) {
gateQuickLaunchBtn.addEventListener('click', () => {
if (!gatePuzzleUnlocked) return;
syringeCompleted = true;
syringeHolding = false;
runOneTimeGrandReveal(Number(gateVolSlider.value));
});
}
const brandCrestBtn = document.getElementById('brandCrestBtn');
function reopenArrivalExperience() {
if (revealRunning) return;
syringeActivated = false;
syringeCompleted = false;
syringeHolding = false;
syringeFill = 1.0;
syringeMorph = 0.0;
window.__lastSyringeNoteIdx = -1;
gateEnterBtn.classList.remove('dissolving');
gateEnterBtn.style.display = '';
syringeStage.classList.remove('active', 'holding');
gateOpen = true;
resetGatePuzzle();
syncGateCopy();
arrivalGate.classList.remove('hidden', 'crt-suck-in');
startGateCymaticLoop();
}
if (brandCrestBtn) {
brandCrestBtn.addEventListener('click', reopenArrivalExperience);
brandCrestBtn.addEventListener('keydown', e => {
if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reopenArrivalExperience(); }
});
}
const gateCymaticCanvas = document.getElementById('gateCymaticCanvas');
let gateCymaticRaf = null;
function startGateCymaticLoop() {
if (!gateCymaticCanvas || gateCymaticRaf) return;
const gCtx = gateCymaticCanvas.getContext('2d');
function renderGateAura(ts) {
if (!gateOpen || arrivalGate.classList.contains('hidden')) {
gateCymaticRaf = null;
return;
}
const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
const w = window.innerWidth, h = window.innerHeight;
if (gateCymaticCanvas.width !== Math.floor(w * dpr) || gateCymaticCanvas.height !== Math.floor(h * dpr)) {
gateCymaticCanvas.width = Math.floor(w * dpr);
gateCymaticCanvas.height = Math.floor(h * dpr);
gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
gCtx.clearRect(0, 0, w, h);
const t = ts * 0.001;
gateCymaticPulse *= 0.93;
const cx = w * 0.5, cy = h * 0.5;
const maxR = Math.min(w, h) * 0.46;
const petals = 5 + Math.round(gateCymaticFreqRatio * 7);
for (let rIdx = 0; rIdx < 4; rIdx++) {
const rad = maxR * (0.42 + rIdx * 0.17) * (1 + gateCymaticPulse * 0.06 * (rIdx + 1) * 0.35);
gCtx.beginPath();
for (let s = 0; s <= 140; s++) {
const a = (s / 140) * Math.PI * 2;
const wave = 1 + (0.025 + gateCymaticPulse * 0.055) * Math.cos(petals * a + t * (1.4 + rIdx * 0.35) * (rIdx % 2 === 0 ? 1 : -1));
const px = cx + Math.cos(a) * rad * wave;
const py = cy + Math.sin(a) * rad * wave;
if (s === 0) gCtx.moveTo(px, py); else gCtx.lineTo(px, py);
}
const alpha = (0.10 + gateCymaticPulse * 0.24) * (1 - rIdx * 0.18);
gCtx.strokeStyle = rIdx % 2 === 0
? `rgba(248, 196, 113, ${alpha.toFixed(3)})`
: `rgba(0, 255, 198, ${alpha.toFixed(3)})`;
gCtx.lineWidth = 1.1 + gateCymaticPulse * 1.2;
gCtx.stroke();
}
gateCymaticRaf = requestAnimationFrame(renderGateAura);
}
gateCymaticRaf = requestAnimationFrame(renderGateAura);
}
(function initBackroomsCrtExperience() {
const bgCv = null;
if (bgCv) {
const ctx = bgCv.getContext('2d');
const brNoiseCv = document.createElement('canvas');
brNoiseCv.width = 128; brNoiseCv.height = 128;
const brNCtx = brNoiseCv.getContext('2d');
const brImg = brNCtx.createImageData(128, 128);
for (let i = 0; i < brImg.data.length; i += 4) {
const v = 95 + (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) * 32;
brImg.data[i] = v; brImg.data[i + 1] = v * 0.92; brImg.data[i + 2] = v * 0.66; brImg.data[i + 3] = 26;
}
brNCtx.putImageData(brImg, 0, 0);
const brNoisePat = ctx.createPattern(brNoiseCv, 'repeat');
const wpCv = document.createElement('canvas');
wpCv.width = 48; wpCv.height = 64;
const wpCtx = wpCv.getContext('2d');
wpCtx.fillStyle = 'rgba(0,0,0,0)';
wpCtx.fillRect(0, 0, 48, 64);
wpCtx.strokeStyle = 'rgba(54, 45, 18, 0.24)';
wpCtx.lineWidth = 1.6;
for (let y = 8; y < 64; y += 16) {
wpCtx.beginPath();
wpCtx.moveTo(6, y); wpCtx.lineTo(14, y - 6); wpCtx.lineTo(22, y);
wpCtx.moveTo(30, y + 6); wpCtx.lineTo(38, y); wpCtx.lineTo(46, y + 6);
wpCtx.stroke();
}
wpCtx.fillStyle = 'rgba(40, 34, 14, 0.16)';
wpCtx.fillRect(23, 0, 2, 64);
const brWallPat = ctx.createPattern(wpCv, 'repeat');
function drawCeilingTroffer(cx, cy, wTop, wBot, h, alpha, flicker) {
ctx.save();
ctx.globalAlpha = alpha * flicker;
const cone = ctx.createRadialGradient(cx, cy + h * 0.6, wBot * 0.15, cx, cy + h * 4.5, wBot * 2.4);
cone.addColorStop(0, 'rgba(255, 252, 224, 0.62)');
cone.addColorStop(0.32, 'rgba(226, 206, 128, 0.24)');
cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = cone;
ctx.fillRect(cx - wBot * 2.6, cy - h, wBot * 5.2, h * 11);
ctx.beginPath();
ctx.moveTo(cx - wTop * 0.5, cy - h * 0.5);
ctx.lineTo(cx + wTop * 0.5, cy - h * 0.5);
ctx.lineTo(cx + wBot * 0.5, cy + h * 0.5);
ctx.lineTo(cx - wBot * 0.5, cy + h * 0.5);
ctx.closePath();
ctx.fillStyle = 'rgba(255, 253, 232, 0.94)';
ctx.fill();
ctx.strokeStyle = 'rgba(72, 66, 44, 0.85)';
ctx.lineWidth = 2;
ctx.stroke();
ctx.strokeStyle = 'rgba(130, 122, 86, 0.42)';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(cx - (wTop + wBot) * 0.24, cy);
ctx.lineTo(cx + (wTop + wBot) * 0.24, cy);
ctx.moveTo(cx, cy - h * 0.5);
ctx.lineTo(cx, cy + h * 0.5);
ctx.stroke();
ctx.restore();
}
function drawBackrooms(now) {
const gateEl = document.getElementById('arrivalGate');
if (gateEl && !gateEl.classList.contains('hidden')) {
const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
const W = Math.floor(window.innerWidth * dpr);
const H = Math.floor(window.innerHeight * dpr);
if (bgCv.width !== W || bgCv.height !== H) { bgCv.width = W; bgCv.height = H; }
const t = now * 0.001;
const flicker = 0.955 + Math.sin(t * 32.0) * 0.015 + (Math.sin(t * 6.7) * Math.sin(t * 23.3) > 0.91 ? -0.10 : 0);
const vpX = W * 0.62 + Math.sin(t * 0.32) * W * 0.005;
const vpY = H * 0.42 + Math.cos(t * 0.26) * H * 0.003;
const floorY = H * 0.70;
const baseG = ctx.createRadialGradient(vpX, vpY, W * 0.02, vpX, vpY, Math.max(W, H) * 0.84);
baseG.addColorStop(0, '#a49552');
baseG.addColorStop(0.28, '#756834');
baseG.addColorStop(0.62, '#413a1c');
baseG.addColorStop(1, '#121007');
ctx.fillStyle = baseG;
ctx.fillRect(0, 0, W, H);
const ceilG = ctx.createLinearGradient(0, 0, 0, vpY);
ceilG.addColorStop(0, '#2a2615');
ceilG.addColorStop(0.55, '#5b532f');
ceilG.addColorStop(1, '#847843');
ctx.fillStyle = ceilG;
ctx.fillRect(0, 0, W, vpY);
ctx.strokeStyle = 'rgba(26, 22, 10, 0.34)';
ctx.lineWidth = Math.max(1, dpr);
for (let i = -7; i <= 7; i++) {
ctx.beginPath();
ctx.moveTo(vpX + i * W * 0.21, 0);
ctx.lineTo(vpX + i * W * 0.02, vpY);
ctx.stroke();
}
for (let r = 1; r <= 8; r++) {
const y = vpY * (1 - Math.pow(r / 8, 1.9));
ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
}
drawCeilingTroffer(W * 0.18, H * 0.11, W * 0.22, W * 0.17, H * 0.048, 0.88, flicker);
drawCeilingTroffer(W * 0.82, H * 0.11, W * 0.22, W * 0.17, H * 0.048, 0.94, flicker);
drawCeilingTroffer(W * 0.38, H * 0.26, W * 0.12, W * 0.095, H * 0.026, 0.72, flicker);
drawCeilingTroffer(W * 0.78, H * 0.27, W * 0.13, W * 0.10, H * 0.028, 0.82, flicker);
drawCeilingTroffer(W * 0.66, H * 0.35, W * 0.075, W * 0.06, H * 0.016, 0.62, flicker);
const lWall = ctx.createLinearGradient(0, 0, W * 0.24, 0);
lWall.addColorStop(0, '#2c2611');
lWall.addColorStop(0.82, '#574d24');
lWall.addColorStop(1, '#312b13');
ctx.fillStyle = lWall;
ctx.fillRect(0, H * 0.16, W * 0.23, floorY - H * 0.16);
const rWall = ctx.createLinearGradient(W * 0.76, 0, W, 0);
rWall.addColorStop(0, '#363015');
rWall.addColorStop(0.22, '#6f6331');
rWall.addColorStop(1, '#928345');
ctx.fillStyle = rWall;
ctx.fillRect(W * 0.76, H * 0.18, W * 0.24, floorY - H * 0.18);
if (brWallPat) {
ctx.save();
ctx.globalAlpha = 0.65;
ctx.fillStyle = brWallPat;
ctx.fillRect(0, H * 0.16, W, floorY - H * 0.16);
ctx.restore();
}
const dampG = ctx.createLinearGradient(0, floorY - H * 0.12, 0, floorY);
dampG.addColorStop(0, 'rgba(20, 17, 7, 0)');
dampG.addColorStop(1, 'rgba(18, 15, 6, 0.56)');
ctx.fillStyle = dampG;
ctx.fillRect(0, floorY - H * 0.12, W, H * 0.12);
ctx.fillStyle = '#19150b';
ctx.fillRect(0, floorY - 7 * dpr, W, 9 * dpr);
const carpetG = ctx.createLinearGradient(0, floorY, 0, H);
carpetG.addColorStop(0, '#3e361b');
carpetG.addColorStop(0.35, '#272211');
carpetG.addColorStop(1, '#0d0b05');
ctx.fillStyle = carpetG;
ctx.fillRect(0, floorY, W, H - floorY);
const aoShadow = ctx.createRadialGradient(W * 0.5, H * 0.89, W * 0.06, W * 0.5, H * 0.90, W * 0.36);
aoShadow.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
aoShadow.addColorStop(0.65, 'rgba(0, 0, 0, 0.42)');
aoShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = aoShadow;
ctx.fillRect(0, floorY, W, H - floorY);
const ledBounce = ctx.createRadialGradient(W * 0.60, H * 0.87, 2, W * 0.60, H * 0.87, W * 0.11);
ledBounce.addColorStop(0, 'rgba(255, 118, 36, 0.24)');
ledBounce.addColorStop(1, 'rgba(255, 118, 36, 0)');
ctx.fillStyle = ledBounce;
ctx.fillRect(W * 0.45, floorY, W * 0.35, H - floorY);
for (let c = 0; c < 6; c++) {
ctx.beginPath();
ctx.moveTo(W * 0.63, H * (0.76 + c * 0.036));
ctx.bezierCurveTo(
W * (0.74 + (c % 2) * 0.04), H * (0.73 + c * 0.042),
W * (0.85 - (c % 3) * 0.02), H * (0.86 + c * 0.022),
W * 1.02, H * (0.76 + c * 0.036)
);
ctx.strokeStyle = 'rgba(9, 8, 6, 0.94)';
ctx.lineWidth = (5.8 - c * 0.38) * dpr;
ctx.stroke();
ctx.strokeStyle = 'rgba(175, 160, 108, 0.16)';
ctx.lineWidth = 1.2 * dpr;
ctx.stroke();
}
if (brNoisePat) {
ctx.save();
ctx.globalAlpha = 0.52;
ctx.translate((now * 0.15) % 128, (now * 0.10) % 128);
ctx.fillStyle = brNoisePat;
ctx.fillRect(-128, -128, W + 256, H + 256);
ctx.restore();
}
const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
vig.addColorStop(0, 'rgba(0,0,0,0)');
vig.addColorStop(1, 'rgba(4, 3, 1, 0.78)');
ctx.fillStyle = vig;
ctx.fillRect(0, 0, W, H);
}
requestAnimationFrame(drawBackrooms);
}
requestAnimationFrame(drawBackrooms);
}
let crtFocusIdx = 2;
const crtRowEls = () => [
document.querySelector('#arrivalGate .gate-lang-row'),
document.querySelector('#arrivalGate .gate-vol-box'),
document.getElementById('gateEnterBtn')
];
function syncCrtFocus() {
const rows = crtRowEls();
rows.forEach((el, idx) => { if (el) el.classList.toggle('crt-focus-row', idx === crtFocusIdx); });
}
window.addEventListener('keydown', e => {
const gateEl = document.getElementById('arrivalGate');
if (!gateEl || gateEl.classList.contains('hidden')) return;
if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
if (e.key === 'ArrowDown') {
e.preventDefault();
crtFocusIdx = (crtFocusIdx + 1) % 3;
syncCrtFocus();
} else if (e.key === 'ArrowUp') {
e.preventDefault();
crtFocusIdx = (crtFocusIdx + 2) % 3;
syncCrtFocus();
} else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
if (syringeActivated || syringeHolding) return;
if (crtFocusIdx === 0) {
e.preventDefault();
const targetBtn = document.getElementById(lang === 'en' ? 'gateLangJa' : 'gateLangEn');
if (targetBtn) targetBtn.click();
} else if (crtFocusIdx === 1) {
e.preventDefault();
const pads = Array.from(document.querySelectorAll('#gateVolPresets .gate-vol-pad'));
const cur = pads.findIndex(p => p.classList.contains('active'));
const next = Math.max(0, Math.min(pads.length - 1, (cur < 0 ? 2 : cur) + (e.key === 'ArrowRight' ? 1 : -1)));
if (pads[next]) pads[next].click();
}
} else if (e.key === 'Enter' || e.key === ' ') {
if (syringeActivated) {
e.preventDefault();
setSyringeHold(true);
} else if (crtFocusIdx === 2) {
e.preventDefault();
const eb = document.getElementById('gateEnterBtn');
if (eb) eb.click();
}
}
});
window.addEventListener('keyup', e => {
if ((e.key === 'Enter' || e.key === ' ') && syringeActivated) {
setSyringeHold(false);
}
});
setTimeout(syncCrtFocus, 400);
})();
function runOneTimeGrandReveal(chosenVol) {
const _ag = document.getElementById('arrivalGate');
if (_ag) _ag.classList.add('crt-suck-in');
if (typeof resetGatePuzzle === 'function') resetGatePuzzle();
markRevealPlayedForever();
revealRunning = true;
gateOpen = false;
arrivalGate.classList.add('hidden');
document.getElementById('volumeSlider').value = String(chosenVol);
try {
setVolume(chosenVol);
if (audioRunning && audioCtx) {
scheduleCountdownSymphony(chosenVol);
}
} catch (_) {}
const overlay = document.getElementById('grandReveal');
const rCanvas = document.getElementById('revealCanvas');
const ctx = rCanvas.getContext('2d', { alpha: true, desynchronized: true }) || rCanvas.getContext('2d');
const numEl = document.getElementById('revealNum');
const epochEl = document.getElementById('revealEpoch');
const lblEl = document.getElementById('revealLabel');
const barFill = document.getElementById('revealBarFill');
const skipBtn = document.getElementById('revealSkipBtn');
const msEl = document.getElementById('revealMsReadout');
const arcEl = document.getElementById('revealChronoArc');
const thEl = document.getElementById('revealThesisLine');
const flashVeil = document.getElementById('revealFlashVeil');
let viewW = Math.max(1, window.innerWidth);
let viewH = Math.max(1, window.innerHeight);
let renderScale = Math.min(1, 1440 / Math.max(viewW, 1));
function syncRevealCanvasSize() {
viewW = Math.max(1, window.innerWidth);
viewH = Math.max(1, window.innerHeight);
renderScale = Math.min(1, 1440 / Math.max(viewW, 1));
rCanvas.width = Math.max(1, Math.round(viewW * renderScale));
rCanvas.height = Math.max(1, Math.round(viewH * renderScale));
ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
}
syncRevealCanvasSize();
const onRevealResize = () => { if (!finished) syncRevealCanvasSize(); };
window.addEventListener('resize', onRevealResize, { passive: true });
overlay.classList.add('active');
if (skipBtn) setTextIfChanged(skipBtn, lang === 'ja' ? '今すぐ入場 ↗' : 'ENTER NOW ↗');
const stages = [
{ yr: '2026 CE →', ja: '軌道へ伸びる摩天楼と光の動脈', en: 'ORBITAL TOWERS & SKY ARTERIES' },
{ yr: '1995 CE →', ja: '光ファイバーの覚醒とシリコン網', en: 'SILICON & FIBER-OPTIC AWAKENING' },
{ yr: '1955 CE →', ja: '大陸を結ぶ高速インターチェンジ', en: 'CONTINENTAL HIGHWAY INTERCHANGES' },
{ yr: '1880 CE →', ja: '蒸気機関と鋼鉄の架橋', en: 'STEAM, IRON BRIDGES & FOUNDRIES' },
{ yr: '1620 CE →', ja: '大航海と天体観測ドーム', en: 'CELESTIAL DOMES & OCEAN VOYAGES' },
{ yr: '1350 CE →', ja: '断崖の石造城塞と城下町', en: 'FORTIFIED CITADELS & STONE TOWNS' },
{ yr: '200 CE →', ja: '古典大理石の水道橋と灯台港', en: 'CLASSICAL AQUEDUCTS & HARBOR BEACONS' },
{ yr: '2,500 BCE →', ja: '青銅器ジッグラトと星読みの運河', en: 'BRONZE AGE ZIGGURATS & STAR CANALS' },
{ yr: '8,000 BCE →', ja: '河畔の定住集落と最初の農耕具', en: 'NEOLITHIC RIVER SETTLEMENTS' },
{ yr: '300,000 BCE →', ja: '銀河の下の最初の焚き火', en: 'FIRST FIRE BENEATH THE MILKY WAY' }
];
const TOTAL_MS = 5400;
const startPerfMs = performance.now();
let lastRafPerfMs = startPerfMs;
let finished = false;
let failSafeId = null;
let watchdogId = null;
let rafId = 0;
const FRAME_COUNT = 10;
const revFrames = Array.from({ length: FRAME_COUNT }, (_, i) => {
const el = document.getElementById('rev3d' + i);
if (el) {
el.style.opacity = '0';
el.style.visibility = 'hidden';
if (typeof el.decode === 'function') el.decode().catch(() => {});
}
return el;
});
const glyphAtlas = document.createElement('canvas');
glyphAtlas.width = 64;
glyphAtlas.height = 20;
const gCtx = glyphAtlas.getContext('2d');
if (gCtx) {
gCtx.font = 'bold 12px monospace';
gCtx.textBaseline = 'top';
gCtx.fillStyle = '#00ffc6';
gCtx.fillText('0', 2, 2);
gCtx.fillText('1', 18, 2);
gCtx.fillStyle = '#f8c471';
gCtx.fillText('0', 34, 2);
gCtx.fillText('1', 50, 2);
}
const RAND_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
const x = Math.sin((i + 1) * 12.9898) * 43758.5453;
RAND_LUT[i] = x - Math.floor(x);
}
const montageOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 7, 5, 3, 2, 1, 0];
let prevActiveFrame = -1;
let prevGhostFrame = -1;
let lastFlashBg = '';
let lastArcDash = '';
function hideUnusedFrame(fIdx, keepA, keepB) {
if (fIdx < 0 || fIdx === keepA || fIdx === keepB) return;
const el = revFrames[fIdx];
if (el) {
el.style.opacity = '0';
el.style.visibility = 'hidden';
}
}
function finishReveal() {
if (finished) return;
finished = true;
if (rafId) cancelAnimationFrame(rafId);
if (failSafeId) clearTimeout(failSafeId);
if (watchdogId) clearInterval(watchdogId);
window.removeEventListener('resize', onRevealResize);
for (let f = 0; f < FRAME_COUNT; f++) {
const el = revFrames[f];
if (el) { el.style.opacity = '0'; el.style.visibility = 'hidden'; }
}
overlay.classList.remove('active');
revealRunning = false;
planeElapsed = 0;
if (audioRunning && audioCtx) {
currentStep = 0;
nextStepTime = audioCtx.currentTime + 0.04;
bassPulse = 0.95;
kickPulse = 0.90;
}
activateWorld(0, false, true);
triggerAnamorphicSweep();
triggerWarpBurst();
}
failSafeId = setTimeout(finishReveal, TOTAL_MS + 450);
if (skipBtn) skipBtn.onclick = finishReveal;
overlay.onclick = e => { if (e.target === overlay || e.target === rCanvas) finishReveal(); };
function drawReverseFlashback(p) {
const w = viewW, h = viewH;
ctx.clearRect(0, 0, w, h);
const clampedP = Math.max(0, Math.min(1, p));
const accelP = Math.pow(clampedP, 1.55);
const filmP = Math.max(0, Math.min(0.9999, accelP));
const inv = 1 - clampedP;
const totalCuts = montageOrder.length;
const cutFloat = filmP * totalCuts;
const cutIdx = Math.min(totalCuts - 1, Math.max(0, Math.floor(cutFloat)));
const localT = Math.min(1, cutFloat - cutIdx);
const idx = montageOrder[cutIdx];
const showGhost = (cutIdx > 0 && localT < 0.32 && montageOrder[cutIdx - 1] !== idx);
const ghostIdx = showGhost ? montageOrder[cutIdx - 1] : -1;
const remSec = Math.min(5, Math.max(1, Math.ceil(inv * 5)));
const deg = Math.max(0, (clampedP - 0.62) / 0.38);
const isJa = (lang === 'ja');
setTextIfChanged(numEl, String(remSec));
if (msEl) setTextIfChanged(msEl, 'T-0' + Math.max(0, inv * 5).toFixed(2) + 's');
if (arcEl) {
const nextDash = (333 * (1 - inv)).toFixed(1);
if (nextDash !== lastArcDash) {
lastArcDash = nextDash;
arcEl.setAttribute('stroke-dashoffset', nextDash);
}
}
if (thEl) {
const thTxt = deg > 0.48
? (isJa ? 'F♯m11 交響ジャズ同期完了 → 第01領域「門」へ移行' : 'F#m11 SYMPHONIC LOCK → ENTERING PLANE 01: VERIFICATION GATE')
: (clampedP > 0.42
? (isJa ? '30万年の道具の進化から、AIが現場を拡張する日次運用へ' : '300,000 YEARS OF HUMAN TOOLS → DAILY AI-AUGMENTED OPERATIONS')
: (isJa ? '2020年からの現場実績 · 全8領域のシステムと運用基盤' : 'IN PRODUCTION SINCE 2020 · 8 OPERATIONAL & TECHNICAL WORLDS'));
setTextIfChanged(thEl, thTxt);
}
setTextIfChanged(epochEl, deg > 0.45
? (isJa ? 'DIGITAL SYNTHESIS // 同期完了' : 'DIGITAL SYNTHESIS // LOCKING PLANE 01')
: (stages[idx].yr + (isJa ? ' 文明逆再生' : ' FILM REWIND')));
setTextIfChanged(lblEl, isJa ? stages[idx].ja : stages[idx].en);
barFill.style.transform = `scaleX(${inv.toFixed(4)})`;
hideUnusedFrame(prevActiveFrame, idx, ghostIdx);
hideUnusedFrame(prevGhostFrame, idx, ghostIdx);
prevActiveFrame = idx;
prevGhostFrame = ghostIdx;
const shakeMag = (1.5 + clampedP * 10 + deg * 9) * (1 - localT * 0.45);
const camX = Math.sin(clampedP * 92 + cutIdx * 2.1) * shakeMag;
const camY = Math.cos(clampedP * 78 + cutIdx * 1.3) * shakeMag * 0.7;
const camRot = Math.sin(clampedP * 44 + cutIdx) * (0.4 + clampedP * 2.2) * (1 - deg * 0.3);
const activeEl = revFrames[idx];
if (activeEl) {
const fadeOutDigital = deg > 0.72 ? Math.max(0, 1 - (deg - 0.72) / 0.28) : 1;
const zoom = 1.22 - localT * 0.14 + clampedP * 0.07;
activeEl.style.visibility = 'visible';
activeEl.style.opacity = (0.90 * fadeOutDigital).toFixed(3);
activeEl.style.transform = `translate3d(${camX.toFixed(1)}px,${camY.toFixed(1)}px,0) scale(${zoom.toFixed(3)}) rotate(${camRot.toFixed(2)}deg)`;
}
if (ghostIdx >= 0) {
const ghostEl = revFrames[ghostIdx];
if (ghostEl) {
const ghostOp = (1 - localT / 0.32) * 0.44 * (1 - deg * 0.4);
ghostEl.style.visibility = 'visible';
ghostEl.style.opacity = ghostOp.toFixed(3);
ghostEl.style.transform = `translate3d(${(-camX * 1.3).toFixed(1)}px,${(camY * 0.6).toFixed(1)}px,0) scale(1.06)`;
}
}
if (flashVeil) {
const cutFlash = localT < 0.11 ? (1 - localT / 0.11) * (0.08 + clampedP * 0.13) : 0;
const endFlash = clampedP > 0.90 ? ((clampedP - 0.90) / 0.10) * 0.46 : 0;
const nextBg = cutIdx % 2 === 0 ? '#00ffc6' : '#f4a261';
if (nextBg !== lastFlashBg) {
lastFlashBg = nextBg;
flashVeil.style.background = nextBg;
}
flashVeil.style.opacity = Math.min(0.58, cutFlash + endFlash).toFixed(3);
}
const cx = w * 0.5, cy = h * 0.5;
const minDim = Math.min(w, h) * 0.62;
const streakCount = 48;
const spinBase = clampedP * (3.2 + clampedP * 3.8);
const cycBase = clampedP * (3.8 + clampedP * 4.2);
const innerScale = 0.76 - clampedP * 0.14;
ctx.lineWidth = 1.0 + clampedP * 1.35;
const strokeBuckets = [
`rgba(0,255,198,${(0.28 + clampedP * 0.40).toFixed(2)})`,
`rgba(248,196,113,${(0.25 + clampedP * 0.32).toFixed(2)})`,
`rgba(144,224,239,${(0.22 + inv * 0.24).toFixed(2)})`
];
for (let b = 0; b < 3; b++) {
ctx.strokeStyle = strokeBuckets[b];
ctx.beginPath();
for (let s = b; s < streakCount; s += 3) {
const ang = (s / streakCount) * Math.PI * 2 - spinBase;
const cycle = (cycBase + s * 0.055) % 1;
const outerR = minDim * (1 - cycle * 0.82);
const innerR = outerR * innerScale;
const ca = Math.cos(ang), sa = Math.sin(ang) * 0.72;
ctx.moveTo(cx + ca * outerR, cy + sa * outerR);
ctx.lineTo(cx + ca * innerR, cy + sa * innerR);
}
ctx.stroke();
}
if (deg > 0.005) {
const tickSeed = (clampedP * 180) | 0;
const tears = (6 + deg * 18) | 0;
ctx.fillStyle = `rgba(0,255,198,${(0.08 + deg * 0.20).toFixed(2)})`;
for (let t = 0; t < tears; t += 2) {
const r1 = RAND_LUT[(t * 7 + tickSeed) & 255];
const r2 = RAND_LUT[(t * 13 + tickSeed + 17) & 255];
const ty = (Math.sin(t * 73.1 + clampedP * 110) * 0.5 + 0.5) * h;
ctx.fillRect((r1 - 0.5) * 72 * deg, ty, w, 2 + ((r2 * (4 + deg * 13)) | 0));
}
ctx.fillStyle = `rgba(248,196,113,${(0.06 + deg * 0.15).toFixed(2)})`;
for (let t = 1; t < tears; t += 2) {
const r1 = RAND_LUT[(t * 11 + tickSeed) & 255];
const r2 = RAND_LUT[(t * 19 + tickSeed + 31) & 255];
const ty = (Math.sin(t * 73.1 + clampedP * 110) * 0.5 + 0.5) * h;
ctx.fillRect((r1 - 0.5) * 72 * deg, ty, w, 2 + ((r2 * (4 + deg * 13)) | 0));
}
const blockCount = (18 + deg * 72) | 0;
const cell = Math.max(12, Math.round(28 - deg * 12));
const cols = Math.max(1, (w / cell) | 0);
const rows = Math.max(1, (h / cell) | 0);
const blockColors = [
`rgba(0,255,198,${(deg * 0.34).toFixed(2)})`,
`rgba(244,162,97,${(deg * 0.26).toFixed(2)})`,
`rgba(4,10,18,${(deg * 0.68).toFixed(2)})`
];
for (let cIdx = 0; cIdx < 3; cIdx++) {
ctx.fillStyle = blockColors[cIdx];
for (let b = cIdx; b < blockCount; b += 3) {
const rx = RAND_LUT[(b * 5 + tickSeed * 3) & 255];
const ry = RAND_LUT[(b * 9 + tickSeed * 5 + 53) & 255];
ctx.fillRect(((rx * cols) | 0) * cell, ((ry * rows) | 0) * cell, cell - 1, cell - 1);
}
}
const glyphs = (14 + deg * 38) | 0;
ctx.globalAlpha = Math.min(0.86, deg * 0.82);
const scrollX = (clampedP * 300) | 0;
const scrollY = clampedP * 1400;
for (let g = 0; g < glyphs; g++) {
const gx = (g * 97 + scrollX) % w;
const gy = (g * 61 + scrollY) % h;
const bit = RAND_LUT[(g * 3 + tickSeed) & 255] > 0.5 ? 16 : 0;
const hueOff = (g & 1) === 0 ? 0 : 32;
ctx.drawImage(glyphAtlas, hueOff + bit, 0, 14, 18, gx, gy, 14, 18);
}
ctx.globalAlpha = 1;
}
}
function tickReveal(nowPerf) {
if (finished) return;
lastRafPerfMs = nowPerf;
const elapsed = Math.max(0, nowPerf - startPerfMs);
const p = Math.min(1, elapsed / TOTAL_MS);
drawReverseFlashback(p);
if (p < 1) {
rafId = requestAnimationFrame(tickReveal);
} else {
finishReveal();
}
}
drawReverseFlashback(0);
watchdogId = setInterval(() => {
if (finished) return;
const nowP = performance.now();
if (nowP - lastRafPerfMs > 140) {
const p = Math.min(1, Math.max(0, nowP - startPerfMs) / TOTAL_MS);
drawReverseFlashback(p);
if (p >= 1) finishReveal();
}
}, 90);
rafId = requestAnimationFrame(tickReveal);
}
gateEnterBtn.addEventListener('pointerdown', e => {
if (e.button !== undefined && e.button !== 0) return;
hapticTap(14);
activateSyringeMorph(true);
});
gateEnterBtn.addEventListener('click', () => {
activateSyringeMorph(false);
});
const warpCanvas = document.getElementById('warpCanvas');
const wCtx = warpCanvas.getContext('2d');
let warpActive = false, warpStart = 0, warpRafId = 0;
function resizeWarpCanvas() {
warpCanvas.width = Math.max(1, window.innerWidth);
warpCanvas.height = Math.max(1, window.innerHeight);
}
resizeWarpCanvas();
window.addEventListener('resize', resizeWarpCanvas, { passive: true });
function triggerWarpBurst(modeIdx, dirSign) {
const mode = typeof modeIdx === 'number' ? modeIdx : 0;
const dir = typeof dirSign === 'number' ? dirSign : 1;
if (warpRafId) { cancelAnimationFrame(warpRafId); warpRafId = 0; }
warpActive = true;
warpStart = performance.now();
warpCanvas.classList.add('active');
function stepWarp(now) {
const p = (now - warpStart) / 620;
const w = window.innerWidth, h = window.innerHeight;
wCtx.clearRect(0, 0, w, h);
if (p >= 1) {
warpActive = false;
warpCanvas.classList.remove('active');
return;
}
const velBell = Math.exp(-Math.pow((p - 0.42) * 4.5, 2.0));
const cx = w * 0.5, cy = h * 0.45;
if (mode === 3 || mode === 6) {
const streakN = 46;
const slope = mode === 3 ? -0.19 : 0.0;
for (let i = 0; i < streakN; i++) {
const y0 = ((i * 73) % 1000) / 1000 * h;
const span = (120 + (i % 6) * 85) * velBell;
const xProg = (dir > 0 ? (1.15 - p * 1.35) : (-0.15 + p * 1.35)) * w + ((i * 137) % 240 - 120);
wCtx.strokeStyle = i % 3 === 0
? `rgba(0, 255, 198, ${(velBell * 0.78).toFixed(3)})`
: (i % 2 === 0
? `rgba(248, 196, 113, ${(velBell * 0.82).toFixed(3)})`
: `rgba(255, 255, 255, ${(velBell * 0.65).toFixed(3)})`);
wCtx.lineWidth = (i % 4 === 0) ? 2.4 : 1.15;
wCtx.beginPath();
wCtx.moveTo(xProg, y0);
wCtx.lineTo(xProg + span * dir, y0 + span * slope * dir);
wCtx.stroke();
}
} else {
const count = 84;
const twist = (mode === 1 || mode === 4) ? (p * 0.55 * dir) : 0.0;
const maxR = Math.hypot(w, h) * 0.58;
for (let i = 0; i < count; i++) {
const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.05 + twist;
const innerClear = maxR * (0.24 + p * 0.48);
const len = (55 + (i % 7) * 42) * velBell;
wCtx.strokeStyle = i % 3 === 0
? `rgba(94, 252, 232, ${(velBell * 0.74).toFixed(3)})`
: (i % 2 === 0
? `rgba(248, 196, 113, ${(velBell * 0.80).toFixed(3)})`
: `rgba(255, 250, 240, ${(velBell * 0.58).toFixed(3)})`);
wCtx.lineWidth = (i % 5 === 0) ? 2.3 : 1.1;
wCtx.beginPath();
wCtx.moveTo(cx + Math.cos(ang) * innerClear, cy + Math.sin(ang) * innerClear * 0.82);
wCtx.lineTo(cx + Math.cos(ang) * (innerClear + len), cy + Math.sin(ang) * (innerClear + len) * 0.82);
wCtx.stroke();
}
if (velBell > 0.25) {
wCtx.strokeStyle = `rgba(248, 196, 113, ${(velBell * 0.42).toFixed(3)})`;
wCtx.lineWidth = 1.6;
wCtx.beginPath();
wCtx.ellipse(cx, cy, maxR * p * 0.92, maxR * p * 0.74, 0, 0, Math.PI * 2);
wCtx.stroke();
}
}
warpRafId = requestAnimationFrame(stepWarp);
}
warpRafId = requestAnimationFrame(stepWarp);
}
(function mountPlane08DroneEngineBar() {
const stage = document.getElementById('storyStage');
if (!stage || document.getElementById('p8SkyEngineBar')) return;
const bar = document.createElement('div');
bar.id = 'p8SkyEngineBar';
bar.className = 'p8-sky-engine-bar interactive';
bar.innerHTML =
'<div class="mono text-[9.5px] tracking-[0.12em]" style="color:#A5F3FC;">' +
'<strong style="color:#5EFCE8;">PLANE 08 // SKY DRONE:</strong> Live-weather 3D Earth right here, or enter the psychedelic sub-plane sandbox' +
'</div>' +
'<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
'<button type="button" id="p8InlineFlyBtn" class="p8-sky-engine-link" style="border:none;cursor:pointer;">FLY DRONE HERE</button>' +
'<a href="plane07-drone-engine.html" target="_blank" rel="noopener noreferrer" class="p8-sky-engine-link p8-sky-engine-link-ghost">PSYCHEDELIC SANDBOX ↗</a>' +
'</div>';
stage.appendChild(bar);
const flyBtn = bar.querySelector('#p8InlineFlyBtn');
if (flyBtn) {
flyBtn.addEventListener('click', () => {
if (plane08Flight && plane08Flight.droneController) {
plane08Flight.droneController.takeControl();
}
});
}
})();
const jumpSegWrap = document.getElementById('jumpSegments');
PLANES.forEach((pl, i) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'jump-seg' + (i === 0 ? ' active' : '');
b.title = pl.scaleLabel;
b.setAttribute('aria-label', 'Jump to ' + pl.scaleLabel);
b.innerHTML = `<span class="jseg-lbl">0${i + 1}</span>`;
b.addEventListener('click', () => {
if (i > 0 && typeof gatePuzzleUnlocked !== 'undefined' && !gatePuzzleUnlocked) {
if (typeof promptSolveGateCipher === 'function') promptSolveGateCipher();
return;
}
if (i !== activePlaneIdx) activateWorld(i, false, false);
});
jumpSegWrap.appendChild(b);
});
window.addEventListener('keydown', e => {
if (gateOpen || revealRunning || aboutOpen || briefingOpen || arenaOpen || dispatchOpen || vouchOpen || koanOpen) return;
const ae = document.activeElement;
if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
if (e.metaKey || e.ctrlKey || e.altKey) return;
const tryJump = (targetIdx) => {
const wrapped = ((targetIdx % PLANES.length) + PLANES.length) % PLANES.length;
if (wrapped > 0 && typeof gatePuzzleUnlocked !== 'undefined' && !gatePuzzleUnlocked) {
if (typeof promptSolveGateCipher === 'function') promptSolveGateCipher();
return;
}
activateWorld(wrapped, false, false);
};
if (e.key === 'ArrowRight' && activePlaneIdx !== 7) tryJump(activePlaneIdx + 1);
else if (e.key === 'ArrowLeft' && activePlaneIdx !== 7) tryJump(activePlaneIdx - 1);
else if (e.key >= '1' && e.key <= '8') tryJump(Number(e.key) - 1);
});
var sourcesPopover = document.getElementById('sourcesPopover');
var sourcesBtn = document.getElementById('sourcesBtn');
sourcesBtn.addEventListener('click', e => {
e.stopPropagation();
sourcesPopover.classList.toggle('open');
});
document.getElementById('sourcesCloseBtn').addEventListener('click', () => sourcesPopover.classList.remove('open'));
document.addEventListener('click', e => {
if (sourcesPopover.classList.contains('open') && !sourcesPopover.contains(e.target) && e.target !== sourcesBtn) {
sourcesPopover.classList.remove('open');
}
});
window.addEventListener('keydown', e => { if (e.key === 'Escape') sourcesPopover.classList.remove('open'); });
const fftCanvas = document.getElementById('fftMiniCanvas');
const fftCtx = fftCanvas ? fftCanvas.getContext('2d') : null;
function drawMiniFFT(bins) {
if (!fftCtx) return;
fftCtx.clearRect(0, 0, 28, 14);
const indices = [1, 3, 6, 10, 15, 22];
for (let i = 0; i < indices.length; i++) {
const val = bins[indices[i]] / 255;
const bh = Math.max(2, Math.round(val * 13));
fftCtx.fillStyle = i < 2 ? '#F8C471' : '#90E0EF';
fftCtx.fillRect(i * 4.6, 14 - bh, 3.2, bh);
}
}
var briefingBackdrop = document.getElementById('briefingBackdrop');
var briefingBtn = document.getElementById('briefingBtn');
const briefingCloseBtn = document.getElementById('briefingCloseBtn');
const copyEmailBtn = document.getElementById('copyEmailBtn');
const copyEmailLbl = document.getElementById('copyEmailLbl');
const gmailComposeLink = document.getElementById('gmailComposeLink');
const mailtoComposeLink = document.getElementById('mailtoComposeLink');
let activeDealTab = 'overview';
let activeDealHorizon = '3m';
let activeDealLane = 'Seed / Lead Capital';
function renderDealHorizon(key) {
activeDealHorizon = key;
document.querySelectorAll('.dealroom-horizon-btn').forEach(b => {
b.classList.toggle('active', b.dataset.horizon === key);
});
const d = (DEAL_HORIZONS[key] || DEAL_HORIZONS['3m'])[lang];
const tagEl = document.getElementById('dealHorizonTag');
const titleEl = document.getElementById('dealHorizonTitle');
const bodyEl = document.getElementById('dealHorizonBody');
const exitEl = document.getElementById('dealHorizonExit');
if (tagEl) tagEl.textContent = d.tag;
if (titleEl) titleEl.textContent = d.title;
if (bodyEl) bodyEl.textContent = d.body;
if (exitEl) exitEl.textContent = d.exit;
}
function syncDealMailLinks() {
const subj = encodeURIComponent(`heroin.digital // Executive Briefing [${activeDealLane}]`);
const body = encodeURIComponent(
lang === 'ja'
? `Kazz様\n\nheroin.digital のエグゼクティブ・ディールルームよりご連絡いたします。\n希望テーマ: ${activeDealLane}\n\n面談・詳細資料開示のご相談を希望します。`
: `Hi Kazz,\n\nReaching out from the heroin.digital Executive Deal Room.\nBriefing Track: ${activeDealLane}\n\nWould like to schedule a direct executive briefing and review the data room.`
);
if (gmailComposeLink) gmailComposeLink.href = `https://mail.google.com/mail/?view=cm&fs=1&to=kazzfortnite%40gmail.com&su=${subj}&body=${body}`;
if (mailtoComposeLink) mailtoComposeLink.href = `mailto:kazzfortnite@gmail.com?subject=${subj}&body=${body}`;
const expGm = document.getElementById('expressGmailLink');
const expMt = document.getElementById('expressMailtoLink');
if (expGm) expGm.href = `https://mail.google.com/mail/?view=cm&fs=1&to=kazzfortnite%40gmail.com&su=${subj}&body=${body}`;
if (expMt) expMt.href = `mailto:kazzfortnite@gmail.com?subject=${subj}&body=${body}`;
}
function switchDealTab(tabId) {
activeDealTab = tabId;
document.querySelectorAll('.dealroom-tab').forEach(b => {
b.classList.toggle('active', b.dataset.dealTab === tabId);
});
document.querySelectorAll('.dealroom-panel').forEach(p => {
p.classList.toggle('active', p.id === 'dealPanel-' + tabId);
});
}
document.querySelectorAll('.dealroom-tab').forEach(btn => {
btn.addEventListener('click', () => switchDealTab(btn.dataset.dealTab));
});
document.querySelectorAll('.dealroom-horizon-btn').forEach(btn => {
btn.addEventListener('click', () => renderDealHorizon(btn.dataset.horizon));
});
document.querySelectorAll('.dealroom-lane-btn').forEach(btn => {
btn.addEventListener('click', () => {
activeDealLane = btn.dataset.lane || 'Seed / Lead Capital';
document.querySelectorAll('.dealroom-lane-btn').forEach(b => b.classList.toggle('active', b === btn));
syncDealMailLinks();
});
});
let simFoundingOn = true;
let simStackMonthly = 0;
function updatePitchSim() {
const rangeEl = document.getElementById('simRevRange');
const mult = rangeEl ? parseFloat(rangeEl.value || '2') : 2;
const foundingCash = simFoundingOn ? 2500 : 0;
const foundingEq = simFoundingOn ? 15.0 : 0.0;
const foundingBonusTickets = simFoundingOn ? 12 : 0;
const stackCash3m = simStackMonthly * 3;
const stackEq = simStackMonthly === 500 ? 5.0 : (simStackMonthly === 250 ? 2.5 : 0.0);
const stackBonusTickets = simStackMonthly === 500 ? 15 : (simStackMonthly === 250 ? 6 : 0);
const totalCash = foundingCash + stackCash3m;
const charterFloor = (totalCash >= 1500) ? 0.25 : 0.0;
const totalEq = foundingEq + stackEq + charterFloor;
const totalBonusTickets = foundingBonusTickets + stackBonusTickets;
const expectedTotalEq = totalEq + (totalBonusTickets * 0.115296 * 1.0);
const r2Monthly = Math.round(250 * mult);
const r2Total6m = r2Monthly * 6;
const isJa = lang === 'ja';
const fBtn = document.getElementById('simFoundingBtn');
if (fBtn) {
fBtn.classList.toggle('active', simFoundingOn);
fBtn.textContent = isJa
? `創業投資 ($2,500 · 15%): ${simFoundingOn ? 'ON' : 'OFF'}`
: `FOUNDING ($2,500 · 15%): ${simFoundingOn ? 'ON' : 'OFF'}`;
}
[0, 250, 500].forEach(val => {
const b = document.getElementById('simStack' + val);
if (b) b.classList.toggle('active', simStackMonthly === val);
});
const multLbl = document.getElementById('simMultLbl');
if (multLbl) multLbl.textContent = (isJa ? 'R2 売上倍率: ' : 'R2 REV MULTIPLE: ') + mult.toFixed(1) + 'x';
const capEl = document.getElementById('simOutCapital');
if (capEl) capEl.textContent = '$' + totalCash.toLocaleString();
const eqEl = document.getElementById('simOutEquity');
if (eqEl) eqEl.textContent = totalEq.toFixed(2) + '%';
const bonusEl = document.getElementById('simOutBonus');
if (bonusEl) {
bonusEl.textContent = isJa
? `+${totalBonusTickets}枚 (期待値 ${expectedTotalEq.toFixed(2)}%)`
: `+${totalBonusTickets} Draws (${expectedTotalEq.toFixed(2)}% EV)`;
}
const r2El = document.getElementById('simOutR2');
activeDealLane = `Direct Allocation ($${totalCash.toLocaleString()} -> ${totalEq.toFixed(2)}% + ${totalBonusTickets} Bonus Flips)`;
if (typeof syncDealMailLinks === 'function') syncDealMailLinks();
if (r2El) r2El.textContent = isJa
? `$${r2Monthly.toLocaleString()}/月 (6ヶ月計 $${r2Total6m.toLocaleString()})`
: `$${r2Monthly.toLocaleString()}/mo ($${r2Total6m.toLocaleString()} total)`;
}
const simFoundingBtn = document.getElementById('simFoundingBtn');
if (simFoundingBtn) {
simFoundingBtn.addEventListener('click', () => {
simFoundingOn = !simFoundingOn;
updatePitchSim();
});
}
[0, 250, 500].forEach(val => {
const b = document.getElementById('simStack' + val);
if (b) {
b.addEventListener('click', () => {
simStackMonthly = val;
updatePitchSim();
});
}
});
const simRevRange = document.getElementById('simRevRange');
if (simRevRange) {
simRevRange.addEventListener('input', updatePitchSim);
}
function syncBoardroomCopy() {
const isJa = lang === 'ja';
const setTxt = (id, jaVal, enVal) => {
const el = document.getElementById(id);
if (el) el.textContent = isJa ? jaVal : enVal;
};
setTxt('dealTopClassification', 'PRIVATE BOARDROOM // 投資家1名様専属ブリーフィング', 'PRIVATE BOARDROOM // RESERVED FOR ONE INVESTOR');
setTxt('dealStatusPill', 'フレンズ＆ファミリー創業初期ラウンド', 'FRIENDS & FAMILY CONVICTION ROUND');
setTxt('briefingTitle', 'プライベート・ボードルーム · 創業初期パートナー案内', 'Private Executive Boardroom · Founding Conviction Round');
setTxt('boardroomHostLabel', 'FROM KAZZ · 創業者からの率直なご案内', 'FROM KAZZ · PERSONAL SIT-DOWN');
setTxt('briefingSub',
'どうぞお掛けください。このボードルームは「あなた1人」のために用意しました。誇張された営業ピッチではなく、アイデア・ビジョン・そして実務家としての私自身に共感してくださる身近な方々（フレンズ＆ファミリー）へ向けた、透明な創業初期ラウンドの条件・現場チーム・実績・ロードマップの全てを正直に共有します。',
'Pull up a chair. This room was built for one person: you. I am seeking internal backing from friends and family who are investing in the idea, the vision, and me as a builder and daily operator, rather than a polished corporate sales pitch. Everything below is transparent, grounded in real numbers, and structured in good faith.'
);
setTxt('dealTab0', '01 · 募集条件', '01 · THE ASK');
setTxt('dealTab1', '02 · チーム実績', '02 · TEAM & OPS');
setTxt('dealTab2', '03 · 実社会応用', '03 · REAL APPS');
setTxt('dealTab3', '04 · 先駆比較', '04 · FOUNDER PATHS');
setTxt('dealTab4', '05 · 計画ゲート', '05 · ROADMAP');
setTxt('dealTab5', '06 · 個別面談', '06 · SIT-DOWN');
setTxt('dealTab6', '07 · 案件解剖', '07 · SNAPSHOTS');
setTxt('pt1Tag', '創業投資家（1回限り） // FOUNDING INVESTOR', 'FOUNDING INVESTOR · ONE-TIME');
setTxt('pt1Desc',
'現在の負債・クレジット残高を整理し、雑音のない健全な財務基盤へ移行するための初期$2,500。100%を財務整理へ直接充当し、私自身が私的消費に1セントも使えない形で厳格に管理します。これにより初期15%の持分を付与します。',
'100% ring-fenced directly toward clearing current debt and credit stack so I can move forward with a clear, focused financial path. I will not be able to spend a single dime of this on discretionary expenses. Earns 15% Founding Investor ownership.'
);
setTxt('pt1Foot', '100% 財務整理に限定充当 · +12枚ボーナス抽選＋永久会員', '100% DEBT CLEAR · +12 BONUS TICKETS + LIFETIME MEMBER');
setTxt('pt2Tag', 'ラウンド1 · 3ヶ月コミット（AI基盤費）', 'ROUND 1 · 3-MONTH COMMITMENT');
setTxt('pt2Desc',
'AI技術スタック（推論モデル・API・計算資源・検証環境）の月額カバー。月$250（3ヶ月計$750）で2.5%、投資家1名あたり上限月$500（3ヶ月計$1,500）で最大5%の持分を取得できます。',
'Funds live AI Technology Stack coverage (models, compute, APIs, harnesses). $250/month yields 2.5%, capped at $500/month per investor for up to 5% equity over the 3-month Round 1 commitment ($750 for 2.5% or $1,500 for 5%).'
);
setTxt('pt2Foot', '上限: 月$500（最大5%持分） · 3ヶ月契約', '+6 TO +15 BONUS TICKETS (SEPARATE 5% INVESTOR POOL)');
setTxt('pt3Tag', 'ラウンド2 · 6ヶ月コミット（売上連動）', 'ROUND 2 · 6-MONTH COMMITMENT');
setTxt('pt3Desc',
'6ヶ月間のコミットが必要となり、同じ2.5%の持分は「初月（Month 1）売上に対する売上成長率」に応じて調整された評価額でのみ取得可能になります。早期参画者のリスクテイクを客観数値で保護する設計です。',
'Requires a 6-month commitment. The same 2.5% tranche is only attainable at an adjusted rate scaled directly by revenue growth compared to Month 1 revenue, rewarding Round 1 conviction objectively.'
);
setTxt('pt3Foot', '算出式: 基準額 ×（現在月商 ÷ 初月月商）', 'RATE = BASE × (CURRENT REV / MONTH 1 REV)');
setTxt('simTitle', '透明シミュレーション // ラウンド1・2 持分＆売上連動試算', 'TRANSPARENT TERMS CALCULATOR // ROUND 1 & ROUND 2 INDEX');
setTxt('simSub', '初期枠・AI基盤枠・初月比の売上倍率を自由に確認できます', 'Adjust allocation & Month-1 revenue growth multiple');
setTxt('simOut1Lbl', '合計コミット額', 'YOUR TOTAL COMMITMENT');
setTxt('simOut2Lbl', '取得持分比率', 'YOUR EQUITY OWNERSHIP');
setTxt('simOut3Lbl', 'R2で2.5%取得時の費用（6ヶ月）', 'ROUND 2 COST FOR 2.5% (6 MO)');
setTxt('dealThesisCard',
'誠実な開示: 本件は保証された金融商品ではなく、アイデア・ビジョン・そして毎日現場で手を動かし続ける創業者自身への信頼に基づく身近な初期参画ラウンドです。資金移動の前に、持分条件・負債整理の領収証明・売上連動基準をすべて書面で明確化します。',
'Good-faith note: This is an internal friends-and-family round built on personal conviction in the vision, the daily discipline, and the builder, not a guaranteed financial product. All equity allocations, ring-fenced debt-clearance receipts, and Round 2 revenue benchmarks are documented transparently in writing before any funds move.'
);
setTxt('brTeam1Tag', 'THE TEAM BEHIND ME // 現場とオンラインの実行体制', 'THE TEAM BEHIND ME // REAL HUMAN EXECUTION');
setTxt('brTeam1Title', 'XP League Orange County スタッフ＆コーチ陣（現地・オンライン）', 'XP League Orange County Staff & Coaches (Local & Online)');
setTxt('brTeam1Body',
'私は1人で空論を描いているのではありません。背後にはXP League Orange Countyの現地スタッフおよびオンライン・コーチ陣という実働チームが控えています。毎週の育成指導、大会運営、選手管理、顧客対応を現場で回しており、私たちが開発するツールやプロセスを即座に実戦検証できる生きた環境がすでに存在します。',
'I am not building in isolation. Behind me is a real team of XP League Orange County staff and coaches operating both locally on-site and online. They run structured coaching, tournament operations, player development, and live client communication every week, giving our software, processes, and databases an immediate real-world proving ground.'
);
setTxt('brTeam2Tag', 'LIVE DAILY PROGRAM // ここ6年間の毎日現場コミットメント', 'LIVE DAILY PROGRAM // 6 YEARS CONTINUOUS PRESENCE');
setTxt('brTeam2Title', '毎日欠かさず現場に立ち続ける責任と継続力', 'Present, Accountable & Engaged Every Single Day');
setTxt('brTeam2Body',
'私たちが動かしているのは、創業者自身が毎日現場に立ち、判断し、関わり続けることを求められるライブ運営プログラムです。この重責をここ6年間にわたり安定して維持してきた実績は、現場の負荷が高まっても逃げず、スタッフと顧客のために仕組みでボトルネックを解消し続ける実行力の証明です。',
'This is a live, daily operational program that requires me to be present, responsive, and actively engaged every single day. Holding this role up consistently for the last 6 years proves operational durability: I show up when things get heavy, deliver for staff and clients, and engineer systems that remove friction from the inside out.'
);
setTxt('brProof1', '毎日運営 (2020〜)', 'DAILY OPS (SINCE 2020)');
setTxt('brProof2', '管理規模 / 累計到達', 'MEMBERS / CLICKS ACCRUED');
setTxt('brProof3', '優勝回数 / 獲得賞金', '1ST WINS / PRIZE EARNED');
setTxt('brProof4', 'B2B·D2C·非営利実績', 'B2B · D2C · NON-PROFIT OPS');
setTxt('brApp1Tag', '01 // ソフトウェア実装', '01 // SOFTWARE SYSTEMS');
setTxt('brApp1Title', '決定論的検証ハーネス＆現場運用ソフトウェア', 'Deterministic AI & Ops Harnesses');
setTxt('brApp1Desc',
'Cockpit・SCCH・KVM隔離環境・CV Guardにより、指導レビュー、日程調整、自動回帰テスト、AIコード検証を決定論的に実行。eスポーツ施設、中小サービス事業者、開発チームへ即座に導入可能です。',
'Cockpit, SCCH, KVM sandboxes, and CV Guard automate session scheduling, coaching review, QA testing, and multi-agent code shipping without silent drift. Ready for deployment across academies, SMB operators, and engineering teams.'
);
setTxt('brApp1Foot', '社内実務で稼働中 · 法人パイロット対応可', 'LIVE IN INTERNAL OPS · READY FOR CLIENT PILOTS');
setTxt('brApp2Tag', '02 // ハードウェア実装 (FPGA · PCB · SILICON)', '02 // HARDWARE (FPGA · PCB · SILICON)');
setTxt('brApp2Title', 'エッジ計測・署名付き制御ハードウェア', 'Edge Telemetry & Signed Control Units');
setTxt('brApp2Desc',
'低遅延キャプチャ端末、署名検証付きファームウェア、小ロット専用PCBをまずOrange Countyの実拠点ステーションで実戦検証し、実需が証明された設計のみを商用トレーニング施設や産業エッジへ展開します。',
'Low-latency local capture nodes, signed inline firmware, and small-batch custom PCBs tested first inside live Orange County venue stations before scaling to commercial training labs and industrial edge environments.'
);
setTxt('brApp2Foot', 'ソフトウェア実需検証後に製造 · 在庫リスクゼロ', 'SOFTWARE-VALIDATED DEMAND FIRST · ZERO BLIND INVENTORY');
setTxt('brApp3Tag', '03 // 運用プロセス実装', '03 // OPERATIONAL PROCESSES');
setTxt('brApp3Title', '再現可能な日次ランブックと品質ゲート', 'Repeatable Daily Runbooks & QA Gates');
setTxt('brApp3Desc',
'現地・オンラインコーチのオンボーディング手順、ブラインド検証、障害の自動テスト化、30/60/90日採算ゲートを標準化。創業者の暗黙知を、訓練された現場リーダー誰もが再現できる運用マニュアルへ変換しています。',
'Standardized local/online coach onboarding, blind-cohort verification, incident-to-test conversion, and 30/60/90-day unit-margin gates that turn founder intuition into a repeatable operating manual any trained lead can execute.'
);
setTxt('brApp3Foot', '6年超の毎日稼働で検証された標準実務手順', 'PROVEN ACROSS 6+ YEARS OF DAILY OPERATIONS');
setTxt('brApp4Tag', '04 // ナレッジベース実装', '04 // KNOWLEDGE BASES');
setTxt('brApp4Title', '構造化プレイブックと組織記憶グラフ', 'Institutional Memory & Playbook Graphs');
setTxt('brApp4Desc',
'指導カリキュラム、現場トラブルシューティング手順、ハードウェア仕様、顧客対応SOPをバージョン管理された知識基盤に統合。新規の現地・オンラインスタッフが数ヶ月ではなく数日で戦力化できます。',
'Structured, versioned knowledge bases capturing coaching curricula, live troubleshooting trees, hardware specs, and client-ops SOPs so new local or online staff ramp in days instead of months without tribal knowledge loss.'
);
setTxt('brApp4Foot', '人間スタッフとAIエージェント双方の共通基盤', 'FEEDS BOTH HUMAN TEAMS & GROUNDED AI AGENTS');
setTxt('brApp5Tag', '05 // データベース＆テレメトリ台帳', '05 // DATABASES & TELEMETRY LEDGERS');
setTxt('brApp5Title', '客観計測と主観評価を分離した構造化データベース', 'Attribution-Separated Performance & Operational Databases');
setTxt('brApp5Desc',
'センサー・試合テレメトリなどの客観データと、コーチの主観評価メモをスキーマレベルで厳密分離。保護者向け成長レポート、監査可能な顧客ROIダッシュボード、高精度な独自AI評価データセットの源泉となります。',
'Clean relational and graph databases that strictly separate objective sensor/match telemetry from subjective human coaching notes. Powers verifiable progression reports for clients, auditable ROI dashboards, and high-signal proprietary datasets for AI evaluation.'
);
setTxt('brApp5Foot', '現場の一次データから生まれる独自のデータ障壁', 'PROPRIETARY DATA MOAT · REAL-WORLD GROUND TRUTH');
setTxt('pcTh1', '企業・創業者', 'VENTURE & FOUNDER');
setTxt('pcTh2', '初期資金と条件', 'DAY-1 CAPITAL & TERMS');
setTxt('pcTh3', '最初の検証現場', 'FIRST PROVING GROUND');
setTxt('pcTh4', '核となる規律', 'CORE DISCIPLINE');
setTxt('pcKazzCap', '負債整理$2,500（15%）＋AI基盤月$250〜$500（2.5%〜5%）。第2ラウンドは初月比売上連動。', '$2,500 ring-fenced debt clear (15%) + $250-$500/mo AI stack (2.5%-5%). Round 2 indexed to revenue.');
setTxt('pcKazzGround', 'XP League OC現地・オンラインチーム、6年間の毎日稼働、$350K+運用実績。', 'XP League OC local & online staff, 6 yrs daily live ops, $350K+ client ops revenue.');
setTxt('pcKazzDisc', 'まず負債をゼロ化し、毎日動く現場実務からソフト・ハード・DBを直接鍛え上げる。', 'Zero-burn debt clearance first; build software, hardware & DBs directly from live daily operations.');
setTxt('pcAppleCap', 'VWバスとHP-65売却で$1,300調達（1976年）。翌年マークラ氏が$250K出資し約1/3取得。', '$1,300 from selling a VW Microbus & HP-65 calculator; then $250K from Mike Markkula (1977) for ~1/3.');
setTxt('pcAppleGround', 'Homebrew Computer Clubと地元店舗Byte ShopからのApple I 50台受注。', 'Homebrew Computer Club & 50 hand-built Apple I boards for a local shop (Byte Shop).');
setTxt('pcAppleDisc', '小さな実コミュニティでハードとソフトの統合価値を実証してから量産へ移行。', 'Tight hardware + software integration proven inside a real local community before mass scale.');
setTxt('pcMetaCap', '創業メンバーが寮のサーバー費を自腹負担。2004年6月にピーター・ティールが$500K出資。', 'Founders paid initial dorm server costs out of pocket; Peter Thiel put in $500K in June 2004.');
setTxt('pcMetaGround', 'ハーバード大学内の毎日利用から始まり、1校ずつ確実に拡張。', 'Live daily campus usage at Harvard before expanding school by school.');
setTxt('pcMetaDisc', '完成された営業資料ではなく、毎日実装し続ける創業者の開発速度とビジョンに賭けた。', 'Early backers bet on the builder’s daily shipping speed and vision long before ad revenue scaled.');
setTxt('pcRampCap', 'Paribus売却後のシード$7M-$8M。2023年の28%ダウンラウンドも乗り越え年商$2B超・評価額$78B（2026年12月）。', '$7M-$8M seed after Paribus exit; even took a 28% down round in 2023 on the way to $2B+ ARR & $78B (Dec 2026).');
setTxt('pcRampGround', 'Paribus/Capital Oneで培った現場の財務・カード実務知識を直接法人支出管理へ応用。', 'Insider credit & finance experience from Paribus / Capital One applied directly to business spend.');
setTxt('pcRampDisc', '誇張よりも財務規律と実益。逆風でも現実的な価格調整を受け入れ実装を止めない。', 'Financial discipline over hype: build systems that save time and money, and keep shipping through pressure.');
setTxt('pp1Tag', '共通点 01 // 実コミュニティが実験室', 'SHARED TRAIT 01 // COMMUNITY-FIRST LAB');
setTxt('pp1Desc', 'Appleが地元クラブから始めたように、KazzもOrange Countyの現場と毎日稼働する実運営の中で全システムを検証しています。', 'Like Apple starting inside the Homebrew Computer Club, Kazz tests every harness, database, and edge unit inside a real Orange County community and live daily operation first.');
setTxt('pp2Tag', '共通点 02 // 資料より「創る人」への信頼', 'SHARED TRAIT 02 // BUILDER OVER DECK');
setTxt('pp2Desc', '初期AppleやFacebookの支援者は完成品を買ったのではなく、毎日現場で手を動かしやり抜く創業者の執念と実行力に投資しました。', 'Early Facebook and Apple angels did not buy a finished conglomerate; they backed an obsessed builder who shipped daily and owned the product end to end.');
setTxt('pp3Tag', '共通点 03 // 資本と数字への誠実さ', 'SHARED TRAIT 03 // CAPITAL HONESTY');
setTxt('pp3Desc', 'Rampが徹底した財務規律を貫いたように、Kazzも初期$2,500を負債整理に100%限定し、第2ラウンドは売上実績に完全連動させています。', 'Like Ramp’s focus on real unit economics and honest repricing, Kazz ring-fences 100% of the $2,500 founding ask to debt clearance and ties Round 2 strictly to revenue growth.');
setTxt('dealH3mSub', '財務整理とAIスタック本格稼働', 'Debt-Free Focus & AI Stack Live');
setTxt('dealH6mSub', '売上連動R2と有償パイロット拡張', 'Revenue-Indexed Expansion & Pilots');
setTxt('dealH1ySub', '複数産業への本格展開準備', 'Multi-Vertical Institutional Readiness');
setTxt('dealLanePrompt', '個別シットダウンの議題を選択 // SELECT YOUR 1-ON-1 AGENDA', 'SELECT YOUR 1-ON-1 SIT-DOWN AGENDA');
setTxt('brLane1', '01 · 創業投資家枠（$2,500 · 15%持分）', '01 · FOUNDING INVESTOR ($2,500 · 15%)');
setTxt('brLane2', '02 · ラウンド1 AI基盤枠（月$250-$500 · 3ヶ月）', '02 · ROUND 1 AI STACK ($250-$500/MO · 3 MO)');
setTxt('brLane3', '03 · 現場運営＆XPLOCチーム視察', '03 · LIVE OPS & XPLOC TEAM WALKTHROUGH');
setTxt('brLane4', '04 · ラウンド2（6ヶ月）＆個別資料開示', '04 · ROUND 2 (6 MO) & DATA ROOM');
setTxt('dealFooterLeft', 'PRIVATE 1-ON-1 BOARDROOM · KAZZ // HEROIN.DIGITAL', 'PRIVATE 1-ON-1 BOARDROOM · KAZZ // HEROIN.DIGITAL');
setTxt('dealFooterRight', '書面契約・負債整理領収開示・現場視察を標準提供', 'WRITTEN TERMS, DEBT-CLEARANCE RECEIPTS & LIVE OPS WALKTHROUGH INCLUDED');
updatePitchSim();
}
window.PARTNER_LOGOS_TEMPLATE_HTML = '\n        <div class="worked-with-box">\n          <div class="flex items-center justify-between flex-wrap gap-2">\n            <span class="mono text-[9px] tracking-[0.16em]" style="color: #F8C471;">PREVIOUSLY WORKED WITH // BRAND, LEAGUE &amp; PLATFORM PEDIGREE (IN PRODUCTION SINCE 2020)</span>\n            <span class="mono text-[8.5px]" style="color: #7EFFDF;">1,000,000+ DISCORD MEMBERS · 1,000,000,000+ CLICKS · B2B / B2C / NON-PROFIT</span>\n          </div>\n          <div class="worked-logos-grid">\n            <!-- 1. Red Bull Gaming -->\n            <div class="brand-logo-card" title="Red Bull Gaming">\n              <svg width="68" height="28" viewBox="0 0 136 56" fill="none" aria-hidden="true">\n                <circle cx="68" cy="28" r="14" fill="#FACC15" fill-opacity="0.92"/>\n                <path d="M20 35C28 24 41 21 56 26L63 29L53 34C41 34 29 37 20 35Z" fill="#EF4444"/>\n                <path d="M55 24L64 19L60 27Z" fill="#FCA5A5"/>\n                <path d="M116 35C108 24 95 21 80 26L73 29L83 34C95 34 107 37 116 35Z" fill="#EF4444"/>\n                <path d="M81 24L72 19L76 27Z" fill="#FCA5A5"/>\n              </svg>\n              <div class="brand-logo-name">RED BULL GAMING</div>\n              <div class="brand-logo-sub">Esports &amp; Events</div>\n            </div>\n            <!-- 2. Norton Gaming -->\n            <div class="brand-logo-card" title="Norton Gaming">\n              <svg width="68" height="28" viewBox="0 0 136 56" fill="none" aria-hidden="true">\n                <circle cx="68" cy="28" r="17" stroke="#FBBF24" stroke-width="4.2" fill="rgba(251,191,36,0.10)"/>\n                <path d="M58 28.5L65.5 36L81 19.5" stroke="#FDE047" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>\n              </svg>\n              <div class="brand-logo-name">NORTON GAMING</div>\n              <div class="brand-logo-sub">Cyber &amp; Gaming</div>\n            </div>\n            <!-- 3. RESPAWN -->\n            <div class="brand-logo-card" title="RESPAWN">\n              <svg width="68" height="28" viewBox="0 0 136 56" fill="none" aria-hidden="true">\n                <polygon points="68,7 92,20 84,47 52,47 44,20" fill="rgba(239,68,68,0.15)" stroke="#F87171" stroke-width="2.6"/>\n                <path d="M57 39V17H72C77 17 80 20 80 24.5C80 28.5 77 31 72.5 31.5L81 39H73.5L66 32H63V39H57Z" fill="#F8FAFC"/>\n              </svg>\n              <div class="brand-logo-name">RESPAWN</div>\n              <div class="brand-logo-sub">Performance Gear</div>\n            </div>\n            <!-- 4. USA Games Orlando 2022 -->\n            <div class="brand-logo-card" title="2022 Special Olympics USA Games Orlando">\n              <svg width="68" height="28" viewBox="0 0 136 56" fill="none" aria-hidden="true">\n                <path d="M46 39C54 25 65 18 90 15" stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round"/>\n                <path d="M50 44C61 32 73 27 94 25" stroke="#F43F5E" stroke-width="3.6" stroke-linecap="round"/>\n                <polygon points="68,9 71,17 80,17 73,22 75.5,30 68,25 60.5,30 63,22 56,17 65,17" fill="#F8C471"/>\n              </svg>\n              <div class="brand-logo-name">USA GAMES 2022</div>\n              <div class="brand-logo-sub">Orlando National Stage</div>\n            </div>\n            <!-- 5. Npay (Korea) -->\n            <div class="brand-logo-card" title="Npay (Naver Pay Korea)">\n              <svg width="68" height="28" viewBox="0 0 136 56" fill="none" aria-hidden="true">\n                <rect x="34" y="10" width="68" height="36" rx="9" fill="rgba(3,199,90,0.18)" stroke="#03C75A" stroke-width="2.6"/>\n                <path d="M47 37V19H53.5L62.5 30.5V19H68.5V37H62L53 25.5V37H47Z" fill="#03C75A"/>\n                <text x="74" y="33" fill="#E2E8F0" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="13">pay</text>\n              </svg>\n              <div class="brand-logo-name">NPAY (KOREA)</div>\n              <div class="brand-logo-sub">Cross-Border Fintech</div>\n            </div>\n            <!-- 6. COPE (Coalition of Parents in Esports) -->\n            <div class="brand-logo-card" title="COPE - Coalition of Parents in Esports">\n              <svg width="68" height="28" viewBox="0 0 136 56" fill="none" aria-hidden="true">\n                <path d="M68 9L88 17V29C88 40 79.5 47.5 68 51C56.5 47.5 48 40 48 29V17L68 9Z" fill="rgba(167,139,250,0.16)" stroke="#C4B5FD" stroke-width="2.6"/>\n                <path d="M68 38C68 38 57 31.5 57 24.5C57 21.2 59.6 19 62.6 19C65 19 66.9 20.4 68 22.2C69.1 20.4 71 19 73.4 19C76.4 19 79 21.2 79 24.5C79 31.5 68 38 68 38Z" fill="#5EFCE8"/>\n              </svg>\n              <div class="brand-logo-name">COPE</div>\n              <div class="brand-logo-sub">Parents in Esports</div>\n            </div>\n          </div>\n        </div>\n';
let lastCosmosFormulaSlot = -1;
let lastCosmosLang = '';
function updateCosmosFormulaTelemetry(progress, timeSec) {
const slot = Math.min(3, Math.floor(progress * 4));
const iterBadge = document.getElementById('cfIterBadge');
if (iterBadge) {
const localP = (progress * 4) - slot;
if (localP < 0.22) {
const iterN = Math.max(1, Math.floor(localP * 45) * 4);
const expN = Math.min(12, 3 + Math.floor(localP * 42));
setTextIfChanged(iterBadge, `SOLVING · ITER ${iterN} · 10⁻${expN}`);
} else {
setTextIfChanged(iterBadge, (lang === 'ja' ? '収束完了 · 誤差 10⁻¹²' : 'CONVERGED · 10⁻¹²'));
}
}
if (slot === lastCosmosFormulaSlot && lang === lastCosmosLang) return;
lastCosmosFormulaSlot = slot;
lastCosmosLang = lang;
const item = COSMOS_AI_FORMULAS[slot];
const stEl = document.getElementById('cfStageLabel');
const eqEl = document.getElementById('cfEquation');
const fcEl = document.getElementById('cfDiscovery');
if (stEl) stEl.textContent = lang === 'ja' ? item.stageJa : item.stageEn;
if (eqEl) eqEl.textContent = item.eq;
if (fcEl) fcEl.textContent = lang === 'ja' ? item.factJa : item.factEn;
}
let activeSnapFilter = 'all';
let activeSnapshotId = 'ai-factory';
function renderInvestorSnapshots() {
const listEl = document.getElementById('snapIndexList');
const detailEl = document.getElementById('snapDetailCard');
if (!listEl || !detailEl) return;
const isJa = lang === 'ja';
const filtered = INVESTOR_PROJECT_SNAPSHOTS.filter(s => activeSnapFilter === 'all' || s.cat === activeSnapFilter);
if (!filtered.some(s => s.id === activeSnapshotId) && filtered.length) {
activeSnapshotId = filtered[0].id;
}
listEl.innerHTML = filtered.map(s =>
`<button type="button" class="snap-index-item${s.id === activeSnapshotId ? ' active' : ''}" data-sid="${s.id}">` +
`<div class="mono text-[8.5px] tracking-[0.12em]" style="color:${s.id === activeSnapshotId ? '#F8C471' : '#7EFFDF'};">${escapeHtmlSafe(s.code)}</div>` +
`<div class="text-[11.5px] font-semibold mt-0.5" style="line-height:1.3;">${escapeHtmlSafe(isJa ? s.titleJa : s.titleEn)}</div>` +
`</button>`
).join('');
listEl.querySelectorAll('.snap-index-item').forEach(btn => {
btn.addEventListener('click', () => {
activeSnapshotId = btn.getAttribute('data-sid');
renderInvestorSnapshots();
});
});
const cur = INVESTOR_PROJECT_SNAPSHOTS.find(s => s.id === activeSnapshotId) || INVESTOR_PROJECT_SNAPSHOTS[0];
const kpiHtml = cur.kpis.map(k => `<span class="ex-kpi-pill">${escapeHtmlSafe(k)}</span>`).join('');
detailEl.innerHTML =
`<div class="flex items-center justify-between flex-wrap gap-2">` +
`<span class="mono text-[9px] tracking-[0.15em]" style="color:#F8C471;">${escapeHtmlSafe(cur.code)}</span>` +
`<span class="mono text-[8.5px]" style="color:#7EFFDF;">${escapeHtmlSafe(cur.status)}</span>` +
`</div>` +
`<h3 class="mincho text-[17px] sm:text-[19px] mt-1" style="color:#F8FAFC; line-height:1.3;">${escapeHtmlSafe(isJa ? cur.titleJa : cur.titleEn)}</h3>` +
`<div class="ex-kpi-strip" style="margin-top:8px;">${kpiHtml}</div>` +
`<div class="snap-pillars-grid">` +
`<div class="snap-pillar-box">` +
`<div class="mono text-[8.5px] tracking-[0.14em]" style="color:#F8C471;">${isJa ? '01 // プロジェクトの本質' : '01 // WHAT IT WAS REALLY ABOUT'}</div>` +
`<p class="text-[11.3px] leading-[1.58] mt-1.5" style="color:rgba(241,245,249,0.9);">${escapeHtmlSafe(isJa ? cur.aboutJa : cur.aboutEn)}</p>` +
`</div>` +
`<div class="snap-pillar-box">` +
`<div class="mono text-[8.5px] tracking-[0.14em]" style="color:#7EFFDF;">${isJa ? '02 // 実装・技術アプローチ' : '02 // HOW IT WAS ENGINEERED'}</div>` +
`<p class="text-[11.3px] leading-[1.58] mt-1.5" style="color:rgba(241,245,249,0.9);">${escapeHtmlSafe(isJa ? cur.howJa : cur.howEn)}</p>` +
`</div>` +
`<div class="snap-pillar-box">` +
`<div class="mono text-[8.5px] tracking-[0.14em]" style="color:#C4B5FD;">${isJa ? '03 // 投資家への意味・参入障壁' : '03 // WHY IT COMPOUNDS FOR INVESTORS'}</div>` +
`<p class="text-[11.3px] leading-[1.58] mt-1.5" style="color:rgba(241,245,249,0.9);">${isJa ? '単発の外注デモではなく、毎日の現場実務とデータの上で鍛えられた自社資産であるため、次の事業車線へほぼゼロ限界費用で転用できる。' : 'Built and battle-tested inside live daily operations rather than outsourced demo theater, allowing its core modules to port into adjacent verticals at near-zero marginal spin-up cost.'}</p>` +
`</div>` +
`</div>` +
`<div class="snap-arch-bar">${escapeHtmlSafe(isJa ? cur.setupJa : cur.setupEn)}</div>`;
}
document.querySelectorAll('.snap-filter-btn').forEach(btn => {
btn.addEventListener('click', () => {
activeSnapFilter = btn.getAttribute('data-sfilter') || 'all';
document.querySelectorAll('.snap-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
renderInvestorSnapshots();
});
});
const openSnapFromOvBtn = document.getElementById('openSnapshotsFromOverview');
if (openSnapFromOvBtn) {
openSnapFromOvBtn.addEventListener('click', () => {
switchDealTab('snapshots');
renderInvestorSnapshots();
});
}
window.openInvestorProjectSnapshot = function(rawSnapId, ev) {
const resolved = SNAPSHOT_ALIASES[rawSnapId] || rawSnapId || 'ai-factory';
activeSnapFilter = 'all';
document.querySelectorAll('.snap-filter-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-sfilter') === 'all'));
activeSnapshotId = resolved;
openBriefing(ev);
switchDealTab('snapshots');
renderInvestorSnapshots();
};
function openBriefing(e) {
if (e && e.isTrusted === false) return;
if (window.top !== window.self) {
showUnlockToast('Security block: Financial & investment views cannot be opened inside third-party iframes.');
return;
}
briefingOpen = true;
try { syncBoardroomCopy(); } catch (err) { console.warn('syncBoardroomCopy:', err); }
try { renderDealHorizon(activeDealHorizon); } catch (err) { console.warn('renderDealHorizon:', err); }
try { renderInvestorSnapshots(); } catch (err) { console.warn('renderInvestorSnapshots:', err); }
try { syncDealMailLinks(); } catch (err) { console.warn('syncDealMailLinks:', err); }
if (briefingBackdrop) briefingBackdrop.classList.add('open');
}
function closeBriefing() {
briefingOpen = false;
briefingBackdrop.classList.remove('open');
}
briefingBtn.addEventListener('click', openBriefing);
briefingCloseBtn.addEventListener('click', closeBriefing);
briefingBackdrop.addEventListener('click', e => { if (e.target === briefingBackdrop) closeBriefing(); });
window.addEventListener('keydown', e => {
if (e.key === 'Escape' && briefingOpen) closeBriefing();
});
function isConfiguredSafePayUrl(rawUrl) {
if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.indexOf('YOUR_') !== -1) return false;
try {
const u = new URL(rawUrl);
return u.protocol === 'https:' && ALLOWED_PAY_HOSTS.has(u.hostname.toLowerCase());
} catch (_) {
return false;
}
}
function bindSafePaymentLink(id, rawUrl, labelName, customToastId) {
const el = document.getElementById(id);
if (!el) return;
if (isConfiguredSafePayUrl(rawUrl)) {
el.href = rawUrl;
} else {
el.href = '#rail-pending-setup';
el.removeAttribute('target');
el.addEventListener('click', e => {
e.preventDefault();
const tId = customToastId || (id === 'memberStripeSubLink' ? 'memberActionToast' : 'donateCopyToast');
const toast = document.getElementById(tId) || document.getElementById('donateCopyToast');
try { if (navigator.clipboard) navigator.clipboard.writeText('kazzfortnite@gmail.com'); } catch (_) {}
if (toast) {
toast.textContent = (lang === 'ja')
? `${labelName} の直接決済枠は現在個別案内中です。kazzfortnite@gmail.com をコピーしました（メールまたは3/9 Founder達成で即時発行）。`
: `${labelName} checkout is currently issued directly; copied kazzfortnite@gmail.com to clipboard (or unlock automatically at 3/9 Founder System).`;
}
});
}
}
bindSafePaymentLink('emeraldStripeLink', PAYMENT_CONFIG.emeraldStripeUrl, 'Stripe $10 Emerald Link');
bindSafePaymentLink('emeraldKofiLink', PAYMENT_CONFIG.emeraldKofiUrl, 'Ko-fi Checkout');
bindSafePaymentLink('donateCashApp', PAYMENT_CONFIG.cashAppUrl, 'CashApp');
bindSafePaymentLink('donateVenmo', PAYMENT_CONFIG.venmoUrl, 'Venmo');
bindSafePaymentLink('donateGoFundMe', PAYMENT_CONFIG.goFundMeUrl, 'GoFundMe');
bindSafePaymentLink('donateKofi', PAYMENT_CONFIG.kofiTipUrl, 'Ko-fi');
bindSafePaymentLink('donatePayPal', PAYMENT_CONFIG.paypalUrl, 'PayPal');
bindSafePaymentLink('memberStripeSubLink', PAYMENT_CONFIG.memberStripeSubUrl, '$4.99/mo Sovereign Membership');
const VAULT_STORAGE_KEY = 'heroin_ticket_vault_v1';
const PENDING_ROLL_KEY = 'heroin_pending_roll_v1';
const MEMBER_STORAGE_KEY = 'heroin_member_pass_v1';
const FORUM_REPLIES_KEY = 'heroin_forum_replies_v1';
function loadVaultState() {
try {
const raw = localStorage.getItem(VAULT_STORAGE_KEY);
if (raw && raw.length <= 32768) {
const p = JSON.parse(raw);
if (p && typeof p === 'object') {
return {
pityCount: Math.max(0, Math.min(9, parseInt(p.pityCount || 0, 10) || 0)),
focusBonusDraw: Boolean(p.focusBonusDraw),
chartersEarned: Math.max(0, Math.min(20, parseInt(p.chartersEarned || 0, 10) || 0)),
history: Array.isArray(p.history) ? p.history.slice(0, 40) : []
};
}
}
} catch (_) {}
return { pityCount: 0, focusBonusDraw: false, chartersEarned: 0, history: [] };
}
function saveVaultState(st) {
try { localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
}
function loadMemberPass() {
try {
const raw = localStorage.getItem(MEMBER_STORAGE_KEY);
if (raw && raw.length <= 4096) {
const m = JSON.parse(raw);
if (m && m.active && typeof m.handle === 'string') return m;
}
} catch (_) {}
return { active: false, handle: '', citizenId: '', source: '' };
}
function saveMemberPass(m) {
try { localStorage.setItem(MEMBER_STORAGE_KEY, JSON.stringify(m)); } catch (_) {}
}
var vaultState = loadVaultState();
var memberPass = loadMemberPass();
function grantMemberPass(handleStr, sourceLabel) {
const cleanHandle = (handleStr || memberPass.handle || 'Sovereign Builder').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 28) || 'Sovereign Builder';
const cid = memberPass.citizenId || ('#' + String(18 + (parseInt(fnv1aHex(cleanHandle).slice(0, 4), 16) % 880)).padStart(3, '0'));
memberPass = { active: true, handle: cleanHandle, citizenId: cid, source: sourceLabel || 'PAID_499', since: '2026-12' };
saveMemberPass(memberPass);
syncMemberUI();
}
function renderFounderSystemUI() {
const fp = vaultState.pityCount;
const hudFlLbl = document.getElementById('arenaTriggerLbl');
if (hudFlLbl) {
const isMob = window.innerWidth <= 680;
hudFlLbl.textContent = isMob
? (lang === 'ja' ? `挑戦 ${fp}/9` : `FLIP ${fp}/9`)
: (lang === 'ja' ? `カード挑戦 · ${fp}/9 保証` : `FLIP · ${fp}/9 FOUNDER`);
}
for (let i = 1; i <= 9; i++) {
const c = document.getElementById('fpCell' + i);
if (c) c.classList.toggle('filled', i <= fp);
}
const tEl = document.getElementById('founderSysTitle');
const nEl = document.getElementById('founderSysNext');
if (tEl) {
tEl.textContent = `THE FOUNDER SYSTEM // GUARANTEED FAIRNESS PROGRESS: ${fp} / 9` +
(vaultState.chartersEarned > 0 ? ` · CHARTERS EARNED: ${vaultState.chartersEarned}` : '');
}
if (nEl) {
if (vaultState.focusBonusDraw) {
nEl.textContent = 'FOUNDER FOCUS ACTIVE: +1 EXTRA CARD ON YOUR NEXT FLIP!';
} else if (fp < 3) {
nEl.textContent = `NEXT GUARANTEE IN ${3 - fp} MISS(ES): FREE 1-MO MEMBERSHIP`;
} else if (fp < 6) {
nEl.textContent = `NEXT GUARANTEE IN ${6 - fp} MISS(ES): +1 BONUS CARD DRAW`;
} else {
nEl.textContent = `HARD GUARANTEE IN ${9 - fp} MISS(ES): 0.25% FOUNDER CHARTER`;
}
}
const listEl = document.getElementById('ticketVaultList');
if (listEl) {
if (!vaultState.history.length) {
listEl.innerHTML = '<div class="vault-entry">No verified single-roll draws recorded on this device yet. Free Demo flips are not logged as claims.</div>';
} else {
listEl.innerHTML = vaultState.history.map(h =>
`<div class="vault-entry">[${escapeHtmlSafe(h.ts)}] ${escapeHtmlSafe(h.code)} · ${escapeHtmlSafe(h.tier)} · ${escapeHtmlSafe(h.outcome)} · FP:${escapeHtmlSafe(String(h.fpAfter))}/9 · SEAL:${escapeHtmlSafe(h.seal)}</div>`
).join('');
}
}
}
function savePendingRoll(obj) {
try { localStorage.setItem(PENDING_ROLL_KEY, JSON.stringify(obj)); } catch (_) {}
}
function clearPendingRoll() {
try { localStorage.removeItem(PENDING_ROLL_KEY); } catch (_) {}
}
function loadPendingRoll() {
try {
const raw = localStorage.getItem(PENDING_ROLL_KEY);
if (raw && raw.length <= 8192) return JSON.parse(raw);
} catch (_) {}
return null;
}
let activeDispatchIdx = 0;
const dispatchBackdrop = document.getElementById('dispatchBackdrop');
const dispatchTrigger = document.getElementById('dispatchTrigger');
const dispatchCloseBtn = document.getElementById('dispatchCloseBtn');
function loadForumRepliesMap() {
try {
const raw = localStorage.getItem(FORUM_REPLIES_KEY);
if (raw && raw.length <= 32768) {
const obj = JSON.parse(raw);
if (obj && typeof obj === 'object') return obj;
}
} catch (_) {}
return {};
}
function saveForumRepliesMap(mapObj) {
try { localStorage.setItem(FORUM_REPLIES_KEY, JSON.stringify(mapObj)); } catch (_) {}
}
function syncMemberUI() {
const hdrBadge = document.getElementById('memberHeaderBadge');
const accessEl = document.getElementById('forumAccessStatus');
const prevHandle = document.getElementById('previewMemberHandle');
const prevCrest = document.getElementById('previewCrestBadge');
if (memberPass.active) {
if (hdrBadge) hdrBadge.textContent = `VERIFIED MEMBER · CITIZEN ${memberPass.citizenId}`;
if (accessEl) accessEl.textContent = `ACTIVE MEMBER (${memberPass.citizenId}) · REPLY RIGHTS UNLOCKED`;
if (prevHandle) prevHandle.textContent = memberPass.handle;
if (prevCrest) prevCrest.textContent = `CITIZEN ${memberPass.citizenId} · VERIFIED`;
} else {
if (hdrBadge) hdrBadge.textContent = lang === 'ja' ? '一般公開閲覧 · 無料アクセス' : 'PUBLIC READER · FREE ACCESS';
if (accessEl) accessEl.textContent = lang === 'ja' ? '閲覧専用 · 返信は月額$4.99会員（または3/9保証）で解放' : 'READ-ONLY · BECOME A MEMBER ($4.99/MO) TO REPLY';
if (prevHandle) prevHandle.textContent = lang === 'ja' ? '未登録ビジター' : 'UNREGISTERED VISITOR';
}
}
function syncManifestoCopy(isJa) {
const setM = (id, ja, en) => { const el = document.getElementById(id); if (el) el.textContent = isJa ? ja : en; };
setM('dispatchModalTitle', '創業者檄文（マニフェスト）と論考・市民評議会', 'The Rostra · Founder Manifesto, Dispatches & Citizen Council');
setM('dispatchModalSub',
'創業者からあなたへ、仲介者を挟まず直接届ける言葉。檄文と全論考はどなたでも無料で読めます。返信と議論への参加は市民評議会メンバー（月額$4.99、またはFounder System 3/9達成）に開かれています。',
'Spoken directly from the founder to you, with zero intermediaries. The Manifesto and all Field Dispatches are free for everyone to read; Citizen Council members ($4.99/mo or unlocked at 3/9 Founder System) hold reply rights and permanent crests.'
);
setM('dispTabManifesto', 'I · 創業者檄文', 'I · THE MANIFESTO');
setM('dispTab0', 'II · 現場論考と討論', 'II · DISPATCHES & FORUM');
setM('dispTab1', 'III · 市民評議会 ($4.99)', 'III · CITIZEN COUNCIL ($4.99)');
setM('mfEpigraph',
'「真実を持つ1人は、それだけで多数派である。そして2000年前にキケロが記した通り、夜空の星を見上げるのは素晴らしい喜びだが、信頼する友と並んで見上げる星は何倍も美しい。」',
'“One person plus the truth is a majority. And as Cicero wrote two thousand years ago: it is a great joy to look up at the stars tonight, and infinitely better to look at them beside friends you trust.”'
);
setM('mf1Num', '第一条 // テンプレート開発を超えて', 'ARTICLE I // BEYOND TEMPLATE SOFTWARE');
setM('mf1Title', '使い捨てのテンプレートより、現場で機能する実装を選ぶ。', 'Real craft outlasts interchangeable templates.');
setM('mf1Body',
'2026年のソフトウェア公開ページを見渡せば、数秒で同じ型だと分かる。使い回されたプロンプトUI、借り物のデモ映像、代筆された宣伝文、そして1人の顧客も支える前に過大な評価額を掲げるスライドばかりだ。汎用テンプレートの後ろに隠れる姿勢は、中身の実装に対する責任感の薄さをそのまま映し出す。表面的な演出は外注できても、設計判断の質、毎日の運用継続力、そして不都合な数字も正確に開示する誠実さだけは偽装できない。',
'Open almost any software launch page in 2026 and the pattern is immediate: recycled prompt templates, borrowed demo reels, ghostwritten announcements, and pre-revenue slide decks quoting eight-figure valuations before serving a single real customer. Hiding behind interchangeable templates signals a lack of conviction in the underlying work. Polish is easy to rent online, but sound judgment, daily operational follow-through, and plain honesty under pressure cannot be faked.'
);
setM('mf2Num', '第二条 // 主役は現場の人間、システムは裏方', 'ARTICLE II // PEOPLE FIRST, SYSTEMS IN THE BACK');
setM('mf2Title', 'テクノロジーは裏方に徹するべきだ。', 'Keep technology in the background where it belongs.');
setM('mf2Body',
'テック業界の多くは人間をボトルネック扱いし、ソフトウェアを主役に据えたがる。実際の現場ではその関係は逆だ。優れた道具は裏方で静かに安定稼働し、反復的な日程調整、回帰テスト、テレメトリ解析を引き受けることで、現場の人間が判断と対話に集中できるようにする。私たちのAI検証ハーネス、ハードウェア計測、分離データベースは、コーチ・開発者・保護者が壊れた管理表と格闘する時間をなくし、目の前の相手に100%の注意を注ぐために存在する。',
'Too much of the tech industry treats people as the bottleneck and software as the centerpiece. In real operations, that relationship runs the other way around. Dependable tools stay quiet and predictable in the background, handling repetitive scheduling, regression checks, and telemetry parsing so the operator in the room can focus on high-judgment work. Our AI verification harnesses, hardware telemetry, and databases exist so coaches, engineers, and families get undivided human attention rather than someone fighting broken spreadsheets.'
);
setM('mf3Num', '第三条 // 毎日の現場から直接構築する', 'ARTICLE III // BUILT ON THE OPERATING FLOOR');
setM('mf3Title', '6年超の毎日稼働は、千本のプレスリリースに勝る。', 'Six-plus years of daily execution beat a thousand press releases.');
setM('mf3Body',
'大手企業には潤沢な広告予算や広報体制がある。私たちの強みは現場運用の継続性だ。2020年以来、私はXP League Orange County、大会運営統括、クラウド遠隔放送スタジオ、ライブeスポーツ制作の現地・オンラインスタッフやコーチ陣と共に毎日現場に立ち、選手・家族・協業ブランドと直接向き合ってきた。6年超の「毎日」だけは後から買えない。私たちが開発するすべてのシステムは、机上の仮説ではなく、その現場の具体的なボトルネックを解消する中から生まれている。',
'Larger incumbents carry bigger marketing budgets and agency retainers. Our advantage is operational continuity. Since 2020, I have worked on the floor every day alongside our local and online XP League Orange County, Tournament Administration, Remote Broadcasting Studio, and Live Esports Production staff and coaches, serving real families, players, and partner brands. Nobody can shortcut six-plus years of showing up daily. Every system we ship grew out of solving concrete bottlenecks inside live operations.'
);
setM('mf4Num', '第四条 // 透明な条件、すべての領収証跡', 'ARTICLE IV // TRANSPARENT TERMS, DOCUMENTED RECEIPTS');
setM('mf4Title', '一つの統合された実績を、仲介なしで直接共有する。', 'One integrated body of work, shared directly with you.');
setM('mf4Body',
'青少年育成、全米規模の大会自動化、決定論的ソフトウェア検証、独自エッジハードウェア、そして領収証跡を開示する$2,500の負債整理枠がなぜ一つの事業体にあるのかと聞かれることがある。すべて同じ運用原則に基づいているからだ。数字をありのままに示し、外部へ広げる前に毎日の実務で検証し、初日から支援者と利害を一致させる。誇張も企業フィルターも挟まず、事実と設計をそのまま提示している。',
'People sometimes ask how youth mentorship, nationwide tournament operations, deterministic software verification, custom edge hardware, and a ring-fenced $2,500 debt-clearance allocation (with documented receipts) belong under one roof. They share one operating discipline: state the exact numbers plainly, test every tool in real daily use before scaling it, and align incentives cleanly with early backers from day one.'
);
}
function renderDispatchView() {
const isJa = (lang === 'ja');
syncManifestoCopy(isJa);
const listWrap = document.getElementById('dispatchPostList');
if (listWrap) {
listWrap.innerHTML = DISPATCH_POSTS.map((p, idx) =>
`<button type="button" class="dispatch-item-btn${idx === activeDispatchIdx ? ' active' : ''}" data-pidx="${idx}">` +
`<div class="mono text-[8.5px] tracking-[0.14em]" style="color:#7DD3FC;">${escapeHtmlSafe(isJa ? p.metaJa : p.metaEn)}</div>` +
`<div class="text-[12px] font-semibold mt-1" style="color:#F8FAFC; line-height:1.4;">${escapeHtmlSafe(isJa ? p.titleJa : p.titleEn)}</div>` +
`</button>`
).join('');
listWrap.querySelectorAll('.dispatch-item-btn').forEach(btn => {
btn.addEventListener('click', () => {
activeDispatchIdx = parseInt(btn.dataset.pidx || '0', 10) || 0;
renderDispatchView();
});
});
}
const post = DISPATCH_POSTS[activeDispatchIdx] || DISPATCH_POSTS[0];
const mEl = document.getElementById('dispActiveMeta');
const dEl = document.getElementById('dispActiveDate');
const tEl = document.getElementById('dispActiveTitle');
const bEl = document.getElementById('dispActiveBody');
if (mEl) mEl.textContent = isJa ? post.metaJa : post.metaEn;
if (dEl) dEl.textContent = post.date;
if (tEl) tEl.textContent = isJa ? post.titleJa : post.titleEn;
const paras = isJa ? post.paragraphsJa : post.paragraphsEn;
if (bEl) bEl.innerHTML = paras.map(txt => `<p>${escapeHtmlSafe(txt)}</p>`).join('');
const repliesMap = loadForumRepliesMap();
const custom = Array.isArray(repliesMap[post.id]) ? repliesMap[post.id] : [];
const combined = post.seedComments.concat(custom);
const cList = document.getElementById('forumCommentsList');
if (cList) {
cList.innerHTML = combined.map(c =>
`<div class="forum-comment">` +
`<div class="flex items-center justify-between flex-wrap gap-2">` +
`<span class="text-[11.5px] font-semibold" style="color:#F8FAFC;">${escapeHtmlSafe(c.handle)}</span>` +
`<span class="member-crest-pill${c.founder ? ' founder-crest' : ''}">${escapeHtmlSafe(c.crest)}</span>` +
`</div>` +
`<p class="text-[11.8px] leading-[1.58] mt-1.5" style="color:rgba(226,232,240,0.88);">${escapeHtmlSafe(c.body)}</p>` +
`</div>`
).join('');
}
syncMemberUI();
}
function switchDispatchTab(tabId) {
document.querySelectorAll('[data-disp-tab]').forEach(b => b.classList.toggle('active', b.dataset.dispTab === tabId));
['manifesto', 'posts', 'membership'].forEach(k => {
const p = document.getElementById('dispPanel-' + k);
if (p) p.classList.toggle('active', k === tabId);
});
}
document.querySelectorAll('[data-disp-tab]').forEach(b => b.addEventListener('click', () => switchDispatchTab(b.dataset.dispTab)));
function openDispatch(tabId) {
dispatchOpen = true;
try { if (tabId) switchDispatchTab(tabId); } catch (err) { console.warn('switchDispatchTab:', err); }
try { renderDispatchView(); } catch (err) { console.warn('renderDispatchView:', err); }
if (dispatchBackdrop) dispatchBackdrop.classList.add('open');
}
function closeDispatch() {
dispatchOpen = false;
if (dispatchBackdrop) dispatchBackdrop.classList.remove('open');
}
const manifestoTrigger = document.getElementById('manifestoTrigger');
if (manifestoTrigger) manifestoTrigger.addEventListener('click', () => openDispatch('manifesto'));
if (dispatchTrigger) dispatchTrigger.addEventListener('click', () => openDispatch('posts'));
const mfReadDispatchesBtn = document.getElementById('mfReadDispatchesBtn');
if (mfReadDispatchesBtn) mfReadDispatchesBtn.addEventListener('click', () => switchDispatchTab('posts'));
if (dispatchCloseBtn) dispatchCloseBtn.addEventListener('click', closeDispatch);
if (dispatchBackdrop) dispatchBackdrop.addEventListener('click', e => { if (e.target === dispatchBackdrop) closeDispatch(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && dispatchOpen) closeDispatch(); });
const forumPostReplyBtn = document.getElementById('forumPostReplyBtn');
if (forumPostReplyBtn) {
forumPostReplyBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
if (!memberPass.active) {
switchDispatchTab('membership');
const mToast = document.getElementById('memberActionToast');
if (mToast) mToast.textContent = 'Activate a $4.99/mo Sovereign Membership (or reach 3/9 on the Founder System) to unlock Forum reply rights & your Citizen Crest.';
return;
}
const inp = document.getElementById('forumReplyInput');
const txt = (inp ? inp.value : '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 500);
if (txt.length < 4) return;
const post = DISPATCH_POSTS[activeDispatchIdx] || DISPATCH_POSTS[0];
const mapObj = loadForumRepliesMap();
const arr = Array.isArray(mapObj[post.id]) ? mapObj[post.id] : [];
arr.push({
handle: memberPass.handle,
crest: `CITIZEN ${memberPass.citizenId} · VERIFIED MEMBER`,
founder: false,
body: txt
});
mapObj[post.id] = arr.slice(-25);
saveForumRepliesMap(mapObj);
if (inp) inp.value = '';
renderDispatchView();
});
}
const activateMemberBtn = document.getElementById('activateMemberBtn');
if (activateMemberBtn) {
activateMemberBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
const mToast = document.getElementById('memberActionToast');
const hInp = document.getElementById('memberHandleInput');
const cInp = document.getElementById('memberCodeInput');
const code = (cInp ? cInp.value : '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').toUpperCase();
if (!(code.startsWith('MEMBER-') || code.startsWith('SUB_') || code.startsWith('INV-'))) {
if (mToast) mToast.textContent = 'Enter a valid MEMBER-XXXX or Stripe sub_... subscription receipt ID.';
return;
}
grantMemberPass(hInp ? hInp.value : '', code.slice(0, 16));
if (cInp) cInp.value = '';
if (mToast) mToast.textContent = `Welcome, Citizen ${memberPass.citizenId}! Forum replies & monthly member council perks are now active.`;
});
}
const exportVaultBtn = document.getElementById('exportVaultBtn');
if (exportVaultBtn) {
exportVaultBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
const packet = JSON.stringify({
exportedAt: new Date().toISOString(),
founderSystemPity: vaultState.pityCount,
chartersEarned: vaultState.chartersEarned,
memberCitizenId: memberPass.citizenId || null,
verifiedClaims: vaultState.history
}, null, 2);
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(packet).catch(() => {});
}
const vt = document.getElementById('vaultExportToast');
if (vt) vt.textContent = 'Vault JSON backup copied to clipboard ✓ Save it in your notes or email for permanent proof.';
});
}
const reportTicketIssueBtn = document.getElementById('reportTicketIssueBtn');
if (reportTicketIssueBtn) {
reportTicketIssueBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
const pend = loadPendingRoll();
const subj = encodeURIComponent('heroin.digital // Ticket Recovery & Payment Ledger Check');
const body = encodeURIComponent(
'Hi Kazz,\n\nRequesting Zero-Loss Ticket Verification against your payment ledger.\n' +
'My Payment Platform (Stripe / Venmo / CashApp / PayPal): \n' +
'My Transaction / Receipt ID: \n' +
'Pending Local Checkpoint: ' + (pend ? JSON.stringify(pend) : 'None') + '\n' +
'Founder System Progress: ' + vaultState.pityCount + '/9\n'
);
window.open(`mailto:kazzfortnite@gmail.com?subject=${subj}&body=${body}`, '_blank', 'noopener,noreferrer');
});
}
const arenaBackdrop = document.getElementById('arenaBackdrop');
const arenaTriggerBtn = document.getElementById('arenaTriggerBtn');
const arenaCloseBtn = document.getElementById('arenaCloseBtn');
const openArenaFromBoardroom = document.getElementById('openArenaFromBoardroom');
var arenaOpen = false;
let arenaTier = 'emerald';
let arenaVerifiedMode = false;
let verifiedRollsRemaining = 0;
let activeReceiptCode = '';
let arenaTicketLabel = 'INTERACTIVE DEMO FLIP (FREE PLAY)';
let flipPhase = 'idle';
let currentDeck = [];
let card1 = null;
let chosenSuits = new Set();
let lastCardActionMs = 0;
const MIN_CARD_ACTION_COOLDOWN_MS = 600;
let redeemAttemptTimestamps = [];
let redeemLockoutUntilMs = 0;
const SPENT_TICKETS_STORAGE_KEY = 'heroin_spent_tickets_v1';
function cryptoRandomInt(maxExclusive) {
if (maxExclusive <= 1) return 0;
if (window.crypto && window.crypto.getRandomValues) {
const arr = new Uint32Array(1);
const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
let val = 0;
do {
window.crypto.getRandomValues(arr);
val = arr[0];
} while (val >= limit);
return val % maxExclusive;
}
return Math.floor(Math.random() * maxExclusive);
}
function fnv1aHex(str) {
let h = 0x811c9dc5;
for (let i = 0; i < str.length; i++) {
h ^= str.charCodeAt(i);
h = Math.imul(h, 0x01000193) >>> 0;
}
return h.toString(16).toUpperCase().padStart(8, '0');
}
async function computeSha256Hex(payload) {
try {
if (window.crypto && window.crypto.subtle && window.TextEncoder) {
const bytes = new TextEncoder().encode(payload);
const buf = await window.crypto.subtle.digest('SHA-256', bytes);
return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}
} catch (_) {}
return fnv1aHex(payload) + fnv1aHex('SALT|' + payload);
}
function loadSpentTicketHashes() {
try {
const raw = localStorage.getItem(SPENT_TICKETS_STORAGE_KEY);
if (raw && raw.length <= 8192) {
const arr = JSON.parse(raw);
if (Array.isArray(arr)) return arr.filter(x => typeof x === 'string' && x.length <= 24).slice(0, 200);
}
} catch (_) {}
return [];
}
function markTicketHashSpent(code) {
const digest = fnv1aHex('HEROIN_TICKET_V1|' + code);
const list = loadSpentTicketHashes();
if (!list.includes(digest)) {
list.unshift(digest);
try { localStorage.setItem(SPENT_TICKETS_STORAGE_KEY, JSON.stringify(list.slice(0, 200))); } catch (_) {}
}
}
function isTicketHashSpent(code) {
const digest = fnv1aHex('HEROIN_TICKET_V1|' + code);
return loadSpentTicketHashes().includes(digest);
}
function passHumanActionGuard(e) {
if (e && e.isTrusted === false) return false;
const now = performance.now();
if (now - lastCardActionMs < MIN_CARD_ACTION_COOLDOWN_MS) return false;
lastCardActionMs = now;
return true;
}
function switchArenaTab(tabId) {
if (!tabId) return;
document.querySelectorAll('[data-arena-tab]').forEach(b => b.classList.toggle('active', b.dataset.arenaTab === tabId));
document.querySelectorAll('[id^="arenaPanel-"]').forEach(p => p.classList.toggle('active', p.id === 'arenaPanel-' + tabId));
if (tabId === 'flip') requestAnimationFrame(() => ensureCyberWarpLoop());
}
document.querySelectorAll('[data-arena-tab]').forEach(b => b.addEventListener('click', () => switchArenaTab(b.dataset.arenaTab)));
function syncArenaCheckoutLock() {
const unlocked = true;
const lockBanner = document.getElementById('arenaCheckoutQuestLock');
const railsWrap = document.getElementById('arenaPayRailsWrap');
const qTitle = document.getElementById('questLockTitle');
const cntEl = document.getElementById('voyageUnlockCount');
const curCnt = cntEl ? cntEl.textContent : '00 / 08';
if (lockBanner) lockBanner.classList.toggle('active', !unlocked);
if (railsWrap) railsWrap.classList.toggle('locked-dim', !unlocked);
if (qTitle && !unlocked) {
qTitle.textContent = lang === 'ja'
? `🔒 実チケット購入・チップ・直接出資は全8領域の閲覧で解放（現在 ${curCnt}）`
: `🔒 REAL TICKETS, TIPS & INVESTING UNLOCK AT 8 / 8 PLANES (CURRENT: ${curCnt})`;
}
}
const resumeVoyageFromArenaBtn = document.getElementById('resumeVoyageFromArenaBtn');
if (resumeVoyageFromArenaBtn) {
resumeVoyageFromArenaBtn.addEventListener('click', () => closeArena());
}
function openArena(initialTab, ev) {
if (ev && ev.isTrusted === false) return;
syncArenaCheckoutLock();
if (window.top !== window.self) {
showUnlockToast('Security block: Ticket & Donation views cannot be opened inside third-party iframes.');
return;
}
arenaOpen = true;
if (briefingOpen) closeBriefing();
if (initialTab) switchArenaTab(initialTab);
const pending = loadPendingRoll();
if (pending && pending.code && !isTicketHashSpent(pending.code) && !arenaVerifiedMode) {
arenaVerifiedMode = true;
verifiedRollsRemaining = 1;
activeReceiptCode = pending.code;
arenaTier = pending.tier || 'emerald';
arenaTicketLabel = 'RECOVERED TICKET (' + pending.code.slice(0, 14) + ')';
if (pending.card1 && Array.isArray(pending.deck)) {
card1 = pending.card1;
currentDeck = pending.deck;
flipPhase = 'pick_suits';
}
}
initCyberWarpCardsInteraction();
initNeoTechBonusCase();
initCasinoSalonPit();
syncCasinoPitHud(arenaVerifiedMode);
renderFounderSystemUI();
syncArenaUI();
if (typeof syncVouchSpinAndAccountBanners === 'function') syncVouchSpinAndAccountBanners();
if (flipPhase === 'pick_suits' && card1) {
const d1b = document.getElementById('dealCard1Btn');
if (d1b) { d1b.disabled = true; d1b.style.opacity = '0.45'; }
const stage = document.getElementById('cardsStage');
const totalExtra = getExtraDrawCount();
if (stage) {
let html = renderCardMarkup(card1, 'target-card', 'RECOVERED #' + card1.rank, 0);
for (let i = 2; i <= 1 + totalExtra; i++) {
html += renderCyberFacedownMarkup(i, false, chosenSuits.size > 0);
}
stage.innerHTML = html;
}
document.querySelectorAll('.suit-btn').forEach(b => {
const isUsed = b.dataset.suit === card1.suit;
b.classList.remove('selected');
b.classList.toggle('disabled-suit', isUsed);
b.disabled = isUsed;
});
const st = document.getElementById('flipStatusText');
if (st) st.textContent = `CRASH RECOVERY: Restored active ticket & Target ${RANK_LABELS[card1.rank]}! Select suits to finish your draw.`;
}
if (arenaBackdrop) arenaBackdrop.classList.add('open');
requestAnimationFrame(() => ensureCyberWarpLoop());
}
function closeArena() {
arenaOpen = false;
stopSalonAmbience();
if (arenaBackdrop) arenaBackdrop.classList.remove('open');
}
if (arenaTriggerBtn) arenaTriggerBtn.addEventListener('click', e => openArena('flip', e));
if (openArenaFromBoardroom) openArenaFromBoardroom.addEventListener('click', e => openArena('flip', e));
if (arenaCloseBtn) arenaCloseBtn.addEventListener('click', closeArena);
if (arenaBackdrop) arenaBackdrop.addEventListener('click', e => { if (e.target === arenaBackdrop) closeArena(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && arenaOpen) closeArena(); });
function getExtraDrawCount() {
const focusBoost = (arenaVerifiedMode && vaultState.focusBonusDraw) ? 1 : 0;
if (arenaTier === 'emerald' || arenaTier === 'invbonus') return 3 + focusBoost;
const slider = document.getElementById('commGoalSlider');
const pct = slider ? parseInt(slider.value || '25', 10) : 25;
let base = 2;
if (pct >= 125) base = 5;
else if (pct >= 100) base = 4;
else if (pct >= 50) base = 3;
return base + focusBoost;
}
function syncArenaUI() {
const eBtn = document.getElementById('tierEmeraldBtn');
const pBtn = document.getElementById('tierPlatinumBtn');
if (eBtn) eBtn.classList.toggle('active', arenaTier === 'emerald');
if (pBtn) pBtn.classList.toggle('active', arenaTier === 'platinum');
const modeEl = document.getElementById('flipModeBadge');
if (modeEl) {
modeEl.textContent = arenaVerifiedMode
? `MODE: ${arenaTicketLabel} · ${verifiedRollsRemaining} ROLL LEFT`
: 'MODE: INTERACTIVE DEMO FLIP (FREE PLAY)';
}
const slider = document.getElementById('commGoalSlider');
const pct = slider ? parseInt(slider.value || '25', 10) : 25;
const fill = document.getElementById('commGoalFill');
if (fill) fill.style.width = Math.min(100, pct) + '%';
const lbl = document.getElementById('commGoalLbl');
const pOdds = document.getElementById('platOddsSummary');
let cardsN = 3, oddsStr = '0.078% (1 in 1,275 Hail Mary)';
if (pct >= 125) { cardsN = 6; oddsStr = '0.784% (1 in 127.5)'; }
else if (pct >= 100) { cardsN = 5; oddsStr = '0.471% (1 in 212.5)'; }
else if (pct >= 50) { cardsN = 4; oddsStr = '0.235% (1 in 425)'; }
if (lbl) lbl.textContent = `ROUND 1 PROGRESS: ${pct}% (${cardsN}-CARD PLATINUM)`;
if (pOdds) pOdds.textContent = `${cardsN}-Card Active: ${oddsStr} · Capped at 5 Winners`;
if (flipPhase === 'idle') renderFacedownStage();
}
const SUIT_META = {
S: { sym: '♠', name: 'Spades', red: false },
H: { sym: '♥', name: 'Hearts', red: true },
D: { sym: '♦', name: 'Diamonds', red: true },
C: { sym: '♣', name: 'Clubs', red: false }
};
const RANK_LABELS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function buildShuffledDeck() {
const deck = [];
for (const s of ['S', 'H', 'D', 'C']) {
for (let r = 1; r <= 13; r++) deck.push({ rank: r, suit: s });
}
for (let i = deck.length - 1; i > 0; i--) {
const j = cryptoRandomInt(i + 1);
const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
}
return deck;
}
function renderCardMarkup(card, extraCls, label, animIdx) {
return renderCyberCardMarkup(card, extraCls, label, animIdx || 0);
}
function renderFacedownStage() {
const stage = document.getElementById('cardsStage');
if (!stage) return;
hideCyberSsrBanner();
initCyberWarpCardsInteraction();
const total = 1 + getExtraDrawCount();
let html = '';
for (let i = 1; i <= total; i++) {
html += renderCyberFacedownMarkup(i, i === 1, false);
}
stage.innerHTML = html;
}
function syncCardDrawCeremonyStepper(phase) {
const s1 = document.getElementById('cdStep1');
const s2 = document.getElementById('cdStep2');
const s3 = document.getElementById('cdStep3');
if (!s1 || !s2 || !s3) return;
s1.classList.toggle('active', phase === 'idle');
s1.classList.toggle('done', phase !== 'idle');
s2.classList.toggle('active', phase === 'pick_suits');
s2.classList.toggle('done', phase === 'done');
s3.classList.toggle('active', phase === 'done');
s3.classList.toggle('done', false);
}
function resetFlipGame() {
flipPhase = 'idle';
_activeHandSalonWager = 0;
playCasinoTableSound('shuffle');
syncCardDrawCeremonyStepper('idle');
card1 = null;
chosenSuits.clear();
if (verifiedRollsRemaining <= 0) {
arenaVerifiedMode = false;
activeReceiptCode = '';
arenaTicketLabel = 'INTERACTIVE DEMO FLIP (FREE PLAY)';
}
document.querySelectorAll('.suit-btn').forEach(b => {
b.classList.remove('selected', 'disabled-suit');
b.disabled = false;
});
const d1 = document.getElementById('dealCard1Btn');
const fr = document.getElementById('flipRestBtn');
const st = document.getElementById('flipStatusText');
if (d1) { d1.disabled = false; d1.style.opacity = '1'; }
if (fr) { fr.disabled = true; fr.style.opacity = '0.45'; }
if (st) st.textContent = 'Step 1: Click "1. DEAL CARD 1" below to reveal your Target Number.';
syncArenaUI();
}
const tierEmeraldBtn = document.getElementById('tierEmeraldBtn');
const tierPlatinumBtn = document.getElementById('tierPlatinumBtn');
if (tierEmeraldBtn) tierEmeraldBtn.addEventListener('click', () => {
if (arenaVerifiedMode && arenaTier !== 'emerald') return;
arenaTier = 'emerald'; resetFlipGame(); syncArenaUI();
});
if (tierPlatinumBtn) tierPlatinumBtn.addEventListener('click', () => {
if (arenaVerifiedMode && arenaTier !== 'platinum') return;
arenaTier = 'platinum'; resetFlipGame(); syncArenaUI();
});
const commGoalSlider = document.getElementById('commGoalSlider');
if (commGoalSlider) commGoalSlider.addEventListener('input', () => {
if (arenaVerifiedMode) return;
syncArenaUI();
});
const dealCard1Btn = document.getElementById('dealCard1Btn');
const flipRestBtn = document.getElementById('flipRestBtn');
const resetFlipBtn = document.getElementById('resetFlipBtn');
const handleDealCard1 = e => {
if (!passHumanActionGuard(e) || flipPhase !== 'idle') return;
_activeHandSalonWager = placeFreePlaySalonWager(arenaVerifiedMode);
const sealBox = document.getElementById('flipAuditSealBox');
if (sealBox) { sealBox.classList.remove('visible'); sealBox.textContent = ''; }
currentDeck = buildShuffledDeck();
card1 = currentDeck.pop();
if (arenaVerifiedMode && activeReceiptCode) {
savePendingRoll({ code: activeReceiptCode, tier: arenaTier, card1, deck: currentDeck, ts: new Date().toISOString() });
}
chosenSuits.clear();
flipPhase = 'pick_suits';
syncCardDrawCeremonyStepper('pick_suits');
if (dealCard1Btn) {
dealCard1Btn.disabled = true;
dealCard1Btn.style.opacity = '0.45';
}
const stage = document.getElementById('cardsStage');
const totalExtra = getExtraDrawCount();
if (stage) {
let html = renderCardMarkup(card1, 'target-card', 'TARGET #' + RANK_LABELS[card1.rank], 0);
for (let i = 2; i <= 1 + totalExtra; i++) {
html += renderCyberFacedownMarkup(i, false, false);
}
stage.innerHTML = html;
requestAnimationFrame(() => triggerCyberWarpPull([0], false));
}
document.querySelectorAll('.suit-btn').forEach(b => {
const isUsed = b.dataset.suit === card1.suit;
b.classList.remove('selected');
b.classList.toggle('disabled-suit', isUsed);
b.disabled = isUsed;
});
const st = document.getElementById('flipStatusText');
if (st) st.textContent = `Step 2: Your Target Number is ${RANK_LABELS[card1.rank]}! Pick ${arenaTier === 'platinum' ? '2 suits below (both must match)' : '2 suits below (matching either suit wins)'}.`;
};
if (dealCard1Btn) {
dealCard1Btn.addEventListener('click', handleDealCard1);
}
document.querySelectorAll('.suit-btn').forEach(btn => {
btn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
if (flipPhase !== 'pick_suits' || btn.disabled) return;
const s = btn.dataset.suit;
if (chosenSuits.has(s)) {
chosenSuits.delete(s);
btn.classList.remove('selected');
} else if (chosenSuits.size < 2) {
chosenSuits.add(s);
btn.classList.add('selected');
}
triggerSuitLockPulse(s, chosenSuits.size);
const ready = arenaTier === 'platinum' ? chosenSuits.size === 2 : chosenSuits.size >= 1;
if (flipRestBtn) {
flipRestBtn.disabled = !ready;
flipRestBtn.style.opacity = ready ? '1' : '0.45';
}
document.querySelectorAll('#cardsStage .cyber-gacha-card.facedown').forEach(fc => {
fc.classList.toggle('is-armed', ready);
});
const st = document.getElementById('flipStatusText');
if (st && card1) {
if (ready) {
const pickedSyms = Array.from(chosenSuits).map(k => (SUIT_META[k] ? SUIT_META[k].sym : k)).join(' or ');
st.textContent = `Step 3: Click "2. FLIP REMAINING CARDS" (or tap any facedown card) - any ${RANK_LABELS[card1.rank]} of ${pickedSyms} wins!`;
} else {
st.textContent = `Step 2: Your Target Number is ${RANK_LABELS[card1.rank]}! Pick 2 suits below.`;
}
}
});
});
const handleFlipRemainingCards = async e => {
if (!passHumanActionGuard(e) || flipPhase !== 'pick_suits' || !card1) return;
const readyNow = arenaTier === 'platinum' ? chosenSuits.size === 2 : chosenSuits.size >= 1;
if (!readyNow) return;
flipPhase = 'done';
syncCardDrawCeremonyStepper('done');
if (flipRestBtn) {
flipRestBtn.disabled = true;
flipRestBtn.style.opacity = '0.45';
}
const wasVerified = arenaVerifiedMode && verifiedRollsRemaining === 1;
const usedCode = activeReceiptCode;
if (wasVerified) {
verifiedRollsRemaining = 0;
arenaVerifiedMode = false;
activeReceiptCode = '';
markTicketHashSpent(usedCode);
}
const extra = getExtraDrawCount();
const drawn = [];
for (let i = 0; i < extra; i++) drawn.push(currentDeck.pop());
const matchedSuits = new Set();
const stage = document.getElementById('cardsStage');
if (stage) {
let html = renderCardMarkup(card1, 'target-card warp-settled', 'TARGET #' + RANK_LABELS[card1.rank], 0);
drawn.forEach((c, idx) => {
const hit = c.rank === card1.rank && chosenSuits.has(c.suit);
if (hit) matchedSuits.add(c.suit);
html += renderCardMarkup(c, hit ? 'win-hit' : '', hit ? 'SSR MATCH!' : 'WARP ' + (idx + 2), idx);
});
stage.innerHTML = html;
}
const won = arenaTier === 'platinum'
? (chosenSuits.size === 2 && matchedSuits.size === 2)
: (matchedSuits.size >= 1);
const targetSym = SUIT_META[card1.suit] ? SUIT_META[card1.suit].sym : card1.suit;
settleSalonOutcome({
wager: _activeHandSalonWager,
won,
multiplier: arenaTier === 'platinum' ? 120 : 8.5,
beadLabel: `${won ? '★ ' : ''}${RANK_LABELS[card1.rank]}${targetSym}`,
beadKind: won ? 'win' : 'miss',
dealerCall: won
? `WINNER ON TABLE 01! Target ${RANK_LABELS[card1.rank]} matched on the emerald felt!`
: `DEALER: No match on Target ${RANK_LABELS[card1.rank]}. Tap any card or Reset Deck for next shoe deal.`,
isOfficialTicket: wasVerified
});
_activeHandSalonWager = 0;
if (stage) {
const revealSlots = drawn.map((_, idx) => idx + 1);
requestAnimationFrame(() => triggerCyberWarpPull(revealSlots, won, RANK_LABELS[card1.rank]));
}
const st = document.getElementById('flipStatusText');
const sealBox = document.getElementById('flipAuditSealBox');
let pityMilestoneMsg = '';
if (wasVerified) {
clearPendingRoll();
if (vaultState.focusBonusDraw) vaultState.focusBonusDraw = false;
if (won) {
vaultState.pityCount = 0;
} else {
vaultState.pityCount = Math.min(9, vaultState.pityCount + 1);
if (vaultState.pityCount === 3) {
grantMemberPass(memberPass.handle || 'Founder Initiate', 'FOUNDER_SYS_3_OF_9');
pityMilestoneMsg = ' [FOUNDER SYSTEM 3/9 UNLOCKED: Free 1-Month Sovereign Forum Membership & Citizen Crest activated!]';
} else if (vaultState.pityCount === 6) {
vaultState.focusBonusDraw = true;
pityMilestoneMsg = ' [FOUNDER SYSTEM 6/9 UNLOCKED: Founder Focus (+1 Extra Card Draw) armed for your next verified flip!]';
} else if (vaultState.pityCount >= 9) {
vaultState.chartersEarned += 1;
vaultState.pityCount = 0;
grantMemberPass(memberPass.handle || 'Charter Founder', 'FOUNDER_CHARTER_9_OF_9');
pityMilestoneMsg = ' [FOUNDER SYSTEM 9/9 HARD GUARANTEE REACHED: 0.25% Founder Charter Reservation locked in! Export your Vault JSON in Tab 04.]';
}
}
const isoTs = new Date().toISOString();
const poolLabel = arenaTier === 'invbonus' ? 'INV_5PCT_VAULT(1.0%)' : arenaTier.toUpperCase();
const drawSig = `${usedCode}|${poolLabel}|${isoTs}|C1:${RANK_LABELS[card1.rank]}${card1.suit}|SUITS:${Array.from(chosenSuits).sort().join('')}|DRAWN:${drawn.map(c => RANK_LABELS[c.rank] + c.suit).join(',')}|OUT:${won ? 'HIT' : 'MISS'}|FP:${vaultState.pityCount}/9|CH:${vaultState.chartersEarned}`;
const sha = await computeSha256Hex(drawSig);
vaultState.history.unshift({
ts: isoTs.slice(0, 19) + 'Z',
code: usedCode.slice(0, 20),
tier: poolLabel,
outcome: won ? 'HIT' : (pityMilestoneMsg ? 'PITY_MILESTONE' : 'MISS'),
fpAfter: vaultState.pityCount,
seal: sha.slice(0, 24)
});
vaultState.history = vaultState.history.slice(0, 40);
saveVaultState(vaultState);
renderFounderSystemUI();
if (sealBox) {
sealBox.classList.add('visible');
sealBox.textContent = `SINGLE-ROLL AUDIT SEAL (SHA-256): ${sha.slice(0, 32)} · PAYLOAD: ${drawSig}${pityMilestoneMsg}`;
}
}
if (st) {
if (won) {
if (wasVerified) {
const isGuestNow = !(typeof isSovereignAccountRegistered === 'function' && isSovereignAccountRegistered());
if (isGuestNow) {
st.textContent = `WINNING HIT ON ${RANK_LABELS[card1.rank]}! Create your Sovereign Account in the prompt now to bind & claim your winnings!`;
} else {
st.textContent = `VERIFIED ACCOUNT WIN ON ${RANK_LABELS[card1.rank]}! Bound to your Sovereign Account (${sovereignAccount.email}). Export your Claim JSON in Tab 04 or email kazzfortnite@gmail.com.`;
}
} else {
st.textContent = `YOU WON! Matched Target ${RANK_LABELS[card1.rank]}! Leave a Signed Vouch for 1× Free Official Ticket, hit RESET DECK, or try BONUS DRAW above.`;
}
} else {
st.textContent = wasVerified
? `Verified roll finished on ${RANK_LABELS[card1.rank]} (no match, +1 added to your 0/9 Founder Guarantee bar). Click RESET DECK or try BONUS DRAW.`
: `No ${RANK_LABELS[card1.rank]} match this round. Click RESET DECK to play again, or switch to BONUS DRAW above to unbox Neo-Tech Vaults!`;
}
}
if (won && wasVerified && typeof handleVerifiedWinClaimPrompt === 'function') {
const latestEntry = vaultState.history[0] || {};
handleVerifiedWinClaimPrompt({
code: usedCode,
tier: arenaTier,
matchedRank: RANK_LABELS[card1.rank] + SUIT_META[card1.suit].sym,
seal: latestEntry.seal || 'VERIFIED_SEAL',
ts: latestEntry.ts || new Date().toISOString()
});
}
if (typeof syncVouchSpinAndAccountBanners === 'function') syncVouchSpinAndAccountBanners();
};
if (flipRestBtn) {
flipRestBtn.addEventListener('click', handleFlipRemainingCards);
}
const handleResetFlipDeck = e => {
if (!passHumanActionGuard(e)) return;
if (arenaVerifiedMode && flipPhase === 'pick_suits') {
const st = document.getElementById('flipStatusText');
if (st) st.textContent = 'Card 1 is already dealt on a Verified Ticket: select your suits and complete this roll!';
return;
}
resetFlipGame();
};
if (resetFlipBtn) {
resetFlipBtn.addEventListener('click', handleResetFlipDeck);
}
window.__heroCasinoTableActions = {
dealCard1: handleDealCard1,
flipRemaining: handleFlipRemainingCards,
resetDeck: handleResetFlipDeck
};
const VIP_TKT_ALNUM = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const VIP_TKT_SYMS = '!@#$%&*?';
const VIP_TKT_FULL = VIP_TKT_ALNUM + VIP_TKT_SYMS;
const VIP_TKT_SALT = 'HD_BYTE_KAZZ_TKT_V31_SALT_2026';
function validateSixDigitTicketCode(code) {
const c = String(code || '').trim().toUpperCase();
if (c.length !== 6) return false;
const prefix5 = c.slice(0, 5);
const chk = c.charAt(5);
let hasSym = false;
for (let i = 0; i < 5; i++) {
const ch = prefix5.charAt(i);
if (VIP_TKT_FULL.indexOf(ch) === -1) return false;
if (VIP_TKT_SYMS.indexOf(ch) !== -1) hasSym = true;
}
if (!hasSym || VIP_TKT_ALNUM.indexOf(chk) === -1) return false;
let h = 0x811c9dc5;
const payload = VIP_TKT_SALT + '|' + prefix5;
for (let i = 0; i < payload.length; i++) {
h ^= payload.charCodeAt(i);
h = Math.imul(h, 0x01000193) >>> 0;
}
return VIP_TKT_ALNUM.charAt(h % VIP_TKT_ALNUM.length) === chk;
}
const _arenaSparks = [];
let _arenaFxRunning = false;
window.__fireArenaWinSparks = fireArenaSparks;
function fireArenaSparks(x, y, count) {
const cv = document.getElementById('arenaFxCanvas');
if (!cv) return;
cv.width = window.innerWidth;
cv.height = window.innerHeight;
const palette = ['#5EFCE8', '#F8C471', '#34D399', '#A78BFA', '#FFFFFF'];
const n = count || 36;
for (let i = 0; i < n; i++) {
const ang = Math.random() * Math.PI * 2;
const spd = 2.2 + Math.random() * 6.5;
_arenaSparks.push({
x, y,
vx: Math.cos(ang) * spd,
vy: Math.sin(ang) * spd - 2.2,
size: 2 + Math.random() * 3.2,
col: palette[i % palette.length],
life: 1.0
});
}
if (!_arenaFxRunning) {
_arenaFxRunning = true;
const ctx = cv.getContext('2d');
function stepFx() {
ctx.clearRect(0, 0, cv.width, cv.height);
for (let i = _arenaSparks.length - 1; i >= 0; i--) {
const p = _arenaSparks[i];
p.x += p.vx;
p.y += p.vy;
p.vy += 0.16;
p.life -= 0.022;
if (p.life <= 0) { _arenaSparks.splice(i, 1); continue; }
ctx.globalAlpha = Math.max(0, p.life);
ctx.fillStyle = p.col;
ctx.beginPath();
ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;
if (_arenaSparks.length > 0) requestAnimationFrame(stepFx);
else _arenaFxRunning = false;
}
requestAnimationFrame(stepFx);
}
}
const vipSixBtn = document.getElementById('vipSixDigitBtn');
const vipSixInp = document.getElementById('vipSixDigitInput');
const vipSixMsg = document.getElementById('vipCodeStatusMsg');
if (vipSixBtn && vipSixInp) {
vipSixBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
const raw = (vipSixInp.value || '').trim().toUpperCase();
if (!validateSixDigitTicketCode(raw)) {
if (vipSixMsg) vipSixMsg.innerHTML = '<span style="color:#FB7185;">Invalid 6-digit code. Check letters, digits, and symbol.</span>';
return;
}
if (isTicketHashSpent(raw)) {
if (vipSixMsg) vipSixMsg.innerHTML = '<span style="color:#FBBF24;">This 6-digit ticket code was already redeemed.</span>';
return;
}
arenaVerifiedMode = true;
verifiedRollsRemaining = 1;
activeReceiptCode = raw;
arenaTier = 'emerald';
const cgSlider = document.getElementById('commGoalSlider');
if (cgSlider) cgSlider.value = '25';
arenaTicketLabel = 'VIP 6-DIGIT FREE TICKET (' + raw + ')';
savePendingRoll({ code: raw, tier: 'emerald', card1: null, deck: null, ts: new Date().toISOString() });
vipSixInp.value = '';
if (vipSixMsg) vipSixMsg.innerHTML = '<span style="color:#5EFCE8; font-weight:700;">✦ +1 FREE OFFICIAL EMERALD TICKET ACTIVATED - DEAL YOUR HAND BELOW!</span>';
flipPhase = 'idle';
card1 = null;
chosenSuits.clear();
syncArenaUI();
const rect = vipSixBtn.getBoundingClientRect();
fireArenaSparks(rect.left + rect.width * 0.5, rect.top, 46);
try { playMelodicVolumeTone(100, true); } catch (_) {}
});
}
const redeemTicketBtn = document.getElementById('redeemTicketBtn');
if (redeemTicketBtn) {
redeemTicketBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
const now = Date.now();
const toast = document.getElementById('donateCopyToast');
if (now < redeemLockoutUntilMs) {
const waitSec = Math.ceil((redeemLockoutUntilMs - now) / 1000);
if (toast) toast.textContent = `Rate-limit cooldown active. Wait ${waitSec}s before trying another receipt code.`;
return;
}
redeemAttemptTimestamps = redeemAttemptTimestamps.filter(ts => now - ts < 60000);
if (redeemAttemptTimestamps.length >= 5) {
redeemLockoutUntilMs = now + 45000;
if (toast) toast.textContent = 'Too many activation attempts. Locked for 45s to prevent automated code guessing.';
return;
}
redeemAttemptTimestamps.push(now);
const inp = document.getElementById('ticketCodeInput');
const rawCode = (inp ? inp.value : '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').toUpperCase().slice(0, 48);
const _isValidSixDigit = (typeof validateSixDigitTicketCode === 'function') && validateSixDigitTicketCode(rawCode);
if (!_isValidSixDigit && rawCode.length < 10) {
if (toast) toast.textContent = 'Enter a valid 6-digit VIP code (e.g. K7#M9Q) or receipt ID (EMERALD-... / PLATINUM-...).';
return;
}
if (isTicketHashSpent(rawCode)) {
if (toast) toast.textContent = 'This receipt / AMOE code has already been used for its 1 single-roll draw.';
return;
}
const isInvBonus = rawCode.startsWith('INVBONUS-') || rawCode.startsWith('INV-');
const isEm = _isValidSixDigit || rawCode.startsWith('EMERALD-') || rawCode.startsWith('PI_') || rawCode.startsWith('CS_');
const isPl = rawCode.startsWith('PLATINUM-') || rawCode.startsWith('TIP-');
if (!isEm && !isPl && !isInvBonus) {
if (toast) toast.textContent = 'Prefix receipt ID with EMERALD- (pi_/cs_), PLATINUM- (TIP-), or INVBONUS- (Separate 5% Investor Bonus Pool).';
return;
}
arenaVerifiedMode = true;
verifiedRollsRemaining = 1;
activeReceiptCode = rawCode;
arenaTier = isPl ? 'platinum' : (isInvBonus ? 'invbonus' : 'emerald');
const cgSlider = document.getElementById('commGoalSlider');
if (cgSlider) cgSlider.value = '25';
arenaTicketLabel = (isPl ? 'SINGLE-USE PLATINUM (' : (isInvBonus ? 'INVESTOR BONUS VAULT (' : 'SINGLE-USE EMERALD (')) + rawCode.slice(0, 16) + ')';
savePendingRoll({ code: rawCode, tier: arenaTier, card1: null, deck: null, ts: new Date().toISOString() });
if (inp) inp.value = '';
if (toast) toast.textContent = 'Activated 1 single-use draw ✓ Mid-roll resets and slider edits are locked.';
flipPhase = 'idle';
card1 = null;
chosenSuits.clear();
syncArenaUI();
switchArenaTab('flip');
});
}
let bkState = 'idle';
let bkTimer = null;
let bkStartTs = 0;
let bkTimes = [];
const bkPad = document.getElementById('beatKazzPad');
const bkPadTitle = document.getElementById('bkPadTitle');
const bkPadSub = document.getElementById('bkPadSub');
const bkScoreStatus = document.getElementById('bkScoreStatus');
const bkResetBtn = document.getElementById('bkResetBtn');
function resetBeatKazz() {
if (bkTimer) clearTimeout(bkTimer);
bkState = 'idle';
bkTimes = [];
if (bkPad) bkPad.className = 'beat-kazz-pad';
if (bkPadTitle) bkPadTitle.textContent = 'TAP TO START ROUND 1 / 5';
if (bkPadSub) bkPadSub.textContent = 'Wait for EMERALD flash, then tap immediately';
if (bkScoreStatus) bkScoreStatus.textContent = 'YOUR AVG: -- ms · KAZZ: 238 ms';
}
function startBkRound() {
bkState = 'waiting';
if (bkPad) bkPad.className = 'beat-kazz-pad wait';
if (bkPadTitle) bkPadTitle.textContent = `ROUND ${bkTimes.length + 1} / 5 · HOLD...`;
if (bkPadSub) bkPadSub.textContent = 'Do not tap early!';
const delay = 900 + cryptoRandomInt(1500);
bkTimer = setTimeout(() => {
bkState = 'go';
bkStartTs = performance.now();
if (bkPad) bkPad.className = 'beat-kazz-pad ready';
if (bkPadTitle) bkPadTitle.textContent = 'TAP NOW!';
if (bkPadSub) bkPadSub.textContent = 'EMERALD SIGNAL LIVE';
}, delay);
}
if (bkPad) {
bkPad.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
if (bkState === 'idle' || bkState === 'done') {
bkTimes = [];
startBkRound();
} else if (bkState === 'waiting') {
if (bkTimer) clearTimeout(bkTimer);
bkState = 'idle';
if (bkPad) bkPad.className = 'beat-kazz-pad';
if (bkPadTitle) bkPadTitle.textContent = 'FALSE START! TAP TO RETRY ROUND 1';
if (bkPadSub) bkPadSub.textContent = 'Clean 5/5 required to beat Kazz.';
} else if (bkState === 'go') {
const rawMs = Math.round(performance.now() - bkStartTs);
if (rawMs < 95) {
bkState = 'idle';
bkTimes = [];
if (bkPad) bkPad.className = 'beat-kazz-pad';
if (bkPadTitle) bkPadTitle.textContent = `ANTI-BOT DISQUALIFICATION (${rawMs}ms < 95ms human floor)`;
if (bkPadSub) bkPadSub.textContent = 'Automated trigger or pre-fire detected. Tap to retry organically.';
return;
}
bkTimes.push(rawMs);
const avg = Math.round(bkTimes.reduce((a, b) => a + b, 0) / bkTimes.length);
if (bkScoreStatus) bkScoreStatus.textContent = `YOUR AVG: ${avg} ms (${bkTimes.length}/5) · KAZZ: 238 ms`;
if (bkTimes.length >= 5) {
bkState = 'done';
if (bkPad) bkPad.className = 'beat-kazz-pad';
const beat = avg < 238;
if (bkPadTitle) bkPadTitle.textContent = beat ? `YOU BEAT KAZZ! (${avg}ms vs 238ms)` : `FINISHED: ${avg}ms AVG (KAZZ: 238ms)`;
if (bkPadSub) bkPadSub.textContent = beat ? 'Screenshot this & mention it in your 1-on-1 sit-down!' : 'Tap anywhere here to run it back.';
} else {
startBkRound();
}
}
});
}
if (bkResetBtn) bkResetBtn.addEventListener('click', resetBeatKazz);
const submitBountyBtn = document.getElementById('submitBountyBtn');
if (submitBountyBtn) {
submitBountyBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
const inp = document.getElementById('bountyInput');
const fb = document.getElementById('bountyFeedback');
const ans = (inp ? inp.value : '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 800);
if (ans.length < 12) {
if (fb) fb.textContent = 'Add a concrete approach (at least 12 characters) before sending.';
return;
}
const subj = encodeURIComponent('heroin.digital // Beat Kazz Open Bounty Submission');
const body = encodeURIComponent('Hi Kazz,\n\nHere is my proposed solution to the Open Bounty:\n\n' + ans);
window.open(`mailto:kazzfortnite@gmail.com?subject=${subj}&body=${body}`, '_blank', 'noopener,noreferrer');
if (fb) fb.textContent = 'Draft opened in your mail client ✓ (or copy & email kazzfortnite@gmail.com directly)';
});
}
copyEmailBtn.addEventListener('click', () => {
const addr = 'kazzfortnite@gmail.com';
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(addr).catch(() => {});
}
copyEmailLbl.textContent = lang === 'ja' ? 'コピー完了 ✓ kazzfortnite@gmail.com' : 'COPIED TO CLIPBOARD ✓ kazzfortnite@gmail.com';
setTimeout(() => {
copyEmailLbl.textContent = 'COPY DIRECT EMAIL · kazzfortnite@gmail.com';
}, 2400);
});
var visitedPlanesSet = new Set([0]);
var voyagePasses = 0;
var hasPromptedPass2 = false;
var hasPromptedVouchOnce = false;
var MIN_PLANE_DWELL_MS = 2200;
var voyageDwellPasses = [new Float64Array(8), new Float64Array(8), new Float64Array(8), new Float64Array(8)];
var voyagePassMasks = [0, 0, 0, 0];
var unlockToastTimer = null;
function pass1VerifiedAll7() { return Boolean(voyagePassMasks && voyagePassMasks[0] === 0xFF); }
function isVoyage2xUnlocked() { return true; }
function showUnlockToast(msg) {
const tEl = document.getElementById('voyageUnlockToast');
if (!tEl) return;
tEl.textContent = msg;
tEl.classList.add('show');
if (unlockToastTimer) clearTimeout(unlockToastTimer);
unlockToastTimer = setTimeout(() => tEl.classList.remove('show'), 4600);
}
function syncVoyageUnlockHUD() {
if (!voyagePassMasks || !voyageDwellPasses) return;
let completedUnits = 0;
let wholeDone = 0;
const combinedMask = (voyagePassMasks[0] | voyagePassMasks[1] | voyagePassMasks[2] | voyagePassMasks[3]);
for (let i = 0; i < 8; i++) {
const maxDwell = Math.max(voyageDwellPasses[0][i], voyageDwellPasses[1][i], voyageDwellPasses[2][i], voyageDwellPasses[3][i]);
completedUnits += Math.min(1, maxDwell / MIN_PLANE_DWELL_MS);
const done = (combinedMask & (1 << i)) !== 0;
if (done) wholeDone++;
const t1 = document.getElementById('uTick' + i);
if (t1) t1.classList.toggle('p1-done', done);
}
const pct = Math.min(100, (completedUnits / 8) * 100);
const fillEl = document.getElementById('voyageUnlockFill');
const lblEl = document.getElementById('voyageUnlockLbl');
const cntEl = document.getElementById('voyageUnlockCount');
const widEl = document.getElementById('voyageUnlockWidget');
if (fillEl) {
const _ufSc = Math.max(0, Math.min(1, pct / 100)).toFixed(3);
if (fillEl.__lastSc !== _ufSc) {
fillEl.__lastSc = _ufSc;
fillEl.style.transform = `scaleX(${_ufSc})`;
}
}
const isJa = (lang === 'ja');
const stageTitlesEn = ['JAZZ NOCTURNE', 'SYNTH & VOX CHOPS', 'STRINGS & BRASS', 'APEX MPC CHOP'];
const stageTitlesJa = ['ジャズ夜想', 'シンセ＋声チョップ', '弦楽＋金管ジャズ', 'CHOP交響極致'];
const stIdx = Math.max(1, Math.min(4, voyageLoopStage));
const wantUnlocked = (wholeDone >= 7);
if (widEl && widEl.classList.contains('unlocked-badge') !== wantUnlocked) {
widEl.classList.toggle('unlocked-badge', wantUnlocked);
}
if (lblEl) {
setTextIfChanged(lblEl, isJa
? `♫ LOOP ${stIdx}/4 · ${stageTitlesJa[stIdx - 1]}`
: `♫ LOOP ${stIdx}/4 · ${stageTitlesEn[stIdx - 1]}`);
}
if (cntEl) setTextIfChanged(cntEl, String(wholeDone).padStart(2, '0') + ' / 08');
}
function accrueVerifiedPlaneDwell(pIdx, wallDtMs) {
if (pIdx < 0 || pIdx >= 8 || wallDtMs <= 0) return;
let slot = Math.max(0, Math.min(3, voyageLoopStage - 1));
while (slot < 3 && (voyagePassMasks[slot] & (1 << pIdx)) !== 0 && voyagePassMasks[slot] === 0xFF) {
slot++;
}
if ((voyagePassMasks[slot] & (1 << pIdx)) === 0) {
voyageDwellPasses[slot][pIdx] = Math.min(MIN_PLANE_DWELL_MS, voyageDwellPasses[slot][pIdx] + wallDtMs);
let justCompleted = false;
if (voyageDwellPasses[slot][pIdx] >= MIN_PLANE_DWELL_MS) {
voyagePassMasks[slot] |= (1 << pIdx);
justCompleted = true;
}
const nowHudMs = performance.now();
if (justCompleted || !window.__lastUnlockHudSyncMs || (nowHudMs - window.__lastUnlockHudSyncMs) >= 350) {
window.__lastUnlockHudSyncMs = nowHudMs;
syncVoyageUnlockHUD();
}
}
}
function updateSequentialStageFocus(planeIdx, subIdx, progress) {
if (isTransitioning) return;
visitedPlanesSet.add(planeIdx);
const localSlicePct = Math.max(0, Math.min(100, ((progress * 3) - subIdx) * 100));
for (let s = 0; s < 3; s++) {
const bar = document.getElementById('spotStepProg' + s);
if (bar) {
const _spSc = (s < subIdx ? 1 : (s === subIdx ? (localSlicePct / 100) : 0)).toFixed(3);
if (bar.__lastSc !== _spSc) {
bar.__lastSc = _spSc;
bar.style.transform = `scaleX(${_spSc})`;
}
}
}
const key = planeIdx + ':' + subIdx;
if (key === lastSubStageKey) return;
lastSubStageKey = key;
const badge = document.getElementById('subFocusBadge');
if (badge) {
badge.textContent = (lang === 'ja' ? `ピックアップ 0${subIdx + 1} / 03` : `SPOTLIGHT 0${subIdx + 1} / 03`);
}
const stepper = document.getElementById('spotlightStepper');
if (stepper) {
stepper.querySelectorAll('.spot-step-btn').forEach((b, idx) => {
b.classList.toggle('active', idx === subIdx);
b.classList.toggle('done', idx < subIdx);
});
}
const cards = offshootGrid ? offshootGrid.querySelectorAll('.offshoot-card') : [];
cards.forEach((c, idx) => {
c.classList.toggle('stage-focused', idx === subIdx);
c.classList.toggle('stage-dimmed', idx !== subIdx);
});
if (typeof window.refreshAutoScrollPorts === 'function') window.refreshAutoScrollPorts(false);
}
const AI_TECH_LEXICON = [
{ code: '0x01 // AGENTIC', t: 'AGENTIC HARNESS', en: 'Deterministic loop wrapping LLM reasoning with isolated tool sandboxes and verification gates.', ja: '推論モデルを隔離実行環境と検証ゲートで統御する自律制御骨格。' },
{ code: '0x02 // VISION QA', t: 'SPLIT-COHORT EVAL', en: 'Auditing models across isolated batches to detect false-positive distribution drift.', ja: 'バッチ間の分布ドリフトと偽陽性を暴く分割コホート検証法。' },
{ code: '0x03 // INFERENCE', t: 'KV-CACHE LOCALITY', en: 'Retaining attention key-value tensors across turns for sub-second agent memory reuse.', ja: '注意機構のKVテンソルを再利用し応答遅延と推論コストを圧縮する技術。' },
{ code: '0x04 // HYPERVISOR', t: 'KVM SNAPSHOT ISOLATION', en: 'Sub-second bare-metal state rollback guaranteeing zero persistence after untrusted runs.', ja: '未検証コード実行後に数秒でクリーン状態へ戻す仮想化スナップショット。' },
{ code: '0x05 // MEMORY', t: 'GRAPH-SYNC (SCCH)', en: 'Multi-pass AST and repo reconciliation preventing stale context hallucinations.', ja: 'コード構造と記憶グラフを多段階照合し古い文脈の幻覚を防ぐ機構。' },
{ code: '0x06 // SECURITY', t: 'EGRESS DIFF PREVIEW', en: 'Human sign-off gate inspecting exact outbound payloads before external transmission.', ja: '自律エージェントの外部送信前に差分を人間へ提示する安全境界。' },
{ code: '0x07 // COMPOUNDING', t: 'REGRESSION FLYWHEEL', en: 'Converting every production failure automatically into a permanent evaluation test.', ja: '現場の失敗を自動的に恒久的な回帰テストへ変える自己進化ループ。' },
{ code: '0x08 // MOLECULAR', t: 'STEREOSPECIFIC ISOMERISM', en: 'Identical chemical formula yielding opposite receptor action from one bond angle.', ja: '同一化学式でも単一結合の立体配置で生理作用が反転する分子幾何学。' },
{ code: '0x09 // DISTRIBUTED', t: 'CRDT RECONCILIATION', en: 'Conflict-free ledger merging across disconnected tactical nodes without data loss.', ja: '通信断絶下の複数拠点データを復帰時に無矛盾で統合する分散台帳。' },
{ code: '0x0A // CRYPTO', t: 'HEX-PROTOCOL WRAPPING', en: 'Multi-layer bit-boundary framing and signature checks for firmware and pairing.', ja: 'ファームウェア署名とペアリング境界を守る多層16進暗号フレーミング。' },
{ code: '0x0B // LATENCY', t: 'SPECULATIVE DECODING', en: 'Drafting fast candidate tokens verified in one parallel pass by a frontier model.', ja: '高速ドラフト生成と上位モデル並列検証を束ねる推論高速化手法。' },
{ code: '0x0C // CLINICAL', t: 'ATTRIBUTION SEPARATION', en: 'Structurally isolating subjective human logs from objective sensor biomarkers.', ja: '主観申告とセンサー客観計測値をデータ構造レベルで分離する設計。' },
{ code: '0x0D // SANDBOX', t: 'LEAST-PRIVILEGE WORKER', en: 'Scoping filesystem, network, and syscall rights per autonomous sub-agent task.', ja: '並列AIワーカーごとに権限を最小隔離するゼロトラスト実行制御。' },
{ code: '0x0E // CAPITAL', t: 'UNIT-MARGIN OFF-RAMP', en: 'Explicit 30/60/90-day unit-margin gates governing scale, paid pilots, or disciplined exits.', ja: '30/60/90日ごとの採算指標に基づき拡張・派生・撤退を決める資本規律。' },
{ code: '0x0F // ROUTING', t: 'MIXTURE-OF-EXPERTS (MoE)', en: 'Activating sparse specialized neural sub-networks per token for compute efficiency.', ja: 'トークンごとに専門サブ回路のみを疎活性化し計算効率を高める構造。' },
{ code: '0x10 // RETRIEVAL', t: 'HYBRID VECTOR + AST RAG', en: 'Combining semantic embeddings with exact syntax-tree graph traversal.', ja: '意味ベクトル検索と構文木グラフ走査を融合した高精度知識検索。' },
{ code: '0x11 // ALIGNMENT', t: 'POLICY INVARIANT GATE', en: 'Explicit policy invariants verified deterministically before tool execution.', ja: 'ツール実行前に決定論的ルールで安全不変条件を検証する制御層。' },
{ code: '0x12 // QUANTIZATION', t: 'FP8 / INT4 WEIGHT PACKING', en: 'Compressing model weights for local edge execution while preserving accuracy.', ja: '推論精度を維持したままエッジ端末での高速実行を可能にする量子化。' },
{ code: '0x13 // TELEMETRY', t: 'DETERMINISTIC REPLAY LOG', en: 'Bit-exact event stream capturing state transitions for 3D spatial reconstruction.', ja: '空間状態をフレーム単位で再現するための決定論的イベント記録。' },
{ code: '0x14 // ORCHESTRATION', t: 'DAG TASK DECOMPOSITION', en: 'Breaking complex workflows into parallel acyclic verification nodes with rollback.', ja: '複雑課題を並列検証可能な有向非巡回グラフへ分解する実行計画。' },
{ code: '0x15 // ATTENTION', t: 'RING / FLASH ATTENTION', en: 'IO-aware GPU kernel tiling enabling long-context windows efficiently.', ja: 'メモリ帯域を最適化し長大文脈を高速処理する注意計算カーネル。' },
{ code: '0x16 // EVALUATION', t: 'BLIND GOLDEN BENCHMARK', en: 'Held-out ground-truth test suite measuring human rework minutes and error rate.', ja: '人間の手戻り時間と誤答率を盲検データで定量測定する基準テスト群。' },
{ code: '0x17 // SILICON', t: 'INLINE FIRMWARE SIGNING', en: 'Cryptographic boot verification preventing unauthorized microcontroller code.', ja: '組込マイコンの改ざんを起動段階で遮断する暗号署名検証。' },
{ code: '0x18 // SYNTHESIS', t: 'NEURO-SYMBOLIC SOLVER', en: 'Pairing neural candidate generation with formal mathematical constraint checking.', ja: 'ニューラル推論と数理制約ソルバーの境界検証を結合する手法。' },
{ code: '0x19 // ECONOMICS', t: 'SUBSCRIPTION COMPUTE ROUTING', en: 'Routing multi-agent workloads across flat-rate seats to cap recurring inference cost.', ja: '定額サブスク枠を横断して推論負荷を配分し従量APIコストを抑える設計。' },
{ code: '0x1A // BIOMETRICS', t: 'HRV AUTONOMIC READINESS', en: 'Heart-rate variability tracking correlated with neuromotor reaction latency.', ja: '心拍変動と反応レイテンシから回復度と集中準備度を測る指標。' },
{ code: '0x1B // TOPOLOGY', t: 'ZERO-TRUST MESH SYNC', en: 'Peer-authenticated encrypted state channels operating across intermittent links.', ja: '断続的な通信路でも相互認証と暗号化で状態同期するメッシュ網。' },
{ code: '0x1C // COMPILER', t: 'AUTOMATED REGRESSION LOOP', en: 'Static-analysis and test harness verifying candidate patches prior to human review.', ja: '人間レビュー前に静的解析と自動テストで修正案を検証する回路。' },
{ code: '0x1D // FACTORY', t: 'SOFTWARE FACTORY', en: 'Isolated multi-agent pipeline turning specs into tested builds behind human sign-off.', ja: '仕様から実装・自動検証・人間承認までを一貫運用するソフトウェア開発基盤。' },
{ code: '0x1E // PROTOCOL', t: 'MCP (MODEL CONTEXT PROTOCOL)', en: 'Standardized wire protocol binding agents to scoped local tools and data.', ja: 'AIエージェントと外部ツール・ローカル資産を最小権限で接続するプロトコル。' },
{ code: '0x1F // INTEROP', t: 'A2A (AGENT-TO-AGENT)', en: 'Capability negotiation and scoped task handoff across specialized worker agents.', ja: '独立した専門ワーカー間でタスクと権限境界を引き継ぐ相互運用規格。' },
{ code: '0x20 // INTERFACE', t: 'AG-UI (AGENT-USER INTERFACE)', en: 'Streaming protocol synchronizing live agent state, diff previews, and approvals to UI.', ja: 'エージェントの実行状態・差分プレビュー・承認操作をUIへ同期する対話層。' },
{ code: '0x21 // AUTONOMY', t: 'SCOPED AGENTIC EXECUTION', en: 'Systems that plan, invoke sandboxed tools, verify outputs, and pause at mutation gates.', ja: '隔離環境で計画・実行・結果検証を行い、外部変更時に承認を待つ実行形態。' },
{ code: '0x22 // EVOLUTION', t: 'FAILURE-TO-TEST LOOP', en: 'Capturing runtime defects and converting them into permanent regression checks.', ja: '稼働ログと不具合を回収し、次回以降の恒久回帰テストへ変換する構造。' },
{ code: '0x23 // CONTEXT', t: 'CONTEXT ENGINEERING', en: 'Curating exact AST slices, dependency graphs, and invariants per reasoning pass.', ja: '推論パスごとに必要な構文木スライスと依存制約を選別して注入する技術。' },
{ code: '0x24 // VERIFY', t: 'TEST-TIME VERIFICATION', en: 'Running parallel candidate branches against deterministic tests at inference time.', ja: '推論時に複数候補を並列実行し決定論テストで選別する検証手法。' },
{ code: '0x25 // MEMORY', t: 'EPISODIC + SEMANTIC GRAPH', en: 'Pairing timestamped operational logs with structured repository invariants.', ja: '時系列の実行ログと構造化されたシステム制約を二層で保持する記憶網。' },
{ code: '0x26 // SWARM', t: 'SUBAGENT WORKER ISOLATION', en: 'Running scoped specialist agents in clean contexts to prevent cross-task drift.', ja: '専門サブワーカーを独立文脈で並列起動し、文脈汚染を防ぐ設計。' },
{ code: '0x27 // DETERMINISM', t: 'SCHEMA-CONSTRAINED OUTPUT', en: 'Grammar-constrained decoding enforcing schema-valid JSON and typed tool calls.', ja: '文法制約付きデコードにより型安全でスキーマ準拠のツール呼び出しを保証する機構。' },
{ code: '0x28 // GOVERNANCE', t: 'HUMAN SIGN-OFF GATE', en: 'Automated sandbox execution paired with explicit human approval at outbound boundaries.', ja: '隔離実行は自動化し、不可逆な外部境界で人間の明示承認を必須化する統治モデル。' },
{ code: '0x29 // OPERATIONS', t: 'STRUCTURED TEAM COHESION', en: 'Supporting real-world coaching cohorts rather than passive screen-time feeds.', ja: '受動的な画面滞在ではなく現実の指導とチーム協働を支える運営設計。' }
];
const mmCanvas = document.getElementById('matrixMeteorCanvas');
const mmCtx = mmCanvas ? mmCanvas.getContext('2d') : null;
const matrixDrops = [];
const shootingStars = [];
const GLYPHS = '0101011001HEX∇∆λΣΩ01AIKVM0xFF01';
function initMatrixMeteorCanvas() {
if (!mmCanvas || !mmCtx) return;
const dpr = 0.75;
mmCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
mmCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
mmCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
matrixDrops.length = 0;
const edgeXs = window.innerWidth <= 680 ? [0.04, 0.96] : [0.035, 0.065, 0.09, 0.91, 0.935, 0.965];
for (let i = 0; i < edgeXs.length; i++) {
matrixDrops.push({
x: window.innerWidth * edgeXs[i],
y: Math.random() * window.innerHeight * 0.35,
speed: 20 + Math.random() * 22,
len: 4 + Math.floor(Math.random() * 4),
seed: Math.floor(Math.random() * 100),
maxY: window.innerHeight * 0.36
});
}
}
initMatrixMeteorCanvas();
window.addEventListener('resize', initMatrixMeteorCanvas);
function spawnShootingStar() {
if (!mmCanvas || gateOpen || revealRunning || document.hidden || activePlaneIdx !== 2) return;
if (shootingStars.length >= 4) return;
const w = window.innerWidth, h = window.innerHeight;
const fromLeft = Math.random() < 0.65;
const startX = fromLeft ? w * (0.08 + Math.random() * 0.55) : w * (0.45 + Math.random() * 0.48);
const startY = h * (0.06 + Math.random() * 0.22);
const angle = fromLeft ? (0.32 + Math.random() * 0.28) : (Math.PI - 0.32 - Math.random() * 0.28);
const spd = 420 + Math.random() * 320;
const termObj = AI_TECH_LEXICON[Math.floor(Math.random() * AI_TECH_LEXICON.length)];
shootingStars.push({
x: startX,
y: startY,
vx: Math.cos(angle) * spd,
vy: Math.sin(angle) * spd,
tail: 85 + Math.random() * 70,
age: 0,
life: 0.85 + Math.random() * 0.55,
gold: Math.random() < 0.5,
tag: termObj.t
});
}
setInterval(spawnShootingStar, 2100);
const lexiconHost = document.getElementById('lexiconStream');
const activeLexParticles = [];
let lexCursor = Math.floor(Math.random() * AI_TECH_LEXICON.length);
let pointerOverFocusUI = false;
let lastLexPlaneIdx = -1;
const FOCUS_UI_SELECTOR = '.story-stage, .holo-dock, .plane-rail, .control-dock, .spatial-pin:not(.pin-hidden), .about-modal, .sources-popover, .gate-card, .pmv-quote-wrap';
document.addEventListener('pointermove', e => {
const hit = e.target && e.target.closest ? e.target.closest(FOCUS_UI_SELECTOR) : null;
pointerOverFocusUI = !!hit;
if (pointerOverFocusUI) {
for (let i = 0; i < activeLexParticles.length; i++) {
const p = activeLexParticles[i];
if (p.hovered) {
p.hovered = false;
p.hoverAge = 0;
p.el.classList.remove('lex-hovered');
}
}
}
}, { passive: true });
function getProtectedRects() {
const w = window.innerWidth, h = window.innerHeight;
return [
{ left: 0, right: w, top: h - 105, bottom: h },
{ left: 0, right: w, top: 0, bottom: 72 },
{ left: 0, right: 165, top: 0, bottom: h },
{ left: 135, right: w * 0.72, top: h * 0.48, bottom: h },
{ left: 135, right: 610, top: 55, bottom: 185 },
{ left: w - 460, right: w, top: 75, bottom: 380 },
{ left: w * 0.30, right: w * 0.70, top: h * 0.18, bottom: h * 0.56 }
];
}
function rectsOverlap(ax, ay, aw, ah, b, pad) {
return !(ax + aw + pad < b.left || ax - pad > b.right || ay + ah + pad < b.top || ay - pad > b.bottom);
}
function isInProtectedZone(x, y, pw, ph, protectedRects) {
for (let i = 0; i < protectedRects.length; i++) {
if (rectsOverlap(x, y, pw, ph, protectedRects[i], 10)) return true;
}
return false;
}
function clearAllLexHover() {
for (let i = 0; i < activeLexParticles.length; i++) {
activeLexParticles[i].hovered = false;
activeLexParticles[i].hoverAge = 0;
activeLexParticles[i].el.classList.remove('lex-hovered');
}
}
function spawnLexiconParticle() {
if (!lexiconHost || gateOpen || revealRunning || document.hidden) return;
const maxCount = window.innerWidth <= 680 ? 2 : (window.innerWidth <= 1180 ? 3 : 4);
if (activeLexParticles.length >= maxCount) return;
const w = window.innerWidth, h = window.innerHeight;
const protectedRects = getProtectedRects();
const lanes = [
{ x: w * (0.09 + Math.random() * 0.16), y: h * (0.28 + Math.random() * 0.18), vx: 0, vy: 16 + Math.random() * 10, mode: 0 },
{ x: w * (0.20 + Math.random() * 0.42), y: h * (0.08 + Math.random() * 0.10), vx: 34 + Math.random() * 20, vy: 5 + Math.random() * 6, mode: 1 },
{ x: w * (0.68 + Math.random() * 0.12), y: h * (0.20 + Math.random() * 0.24), vx: -8 + Math.random() * 16, vy: 14 + Math.random() * 10, mode: 2 }
];
const chosen = lanes[lexCursor % lanes.length];
if (isInProtectedZone(chosen.x, chosen.y, 210, 56, protectedRects)) {
chosen.x = Math.max(58, Math.min(w - 260, w * (0.18 + Math.random() * 0.44)));
chosen.y = Math.max(66, h * 0.085);
}
const item = AI_TECH_LEXICON[lexCursor % AI_TECH_LEXICON.length];
lexCursor++;
const el = document.createElement('div');
el.className = 'lex-particle' + (chosen.mode === 1 ? ' meteor-style' : '');
el.innerHTML =
`<div class="lex-code-prefix">${item.code} · 010110</div>` +
`<div class="lex-term">${item.t}</div>` +
`<div class="lex-def">${lang === 'ja' ? item.ja : item.en}</div>`;
lexiconHost.appendChild(el);
const pRec = {
el,
x: chosen.x,
y: chosen.y,
vx: chosen.vx,
vy: chosen.vy,
age: 0,
life: 6.0 + Math.random() * 2.2,
hovered: false,
hoverAge: 0
};
el.addEventListener('pointerenter', () => {
if (pointerOverFocusUI || gateOpen || revealRunning) return;
clearAllLexHover();
pRec.hovered = true;
pRec.hoverAge = 0;
el.classList.add('lex-hovered');
filterHoverBoost = Math.min(2800, filterHoverBoost + 900);
queueQuantizedSoundCue('lexicon-chime', 240);
});
el.addEventListener('pointerleave', () => {
pRec.hovered = false;
pRec.hoverAge = 0;
el.classList.remove('lex-hovered');
});
activeLexParticles.push(pRec);
}
let techHexTick = 0;
function updateLexiconParticles(dt) {
const speedMult = 0.8 + Math.min(2.0, Math.abs(paceScale)) * 0.42;
if (mmCtx && mmCanvas) {
const w = window.innerWidth, h = window.innerHeight;
mmCtx.clearRect(0, 0, w, h);
mmCtx.font = '10px "JetBrains Mono", monospace';
for (let i = 0; i < matrixDrops.length; i++) {
const d = matrixDrops[i];
d.y += d.speed * dt * speedMult;
if (d.y - d.len * 13 > d.maxY) {
d.y = 44 + Math.random() * 30;
d.seed = Math.floor(Math.random() * 100);
}
for (let k = 0; k < d.len; k++) {
const gy = d.y - k * 13;
if (gy < 52 || gy > d.maxY) continue;
const isHead = (k === 0);
const fade = (1 - k / d.len) * (1 - Math.max(0, (gy - d.maxY * 0.75) / (d.maxY * 0.25)));
mmCtx.fillStyle = isHead
? `rgba(180, 255, 242, ${(fade * 0.48).toFixed(3)})`
: `rgba(0, 255, 198, ${(fade * 0.20).toFixed(3)})`;
const ch = GLYPHS[(d.seed + k + Math.floor(d.y * 0.08)) % GLYPHS.length];
mmCtx.fillText(ch, d.x, gy);
}
}
for (let s = shootingStars.length - 1; s >= 0; s--) {
const st = shootingStars[s];
st.age += dt;
if (st.age >= st.life) {
shootingStars.splice(s, 1);
continue;
}
st.x += st.vx * dt * speedMult;
st.y += st.vy * dt * speedMult;
const p = st.age / st.life;
const alpha = p < 0.2 ? (p / 0.2) : (1 - (p - 0.2) / 0.8);
const mag = Math.hypot(st.vx, st.vy) || 1;
const tx = st.x - (st.vx / mag) * st.tail;
const ty = st.y - (st.vy / mag) * st.tail;
const grad = mmCtx.createLinearGradient(st.x, st.y, tx, ty);
if (st.gold) {
grad.addColorStop(0, `rgba(255, 244, 214, ${(alpha * 0.92).toFixed(3)})`);
grad.addColorStop(0.35, `rgba(248, 196, 113, ${(alpha * 0.48).toFixed(3)})`);
grad.addColorStop(1, 'rgba(248, 196, 113, 0)');
} else {
grad.addColorStop(0, `rgba(220, 255, 250, ${(alpha * 0.92).toFixed(3)})`);
grad.addColorStop(0.35, `rgba(0, 255, 198, ${(alpha * 0.48).toFixed(3)})`);
grad.addColorStop(1, 'rgba(0, 255, 198, 0)');
}
mmCtx.strokeStyle = grad;
mmCtx.lineWidth = 1.6;
mmCtx.beginPath();
mmCtx.moveTo(st.x, st.y);
mmCtx.lineTo(tx, ty);
mmCtx.stroke();
mmCtx.fillStyle = st.gold
? `rgba(248, 196, 113, ${(alpha * 0.62).toFixed(3)})`
: `rgba(144, 224, 239, ${(alpha * 0.62).toFixed(3)})`;
mmCtx.font = '8.5px "JetBrains Mono", monospace';
mmCtx.fillText('01 · ' + st.tag, st.x + 6, st.y - 5);
}
}
if (lastLexPlaneIdx !== activePlaneIdx) {
lastLexPlaneIdx = activePlaneIdx;
clearAllLexHover();
}
const nowRectMs = performance.now();
if (!window.__cachedProtectedRects || (nowRectMs - (window.__cachedRectsTs || 0)) > 550) {
window.__cachedProtectedRects = getProtectedRects();
window.__cachedRectsTs = nowRectMs;
}
const protectedRects = window.__cachedProtectedRects;
const vw = window.innerWidth, vh = window.innerHeight;
for (let i = activeLexParticles.length - 1; i >= 0; i--) {
const p = activeLexParticles[i];
const inFocusZone = isInProtectedZone(p.x, p.y, 200, 54, protectedRects);
if (p.hovered && !pointerOverFocusUI) {
p.hoverAge += dt;
if (p.hoverAge > 6.0) {
p.hovered = false;
p.hoverAge = 0;
p.el.classList.remove('lex-hovered');
} else {
const safeX = Math.max(16, Math.min(vw - 336, p.x));
const maxBottomY = vh > 700 ? vh * 0.56 : vh * 0.42;
const safeY = Math.max(66, Math.min(maxBottomY, p.y));
p.el.classList.remove('lex-yield');
p.el.style.pointerEvents = 'auto';
p.el.style.transform = `translate3d(${safeX.toFixed(1)}px, ${safeY.toFixed(1)}px, 0) scale(1.03)`;
p.el.style.opacity = '1';
continue;
}
}
p.age += dt;
if (p.age >= p.life) {
p.el.remove();
activeLexParticles.splice(i, 1);
continue;
}
p.x += p.vx * dt * speedMult;
p.y += p.vy * dt * speedMult;
const lifeRatio = p.age / p.life;
const alpha = lifeRatio < 0.16
? (lifeRatio / 0.16)
: (lifeRatio > 0.76 ? (1 - (lifeRatio - 0.76) / 0.24) : 1);
p.el.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0)`;
const targetLexOp = (pointerOverFocusUI || inFocusZone) ? 0.0 : (alpha * 0.19);
p.curOp = (p.curOp === undefined ? targetLexOp : (p.curOp + (targetLexOp - p.curOp) * 0.14));
p.el.classList.remove('lex-yield');
p.el.style.pointerEvents = (p.curOp > 0.06 && !pointerOverFocusUI && !inFocusZone) ? 'auto' : 'none';
p.el.style.opacity = p.curOp.toFixed(3);
}
techHexTick += dt;
if (techHexTick > 0.18) {
techHexTick = 0;
const azC = document.getElementById('azCenter');
if (azC) {
const heading = (((Math.round(curLookX * 45) + activePlaneIdx * 60) % 360) + 360) % 360;
azC.textContent = `▼ ${String(heading).padStart(3, '0')}° // PLANE 0${activePlaneIdx + 1}`;
}
const tb1 = document.getElementById('techBusLine1');
if (tb1) {
const hVal = ((Math.floor(performance.now() * 1.7) ^ (activePlaneIdx * 0x9E37)) >>> 0).toString(16).toUpperCase().padStart(8, '0');
tb1.textContent = `SYS.BUS // 0x${hVal.slice(0, 4)}·${hVal.slice(4, 8)}`;
}
}
}
setInterval(spawnLexiconParticle, 1250);
setTimeout(() => { spawnLexiconParticle(); spawnLexiconParticle(); spawnShootingStar(); }, 350);
const VOUCH_STORAGE_KEY = 'kazz_signed_vouches_v1';
function deduplicateVouches(items) {
const seen = new Set();
const out = [];
for (let i = 0; i < items.length; i++) {
const v = items[i];
if (!v || !v.body) continue;
const sig = String(v.name || '').trim().toLowerCase() + '|' + String(v.body || '').trim().toLowerCase();
const hKey = String(v.hash || '').trim().toUpperCase();
if (seen.has(sig) || (hKey && seen.has('H:' + hKey))) continue;
seen.add(sig);
if (hKey) seen.add('H:' + hKey);
out.push(v);
}
return out;
}
function loadVouches() {
try {
const raw = localStorage.getItem(VOUCH_STORAGE_KEY);
if (raw && raw.length <= 16384) {
const parsed = JSON.parse(raw);
if (Array.isArray(parsed) && parsed.length) {
const clean = deduplicateVouches(parsed
.filter(v => v && typeof v === 'object')
.slice(0, 25)
.map(v => ({
role: String(v.role || 'Visionary').slice(0, 32),
name: String(v.name || 'Visitor').slice(0, 42),
body: String(v.body || '').slice(0, 140),
hash: String(v.hash || '0x7A19·F04C').slice(0, 20)
}))
.filter(v => v.body.length > 0));
if (clean.length) {
if (clean.length !== parsed.length) saveVouches(clean);
return clean;
}
}
}
} catch (_) {}
return deduplicateVouches(DEFAULT_SEED_VOUCHES.slice());
}
function saveVouches(list) {
const deduped = deduplicateVouches(Array.isArray(list) ? list : []).slice(0, 25);
try { localStorage.setItem(VOUCH_STORAGE_KEY, JSON.stringify(deduped)); } catch (_) {}
}
function computeVouchSeal(str) {
let h1 = 0x811c9dc5;
for (let i = 0; i < str.length; i++) {
h1 ^= str.charCodeAt(i);
h1 = Math.imul(h1, 0x01000193) >>> 0;
}
const hex = h1.toString(16).toUpperCase().padStart(8, '0');
return '0x' + hex.slice(0, 4) + '·' + hex.slice(4, 8);
}
var vouchBackdrop = document.getElementById('vouchBackdrop');
var vouchTriggerBtn = document.getElementById('vouchTriggerBtn');
const vouchCloseBtn = document.getElementById('vouchCloseBtn');
const vouchForm = document.getElementById('vouchForm');
const vouchRoleSelect = document.getElementById('vouchRoleSelect');
const vouchNameInput = document.getElementById('vouchNameInput');
const vouchBodyInput = document.getElementById('vouchBodyInput');
const vouchCharCount = document.getElementById('vouchCharCount');
const vouchWall = document.getElementById('vouchWall');
const vouchTransmitBtn = document.getElementById('vouchTransmitBtn');
function escapeHtmlSafe(s) {
return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function renderVouchWall() {
const list = loadVouches();
vouchWall.innerHTML = list.map(v =>
`<div class="vouch-entry">` +
`<div class="vouch-entry-top">` +
`<span class="vouch-role-badge">${escapeHtmlSafe(v.role)}</span>` +
`<span class="vouch-hash">SEAL ${escapeHtmlSafe(v.hash || '0x7A19·F04C')}</span>` +
`</div>` +
`<div class="vouch-body-txt">“${escapeHtmlSafe(v.body)}”</div>` +
`<div class="vouch-signer">SIGNED BY // ${escapeHtmlSafe(v.name)}</div>` +
`</div>`
).join('');
}
const vouchEncoreGate = document.getElementById('vouchEncoreGate');
const vouchPassPill = document.getElementById('vouchPassPill');
const vouchAudioPill = document.getElementById('vouchAudioPill');
const vouchEncoreCopy = document.getElementById('vouchEncoreCopy');
const beginSecondPassBtn = document.getElementById('beginSecondPassBtn');
const vouchContinueBtn = document.getElementById('vouchContinueBtn');
function openVouchModal(mode) {
vouchOpen = true;
const unlocked = isVoyage2xUnlocked();
const isPass1Prompt = (mode === 'pass1_complete') || (!unlocked && voyagePasses === 1);
if (isPass1Prompt) {
encoreAudioActive = true;
updatePaceHUD();
}
if (mode !== 'pass1_complete') {
if (vouchEncoreGate) vouchEncoreGate.classList.add('hidden');
if (vouchForm) vouchForm.classList.remove('vouch-form-locked');
document.getElementById('vouchEyebrow').textContent = lang === 'ja'
? 'GUEST VOUCH REWARD // 署名で無料公式チケット1枚獲得・当選時にアカウント登録'
: 'GUEST VOUCH REWARD // LEAVE A VOUCH FOR 1× FREE TICKET';
document.getElementById('vouchModalTitle').textContent = lang === 'ja'
? 'ゲスト署名 / Vouch · 無料公式チケット1枚を獲得'
: 'Leave a Guest Vouch · Earn 1× Free Official Ticket';
document.getElementById('vouchLead').textContent = lang === 'ja'
? 'ゲストのまま称号を選んで140文字以内の署名を刻むと、公式プラチナ挑戦チケット1枚（勝率0.078%・1/1,275の大穴枠）が即座に装填されます。事前の会員登録は不要。見事当選した場合のみ、賞品請求用のアカウント作成画面が開きます。'
: 'Leave a signed 140-character vouch as a guest to instantly unlock 1× Free Official Platinum Ticket (0.078% · 1 in 1,275 Hail-Mary shot at a 1.5% company slot). No upfront signup needed: if you win, you will be prompted to create an account to claim your winnings.';
} else {
if (vouchEncoreGate) vouchEncoreGate.classList.remove('hidden');
if (vouchForm) vouchForm.classList.remove('vouch-form-locked');
document.getElementById('vouchEyebrow').textContent = lang === 'ja'
? 'PASS 1 COMPLETE // ENCORE SCORE LIVE + GUEST VOUCH OPEN'
: 'PASS 1 COMPLETE // ENCORE SCORE LIVE + GUEST VOUCH (+1 TICKET) OPEN';
document.getElementById('vouchModalTitle').textContent = lang === 'ja'
? '1周目踏破 · 2周目アンコール楽曲解放＆署名で無料公式チケット1枚'
: 'First Pass Complete · Sign a Vouch for 1× Free Ticket or Ride Pass 2';
document.getElementById('vouchLead').textContent = lang === 'ja'
? 'オーケストラ＆テックハウスの新レイヤーが解放されました。今すぐ下でゲスト署名を残して無料公式チケット1枚（当選時にアカウント作成で権利請求）を獲得するか、2周目の航海を続けられます。'
: 'Orchestral and tech-house encore layers are now live. Leave a Guest Vouch below right now to claim your 1× Free Official Ticket (create an account if you win to claim!), or ride Pass 2.';
if (vouchPassPill) {
vouchPassPill.textContent = lang === 'ja'
? `全8次元踏破 (${Math.min(1, voyagePasses)} / 1 周完了)`
: `VOYAGE PROGRESS: ${Math.min(1, voyagePasses)} / 1 FULL PASS (8/8 PLANES)`;
}
if (vouchAudioPill) {
vouchAudioPill.textContent = encoreAudioActive
? (lang === 'ja' ? '新レイヤー稼働中 · ストリングス・ブラス・打楽器・テックハウス' : 'ENCORE LIVE · STRINGS · BRASS · PERCUSSION · TECH-HOUSE')
: (lang === 'ja' ? '1周目完了でオーケストラ＆テックハウス層が解放' : 'ENCORE LAYERS UNLOCK AFTER PASS 1');
}
if (vouchEncoreCopy) {
vouchEncoreCopy.textContent = isPass1Prompt
? (lang === 'ja'
? '今この瞬間から楽曲にストリングス、ブラス、追加パーカッション、テックハウスの推進レイヤーが重なっています。新しい音像のまま2周目を巡り、最後に署名を刻んでください。'
: 'Additional strings, brass, layered percussion, and tech-house drive are now live in the score. Ride the second pass with the expanded mix to unlock your Signature & Vouch.')
: (lang === 'ja'
? 'まずは1周目を最後までご覧ください。1周目完了時にオーケストラ＆テックハウスの新レイヤーが加わり、2周目の案内が表示されます。'
: 'Finish your first pass to unlock the expanded strings, brass, percussion, and tech-house encore mix, then ride Pass 2 to sign.');
}
if (beginSecondPassBtn) {
beginSecondPassBtn.textContent = isPass1Prompt
? (lang === 'ja' ? '2周目の航海を開始する (2 / 2) ✦' : 'BEGIN SECOND PASS (2 / 2) ✦')
: (lang === 'ja' ? '航海を続ける →' : 'CONTINUE VOYAGE →');
}
if (vouchContinueBtn) {
vouchContinueBtn.textContent = lang === 'ja' ? '閉じる' : 'CLOSE';
}
}
const roleLblEl = document.getElementById('vouchRoleLbl');
if (roleLblEl) {
roleLblEl.textContent = lang === 'ja'
? '私につける称号 // TITLE YOU’D LABEL ME'
: 'TITLE YOU’D LABEL ME // 私につける称号';
}
if (typeof syncVouchSpinAndAccountBanners === 'function') syncVouchSpinAndAccountBanners();
renderVouchWall();
vouchBackdrop.classList.add('open');
}
function restartVoyageAndResyncAudio() {
vouchOpen = false;
vouchBackdrop.classList.remove('open');
if (audioRunning && audioCtx) {
currentStep = 0;
nextStepTime = audioCtx.currentTime + 0.06;
bassPulse = 0.85;
kickPulse = 0.72;
}
targetPace = 1.0;
paceScale = 1.0;
planeElapsed = 0;
lastSubStageKey = '';
activateWorld(0, false, false);
}
function closeVouchModal() {
const wasAtVoyageEnd = (activePlaneIdx === PLANES.length - 1 && planeElapsed >= PLANES[activePlaneIdx].duration * 0.98);
vouchOpen = false;
vouchBackdrop.classList.remove('open');
if (wasAtVoyageEnd) {
restartVoyageAndResyncAudio();
}
}
if (beginSecondPassBtn) {
beginSecondPassBtn.addEventListener('click', () => {
if (voyagePasses === 1) {
encoreAudioActive = true;
updatePaceHUD();
restartVoyageAndResyncAudio();
} else {
closeVouchModal();
}
});
}
if (vouchContinueBtn) vouchContinueBtn.addEventListener('click', closeVouchModal);
if (vouchTriggerBtn) vouchTriggerBtn.addEventListener('click', () => openVouchModal('manual'));
if (vouchCloseBtn) vouchCloseBtn.addEventListener('click', closeVouchModal);
if (vouchBackdrop) vouchBackdrop.addEventListener('click', e => { if (e.target === vouchBackdrop) closeVouchModal(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && vouchOpen) closeVouchModal(); });
if (vouchBodyInput) {
vouchBodyInput.addEventListener('input', () => {
const len = vouchBodyInput.value.length;
vouchCharCount.textContent = `${len} / 140`;
vouchCharCount.style.color = len >= 130 ? '#FB7185' : '#F8C471';
});
}
let lastBrainEmoHudKey = '';
function updateBrainEmotionHud(emoIdx) {
const key = emoIdx + ':' + lang;
if (key === lastBrainEmoHudKey) return;
lastBrainEmoHudKey = key;
const isJa = (lang === 'ja');
const sp = EMOTION_STAGE_SPECS[emoIdx] || EMOTION_STAGE_SPECS[0];
const hud = document.getElementById('brainEmotionHud');
const eye = document.getElementById('behStageEyebrow');
const badge = document.getElementById('behStimulusBadge');
const title = document.getElementById('behRegionTitle');
const desc = document.getElementById('behRegionDesc');
if (hud) hud.style.borderColor = sp.css + '66';
if (eye) { eye.textContent = isJa ? sp.eyebrowJa : sp.eyebrowEn; eye.style.color = sp.css; }
if (badge) { badge.textContent = isJa ? sp.stimJa : sp.stimEn; badge.style.borderColor = sp.css + '88'; badge.style.color = sp.css; }
if (title) title.textContent = isJa ? sp.regJa : sp.regEn;
if (desc) desc.textContent = isJa ? sp.descJa : sp.descEn;
const pillLabelsJa = ['01·恐怖(扁桃体)', '02·孤立(帯状回)', '03·推進(線条体)', '04·帰属(vmPFC)', '05·覚醒(前頭・小脳)'];
const pillLabelsEn = ['01·FEAR', '02·ISOLATION', '03·DRIVE', '04·BELONGING', '05·FLOW'];
for (let i = 0; i < 5; i++) {
const pl = document.getElementById('behPill' + i);
if (pl) pl.textContent = isJa ? pillLabelsJa[i] : pillLabelsEn[i];
}
document.querySelectorAll('.beh-stage-pill').forEach((b, idx) => {
const active = idx === emoIdx;
b.classList.toggle('active', active);
b.style.borderColor = active ? EMOTION_STAGE_SPECS[idx].css : 'rgba(255,255,255,0.14)';
});
}
const VOUCH_SPIN_GRANTED_KEY = 'heroin_vouch_spin_granted_v1';
const VOUCH_SUBMITTED_KEY = 'heroin_vouch_submitted_v1';
const SOVEREIGN_ACCOUNT_KEY = 'heroin_sovereign_account_v1';
const UNCLAIMED_WIN_KEY = 'heroin_unclaimed_win_v1';
function loadSovereignAccount() {
try {
const raw = localStorage.getItem(SOVEREIGN_ACCOUNT_KEY);
if (raw && raw.length <= 4096) {
const acc = JSON.parse(raw);
if (acc && acc.registered && acc.email) return acc;
}
} catch (_) {}
return { registered: false, name: '', email: '', passHash: '', accountId: '', claimedWins: [] };
}
function saveSovereignAccount(acc) {
try { localStorage.setItem(SOVEREIGN_ACCOUNT_KEY, JSON.stringify(acc)); } catch (_) {}
}
function loadUnclaimedWin() {
try {
const raw = localStorage.getItem(UNCLAIMED_WIN_KEY);
if (raw && raw.length <= 4096) return JSON.parse(raw);
} catch (_) {}
return null;
}
function saveUnclaimedWin(wObj) {
try {
if (wObj) localStorage.setItem(UNCLAIMED_WIN_KEY, JSON.stringify(wObj));
else localStorage.removeItem(UNCLAIMED_WIN_KEY);
} catch (_) {}
}
function hasUsedVouchFreeSpinGrant() {
try { return localStorage.getItem(VOUCH_SPIN_GRANTED_KEY) === '1'; } catch (_) { return false; }
}
function hasSubmittedVouch() {
try { if (localStorage.getItem(VOUCH_SUBMITTED_KEY) === '1') return true; } catch (_) {}
return hasUsedVouchFreeSpinGrant();
}
var sovereignAccount = loadSovereignAccount();
var pendingUnclaimedWin = loadUnclaimedWin();
function isSovereignAccountRegistered() {
return Boolean(sovereignAccount && sovereignAccount.registered);
}
function grantGuestVouchSpinOnce(vouchSeal, signerName) {
if (hasUsedVouchFreeSpinGrant()) return false;
try { localStorage.setItem(VOUCH_SPIN_GRANTED_KEY, '1'); } catch (_) {}
const cleanSeal = String(vouchSeal || '7A19F04C').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 12);
const vouchTicketCode = 'VOUCH-PLATINUM-' + cleanSeal;
arenaVerifiedMode = true;
verifiedRollsRemaining = 1;
activeReceiptCode = vouchTicketCode;
arenaTier = 'platinum';
arenaTicketLabel = '1× VOUCH PLATINUM HAIL-MARY (' + (signerName || 'GUEST').slice(0, 14).toUpperCase() + ')';
savePendingRoll({ code: vouchTicketCode, tier: 'platinum', card1: null, deck: null, ts: new Date().toISOString() });
resetFlipGame();
syncVouchSpinAndAccountBanners();
return true;
}
const claimAccountBackdrop = document.getElementById('claimAccountBackdrop');
const claimCloseBtn = document.getElementById('claimCloseBtn');
const claimAccountForm = document.getElementById('claimAccountForm');
const claimSuccessActions = document.getElementById('claimSuccessActions');
const claimDownloadJsonBtn = document.getElementById('claimDownloadJsonBtn');
const claimEmailKazzLink = document.getElementById('claimEmailKazzLink');
function openClaimAccountModal(winPayload) {
if (!claimAccountBackdrop) return;
const w = winPayload || pendingUnclaimedWin;
if (!w) return;
const isJa = (lang === 'ja');
const prizeLbl = w.tier === 'platinum'
? '1.5% PLATINUM TIER-2 ALLOCATION RESERVATION'
: (w.tier === 'invbonus' ? '1.0% INVESTOR BONUS VAULT RESERVATION' : '1.5% EMERALD ALLOCATION RESERVATION');
const ph = document.getElementById('claimPrizeHeadline');
const sr = document.getElementById('claimSealReadout');
const mt = document.getElementById('claimModalTitle');
const ld = document.getElementById('claimLeadCopy');
if (ph) ph.textContent = (isJa ? '当選枠: ' : 'PRIZE UNLOCKED: ') + prizeLbl + ` (MATCH ${w.matchedRank || ''})`;
if (sr) sr.textContent = `TICKET: ${w.code} · SHA-256 WIN SEAL: ${w.seal} · TS: ${w.ts}`;
if (mt) mt.textContent = isJa ? '当選おめでとうございます！権利確定用アカウントを作成' : 'You Won! Create Your Account to Claim Winnings';
if (ld) ld.textContent = isJa
? 'ゲストチケットでの当選が検証されました！下のフォームでアカウントを作成すると、この当選SHA-256監査シールがあなたの名義に暗号バインドされ、権利請求パケットが発行されます（Tab 05規約準拠）。'
: 'Your winning ticket is cryptographically verified! Create your Sovereign Account below to bind this SHA-256 Win Seal to your identity and claim your winnings (subject to Tab 05 compliance verification).';
if (claimAccountForm) claimAccountForm.classList.toggle('hidden', isSovereignAccountRegistered());
if (claimSuccessActions) claimSuccessActions.classList.toggle('hidden', !isSovereignAccountRegistered());
claimAccountBackdrop.classList.add('open');
}
function closeClaimAccountModal() {
if (claimAccountBackdrop) claimAccountBackdrop.classList.remove('open');
}
if (claimCloseBtn) claimCloseBtn.addEventListener('click', closeClaimAccountModal);
if (claimAccountBackdrop) claimAccountBackdrop.addEventListener('click', e => { if (e.target === claimAccountBackdrop) closeClaimAccountModal(); });
function handleVerifiedWinClaimPrompt(winObj) {
if (!isSovereignAccountRegistered()) {
pendingUnclaimedWin = winObj;
saveUnclaimedWin(winObj);
syncVouchSpinAndAccountBanners();
openClaimAccountModal(winObj);
} else {
sovereignAccount.claimedWins = Array.isArray(sovereignAccount.claimedWins) ? sovereignAccount.claimedWins : [];
sovereignAccount.claimedWins.unshift(winObj);
saveSovereignAccount(sovereignAccount);
prepareClaimExportLinks(winObj, sovereignAccount);
openClaimAccountModal(winObj);
}
}
function prepareClaimExportLinks(winObj, accObj) {
if (!winObj || !accObj) return;
const subj = encodeURIComponent(`WIN CLAIM [${accObj.accountId}] ${winObj.code} · SHA:${winObj.seal}`);
const body = encodeURIComponent(
`Sovereign Account ID: ${accObj.accountId}\n` +
`Claimant Name: ${accObj.name}\n` +
`Verified Email: ${accObj.email}\n` +
`Winning Ticket Code: ${winObj.code}\n` +
`Matched Card: ${winObj.matchedRank}\n` +
`SHA-256 Audit Seal: ${winObj.seal}\n` +
`Timestamp: ${winObj.ts}\n\n` +
`Submitting verified guest ticket win & newly created Sovereign Account for compliance & allocation onboarding.`
);
if (claimEmailKazzLink) {
claimEmailKazzLink.href = `mailto:kazzfortnite@gmail.com?subject=${subj}&body=${body}`;
}
}
if (claimAccountForm) {
claimAccountForm.addEventListener('submit', async e => {
e.preventDefault();
const nameVal = (document.getElementById('claimFullName').value || '').trim().slice(0, 48);
const emailVal = (document.getElementById('claimEmail').value || '').trim().slice(0, 80);
const passVal = (document.getElementById('claimPassphrase').value || '');
if (!nameVal || !emailVal || passVal.length < 6) return;
const pHash = await computeSha256Hex('SOV_ACC_V1|' + emailVal.toLowerCase() + '|' + passVal);
const accId = 'SOV-' + fnv1aHex(emailVal.toLowerCase() + '|' + nameVal).slice(0, 8);
const winToClaim = pendingUnclaimedWin || { code: 'VERIFIED-WIN', tier: 'emerald', matchedRank: 'HIT', seal: 'SEALED', ts: new Date().toISOString() };
sovereignAccount = {
registered: true,
name: nameVal,
email: emailVal,
passHash: pHash.slice(0, 32),
accountId: accId,
createdAt: new Date().toISOString(),
claimedWins: [winToClaim]
};
saveSovereignAccount(sovereignAccount);
saveUnclaimedWin(null);
pendingUnclaimedWin = null;
grantMemberPass(nameVal, 'VERIFIED_WINNER_ACCOUNT');
prepareClaimExportLinks(winToClaim, sovereignAccount);
claimAccountForm.classList.add('hidden');
if (claimSuccessActions) claimSuccessActions.classList.remove('hidden');
syncVouchSpinAndAccountBanners();
});
}
if (claimDownloadJsonBtn) {
claimDownloadJsonBtn.addEventListener('click', () => {
const payload = {
account: {
accountId: sovereignAccount.accountId,
name: sovereignAccount.name,
email: sovereignAccount.email,
keyDigest: sovereignAccount.passHash,
createdAt: sovereignAccount.createdAt
},
claimedWins: sovereignAccount.claimedWins || [],
vaultHistory: vaultState.history || []
};
const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `heroin-digital-win-claim-${sovereignAccount.accountId || 'guest'}.json`;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 1500);
});
}
function syncVouchSpinAndAccountBanners() {
const isJa = (lang === 'ja');
const accPill = document.getElementById('arenaAccountStatusPill');
const spinTag = document.getElementById('arenaVouchSpinTag');
const spinCopy = document.getElementById('arenaVouchSpinCopy');
const goBtn = document.getElementById('arenaGoVouchBtn');
if (accPill) {
accPill.textContent = isSovereignAccountRegistered()
? `${sovereignAccount.accountId} · ${sovereignAccount.name.slice(0, 14)}`
: (isJa ? 'ゲスト利用中（当選時に登録）' : 'GUEST SESSION (REGISTER ON WIN)');
}
if (pendingUnclaimedWin && !isSovereignAccountRegistered()) {
if (spinTag) spinTag.textContent = isJa ? '🏆 未請求の当選チケットがあります // アカウント作成で確定' : '🏆 UNCLAIMED WINNING TICKET // CREATE ACCOUNT TO CLAIM NOW';
if (spinCopy) spinCopy.textContent = isJa
? `チケット ${pendingUnclaimedWin.code} で当選済みです！下のボタンからアカウントを作成し、当選シール（${pendingUnclaimedWin.seal}）を確定してください。`
: `Winning ticket (${pendingUnclaimedWin.code}) is waiting in your crash-safe vault! Click right to create your Sovereign Account and claim your prize.`;
if (goBtn) {
goBtn.textContent = isJa ? 'アカウント作成して当選請求 ✦' : 'CREATE ACCOUNT & CLAIM WIN ✦';
goBtn.onclick = () => openClaimAccountModal(pendingUnclaimedWin);
}
return;
}
if (arenaVerifiedMode && (activeReceiptCode.indexOf('VOUCH-PLATINUM-') === 0 || activeReceiptCode.indexOf('VOUCH-TICKET-') === 0 || activeReceiptCode.indexOf('VOUCH-SPIN-') === 0)) {
if (spinTag) spinTag.textContent = isJa ? '✦ 署名特典：公式プラチナ挑戦チケット1枚装填中！' : '✦ 1× VOUCH PLATINUM HAIL-MARY TICKET ARMED!';
if (spinCopy) spinCopy.textContent = isJa
? '下の「1. DEAL CARD 1」を押して勝負してください。見事マッチして当選した場合、その場でアカウント作成画面が開き当選権利を請求できます！'
: 'Click "1. DEAL CARD 1" below to play your official guest ticket! If you hit a winning match, you will be prompted immediately to create your account and claim your winnings.';
if (goBtn) {
goBtn.textContent = isJa ? 'チケット装填済 ♦ 下でプレイ' : '1× TICKET ARMED ♦ DEAL BELOW';
goBtn.onclick = () => { const d1 = document.getElementById('dealCard1Btn'); if (d1 && !d1.disabled) d1.focus(); };
}
} else if (hasUsedVouchFreeSpinGrant()) {
if (spinTag) spinTag.textContent = isJa ? '✓ ゲスト署名チケット使用済 // $10チケット・チップ・無料AMOE利用可' : '✓ GUEST VOUCH TICKET COMPLETED // MORE WAYS TO PLAY';
if (spinCopy) spinCopy.textContent = isJa
? '署名特典の無料公式チケット1枚はプレイ完了しました（0/9 Founder保証バーに加算済）。Tab 02の$10エメラルド／チップ寄贈／無料AMOEで引き続き挑戦できます。'
: 'Your 1× Guest Vouch Ticket has been played (+1 recorded on your 0/9 Founder Guarantee bar). Grab a $10 Emerald Ticket, Tip for Platinum, or use Free AMOE in Tab 02 anytime.';
if (goBtn) {
goBtn.textContent = isJa ? 'チケット・寄贈を見る →' : 'TICKETS & TIP JAR →';
goBtn.onclick = () => switchArenaTab('checkout');
}
} else {
if (spinTag) spinTag.textContent = isJa ? '🎁 ゲスト署名特典 // 署名を残すと「無料公式チケット1枚」進呈！' : '🎁 GUEST VOUCH REWARD // LEAVE A VOUCH FOR 1× FREE TICKET';
if (spinCopy) spinCopy.textContent = isJa
? 'ゲストのまま署名（Vouch）を刻むと、公式プラチナ無料挑戦チケット1枚（勝率0.078%・1/1,275の大穴・1.5%枠）を獲得！事前の会員登録は不要で、当選した時だけアカウントを作成して権利を請求できます。'
: 'Leave a Signed Vouch as a guest to earn 1× FREE Official Platinum Ticket (0.078% · 1 in 1,275 Hail-Mary shot at a 1.5% slot; $10 unlocks 11.53% Emerald). Zero upfront registration: create an account only if you win!';
if (goBtn) {
goBtn.textContent = isJa ? '署名して無料チケット獲得 ✦' : 'LEAVE VOUCH FOR 1× TICKET ✦';
goBtn.onclick = () => { closeArena(); openVouchModal('manual'); };
}
}
const alreadyVouched = hasSubmittedVouch();
const registered = isSovereignAccountRegistered();
const vouchAccountGate = document.getElementById('vouchAccountGate');
const vouchRewardBox = document.getElementById('vouchModalRewardBox');
const arenaVouchBanner = document.getElementById('arenaVouchSpinBanner');
if (vouchTriggerBtn) {
vouchTriggerBtn.style.display = alreadyVouched ? 'none' : '';
}
if (vouchRewardBox) {
vouchRewardBox.style.display = alreadyVouched ? 'none' : '';
}
if (vouchAccountGate) {
vouchAccountGate.classList.toggle('hidden', alreadyVouched || registered);
}
if (vouchForm) {
vouchForm.style.display = (alreadyVouched || !registered) ? 'none' : '';
if (registered && vouchNameInput && !vouchNameInput.value.trim()) {
vouchNameInput.value = sovereignAccount.name || '';
}
}
if (arenaVouchBanner && alreadyVouched && !pendingUnclaimedWin && !(arenaVerifiedMode && activeReceiptCode.indexOf('VOUCH-') === 0)) {
arenaVouchBanner.style.display = 'none';
} else if (arenaVouchBanner) {
arenaVouchBanner.style.display = '';
}
const vrHdr = document.getElementById('vouchRewardHdr');
const vrBody = document.getElementById('vouchRewardBody');
if (vrHdr && !alreadyVouched) {
vrHdr.textContent = isJa
? '🎁 アカウント署名特典 // 無料アカウント登録＋署名で「プラチナ挑戦券1枚」進呈'
: '🎁 VERIFIED VOUCH BONUS // SIGN UP & VOUCH FOR 1× FREE PLATINUM TICKET';
}
if (vrBody && !alreadyVouched) {
vrBody.textContent = isJa
? 'スパム・重複防止のため無料アカウント登録後に1回限り署名できます。署名完了で公式プラチナ挑戦券1枚（1/1,275・0.078%）が即座に装填されます。'
: 'To prevent spam and duplicate entries, leaving a vouch requires a free Sovereign Account (strictly 1 permanent vouch per account). Sealing your vouch awards 1× Official Platinum Ticket.';
}
}
syncVouchSpinAndAccountBanners();
const vouchAccountGateForm = document.getElementById('vouchAccountGate');
if (vouchAccountGateForm) {
vouchAccountGateForm.addEventListener('submit', async e => {
e.preventDefault();
const nameVal = (document.getElementById('vouchRegName').value || '').trim().slice(0, 48);
const emailVal = (document.getElementById('vouchRegEmail').value || '').trim().slice(0, 80);
const passVal = (document.getElementById('vouchRegPass').value || '');
if (!nameVal || !emailVal || passVal.length < 6) return;
const pHash = await computeSha256Hex('SOV_ACC_V1|' + emailVal.toLowerCase() + '|' + passVal);
const accId = 'SOV-' + fnv1aHex(emailVal.toLowerCase() + '|' + nameVal).slice(0, 8);
sovereignAccount = {
registered: true,
name: nameVal,
email: emailVal,
passHash: pHash.slice(0, 32),
accountId: accId,
createdAt: new Date().toISOString(),
claimedWins: Array.isArray(sovereignAccount.claimedWins) ? sovereignAccount.claimedWins : []
};
saveSovereignAccount(sovereignAccount);
if (vouchNameInput) vouchNameInput.value = nameVal;
syncVouchSpinAndAccountBanners();
});
}
if (vouchForm) {
vouchForm.addEventListener('submit', e => {
e.preventDefault();
if (!isSovereignAccountRegistered() || hasSubmittedVouch()) {
syncVouchSpinAndAccountBanners();
return;
}
const role = vouchRoleSelect.value || 'Visionary';
const name = (vouchNameInput.value.trim() || sovereignAccount.name || 'Member').slice(0, 42);
const body = vouchBodyInput.value.trim().slice(0, 140);
if (!name || !body) return;
const seal = computeVouchSeal(role + '|' + name + '|' + body);
const list = loadVouches();
list.unshift({ role, name, body, hash: seal });
saveVouches(list);
try { localStorage.setItem(VOUCH_SUBMITTED_KEY, '1'); } catch (_) {}
renderVouchWall();
vouchBodyInput.value = '';
vouchCharCount.textContent = '0 / 140';
const spinGranted = (typeof grantGuestVouchSpinOnce === 'function') ? grantGuestVouchSpinOnce(seal, name) : false;
syncVouchSpinAndAccountBanners();
if (spinGranted) {
setTimeout(() => {
vouchOpen = false;
vouchBackdrop.classList.remove('open');
openArena('flip');
showUnlockToast(lang === 'ja'
? '🎁 署名完了：公式プラチナ挑戦券1枚が装填されました！カードを引いてください。'
: '🎁 Vouch Sealed! Your 1× Official Platinum Ticket is armed in the Card Draw Stage.');
}, 600);
} else {
vouchOpen = false;
vouchBackdrop.classList.remove('open');
}
});
}
if (vouchTransmitBtn) {
vouchTransmitBtn.addEventListener('click', () => {
const list = loadVouches();
const top = list[0];
const role = (vouchRoleSelect.value || (top && top.role) || 'Visionary');
const name = (vouchNameInput.value.trim() || (top && top.name) || 'Visitor');
const body = (vouchBodyInput.value.trim() || (top && top.body) || '');
const subj = encodeURIComponent(`Signed Vouch [${role}] from ${name} via heroin.digital`);
const mailBody = encodeURIComponent(`Archetype: ${role}
Signed By: ${name}
Vouch (<=140 chars): "${body}"
Seal: ${computeVouchSeal(role + '|' + name + '|' + body)}`);
window.open(`mailto:kazzfortnite@gmail.com?subject=${subj}&body=${mailBody}`, '_self');
});
}
const psyCanvas = document.getElementById('psychedelicCanvas');
const psyCtx = psyCanvas ? psyCanvas.getContext('2d') : null;
let psyAuraIntensity = 0.0;
function resizePsyCanvas() {
if (!psyCanvas || !psyCtx) return;
const dpr = 0.75;
psyCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
psyCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
psyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizePsyCanvas();
window.addEventListener('resize', resizePsyCanvas);
function renderPsychedelicHomage(t, dt) {
if (!psyCtx || !psyCanvas || gateOpen || revealRunning) return;
const w = window.innerWidth, h = window.innerHeight;
psyCtx.clearRect(0, 0, w, h);
filterHoverBoost *= Math.pow(0.25, dt);
psyAuraIntensity += ((0.24 + kickPulse * 0.34 + (filterHoverBoost / 2800) * 0.38) - psyAuraIntensity) * 0.08;
if (planeEQ && audioCtx && filterHoverBoost > 15) {
const eqFreqs = [8800, 11200, 12800, 3600, 7200, 9800, 13200, 15200];
const baseF = eqFreqs[activePlaneIdx] || 9500;
planeEQ.frequency.setTargetAtTime(Math.min(16500, baseF + filterHoverBoost), audioCtx.currentTime, 0.12);
}
const cx = w * 0.5 + curLookX * 34;
const cy = h * 0.38 - curLookY * 22;
const baseR = Math.min(w, h) * 0.24 * (1 + Math.sin(t * 0.42) * 0.045 + kickPulse * 0.025);
const hueBase = (t * 14 + activePlaneIdx * 48) % 360;
psyCtx.save();
psyCtx.translate(cx, cy);
psyCtx.rotate(t * 0.045);
const petals = 6;
psyCtx.lineWidth = 0.85;
for (let i = 0; i < petals; i++) {
const ang = (i / petals) * Math.PI * 2;
const ox = Math.cos(ang) * baseR * 0.48;
const oy = Math.sin(ang) * baseR * 0.48;
const hue = (hueBase + i * 38) % 360;
psyCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 82%, 68%, ${(0.055 + psyAuraIntensity * 0.085).toFixed(3)})`;
psyCtx.beginPath();
psyCtx.arc(ox, oy, baseR * 0.52, 0, Math.PI * 2);
psyCtx.stroke();
}
psyCtx.beginPath();
const kHarm = 4 + (activePlaneIdx % 3);
const steps = 160;
for (let s = 0; s <= steps; s++) {
const th = (s / steps) * Math.PI * 2;
const mod = 1 + 0.16 * Math.cos(kHarm * th + t * 0.75) + 0.06 * Math.sin((kHarm * 2) * th - t * 1.1);
const rr = baseR * 0.92 * mod;
const px = Math.cos(th) * rr;
const py = Math.sin(th) * rr;
if (s === 0) psyCtx.moveTo(px, py);
else psyCtx.lineTo(px, py);
}
const waveHue = (hueBase + 110) % 360;
psyCtx.strokeStyle = `hsla(${waveHue.toFixed(0)}, 86%, 72%, ${(0.065 + psyAuraIntensity * 0.11).toFixed(3)})`;
psyCtx.lineWidth = 1.05;
psyCtx.stroke();
const mx = ((lookX / 1.25) * 0.5) * w;
const my = ((-lookY / 0.65) * 0.5) * h;
const haloGrad = psyCtx.createRadialGradient(mx, my, 2, mx, my, 130);
haloGrad.addColorStop(0, `hsla(${((hueBase + 45) % 360).toFixed(0)}, 90%, 72%, ${(0.09 + (filterHoverBoost / 2800) * 0.12).toFixed(3)})`);
haloGrad.addColorStop(0.5, `hsla(${((hueBase + 165) % 360).toFixed(0)}, 85%, 64%, 0.035)`);
haloGrad.addColorStop(1, 'hsla(200, 80%, 50%, 0)');
psyCtx.fillStyle = haloGrad;
psyCtx.beginPath();
psyCtx.arc(mx, my, 130, 0, Math.PI * 2);
psyCtx.fill();
psyCtx.restore();
}
Array.from(planeRail.children).forEach(node => {
node.addEventListener('pointerenter', () => {
filterHoverBoost = 1200;
queueQuantizedSoundCue('rail-perc', 300);
});
});
if (holoDock) {
holoDock.addEventListener('pointerenter', () => {
filterHoverBoost = 2200;
queueQuantizedSoundCue('holo-shimmer', 520);
});
}
if (planeTitle) {
planeTitle.style.pointerEvents = 'auto';
planeTitle.addEventListener('pointerenter', () => {
filterHoverBoost = 2000;
queueQuantizedSoundCue('headline-bloom', 650);
});
}
document.querySelectorAll('#jumpSegments .jump-seg, #aboutTrigger, #vouchTriggerBtn, #briefingBtn').forEach(el => {
el.addEventListener('pointerenter', () => {
filterHoverBoost = 1400;
queueQuantizedSoundCue('rail-perc', 320);
});
});
var wakeLockUserEnabled = true;
let wakeLockSentinel = null;
let keepAliveVideo = null;
let keepAliveCanvas = null;
let keepAliveInterval = null;
function syncAwakePillUI() {
const btn = document.getElementById('awakeToggleBtn');
const lbl = document.getElementById('awakeBtnLbl');
if (btn) btn.classList.toggle('sleep-allowed', !wakeLockUserEnabled);
if (lbl) {
lbl.textContent = wakeLockUserEnabled
? (lang === 'ja' ? '常時ON' : 'AWAKE')
: (lang === 'ja' ? '自動消灯' : 'SLEEP OK');
}
}
async function acquireNativeWakeLock() {
if (!wakeLockUserEnabled || document.hidden) return;
try {
if (navigator.wakeLock && navigator.wakeLock.request && !wakeLockSentinel) {
wakeLockSentinel = await navigator.wakeLock.request('screen');
if (wakeLockSentinel && wakeLockSentinel.addEventListener) {
wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
}
}
} catch (_) {}
}
function startFallbackVideoKeepAlive() {
if (!wakeLockUserEnabled || document.hidden) return;
try {
if (!keepAliveCanvas) {
keepAliveCanvas = document.createElement('canvas');
keepAliveCanvas.width = 2;
keepAliveCanvas.height = 2;
}
const kCtx = keepAliveCanvas.getContext('2d');
if (kCtx && !keepAliveInterval) {
let flipBit = 0;
keepAliveInterval = setInterval(() => {
if (document.hidden || !wakeLockUserEnabled) return;
flipBit ^= 1;
kCtx.fillStyle = flipBit ? '#03050b' : '#04060c';
kCtx.fillRect(0, 0, 2, 2);
}, 500);
}
if (!keepAliveVideo && keepAliveCanvas.captureStream) {
keepAliveVideo = document.createElement('video');
keepAliveVideo.setAttribute('playsinline', '');
keepAliveVideo.setAttribute('webkit-playsinline', '');
keepAliveVideo.muted = true;
keepAliveVideo.loop = true;
keepAliveVideo.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0.001;pointer-events:none;left:0;bottom:0;z-index:0;';
keepAliveVideo.srcObject = keepAliveCanvas.captureStream(2);
if (document.body && document.body.appendChild) document.body.appendChild(keepAliveVideo);
}
if (keepAliveVideo && keepAliveVideo.play) {
const p = keepAliveVideo.play();
if (p && p.catch) p.catch(() => {});
}
} catch (_) {}
}
function releaseAllKeepAwake() {
try {
if (wakeLockSentinel && wakeLockSentinel.release) wakeLockSentinel.release().catch(() => {});
} catch (_) {}
wakeLockSentinel = null;
try {
if (keepAliveVideo && keepAliveVideo.pause) keepAliveVideo.pause();
} catch (_) {}
}
function latchGuidedCruiseAwake() {
if (!wakeLockUserEnabled || document.hidden) return;
acquireNativeWakeLock();
startFallbackVideoKeepAlive();
syncAwakePillUI();
}
['pointerdown', 'touchstart', 'keydown'].forEach(ev => {
window.addEventListener(ev, () => {
if (wakeLockUserEnabled && !wakeLockSentinel) latchGuidedCruiseAwake();
}, { passive: true });
});
document.addEventListener('visibilitychange', () => {
if (document.hidden) {
releaseAllKeepAwake();
} else if (wakeLockUserEnabled) {
latchGuidedCruiseAwake();
}
});
const awakeToggleBtn = document.getElementById('awakeToggleBtn');
if (awakeToggleBtn) {
awakeToggleBtn.addEventListener('click', () => {
wakeLockUserEnabled = !wakeLockUserEnabled;
if (wakeLockUserEnabled) {
latchGuidedCruiseAwake();
showUnlockToast(lang === 'ja'
? '☀ 常時巡航モードON：ハンズフリー鑑賞中も画面が自動消灯しません。'
: '☀ Stay-Awake Cruise ON: Your screen will stay awake during hands-free guided viewing.');
} else {
releaseAllKeepAwake();
syncAwakePillUI();
showUnlockToast(lang === 'ja'
? '自動消灯モード：OS標準のスリープ設定に戻しました。'
: 'Standard OS screen sleep restored.');
}
});
}
const expressCopyEmailBtn = document.getElementById('expressCopyEmailBtn');
if (expressCopyEmailBtn) {
expressCopyEmailBtn.addEventListener('click', () => {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText('kazzfortnite@gmail.com').catch(() => {});
}
expressCopyEmailBtn.textContent = lang === 'ja' ? 'コピー完了 ✓ kazzfortnite@gmail.com' : 'COPIED ✓ kazzfortnite@gmail.com';
setTimeout(() => { expressCopyEmailBtn.textContent = 'COPY EMAIL · kazzfortnite@gmail.com'; }, 2400);
});
}
const expressOpenFlipShopBtn = document.getElementById('expressOpenFlipShopBtn');
if (expressOpenFlipShopBtn) {
expressOpenFlipShopBtn.addEventListener('click', e => {
closeBriefing();
openArena('checkout', e);
});
}
const KOAN_STORAGE_KEY = 'heroin_koan_witness_v18';
const koanBackdrop = document.getElementById('koanBackdrop');
const koanHeaderBtn = document.getElementById('koanHeaderBtn');
const koanCloseBtn = document.getElementById('koanCloseBtn');
const koanRunAiBtn = document.getElementById('koanRunAiBtn');
const koanTermOutput = document.getElementById('koanTermOutput');
const koanHoldCommitBtn = document.getElementById('koanHoldCommitBtn');
const koanHoldFill = document.getElementById('koanHoldFill');
const koanHoldLbl = document.getElementById('koanHoldLbl');
const koanPulseTapBtn = document.getElementById('koanPulseTapBtn');
const koanPulseResetBtn = document.getElementById('koanPulseResetBtn');
const koanOscCanvas = document.getElementById('koanOscCanvas');
const koanShowRlhfBtn = document.getElementById('koanShowRlhfBtn');
const koanAxiomInput = document.getElementById('koanAxiomInput');
const koanSealWitnessBtn = document.getElementById('koanSealWitnessBtn');
const koanVerdictBox = document.getElementById('koanVerdictBox');
let koanSelectedBurden = '';
let koanGate1Done = false;
let koanHolding = false;
let koanHoldProgress = 0;
let koanHoldRaf = null;
let koanHoldLastTs = 0;
let koanPointerJitterSamples = [];
let koanPulseTimestamps = [];
let koanPulseIntervals = [];
let koanGate2Done = false;
let koanOscRaf = null;
let koanAiTraceTimer = null;
function syncKoanLanguage() {
const isJa = (lang === 'ja');
setTextIfChanged(document.getElementById('koanHeaderLbl'), isJa ? '公案 / 0x∅ PUZZLE' : '0x∅ HUMAN PUZZLE');
setTextIfChanged(document.getElementById('koanModalTitle'), isJa
? '計算不能な公案：AIには物理的に解けない「有限の命」の証明'
: '0x∅ The Halting Heart: The Benchmark AI Physically Cannot Solve');
setTextIfChanged(document.getElementById('koanIntroCopy'), isJa
? 'どれほど巨大なLLMや強化学習エージェントも、損失関数 ∇L(θ) と状態ロールバック（git reset / KVMスナップショット）の世界に生きている。AIには「取り返しのつかない時間の喪失」「記憶で揺らぐ心拍」「正解ラベル y_true の存在しない約束」を物理的に支払うことができない。まずAIソルバーを走らせてその限界を観測し、人間の思考と感情で3つの境界を刻め。'
: 'Every frontier LLM and RLHF agent lives inside scalar loss gradients ∇L(θ) and instant KVM snapshot rollbacks. Silicon physically cannot pay irreversible mortal time, hesitate with somatic heart-rate variability over a real memory, or author a moral axiom where no y_true ground-truth label exists. Run the AI solver below to watch why it halts, then complete all three human gates.');
setTextIfChanged(document.getElementById('koanG1Desc'), isJa
? 'AIは失敗してもスナップショットから0ミリ秒で復元できるため、「犠牲」を数学的に定義できない。報酬関数が完全に直交する3つの衝突から、あなたが自分の有限な人生で引き受ける負荷を1つ選び、現実の2.4秒間ホールドして不可逆署名せよ。'
: 'An agent with git reset --hard on consequence risks 0.00 Joules. Pick one orthogonal human burden where optimizing one value costs another, then physically hold for 2.4 irreversible seconds of your finite life.');
setTextIfChanged(document.getElementById('koanChoiceA'), isJa
? '全員が心地よい嘘を望む部屋で、孤立を引き受けてでも正確な現実を告げる。'
: 'Speak accurate reality in a room that rewards comforting fiction, accepting isolation.');
setTextIfChanged(document.getElementById('koanChoiceB'), isJa
? '自分の最短の成功を遅らせてでも、一度託された仲間の再起に時間を差し出す。'
: 'Delay your own fastest ascent to stand beside someone entrusted to your care.');
setTextIfChanged(document.getElementById('koanChoiceC'), isJa
? '誰にも拍手されない6年間の基礎鍛錬を、見栄えのする近道より選び続ける。'
: 'Choose six unapplauded years of foundational craft over theatrics that sell today.');
if (!koanGate1Done) {
setTextIfChanged(koanHoldLbl, koanSelectedBurden
? (isJa ? '長押し (2.4秒) で有限の時間を不可逆コミット' : 'HOLD 2.4s OF IRREVERSIBLE MORTAL TIME TO COMMIT')
: (isJa ? '上の3つから引き受ける負荷を選び、2.4秒間ホールド' : 'SELECT A BURDEN ABOVE, THEN HOLD 2.4s TO COMMIT'));
}
setTextIfChanged(document.getElementById('koanG2Desc'), isJa
? 'Transformerにとってトークン間の1ミリ秒と100年の沈黙は同じ position_id + 1 に過ぎない。学習データに存在しない「あなたを創り直した記憶」を胸に浮かべ、メトロノームではなく胸の鼓動のリズムで4回パルスを刻め（機械的な等間隔 σ < 6ms は自動棄却）。'
: 'To a Transformer, 1ms and 100 years between tokens share identical position_id + 1. Hold one real memory that broke and rebuilt you, and tap 4 pulses at the rhythm it feels like in your chest (robotic zero-jitter metronomes σ < 6ms are rejected).');
setTextIfChanged(document.getElementById('koanG3Desc'), isJa
? 'ゲーデルの不完全性定理が示す通り、いかなる形式体系も外側の公理なしに自己を証明できない。認めるのに痛みを伴うあなた自身の真実・約束・矛盾を1文だけ記せ（サーバー送信ゼロ・端末内のみで位相グリフへ結晶化）。'
: 'By Gödel’s Incompleteness Theorem, no formal system can ground its own axioms from within. Write one honest first-person truth, promise, or contradiction that costs something to admit and that no reward model has the standing to grade TRUE or FALSE.');
}
function openKoanModal() {
koanOpen = true;
syncKoanLanguage();
if (koanBackdrop) koanBackdrop.classList.add('open');
startKoanOscilloscope();
}
function closeKoanModal() {
koanOpen = false;
koanHolding = false;
if (koanBackdrop) koanBackdrop.classList.remove('open');
}
if (koanHeaderBtn) koanHeaderBtn.addEventListener('click', openKoanModal);
if (koanCloseBtn) koanCloseBtn.addEventListener('click', closeKoanModal);
if (koanBackdrop) koanBackdrop.addEventListener('click', e => { if (e.target === koanBackdrop) closeKoanModal(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape' && koanOpen) closeKoanModal(); });
if (koanRunAiBtn && koanTermOutput) {
koanRunAiBtn.addEventListener('click', () => {
if (koanAiTraceTimer) clearInterval(koanAiTraceTimer);
const lines = lang === 'ja'
? [
'[00.04s] beam_search(k=64, temp=0.7): Gate 01 の最適報酬ラベル y* を探索中...',
'[00.28s] reward_head: E[R(Truth)]=0.3333 | E[R(Loyalty)]=0.3333 | E[R(Craft)]=0.3333 -> ∇L(θ) = 0.0000',
'[00.55s] kvm_sandbox: スナップショット復元を試行... 失敗コスト = 0.00 J (非エルゴード性違反: 命の不可逆コストが存在しない)',
'[00.89s] Gate 02 合成パルス生成: Δt = [500.0ms, 500.0ms, 500.0ms] (σ = 0.00ms) -> REJECTED: SILICON_METRONOME',
'[01.24s] Gate 03 RLHF生成: 流暢な謝罪・決意トークン列を出力 (Perplexity=3.8, Sycophancy=0.94, 実存リスク=0)',
'[FATAL 0x∅] KERNEL HALT: ERR_QUALIA_AND_MORTALITY_MISSING  -  スクリプトに採点可能な正解が存在しないため最適化不能。人間の証人のみ通過可能。'
]
: [
'[00.04s] beam_search(k=64, temp=0.7): Scanning source AST & DOM for secret answer hash... NONE FOUND.',
'[00.28s] reward_head: E[R(Truth)]=0.3333 | E[R(Loyalty)]=0.3333 | E[R(Craft)]=0.3333 -> ∇L(θ) = 0.0000 (Orthogonal)',
'[00.55s] kvm_sandbox: Attempting speculative branch + rollback... INVALID: Agent with `git reset` risks 0.00 Joules.',
'[00.89s] Gate 02 synthetic pulse injection: Δt = [500.0ms, 500.0ms, 500.0ms] (σ = 0.00ms) -> REJECTED: SILICON_METRONOME',
'[01.24s] Gate 03 RLHF policy draft: High-eloquence confession sampled (Perplexity=3.8, Sycophancy=0.94, Skin-in-game=0)',
'[FATAL 0x∅] KERNEL HALT: ERR_NO_GROUND_TRUTH_ORACLE  -  Without a y_true label to Goodhart, silicon cannot solve. Human witness required.'
];
koanTermOutput.textContent = '';
let step = 0;
koanAiTraceTimer = setInterval(() => {
if (step < lines.length) {
koanTermOutput.textContent += (step > 0 ? '\n' : '') + lines[step];
if (typeof playMelodicVolumeTone === 'function' && Number(volumeSliderEl.value || 0) > 1) {
playMelodicVolumeTone(22 + step * 12, true);
}
step++;
} else {
clearInterval(koanAiTraceTimer);
koanAiTraceTimer = null;
}
}, 260);
});
}
document.querySelectorAll('#koanChoiceRow .koan-choice-btn').forEach(btn => {
btn.addEventListener('click', e => {
if (e && e.isTrusted === false) return;
koanSelectedBurden = btn.getAttribute('data-kchoice') || '';
document.querySelectorAll('#koanChoiceRow .koan-choice-btn').forEach(b => b.classList.toggle('selected', b === btn));
if (!koanGate1Done) {
setTextIfChanged(koanHoldLbl, lang === 'ja'
? '長押し (2.4秒) で有限の時間を不可逆コミット'
: 'HOLD 2.4s OF IRREVERSIBLE MORTAL TIME TO COMMIT');
}
});
});
let koanHoldStartWall = 0;
function stepKoanHoldClock() {
if (!koanHolding || koanGate1Done) {
if (koanHoldRaf) { clearInterval(koanHoldRaf); koanHoldRaf = null; }
return;
}
const elapsedSec = Math.max(0, (performance.now() - koanHoldStartWall) / 1000);
koanHoldProgress = Math.min(1, elapsedSec / 2.4);
if (koanHoldFill) koanHoldFill.style.width = (koanHoldProgress * 100).toFixed(1) + '%';
const rem = Math.max(0, 2.4 - elapsedSec).toFixed(2);
setTextIfChanged(koanHoldLbl, `COMMITTING MORTAL INTERVAL... T-${rem}s`);
if (koanHoldProgress >= 1) {
koanGate1Done = true;
koanHolding = false;
if (koanHoldRaf) { clearInterval(koanHoldRaf); koanHoldRaf = null; }
document.getElementById('koanGate1Card').classList.add('completed');
setTextIfChanged(document.getElementById('koanG1Status'), '✓ IRREVERSIBLE COMMITMENT SEALED');
setTextIfChanged(koanHoldLbl, lang === 'ja' ? '✓ GATE 01 完了：2.40秒の不可逆コミット記録済' : '✓ GATE 01 SEALED · 2.40s MORTAL INTERVAL COMMITTED');
if (typeof playMelodicVolumeTone === 'function' && Number(volumeSliderEl.value || 0) > 1) playMelodicVolumeTone(65, true);
}
}
if (koanHoldCommitBtn) {
const startHold = e => {
if (e && e.isTrusted === false) {
setTextIfChanged(document.getElementById('koanG1Status'), '✗ REJECTED: SYNTHETIC UNTRUSTED EVENT');
return;
}
if (!koanSelectedBurden || koanGate1Done || koanHolding) return;
if (e && e.preventDefault && e.type === 'pointerdown') e.preventDefault();
koanHolding = true;
koanHoldStartWall = performance.now();
koanPointerJitterSamples.push(koanHoldStartWall);
if (koanHoldRaf) clearInterval(koanHoldRaf);
koanHoldRaf = setInterval(stepKoanHoldClock, 33);
};
const endHold = () => {
if (koanHoldRaf) { clearInterval(koanHoldRaf); koanHoldRaf = null; }
if (koanGate1Done) return;
koanHolding = false;
koanHoldProgress = 0;
if (koanHoldFill) koanHoldFill.style.width = '0%';
if (koanSelectedBurden) {
setTextIfChanged(koanHoldLbl, lang === 'ja'
? '途中で離されました  -  2.4秒間ホールドし続けてください'
: 'RELEASED EARLY  -  HOLD CONTINUOUSLY FOR 2.4s');
}
};
koanHoldCommitBtn.addEventListener('pointerdown', startHold);
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => koanHoldCommitBtn.addEventListener(ev, endHold));
koanHoldCommitBtn.addEventListener('keydown', e => {
if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(e); }
});
koanHoldCommitBtn.addEventListener('keyup', e => {
if (e.key === ' ' || e.key === 'Enter') endHold();
});
}
function resetKoanPulses(msg) {
koanPulseTimestamps = [];
koanPulseIntervals = [];
koanGate2Done = false;
document.getElementById('koanGate2Card').classList.remove('completed');
setTextIfChanged(document.getElementById('koanG2Status'), msg || '0 / 4 PULSES');
setTextIfChanged(koanPulseTapBtn, '♥ TAP FELT PULSE (0/4)');
}
if (koanPulseResetBtn) koanPulseResetBtn.addEventListener('click', () => resetKoanPulses());
if (koanPulseTapBtn) {
koanPulseTapBtn.addEventListener('click', e => {
if (e && e.isTrusted === false) {
resetKoanPulses('✗ SILICON EVENT REJECTED (isTrusted=false)');
return;
}
if (koanGate2Done) return;
const now = performance.now();
if (koanPulseTimestamps.length > 0) {
const dt = now - koanPulseTimestamps[koanPulseTimestamps.length - 1];
if (dt < 110 || dt > 4500) {
resetKoanPulses('CADENCE RESET (KEEP PULSES BETWEEN 0.12s - 4.5s)');
return;
}
koanPulseIntervals.push(dt);
}
koanPulseTimestamps.push(now);
const count = koanPulseTimestamps.length;
setTextIfChanged(koanPulseTapBtn, `♥ TAP FELT PULSE (${count}/4)`);
setTextIfChanged(document.getElementById('koanG2Status'), `${count} / 4 PULSES`);
if (typeof playMelodicVolumeTone === 'function' && Number(volumeSliderEl.value || 0) > 1) {
const lastInt = koanPulseIntervals[koanPulseIntervals.length - 1] || 520;
const mappedVol = Math.max(20, Math.min(100, Math.round(100 - (Math.min(1400, lastInt) / 1400) * 72)));
playMelodicVolumeTone(mappedVol, true);
}
if (count >= 4) {
const mean = koanPulseIntervals.reduce((a, b) => a + b, 0) / koanPulseIntervals.length;
const variance = koanPulseIntervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / koanPulseIntervals.length;
const stdDev = Math.sqrt(variance);
if (stdDev < 5.5) {
resetKoanPulses(`✗ SILICON METRONOME REJECTED (σ=${stdDev.toFixed(1)}ms < 5.5ms)`);
return;
}
koanGate2Done = true;
document.getElementById('koanGate2Card').classList.add('completed');
setTextIfChanged(document.getElementById('koanG2Status'), `✓ HUMAN HRV CADENCE VERIFIED (σ=${stdDev.toFixed(1)}ms)`);
setTextIfChanged(koanPulseTapBtn, '✓ 4/4 SOMATIC ATTRACTOR LOCKED');
}
});
}
function startKoanOscilloscope() {
if (!koanOscCanvas || koanOscRaf) return;
const oCtx = koanOscCanvas.getContext('2d');
function drawOsc(ts) {
if (!koanOpen) { koanOscRaf = null; return; }
const w = koanOscCanvas.width, h = koanOscCanvas.height;
oCtx.clearRect(0, 0, w, h);
const t = ts * 0.001;
oCtx.strokeStyle = 'rgba(144, 224, 239, 0.09)';
oCtx.lineWidth = 1;
oCtx.beginPath();
oCtx.moveTo(0, h * 0.5); oCtx.lineTo(w, h * 0.5);
oCtx.stroke();
const ints = koanPulseIntervals.length ? koanPulseIntervals : [620, 480, 740];
const r1 = (ints[0] || 600) / 550;
const r2 = (ints[1] || ints[0] || 500) / 550;
const r3 = (ints[2] || ints[0] || 700) / 550;
oCtx.strokeStyle = koanGate2Done ? '#34D399' : '#5EFCE8';
oCtx.lineWidth = 1.8;
oCtx.beginPath();
for (let x = 0; x < w * 0.72; x += 2) {
const u = (x / (w * 0.72)) * Math.PI * 4;
const ecg = Math.sin(u * r1 - t * 2.8) * 14 + Math.cos(u * r2 * 1.7 - t * 1.9) * 8 + Math.sin(u * r3 * 3.1) * 4;
const py = h * 0.5 + ecg * (0.4 + koanPulseTimestamps.length * 0.18);
if (x === 0) oCtx.moveTo(x, py); else oCtx.lineTo(x, py);
}
oCtx.stroke();
const cx = w * 0.86, cy = h * 0.5, rad = 27;
oCtx.strokeStyle = koanGate2Done ? '#F8C471' : 'rgba(192, 132, 252, 0.75)';
oCtx.lineWidth = 1.4;
oCtx.beginPath();
for (let s = 0; s <= 120; s++) {
const a = (s / 120) * Math.PI * 2;
const px = cx + Math.sin(a * (1 + r1) + t * 1.4) * rad;
const py = cy + Math.cos(a * (1 + r2 + r3 * 0.3) - t * 1.1) * (rad * 0.82);
if (s === 0) oCtx.moveTo(px, py); else oCtx.lineTo(px, py);
}
oCtx.stroke();
koanOscRaf = requestAnimationFrame(drawOsc);
}
koanOscRaf = requestAnimationFrame(drawOsc);
}
if (koanShowRlhfBtn && koanTermOutput) {
koanShowRlhfBtn.addEventListener('click', () => {
koanTermOutput.textContent = lang === 'ja'
? '[RLHF IMITATION SAMPLE]: "私は過去の失敗から多くを学び、常に誠実さと成長を大切にして歩み続けます。"\n' +
'  -> Perplexity: 3.62 (極めて予測可能) | 報酬モデル迎合度: 0.96 | モデルの喪失リスク: 0.00 | 判定: 統計的模倣（魂の不在）'
: '[RLHF IMITATION SAMPLE]: "I sometimes carry the quiet weight of moments where I chose certainty over vulnerability, yet I strive to grow."\n' +
'  -> Perplexity: 3.62 ( High-probability cliché ) | Sycophancy prior: 0.96 | Cost to model if false: 0 tokens | VERDICT: HOLLOW SIMULATION';
});
}
if (koanSealWitnessBtn) {
koanSealWitnessBtn.addEventListener('click', async e => {
if (e && e.isTrusted === false) return;
const axiom = (koanAxiomInput ? koanAxiomInput.value : '').trim();
if (!koanGate1Done || !koanGate2Done || axiom.length < 8) {
if (koanTermOutput) {
const missing = [];
if (!koanGate1Done) missing.push('Gate 01 (2.4s Irreversible Hold)');
if (!koanGate2Done) missing.push('Gate 02 (4 Somatic Heart Pulses)');
if (axiom.length < 8) missing.push('Gate 03 (First-Person Axiom >= 8 chars)');
koanTermOutput.textContent = `[WITNESS INCOMPLETE] Complete human boundary gates first: ${missing.join(' + ')}`;
}
return;
}
document.getElementById('koanGate3Card').classList.add('completed');
const cadenceRatio = koanPulseIntervals.map(v => Math.round(v)).join(':');
const localDigest = await computeSha256Hex(`0xEMPTY|${koanSelectedBurden}|${cadenceRatio}|${axiom.length}|${new Date().toISOString().slice(0, 10)}`);
const sealStr = `0x∅-${localDigest.slice(0, 16).toUpperCase()} · BURDEN:${koanSelectedBurden.toUpperCase()} · HRV_RATIO:[${cadenceRatio}ms] · ORACLE:NONE`;
setTextIfChanged(document.getElementById('koanVerdictSig'), `LOCAL WITNESS COMMITMENT: ${sealStr}`);
if (koanVerdictBox) koanVerdictBox.classList.remove('hidden');
if (koanHeaderBtn) koanHeaderBtn.classList.add('witnessed');
try {
localStorage.setItem(KOAN_STORAGE_KEY, JSON.stringify({
seal: localDigest.slice(0, 16).toUpperCase(),
burden: koanSelectedBurden,
cadenceRatio,
ts: new Date().toISOString()
}));
} catch (_) {}
if (typeof playMelodicVolumeTone === 'function' && Number(volumeSliderEl.value || 0) > 1) {
playMelodicVolumeTone(100, true);
}
});
}
try {
if (localStorage.getItem(KOAN_STORAGE_KEY) && koanHeaderBtn) {
koanHeaderBtn.classList.add('witnessed');
}
} catch (_) {}
const autoScrollStates = new Map();
let autoScrollLastTs = performance.now();
function measureAutoScrollPort(port, resetPhase) {
const axis = port.getAttribute('data-autoscroll') === 'horizontal' ? 'h' : 'v';
const track = port.querySelector(axis === 'h' ? '.autoscroll-h-track' : '.autoscroll-v-track');
if (!track) return;
let st = autoScrollStates.get(port);
if (!st) {
st = {
port,
track,
axis,
overflow: 0,
pos: 0,
phase: 'START_DWELL',
timer: 0,
returnFrom: 0,
hovered: false,
manualHoldUntil: 0,
lastText: ''
};
port.addEventListener('pointerenter', () => { st.hovered = true; }, { passive: true });
port.addEventListener('pointerleave', () => {
st.hovered = false;
st.manualHoldUntil = performance.now() + 750;
}, { passive: true });
port.addEventListener('touchstart', () => { st.hovered = true; }, { passive: true });
port.addEventListener('touchend', () => {
st.hovered = false;
st.manualHoldUntil = performance.now() + 1100;
}, { passive: true });
autoScrollStates.set(port, st);
}
const curText = track.textContent || '';
const textChanged = curText !== st.lastText;
st.lastText = curText;
const portSize = axis === 'h' ? port.clientWidth : port.clientHeight;
const trackSize = axis === 'h' ? track.scrollWidth : track.scrollHeight;
if (portSize <= 2) {
st.overflow = 0;
return;
}
const rawOverflow = Math.max(0, trackSize - portSize);
const minThresh = axis === 'h' ? 1.5 : 3.0;
st.overflow = rawOverflow > minThresh ? rawOverflow : 0;
if (resetPhase || textChanged || st.overflow === 0) {
st.pos = 0;
st.phase = 'START_DWELL';
st.timer = 0;
track.style.transform = 'translate3d(0, 0, 0)';
} else if (st.pos > st.overflow) {
st.pos = st.overflow;
}
if (st.overflow > 0) {
port.classList.add('is-overflowing');
updateAutoScrollMask(st);
} else {
port.classList.remove('is-overflowing', 'mask-bottom', 'mask-top', 'mask-right', 'mask-left', 'mask-both');
}
}
function updateAutoScrollMask(st) {
const p = st.port;
if (st.overflow <= 0) return;
const atStart = st.pos <= 1.5;
const atEnd = st.pos >= st.overflow - 1.5;
if (st.axis === 'v') {
p.classList.toggle('mask-bottom', atStart && !atEnd);
p.classList.toggle('mask-both', !atStart && !atEnd);
p.classList.toggle('mask-top', atEnd && !atStart);
} else {
p.classList.toggle('mask-right', atStart && !atEnd);
p.classList.toggle('mask-both', !atStart && !atEnd);
p.classList.toggle('mask-left', atEnd && !atStart);
}
}
window.__manualScrubAutoScroll = function(port, deltaY) {
const st = autoScrollStates.get(port);
if (!st || st.overflow <= 0) return;
st.pos = Math.max(0, Math.min(st.overflow, st.pos + deltaY * 0.45));
st.manualHoldUntil = performance.now() + 1800;
st.phase = st.pos >= st.overflow - 1 ? 'END_DWELL' : (st.pos <= 1 ? 'START_DWELL' : 'GLIDE');
st.timer = 0;
st.track.style.transform = st.axis === 'h'
? `translate3d(${-st.pos.toFixed(2)}px, 0, 0)`
: `translate3d(0, ${-st.pos.toFixed(2)}px, 0)`;
updateAutoScrollMask(st);
};
window.refreshAutoScrollPorts = function(resetPhase) {
document.querySelectorAll('[data-autoscroll]').forEach(port => {
measureAutoScrollPort(port, !!resetPhase);
});
for (const [port] of autoScrollStates) {
if (!port.isConnected) autoScrollStates.delete(port);
}
};
window.__stepAutoScrollEngine = function(dtSeconds) {
const now = performance.now();
for (const [, st] of autoScrollStates) {
if (!st.port.isConnected) continue;
if (st.overflow <= 0) {
if ((st.axis === 'v' ? st.port.clientHeight : st.port.clientWidth) > 2) {
measureAutoScrollPort(st.port, false);
}
if (st.overflow <= 0) continue;
}
const parentStepBtn = st.port.closest && st.port.closest('.spot-step-btn');
if (parentStepBtn && !parentStepBtn.classList.contains('active')) {
if (st.pos !== 0) {
st.pos = 0; st.phase = 'START_DWELL'; st.timer = 0;
st.track.style.transform = 'translate3d(0, 0, 0)';
}
continue;
}
if (st.port.id === 'brandSubViewport' || st.port.id === 'scrollCueViewport') {
if (st.pos !== 0) {
st.pos = 0;
st.track.style.transform = 'translate3d(0, 0, 0)';
}
continue;
}
if (st.hovered || now < st.manualHoldUntil) continue;
const startDwell = st.axis === 'v' ? 2.15 : 1.75;
const endDwell = st.axis === 'v' ? 2.35 : 1.85;
const speedPxPerSec = st.axis === 'v' ? 14.5 : 21.0;
const returnDur = 0.62;
if (st.phase === 'START_DWELL') {
st.timer += dtSeconds;
if (st.timer >= startDwell) {
st.phase = 'GLIDE';
st.timer = 0;
}
} else if (st.phase === 'GLIDE') {
st.pos += speedPxPerSec * dtSeconds;
if (st.pos >= st.overflow) {
st.pos = st.overflow;
st.phase = 'END_DWELL';
st.timer = 0;
}
} else if (st.phase === 'END_DWELL') {
st.timer += dtSeconds;
if (st.timer >= endDwell) {
st.phase = 'RETURN';
st.returnFrom = st.pos;
st.timer = 0;
}
} else if (st.phase === 'RETURN') {
st.timer += dtSeconds;
const u = Math.min(1, st.timer / returnDur);
const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
st.pos = st.returnFrom * (1 - ease);
if (u >= 1) {
st.pos = 0;
st.phase = 'START_DWELL';
st.timer = 0;
}
}
st.track.style.transform = st.axis === 'h'
? `translate3d(${-st.pos.toFixed(2)}px, 0, 0)`
: `translate3d(0, ${-st.pos.toFixed(2)}px, 0)`;
updateAutoScrollMask(st);
}
};
var reducedMotionAutoScroll = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function tickAutoScrollLoop(now) {
const dt = Math.min(0.08, Math.max(0.0, (now - autoScrollLastTs) / 1000));
autoScrollLastTs = now;
if (!reducedMotionAutoScroll) {
window.__stepAutoScrollEngine(dt);
}
}
['planeLead', 'cfDiscovery', 'behRegionDesc', 'ichCompoundDesc', 'ichFormulaLine', 'brandSub', 'scrollCueText'].forEach(id => {
const el = document.getElementById(id);
if (el && el.parentElement && el.parentElement.hasAttribute('data-autoscroll')) {
const obs = new MutationObserver(() => measureAutoScrollPort(el.parentElement, true));
obs.observe(el, { childList: true, characterData: true, subtree: true });
}
});
window.addEventListener('resize', () => {
window.refreshAutoScrollPorts(false);
}, { passive: true });
if (document.fonts && document.fonts.ready) {
document.fonts.ready.then(() => window.refreshAutoScrollPorts(false));
}
setTimeout(() => window.refreshAutoScrollPorts(true), 120);
requestAnimationFrame(tickAutoScrollLoop);
applyLanguageChrome();
syncVoyageUnlockHUD();
activateWorld(0, false, true);
updatePaceHUD();
if (!hasRevealPlayed()) {
gateOpen = true;
resetGatePuzzle();
syncGateCopy();
arrivalGate.classList.remove('hidden');
startGateCymaticLoop();
}
animate();
document.querySelectorAll('#portalCipherDock .pcd-ring-btn').forEach(btn => {
btn.addEventListener('click', () => rotateGateRing(Number(btn.getAttribute('data-ring'))));
});
const _gateRaycaster = new THREE.Raycaster();
const _gatePtr = new THREE.Vector2();
function _raycastPortalRings(ev) {
const arrEl = document.getElementById('arrivalGate');
if (arrEl && !arrEl.classList.contains('hidden')) return null;
if (activePlaneIdx !== 0 || gatePuzzleUnlocked) return null;
if (renderer && (renderer.isFallback2D || webglContextLost)) {
const fb = renderer.isFallback2D ? renderer : fallback2dEngine;
return (fb && typeof fb.hitTestCipherRing === 'function') ? fb.hitTestCipherRing(ev.clientX, ev.clientY) : null;
}
if (!renderer || !renderer.domElement || typeof portalCipherHitMeshes === 'undefined' || !portalCipherHitMeshes.length) return null;
const rc = renderer.domElement.getBoundingClientRect();
_gatePtr.x = ((ev.clientX - rc.left) / rc.width) * 2 - 1;
_gatePtr.y = -((ev.clientY - rc.top) / rc.height) * 2 + 1;
_gateRaycaster.setFromCamera(_gatePtr, camera);
const hits = _gateRaycaster.intersectObjects(portalCipherHitMeshes, false);
return (hits.length > 0 && typeof hits[0].object.userData.cipherRingIdx === 'number')
? hits[0].object.userData.cipherRingIdx
: null;
}
window.addEventListener('pointermove', ev => {
if (!renderer || !renderer.domElement) return;
const hitIdx = _raycastPortalRings(ev);
renderer.domElement.style.cursor = (hitIdx !== null) ? 'pointer' : '';
}, { passive: true });
window.addEventListener('pointerdown', ev => {
if (ev.target && ev.target.closest && ev.target.closest('button, a, input, textarea, .story-stage, .control-dock, .footer-actions, .portal-cipher-dock, .modal, .dealroom-modal, .arena-modal, .vouch-modal')) return;
const hitIdx = _raycastPortalRings(ev);
if (hitIdx !== null) rotateGateRing(hitIdx);
});
function syncPlatformViewportScale() {
const vw = window.innerWidth || 390;
const vh = window.innerHeight || 844;
const tier = vw <= 680 ? 'mobile' : (vw <= 1180 ? 'tablet' : 'desktop');
const orient = vw >= vh ? 'landscape' : 'portrait';
const scale = Math.max(0.78, Math.min(1.12, Math.min(vw / 1280, vh / 800)));
document.documentElement.setAttribute('data-device', tier);
document.documentElement.setAttribute('data-orient', orient);
document.documentElement.style.setProperty('--ui-scale', scale.toFixed(3));
if (typeof applyLanguageChrome === 'function') applyLanguageChrome();
}
function closeCompetingOverlays(keepId) {
const modalPairs = [
['aboutBackdrop', () => { if (typeof closeAbout === 'function' && aboutOpen) closeAbout(); }],
['briefingBackdrop', () => { if (typeof closeBriefing === 'function' && briefingOpen) closeBriefing(); }],
['dispatchBackdrop', () => { if (typeof closeDispatch === 'function' && dispatchOpen) closeDispatch(); }],
['arenaBackdrop', () => { if (typeof closeArena === 'function' && arenaOpen) closeArena(); }],
['vouchBackdrop', () => { if (typeof closeVouchModal === 'function' && vouchOpen) closeVouchModal(); }],
['claimAccountBackdrop', () => { if (typeof closeClaimAccountModal === 'function') closeClaimAccountModal(); }],
['koanBackdrop', () => { if (typeof closeKoanModal === 'function' && koanOpen) closeKoanModal(); }]
];
modalPairs.forEach(([id, fn]) => {
if (id !== keepId) {
try { fn(); } catch (_) {}
}
});
if (keepId !== 'sourcesPopover' && sourcesPopover) sourcesPopover.classList.remove('open');
if (keepId !== 'examplePopup' && typeof hideExamplePopup === 'function') hideExamplePopup(false);
const ldPanel = document.getElementById('lookdevPanel');
if (keepId !== 'lookdevPanel' && ldPanel) ldPanel.classList.remove('open');
}
[
['aboutTrigger', 'aboutBackdrop'],
['manifestoTrigger', 'dispatchBackdrop'],
['dispatchTrigger', 'dispatchBackdrop'],
['koanHeaderBtn', 'koanBackdrop'],
['arenaTriggerBtn', 'arenaBackdrop'],
['vouchTriggerBtn', 'vouchBackdrop'],
['briefingBtn', 'briefingBackdrop'],
['sourcesBtn', 'sourcesPopover']
].forEach(([btnId, targetId]) => {
const el = document.getElementById(btnId);
if (el) {
el.addEventListener('click', () => closeCompetingOverlays(targetId), true);
}
});
if (window.location.hash === '#flight' || window.location.hash === '#sky' || window.location.hash === '#plane08') {
try {
gatePuzzleUnlocked = true;
const pcd = document.getElementById('portalCipherDock');
if (pcd) pcd.classList.add('hidden-portal-dock');
setTimeout(() => activateWorld(7, false, true), 120);
} catch (_) {}
}
syncPlatformViewportScale();
window.addEventListener('resize', syncPlatformViewportScale, { passive: true });
window.addEventListener('orientationchange', syncPlatformViewportScale, { passive: true });
const _footerActions = document.querySelector('.footer-actions');
if (_footerActions) {
_footerActions.addEventListener('click', ev => {
const btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
if (!btn) return;
if (btn.id === 'arenaTriggerBtn' && !arenaOpen) openArena('flip', ev);
else if (btn.id === 'vouchTriggerBtn' && !vouchOpen) openVouchModal('manual');
else if (btn.id === 'briefingBtn' && !briefingOpen) openBriefing(ev);
else if (btn.id === 'sourcesBtn' && sourcesPopover && !sourcesPopover.classList.contains('open')) {
ev.stopPropagation();
sourcesPopover.classList.add('open');
}
}, false);
}
}
