// heroin.digital — Plane 08: FLIGHT // True 1080p (1920x1080) Render Lock, PNG Snapshot & 60fps WebM Recorder
// - 1080P toggle locks internal rendering buffer strictly to 1920x1080 (pixelRatio = 1, aspect = 16/9)
//   while scaling cleanly to fit the browser viewport (aspect-locked 16:9 letterbox / contain)
// - Snapshot (PNG): exports a crisp 1920x1080 canvas-only PNG frame (zero HUD clutter)
// - Record (WebM): records 1920x1080 @ 60fps via canvas.captureStream(60) + MediaRecorder
//   (video/webm;codecs=vp9 with vp8/webm fallback), live REC timer, and automatic download on stop

const TARGET_W = 1920;
const TARGET_H = 1080;
const TARGET_ASPECT = TARGET_W / TARGET_H;

export class Capture1080pController {
  constructor({
    renderer,
    scene,
    camera,
    googleBridge,
    onPostBufferResize,
    onRenderCleanThreeFrame,
    onStateChange
  }) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.googleBridge = googleBridge;
    this.onPostBufferResize = onPostBufferResize;
    this.onRenderCleanThreeFrame = onRenderCleanThreeFrame;
    this.onStateChange = onStateChange;

    this.locked1080p = false;
    this.recording = false;
    this.recStartMs = 0;
    this.recElapsedSec = 0;
    this._lockedSolelyForRec = false;

    this._recorder = null;
    this._recStream = null;
    this._recChunks = [];
    this._recTimer = null;
    this._recMimeType = 'video/webm';

