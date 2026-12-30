// heroin.digital v69.0 - High-DPI 60fps 3D-Projected Canvas2D Worlds Engine (Seamless Fallback When Browser WebGL Is Disabled/Unavailable)
// Renders interactive 3D-projected visuals across all 8 Operational Worlds (01 GATE .. 08 SKY) + Direct 3D Cipher Ring Hit-Testing on Plane 01.

export function createCanvas2dWorldFallback() {
  const cv = document.createElement('canvas');
  cv.id = 'planeCanvas2dFallback';
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;';
  const ctx = cv.getContext('2d');

  let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);

  function syncCanvasBuffer() {
    const targetW = Math.max(1, Math.floor(width * pixelRatio));
    const targetH = Math.max(1, Math.floor(height * pixelRatio));
    if (cv.width !== targetW || cv.height !== targetH) {
      cv.width = targetW;
      cv.height = targetH;
    }
  }
  syncCanvasBuffer();

  // Precomputed 3D starfield
  const STARS = Array.from({ length: 170 }, (_, i) => ({
    x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 2 - 1,
    y: ((Math.sin(i * 78.233 + 1.7) * 24634.6345) % 1 + 1) % 1 * 2 - 1,
    z: 0.15 + (((Math.sin(i * 39.346 + 4.1) * 19532.123) % 1 + 1) % 1) * 0.85,
    warm: i % 3 === 0
  }));

  // Precomputed 4D Tesseract vertices (-1/+1 in x,y,z,w) & 32 edges
  const TESS_VERTS = [];
  for (let i = 0; i < 16; i++) {
    TESS_VERTS.push([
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

  // Precomputed 3D Cortical Connectome nodes (left/right hemispheres)
  const BRAIN_NODES = Array.from({ length: 150 }, (_, i) => {
    const u = (i + 0.5) / 150;
    const phi = Math.acos(1 - 2 * u);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const hemi = Math.cos(theta) >= 0 ? 1 : -1;
    const x = Math.sin(phi) * Math.cos(theta) * 1.18 + hemi * 0.14;
    const y = Math.cos(phi) * 0.92;
    const z = Math.sin(phi) * Math.sin(theta) * 1.42;
    return { x, y, z, hemi };
  });

  // Precomputed 3D Molecular Isomer atoms & bonds
  const MOL_ATOMS = [];
  const MOL_BONDS = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    MOL_ATOMS.push({ x: Math.cos(a) * 1.15, y: Math.sin(a) * 1.15, z: (i % 2 === 0 ? 0.16 : -0.16), col: '#5EFCE8', r: 15 });
    MOL_BONDS.push([i, (i + 1) % 6]);
    const ex = Math.cos(a) * 2.15;
    const ey = Math.sin(a) * 2.15;
    const ez = (i % 2 === 0 ? -0.48 : 0.48);
    const idx = MOL_ATOMS.length;
    MOL_ATOMS.push({ x: ex, y: ey, z: ez, col: i % 2 === 0 ? '#F8C471' : '#A78BFA', r: 11 });
    MOL_BONDS.push([i, idx]);
  }

  function proj3D(x, y, z, cx, cy, fov) {
    const zz = Math.max(0.4, z + 5.2);
    const sc = fov / zz;
    return { sx: cx + x * sc, sy: cy + y * sc, sc, zz };
  }

  function rotY(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
  }
  function rotX(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
  }

  function drawGear(g, x, y, outerR, teeth, angle, strokeCol, fillCol) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    const step = (Math.PI * 2) / teeth;
    const innerR = outerR * 0.80;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.50;
      const a3 = a0 + step * 0.72;
      g.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      g.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      g.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      g.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    g.closePath();
    g.fillStyle = fillCol;
    g.strokeStyle = strokeCol;
    g.lineWidth = 1.8;
    g.fill();
    g.stroke();

    g.beginPath();
    g.arc(0, 0, outerR * 0.44, 0, Math.PI * 2);
    g.strokeStyle = strokeCol;
    g.lineWidth = 2.0;
    g.stroke();
    g.restore();
  }

  const ringAnglesSmooth = [Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  // Live screen-space cache of the 3 concentric Plane 01 cipher rings for direct pointer hit-testing
  let lastRingScreenSamples = [[], [], []];
  let lastActivePlaneIdx = 0;

  function hitTestCipherRing(clientX, clientY) {
    if (lastActivePlaneIdx !== 0) return null;
    const rc = cv.getBoundingClientRect();
    const px = clientX - rc.left;
    const py = clientY - rc.top;
    let bestRing = null;
    let bestDistSq = 28 * 28; // 28px generous click/hover tolerance on the 3D-projected ring curves
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const pts = lastRingScreenSamples[rIdx];
      for (let k = 0; k < pts.length; k++) {
        const dx = px - pts[k].x;
        const dy = py - pts[k].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestRing = rIdx;
        }
      }
    }
    return bestRing;
  }

  function drawFrame(state) {
    if (!ctx) return;
    syncCanvasBuffer();
    const w = width;
    const h = height;
    const t = state.time || (performance.now() * 0.001);
    const planeIdx = state.planeIdx || 0;
    lastActivePlaneIdx = planeIdx;
    const lookX = state.lookX || 0;
    const lookY = state.lookY || 0;

    ctx.save();
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Deep atmospheric obsidian space backdrop
    const bg = ctx.createRadialGradient(w * 0.5 + lookX * 30, h * 0.46 + lookY * 22, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    const palettes = [
      ['#0c1a2e', '#040812', '#020409'],
      ['#0a1d33', '#040a17', '#020409'],
      ['#1a1026', '#070612', '#020308'],
      ['#072322', '#030d12', '#020408'],
      ['#131432', '#050816', '#020409'],
      ['#1b160d', '#070912', '#020409'],
      ['#0d1929', '#040811', '#020408'],
      ['#0b2442', '#051122', '#02050c']
    ];
    const pal = palettes[planeIdx % palettes.length];
    bg.addColorStop(0, pal[0]);
    bg.addColorStop(0.55, pal[1]);
    bg.addColorStop(1, pal[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ambient parallax starfield
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const sx = ((s.x * 0.5 + 0.5) * w - lookX * 38 * (1 - s.z) + Math.sin(t * 0.15 + i) * 3 + w) % w;
      const sy = ((s.y * 0.5 + 0.5) * h - lookY * 26 * (1 - s.z) + h) % h;
      const alpha = (0.18 + 0.52 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.1))) * (1.1 - s.z * 0.6);
      ctx.fillStyle = s.warm ? `rgba(248, 196, 113, ${alpha.toFixed(3)})` : `rgba(144, 224, 239, ${alpha.toFixed(3)})`;
      const rad = (1.35 - s.z * 0.75) * 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.6, rad), 0, Math.PI * 2);
      ctx.fill();
    }

    const cx = w * 0.5 - lookX * 26;
    const cy = h * 0.45 - lookY * 18;
    const minDim = Math.min(w, h);
    const fov = minDim * 0.92;

    if (planeIdx === 0) {
      // PLANE 01 · GATE: Unobstructed 3D Hextech Dimensional Gate Cipher (3 Concentric Rings + 12-Gear Spur Train + 12:00 Keystone)
      const steps = state.gateRingSteps || [1, 2, 3];
      const unlocked = Boolean(state.gatePuzzleUnlocked);
      const portalR = Math.min(minDim * 0.27, 238);
      const alignedCnt = steps.reduce((acc, v) => acc + ((((v % 4) + 4) % 4) === 0 ? 1 : 0), 0);

      const coreGlow = ctx.createRadialGradient(cx, cy, portalR * 0.08, cx, cy, portalR * 1.52);
      coreGlow.addColorStop(0, unlocked ? 'rgba(94, 252, 232, 0.38)' : 'rgba(94, 252, 232, 0.22)');
      coreGlow.addColorStop(0.5, unlocked ? 'rgba(56, 189, 248, 0.18)' : 'rgba(248, 196, 113, 0.14)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, portalR * 1.52, 0, Math.PI * 2);
      ctx.fill();

      // Flanking 12-gear mechanical spur train (speeds up as tiers align)
      const gearSpin = t * (unlocked ? 1.05 : (0.28 + alignedCnt * 0.18));
      drawGear(ctx, cx - portalR * 1.30, cy - portalR * 0.24, portalR * 0.34, 14, gearSpin, 'rgba(248, 196, 113, 0.68)', 'rgba(120, 68, 18, 0.36)');
      drawGear(ctx, cx - portalR * 1.14, cy + portalR * 0.34, portalR * 0.23, 10, -gearSpin * 1.4, 'rgba(94, 252, 232, 0.56)', 'rgba(14, 72, 88, 0.34)');
      drawGear(ctx, cx - portalR * 0.92, cy - portalR * 0.66, portalR * 0.18, 8, -gearSpin * 1.75, 'rgba(192, 132, 252, 0.56)', 'rgba(68, 28, 102, 0.34)');
      drawGear(ctx, cx + portalR * 1.30, cy - portalR * 0.24, portalR * 0.34, 14, -gearSpin, 'rgba(248, 196, 113, 0.68)', 'rgba(120, 68, 18, 0.36)');
      drawGear(ctx, cx + portalR * 1.14, cy + portalR * 0.34, portalR * 0.23, 10, gearSpin * 1.4, 'rgba(94, 252, 232, 0.56)', 'rgba(14, 72, 88, 0.34)');
      drawGear(ctx, cx + portalR * 0.92, cy - portalR * 0.66, portalR * 0.18, 8, gearSpin * 1.75, 'rgba(192, 132, 252, 0.56)', 'rgba(68, 28, 102, 0.34)');

      // Outer stationary compass bezel + 12:00 vertical alignment laser seam
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, portalR * 1.03, 0, Math.PI * 2);
      ctx.strokeStyle = unlocked ? 'rgba(94, 252, 232, 0.75)' : 'rgba(248, 196, 113, 0.44)';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // 12 o'clock target alignment guide beam
      ctx.beginPath();
      ctx.moveTo(cx, cy - portalR * 1.12);
      ctx.lineTo(cx, cy - portalR * 0.46);
      ctx.strokeStyle = unlocked ? 'rgba(94, 252, 232, 0.88)' : 'rgba(248, 196, 113, 0.42)';
      ctx.lineWidth = unlocked ? 2.8 : 1.6;
      ctx.setLineDash(unlocked ? [] : [4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 12 o'clock keystone socket crown
      const ky = cy - portalR * 1.08;
      ctx.beginPath();
      ctx.moveTo(cx, ky + 11);
      ctx.lineTo(cx - 10, ky - 5);
      ctx.lineTo(cx + 10, ky - 5);
      ctx.closePath();
      ctx.fillStyle = unlocked ? '#5EFCE8' : '#F8C471';
      ctx.fill();
      ctx.restore();

      // Inner portal iris + K-Shield crest at center
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, portalR * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(8, 18, 34, 0.78)';
      ctx.fill();
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = unlocked ? 'rgba(94, 252, 232, 0.86)' : 'rgba(248, 196, 113, 0.52)';
      ctx.stroke();

      const shS = portalR * 0.28;
      ctx.beginPath();
      ctx.moveTo(cx, cy - shS);
      ctx.lineTo(cx + shS * 0.78, cy - shS * 0.64);
      ctx.lineTo(cx + shS * 0.78, cy + shS * 0.12);
      ctx.quadraticCurveTo(cx + shS * 0.68, cy + shS * 0.78, cx, cy + shS);
      ctx.quadraticCurveTo(cx - shS * 0.68, cy + shS * 0.78, cx - shS * 0.78, cy + shS * 0.12);
      ctx.lineTo(cx - shS * 0.78, cy - shS * 0.64);
      ctx.closePath();
      ctx.fillStyle = 'rgba(6, 14, 28, 0.92)';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = unlocked ? '#5EFCE8' : '#F8C471';
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = `800 ${Math.round(shS * 0.95)}px "Space Grotesk", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('K', cx, cy + 1);
      ctx.restore();

      // 3 Concentric 3D-Tilted Interactive Hextech Cipher Rings (Gold Outer, Cyan Middle, Violet Inner)
      const ringDefs = [
        { r: portalR * 0.92, col: '#FACC15', tiltX: 0.22 + Math.sin(t * 0.6) * 0.06, tiltY: -0.18 + Math.cos(t * 0.5) * 0.06, w: 8.0 },
        { r: portalR * 0.74, col: '#38BDF8', tiltX: -0.20 + Math.cos(t * 0.55) * 0.06, tiltY: 0.20 + Math.sin(t * 0.52) * 0.06, w: 7.0 },
        { r: portalR * 0.57, col: '#C084FC', tiltX: 0.16 + Math.sin(t * 0.7) * 0.06, tiltY: 0.22 - Math.cos(t * 0.62) * 0.06, w: 6.2 }
      ];
      lastRingScreenSamples = [[], [], []];

      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const rd = ringDefs[rIdx];
        const stepMod = ((steps[rIdx] % 4) + 4) % 4;
        const aligned = stepMod === 0;
        const targetAng = stepMod * (Math.PI * 0.5);
        let diff = targetAng - ringAnglesSmooth[rIdx];
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ringAnglesSmooth[rIdx] += diff * 0.18;

        const segs = 64;
        ctx.lineCap = 'round';
        for (let s = 0; s < segs; s++) {
          const a0 = (s / segs) * Math.PI * 2;
          const a1 = ((s + 1) / segs) * Math.PI * 2;
          let p0 = { x: Math.sin(a0) * rd.r, y: -Math.cos(a0) * rd.r, z: 0 };
          let p1 = { x: Math.sin(a1) * rd.r, y: -Math.cos(a1) * rd.r, z: 0 };
          p0 = rotY(rotX(p0, rd.tiltX), rd.tiltY);
          p1 = rotY(rotX(p1, rd.tiltX), rd.tiltY);
          if (s % 2 === 0) {
            lastRingScreenSamples[rIdx].push({ x: cx + p0.x, y: cy + p0.y });
          }
          ctx.strokeStyle = aligned ? '#5EFCE8' : rd.col;
          ctx.globalAlpha = 0.52 + 0.46 * ((p0.z / rd.r + 1) * 0.5);
          ctx.lineWidth = rd.w;
          ctx.beginPath();
          ctx.moveTo(cx + p0.x, cy + p0.y);
          ctx.lineTo(cx + p1.x, cy + p1.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Luminous keystone pointer gem on each ring (aligns to 12:00 when stepMod === 0)
        let notch = { x: Math.sin(ringAnglesSmooth[rIdx]) * rd.r, y: -Math.cos(ringAnglesSmooth[rIdx]) * rd.r, z: 0 };
        notch = rotY(rotX(notch, rd.tiltX), rd.tiltY);
        const nx = cx + notch.x;
        const ny = cy + notch.y;
        lastRingScreenSamples[rIdx].push({ x: nx, y: ny });

        ctx.fillStyle = aligned ? '#5EFCE8' : '#FFFBEB';
        ctx.strokeStyle = aligned ? '#FFFFFF' : rd.col;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(nx, ny, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (planeIdx === 1) {
      // PLANE 02 · TESSERACT: 4D Hypercube Stereographic Rotation
      const aXW = t * 0.52;
      const aYW = t * 0.37;
      const aXY = t * 0.24;
      const cXW = Math.cos(aXW), sXW = Math.sin(aXW);
      const cYW = Math.cos(aYW), sYW = Math.sin(aYW);
      const projected = TESS_VERTS.map(([x, y, z, w4]) => {
        const x1 = x * cXW - w4 * sXW;
        const w1 = x * sXW + w4 * cXW;
        const y1 = y * cYW - w1 * sYW;
        const w2 = y * sYW + w1 * cYW;
        const d4 = 2.85 / (2.85 - w2 * 0.72);
        let p3 = { x: x1 * d4 * 0.92, y: y1 * d4 * 0.92, z: z * d4 * 0.92 };
        p3 = rotY(rotX(p3, 0.38 + lookY * 0.25), aXY + lookX * 0.35);
        return proj3D(p3.x, p3.y, p3.z, cx, cy, fov * 0.75);
      });
      for (let i = 0; i < TESS_EDGES.length; i++) {
        const [a, b, dim] = TESS_EDGES[i];
        const pa = projected[a], pb = projected[b];
        ctx.strokeStyle = dim === 3 ? 'rgba(248, 196, 113, 0.78)' : 'rgba(94, 252, 232, 0.68)';
        ctx.lineWidth = dim === 3 ? 2.2 : 1.7;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        ctx.fillStyle = i >= 8 ? '#F8C471' : '#5EFCE8';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(2.5, 18 / p.zz), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (planeIdx === 2) {
      // PLANE 03 · COSMOS: Relativistic Kerr Black Hole & Doppler Accretion Disk
      const bhR = Math.min(minDim * 0.13, 108);
      const halo = ctx.createRadialGradient(cx, cy, bhR * 0.92, cx, cy, bhR * 3.1);
      halo.addColorStop(0, 'rgba(255, 236, 175, 0.92)');
      halo.addColorStop(0.18, 'rgba(249, 115, 22, 0.55)');
      halo.addColorStop(0.48, 'rgba(56, 189, 248, 0.18)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, bhR * 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      for (let k = 0; k < 22; k++) {
        const rr = bhR * (1.35 + k * 0.11);
        ctx.strokeStyle = k < 7 ? 'rgba(186, 230, 253, 0.55)' : (k < 15 ? 'rgba(251, 191, 36, 0.42)' : 'rgba(239, 68, 68, 0.28)');
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, rr, rr * 0.26, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#010206';
      ctx.beginPath();
      ctx.arc(cx, cy, bhR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (planeIdx === 3) {
      // PLANE 04 · MITOSIS: Cellular Division, Lipid Membrane & Mitotic Spindle
      const sep = (0.5 + 0.5 * Math.sin(t * 0.65)) * Math.min(w * 0.12, 115);
      const cellR = Math.min(minDim * 0.19, 155);
      [-1, 1].forEach((dir) => {
        const ox = cx + dir * sep;
        const g = ctx.createRadialGradient(ox, cy, cellR * 0.1, ox, cy, cellR);
        g.addColorStop(0, 'rgba(94, 252, 232, 0.34)');
        g.addColorStop(0.65, 'rgba(16, 185, 129, 0.16)');
        g.addColorStop(1, 'rgba(56, 189, 248, 0.48)');
        ctx.fillStyle = g;
        ctx.strokeStyle = 'rgba(94, 252, 232, 0.75)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ox, cy, cellR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      for (let f = -5; f <= 5; f++) {
        const fy = cy + f * (cellR * 0.14);
        ctx.strokeStyle = 'rgba(248, 196, 113, 0.36)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(cx - sep - cellR * 0.55, cy);
        ctx.quadraticCurveTo(cx, fy, cx + sep + cellR * 0.55, cy);
        ctx.stroke();
        ctx.fillStyle = '#F8C471';
        ctx.beginPath();
        ctx.arc(cx - sep * 0.45, fy * 0.6 + cy * 0.4, 4, 0, Math.PI * 2);
        ctx.arc(cx + sep * 0.45, fy * 0.6 + cy * 0.4, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (planeIdx === 4) {
      // PLANE 05 · CORTEX: 3D Neural Connectome & Firing Synapses
      const pts = BRAIN_NODES.map((n) => {
        const p = rotY(rotX(n, 0.22 + lookY * 0.2), t * 0.32 + lookX * 0.4);
        return proj3D(p.x * 1.15, p.y * 1.15, p.z * 1.15, cx, cy, fov * 0.85);
      });
      ctx.lineWidth = 1.0;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < Math.min(pts.length, i + 7); j++) {
          const dx = pts[i].sx - pts[j].sx;
          const dy = pts[i].sy - pts[j].sy;
          if (dx * dx + dy * dy < 5400) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 3.4 + i * 0.7);
            ctx.strokeStyle = pulse > 0.82 ? 'rgba(248, 196, 113, 0.68)' : 'rgba(94, 252, 232, 0.24)';
            ctx.beginPath();
            ctx.moveTo(pts[i].sx, pts[i].sy);
            ctx.lineTo(pts[j].sx, pts[j].sy);
            ctx.stroke();
          }
        }
      }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const hot = Math.sin(t * 4.0 + i * 1.3) > 0.75;
        ctx.fillStyle = hot ? '#F8C471' : '#5EFCE8';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, hot ? 4.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (planeIdx === 5) {
      // PLANE 06 · ISOMERS: 3D Molecular Covalent Lattice
      const atoms = MOL_ATOMS.map((a) => {
        const p = rotY(rotX(a, 0.45 + Math.sin(t * 0.4) * 0.25), t * 0.48 + lookX * 0.35);
        return { ...proj3D(p.x, p.y, p.z, cx, cy, fov * 0.82), col: a.col, r: a.r };
      });
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
      ctx.lineWidth = 4.0;
      for (let i = 0; i < MOL_BONDS.length; i++) {
        const [u, v] = MOL_BONDS[i];
        ctx.beginPath();
        ctx.moveTo(atoms[u].sx, atoms[u].sy);
        ctx.lineTo(atoms[v].sx, atoms[v].sy);
        ctx.stroke();
      }
      atoms.sort((a, b) => b.zz - a.zz).forEach((a) => {
        const rad = Math.max(6, (a.r * 5.2) / a.zz);
        ctx.fillStyle = a.col;
        ctx.beginPath();
        ctx.arc(a.sx, a.sy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
    } else if (planeIdx === 6) {
      // PLANE 07 · EXPRESSWAY: 3D Perspective DTLA Skyline & High-Speed Viaduct Light Trails
      const horizonY = h * 0.44;
      for (let b = -9; b <= 9; b++) {
        if (Math.abs(b) < 2) continue;
        const bx = cx + b * (w * 0.048);
        const bw = w * 0.036;
        const bh = (65 + ((Math.abs(b * 37) % 7) * 28));
        ctx.fillStyle = 'rgba(8, 16, 30, 0.88)';
        ctx.strokeStyle = 'rgba(94, 252, 232, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.fillRect(bx - bw * 0.5, horizonY - bh, bw, bh);
        ctx.strokeRect(bx - bw * 0.5, horizonY - bh, bw, bh);
      }
      for (let lane = -4; lane <= 4; lane++) {
        ctx.strokeStyle = Math.abs(lane) <= 1 ? 'rgba(248, 196, 113, 0.52)' : 'rgba(56, 189, 248, 0.32)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + lane * 10, horizonY);
        ctx.lineTo(cx + lane * (w * 0.16), h);
        ctx.stroke();
      }
      for (let k = 0; k < 18; k++) {
        const prog = ((t * 0.55 + k / 18) % 1);
        const py = horizonY + Math.pow(prog, 2.2) * (h - horizonY);
        const spread = Math.pow(prog, 2.2);
        const side = (k % 2 === 0 ? 1 : -1) * (0.4 + (k % 3) * 0.45);
        const px = cx + side * spread * (w * 0.36);
        ctx.fillStyle = k % 2 === 0 ? '#5EFCE8' : '#F8C471';
        ctx.fillRect(px - 8 * spread - 2, py - 2, 16 * spread + 4, 3.5);
      }
    } else {
      // PLANE 08 · SKY: Curved Planetary Horizon, Golden-Hour Rayleigh Sky & 3D City Grid
      const horizonY = h * 0.47;
      const skyG = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyG.addColorStop(0, '#071c44');
      skyG.addColorStop(0.68, '#1d4d82');
      skyG.addColorStop(1, '#d99b66');
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, w, horizonY);

      const seaG = ctx.createLinearGradient(0, horizonY, 0, h);
      seaG.addColorStop(0, '#163b5c');
      seaG.addColorStop(0.35, '#081d33');
      seaG.addColorStop(1, '#030914');
      ctx.fillStyle = seaG;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      const drift = (t * 42) % 36;
      ctx.strokeStyle = 'rgba(94, 252, 232, 0.24)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= 14; r++) {
        const yy = horizonY + Math.pow(r / 14, 2.1) * (h - horizonY) + drift * (r / 14) * 0.4;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      for (let c = -10; c <= 10; c++) {
        ctx.beginPath();
        ctx.moveTo(cx + c * 18, horizonY);
        ctx.lineTo(cx + c * 145, h);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  return {
    isFallback2D: true,
    domElement: cv,
    shadowMap: { enabled: false, type: 0 },
    capabilities: { getMaxAnisotropy: () => 1 },
    getContext: () => null,
    getPixelRatio: () => pixelRatio,
    setPixelRatio: (p) => { pixelRatio = Math.min(p || 1, 1.5); syncCanvasBuffer(); },
    setSize: (w, h) => { width = Math.max(1, w); height = Math.max(1, h); syncCanvasBuffer(); },
    setClearColor: () => {},
    setRenderTarget: () => {},
    render: () => {},
    renderFallbackWorld: drawFrame,
    hitTestCipherRing
  };
}