    this.lastSnapshotMeta = null;
    this.lastRecordingMeta = null;
  }

  isLocked() {
    return this.locked1080p;
  }

  isRecording() {
    return this.recording;
  }

  set1080pLock(enabled) {
    const next = Boolean(enabled);
    if (this.locked1080p === next) {
      if (next) this._applyBufferSizing();
      return;
    }
    this.locked1080p = next;
    this._applyBufferSizing();
    this._notify();
  }

  toggle1080pLock() {
    this.set1080pLock(!this.locked1080p);
    return this.locked1080p;
  }

  _applyBufferSizing() {
    const dom = this.renderer ? this.renderer.domElement : null;
    if (!this.renderer || !this.camera || !dom) return;

    if (this.locked1080p) {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(TARGET_W, TARGET_H, false);
      this.camera.aspect = TARGET_ASPECT;
      this.camera.updateProjectionMatrix();

      // Scale 1920x1080 buffer cleanly inside browser viewport without distortion
      dom.style.width = '100vw';
      dom.style.height = '100vh';
      dom.style.objectFit = 'contain';
      dom.style.backgroundColor = '#020409';
      document.documentElement.setAttribute('data-p8-1080p', '1');

      if (typeof this.onPostBufferResize === 'function') {
        this.onPostBufferResize(TARGET_W, TARGET_H, 1.0, true);
      }
      if (this.googleBridge) {
        this.googleBridge.apply1080pLock(true);
      }
    } else {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const maxDpr = vw <= 680 ? 1.15 : (vw <= 1180 ? 1.25 : 1.35);
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(vw, vh, true);
      this.camera.aspect = vw / vh;
      this.camera.updateProjectionMatrix();

      dom.style.objectFit = '';
      dom.style.backgroundColor = '';
      document.documentElement.removeAttribute('data-p8-1080p');

      if (typeof this.onPostBufferResize === 'function') {
        this.onPostBufferResize(vw, vh, dpr, false);
      }
      if (this.googleBridge) {
        this.googleBridge.apply1080pLock(false);
      }
    }
  }

  handleViewportResize() {
    if (this.locked1080p) {
      // Keep internal buffer strictly 1920x1080 while CSS object-fit: contain adapts to viewport
      if (this.renderer && this.renderer.domElement) {
        if (this.renderer.domElement.width !== TARGET_W || this.renderer.domElement.height !== TARGET_H) {
          this._applyBufferSizing();
        }
      }
      if (this.googleBridge) this.googleBridge.resize();
      return true; // Tell caller 1080p lock handled sizing
    }
    return false;
  }

  /**
   * Exports a crisp 1920x1080 PNG snapshot of the active 3D canvas (no HUD clutter).
   */
  async captureSnapshotPng(citySlug = 'flight') {
    const usingCesium = Boolean(this.googleBridge && this.googleBridge.active);
    const wasLocked = this.locked1080p;

    try {
      let sourceCanvas = null;

      if (usingCesium) {
        if (!wasLocked) this.googleBridge.apply1080pLock(true);
        if (this.googleBridge.viewer) {
          this.googleBridge.viewer.scene.render();
        }
        sourceCanvas = this.googleBridge.getActiveCanvas();
      } else {
        if (!wasLocked) {
          this.renderer.setPixelRatio(1);
          this.renderer.setSize(TARGET_W, TARGET_H, false);
          this.camera.aspect = TARGET_ASPECT;
          this.camera.updateProjectionMatrix();
          if (typeof this.onPostBufferResize === 'function') {
            this.onPostBufferResize(TARGET_W, TARGET_H, 1.0, true);
          }
        }
        if (typeof this.onRenderCleanThreeFrame === 'function') {
          this.onRenderCleanThreeFrame();
        } else {
          this.renderer.setRenderTarget(null);
          this.renderer.render(this.scene, this.camera);
        }
        sourceCanvas = this.renderer.domElement;
      }

      if (!sourceCanvas) throw new Error('Active 3D canvas unavailable');

      // Normalize onto an exact 1920x1080 export canvas to guarantee 1920x1080 PNG output dimensions
      const outCanvas = document.createElement('canvas');
      outCanvas.width = TARGET_W;
      outCanvas.height = TARGET_H;
      const ctx = outCanvas.getContext('2d');
      ctx.fillStyle = '#03060f';
      ctx.fillRect(0, 0, TARGET_W, TARGET_H);
      ctx.drawImage(sourceCanvas, 0, 0, TARGET_W, TARGET_H);

      const blob = await new Promise((resolve) => outCanvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG encoding failed');

      const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `heroin-digital-plane08-${citySlug}-1080p-${ts}.png`;
      this._triggerDownload(blob, filename);

      this.lastSnapshotMeta = {
        width: TARGET_W,
        height: TARGET_H,
        bytes: blob.size,
        filename,
        engine: usingCesium ? 'GOOGLE_3D_TILES' : 'EARTH_3D',
        timestamp: Date.now()
      };
      return this.lastSnapshotMeta;
    } finally {
      if (!wasLocked) {
        this._applyBufferSizing();
        if (!usingCesium) {
          if (typeof this.onRenderCleanThreeFrame === 'function') {
            this.onRenderCleanThreeFrame();
          } else if (this.renderer && this.scene && this.camera) {
            this.renderer.setRenderTarget(null);
            this.renderer.render(this.scene, this.camera);
          }
        }
      }
    }
  }

  /**
   * Starts or stops 1920x1080 @ 60fps WebM flight recording via MediaRecorder.
   */
  toggleRecording(citySlug = 'flight') {
    if (this.recording) {
      return this.stopRecording();
    }
    return this.startRecording(citySlug);
  }

  startRecording(citySlug = 'flight') {
    if (this.recording) return true;
    if (typeof MediaRecorder === 'undefined') {
      console.warn('[Plane 08 Capture] MediaRecorder is not supported in this browser.');
      return false;
    }

    // Lock internal render buffer to 1920x1080 during recording so WebM output is true 1080p
    this._lockedSolelyForRec = !this.locked1080p;
    if (!this.locked1080p) {
      this.set1080pLock(true);
    }

    const activeCanvas = (this.googleBridge && this.googleBridge.active && this.googleBridge.getActiveCanvas())
      ? this.googleBridge.getActiveCanvas()
      : (this.renderer ? this.renderer.domElement : null);

    if (!activeCanvas || typeof activeCanvas.captureStream !== 'function') {
      if (this._lockedSolelyForRec) {
        this._lockedSolelyForRec = false;
        this.set1080pLock(false);
      }
      return false;
    }

    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    let selectedMime = '';
    for (let i = 0; i < mimeCandidates.length; i++) {
      if (!MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(mimeCandidates[i])) {
        selectedMime = mimeCandidates[i];
        break;
      }
    }

    try {
      const stream = activeCanvas.captureStream(60);
      const options = selectedMime
        ? { mimeType: selectedMime, videoBitsPerSecond: 14000000 }
        : { videoBitsPerSecond: 14000000 };
      const recorder = new MediaRecorder(stream, options);

      this._recStream = stream;
      this._recorder = recorder;
      this._recChunks = [];
      this._recMimeType = selectedMime || 'video/webm';
      this._recCitySlug = citySlug;
      this.recording = true;
      this.recStartMs = performance.now();
      this.recElapsedSec = 0;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          this._recChunks.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const durationMs = Math.round(performance.now() - this.recStartMs);
        const chunks = this._recChunks.slice();
        this._recChunks = [];
        const mime = this._recMimeType || 'video/webm';

        if (this._recStream) {
          this._recStream.getTracks().forEach((t) => {
            try { t.stop(); } catch (_) {}
          });
          this._recStream = null;
        }

        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: mime });
          const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          const filename = `heroin-digital-plane08-${this._recCitySlug || 'flight'}-1080p-60fps-${ts}.webm`;
          if (!this._suppressDownloadOnUnmount && blob.size > 0) {
            this._triggerDownload(blob, filename);
          }
          this.lastRecordingMeta = {
            width: TARGET_W,
            height: TARGET_H,
            fps: 60,
            mimeType: mime,
            bytes: blob.size,
            durationMs,
            filename
          };
        }

        this.recording = false;
        this.recElapsedSec = 0;
        this._recorder = null;

        if (this._lockedSolelyForRec) {
          this._lockedSolelyForRec = false;
          this.set1080pLock(false);
        }
        this._notify();
      };

      recorder.start(250);

      if (this._recTimer) clearInterval(this._recTimer);
      this._recTimer = setInterval(() => {
        if (!this.recording) return;
        this.recElapsedSec = Math.floor((performance.now() - this.recStartMs) / 1000);
        this._notify();
      }, 500);

      this._notify();
      return true;
    } catch (err) {
      console.warn('[Plane 08 Capture] Failed to start 1080p WebM recording:', err);
      this.recording = false;
      if (this._lockedSolelyForRec) {
        this._lockedSolelyForRec = false;
        this.set1080pLock(false);
      }
      this._notify();
      return false;
    }
  }

  stopRecording({ suppressDownload = false } = {}) {
    this._suppressDownloadOnUnmount = Boolean(suppressDownload);
    if (this._recTimer) {
      clearInterval(this._recTimer);
      this._recTimer = null;
    }
    if (this._recorder && this._recorder.state !== 'inactive') {
      try {
        this._recorder.stop();
      } catch (_) {}
    } else {
      this.recording = false;
      if (this._lockedSolelyForRec) {
        this._lockedSolelyForRec = false;
        this.set1080pLock(false);
      }
      this._notify();
    }
  }

  _triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  _notify() {
    if (typeof this.onStateChange === 'function') {
      this.onStateChange({
        locked1080p: this.locked1080p,
        recording: this.recording,
        recElapsedSec: this.recElapsedSec
      });
    }
  }

  unmount() {
    if (this.recording) {
      this.stopRecording({ suppressDownload: false });
    }
    this._lockedSolelyForRec = false;
    if (this.locked1080p) {
      this.set1080pLock(false);
    }
  }

  dispose() {
    this.unmount();
  }
}
