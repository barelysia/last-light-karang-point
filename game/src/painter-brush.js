// Procedural gouache brush strokes, woven-paper grain, storm sky, sea, ship, and lighting helpers

let cachedPaperCanvas = null;

export function getWovenPaperPattern(ctx) {
  if (!cachedPaperCanvas) {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 192;
    const g = c.getContext('2d');
    const img = g.createImageData(192, 192);
    let seed = 918273;
    for (let y = 0; y < 192; y++) {
      for (let x = 0; x < 192; x++) {
        seed = (seed * 16807) % 2147483647;
        const idx = (y * 192 + x) * 4;
        const weave = ((x % 4 === 0 ? 7 : 0) + (y % 4 === 0 ? 7 : 0));
        const tooth = 112 + (seed % 32) + weave;
        img.data[idx] = tooth;
        img.data[idx + 1] = tooth - 3;
        img.data[idx + 2] = tooth - 8;
        img.data[idx + 3] = 18;
      }
    }
    g.putImageData(img, 0, 0);
    cachedPaperCanvas = c;
  }
  return ctx.createPattern(cachedPaperCanvas, 'repeat');
}

export function paintBrushWash(ctx, x, y, w, h, color, tilt = 0, alpha = 0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.28);
  ctx.quadraticCurveTo(-w * 0.1, -h * 0.58, w * 0.48, -h * 0.22);
  ctx.quadraticCurveTo(w * 0.54, h * 0.12, w * 0.42, h * 0.34);
  ctx.quadraticCurveTo(0, h * 0.56, -w * 0.46, h * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function paintStormSkyAndClouds(ctx, time, storm, topY, horizonY, beaconLit) {
  // Rich coastal-noir dusk-to-squall gradient
  const skyGrad = ctx.createLinearGradient(0, topY, 0, horizonY);
  skyGrad.addColorStop(0, '#091121');
  skyGrad.addColorStop(0.32, '#14233b');
  skyGrad.addColorStop(0.64, beaconLit ? '#2c3d59' : '#2a2e47');
  skyGrad.addColorStop(0.86, beaconLit ? '#7d5a46' : '#7b493b');
  skyGrad.addColorStop(1, beaconLit ? '#e4a35c' : '#cf7844');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, topY, 1280, horizonY - topY);

  // Warm copper-gold sunset break on western horizon
  const glow = ctx.createRadialGradient(390, horizonY - 4, 14, 390, horizonY - 4, 420);
  glow.addColorStop(0, 'rgba(250, 178, 96, 0.62)');
  glow.addColorStop(0.45, 'rgba(202, 102, 58, 0.28)');
  glow.addColorStop(1, 'rgba(202, 102, 58, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, topY + 20, 980, horizonY - topY);

  // Subtle painterly horizontal dry-brush sky streaks
  paintBrushWash(ctx, 290, topY + 42, 340, 26, '#394f73', -0.04, 0.16);
  paintBrushWash(ctx, 790, topY + 56, 420, 30, '#2e4163', 0.03, 0.14);
  paintBrushWash(ctx, 430, horizonY - 24, 520, 28, '#f0a660', -0.01, 0.22);

  // Misty crescent moon in clear upper-left break
  paintCrescentMoon(ctx, 166, topY + 54, time);

  // Torn gouache storm cloud strata (wind-sheared ragged edges, ZERO bubble circles!)
  const drift = time * 4.2;
  const strata = [
    { x: 270, y: topY + 72, w: 360, h: 62, seed: 1.1, rim: 0.34, speed: 0.45 },
    { x: 690, y: topY + 58, w: 430, h: 72, seed: 2.7, rim: 0.28, speed: 0.36 },
    { x: 1120, y: topY + 68, w: 340, h: 60, seed: 4.3, rim: 0.22, speed: 0.52 },
    { x: 480, y: horizonY - 68, w: 440, h: 52, seed: 5.9, rim: 0.44, speed: 0.65 },
    { x: 960, y: horizonY - 78, w: 370, h: 48, seed: 7.4, rim: 0.30, speed: 0.58 },
  ];

  for (const s of strata) {
    const cx = ((s.x + drift * s.speed) % 1620) - 180;
    paintGouacheCloudBank(ctx, cx, s.y, s.w, s.h, s.seed, s.rim);
  }

  // Atmospheric distant sheet lightning on high storm intensity
  if (storm > 0.55 && Math.sin(time * 7.1) > 0.986) {
    ctx.fillStyle = 'rgba(214, 232, 255, 0.15)';
    ctx.fillRect(0, topY, 1280, horizonY - topY + 40);
  }
}

function paintCrescentMoon(ctx, mx, my, t) {
  ctx.save();
  const mist = ctx.createRadialGradient(mx, my, 6, mx, my, 76);
  mist.addColorStop(0, 'rgba(244, 240, 224, 0.44)');
  mist.addColorStop(0.45, 'rgba(148, 178, 222, 0.16)');
  mist.addColorStop(1, 'rgba(148, 178, 222, 0)');
  ctx.fillStyle = mist;
  ctx.beginPath();
  ctx.arc(mx, my, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f6efd8';
  ctx.beginPath();
  ctx.arc(mx, my, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#122038';
  ctx.beginPath();
  ctx.arc(mx + 6.5, my - 3, 13.8, 0, Math.PI * 2);
  ctx.fill();

  const stars = [[78, 78], [244, 72], [312, 92], [548, 74], [892, 82]];
  for (let i = 0; i < stars.length; i++) {
    ctx.fillStyle = `rgba(240, 244, 255, ${0.28 + 0.25 * Math.sin(t * 1.8 + i * 2.2)})`;
    ctx.fillRect(stars[i][0], stars[i][1], 2, 2);
  }
  ctx.restore();
}

function paintGouacheCloudBank(ctx, cx, cy, w, h, seed, warmRim) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft wind-feathered gouache tails extending left & right (eliminates hard vertical edges!)
  paintBrushWash(ctx, -w * 0.44, h * 0.04, w * 0.36, h * 0.34, '#243552', -0.05, 0.52);
  paintBrushWash(ctx, w * 0.44, h * 0.06, w * 0.38, h * 0.32, '#1c2a44', 0.04, 0.48);

  // Tapered organic storm cloud silhouette using smooth quadratic brush curves
  const steps = 14;
  const topPts = [];
  const botPts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const px = -w * 0.52 + u * w * 1.04;
    const env = Math.sin(u * Math.PI);
    const jagTop = Math.sin(u * 13 + seed) * 0.20 + Math.cos(u * 23 + seed * 2) * 0.12;
    const jagBot = Math.sin(u * 11 + seed * 1.7) * 0.10;
    topPts.push([px, -h * env * (0.88 + jagTop)]);
    botPts.push([px, h * env * (0.28 + jagBot)]);
  }

  const grad = ctx.createLinearGradient(0, -h, 0, h * 0.42);
  grad.addColorStop(0, 'rgba(64, 86, 118, 0.88)');
  grad.addColorStop(0.45, 'rgba(30, 44, 68, 0.93)');
  grad.addColorStop(1, 'rgba(15, 23, 39, 0.96)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(topPts[0][0], topPts[0][1]);
  for (let i = 1; i < topPts.length; i++) {
    const mx = (topPts[i - 1][0] + topPts[i][0]) * 0.5;
    const my = (topPts[i - 1][1] + topPts[i][1]) * 0.5;
    ctx.quadraticCurveTo(topPts[i - 1][0], topPts[i - 1][1], mx, my);
  }
  ctx.lineTo(topPts[steps][0], topPts[steps][1]);
  for (let i = botPts.length - 1; i > 0; i--) {
    const mx = (botPts[i][0] + botPts[i - 1][0]) * 0.5;
    const my = (botPts[i][1] + botPts[i - 1][1]) * 0.5;
    ctx.quadraticCurveTo(botPts[i][0], botPts[i][1], mx, my);
  }
  ctx.closePath();
  ctx.fill();

  // Layered internal gouache brush washes
  paintBrushWash(ctx, -w * 0.14, -h * 0.22, w * 0.50, h * 0.32, '#4e678f', -0.05, 0.24);
  paintBrushWash(ctx, w * 0.16, -h * 0.08, w * 0.44, h * 0.28, '#131d32', 0.04, 0.34);

  // Warm sunset rim-light feathered along cloud underbelly
  paintBrushWash(ctx, 0, h * 0.20, w * 0.72, h * 0.22, '#f49854', 0, warmRim * 0.72);
  ctx.restore();
}

export function paintOceanAndReef(ctx, state, horizonY, bottomY) {
  const t = state.time;
  const storm = Math.max(0.25, 1 - Math.max(0, Math.min(900, state.shipVisualDistance)) / 900);

  const seaGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
  seaGrad.addColorStop(0, '#27405e');
  seaGrad.addColorStop(0.24, '#182f4c');
  seaGrad.addColorStop(0.62, '#0f2138');
  seaGrad.addColorStop(1, '#081323');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, horizonY, 1280, bottomY - horizonY);

  // Painterly copper-gold horizon shimmer broken across swell troughs
  for (let i = 0; i < 18; i++) {
    const wy = horizonY + 6 + i * 7.5;
    const shift = Math.sin(t * 2.3 + i * 0.85) * 16;
    const len = Math.max(18, 124 - i * 4.5);
    ctx.fillStyle = `rgba(242, 166, 94, ${Math.max(0.04, 0.28 - i * 0.013)})`;
    ctx.fillRect(365 + shift - len * 0.5, wy, len, 2.4);
  }

  // Layered gouache swells with white foam highlights
  for (let band = 0; band < 6; band++) {
    const by = horizonY + 18 + band * 21;
    const amp = 2.8 + band * 1.45 + storm * 2.8;
    ctx.fillStyle = band % 2 === 0 ? 'rgba(13, 28, 48, 0.42)' : 'rgba(24, 46, 72, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, bottomY);
    for (let x = 0; x <= 1280; x += 28) {
      const y = by + Math.sin(x * 0.017 + t * (1.4 + band * 0.26) + band * 1.3) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, bottomY);
    ctx.closePath();
    ctx.fill();

    // Brushed whitecap crest streaks
    ctx.strokeStyle = band < 2 ? 'rgba(164, 202, 232, 0.25)' : 'rgba(210, 234, 250, 0.34)';
    ctx.lineWidth = 1.2 + band * 0.28;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 28) {
      const y = by + Math.sin(x * 0.017 + t * (1.4 + band * 0.26) + band * 1.3) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Jagged basalt Karang Outer Reef teeth (high-contrast volcanic dark stone + warm rim + crashing surf!)
  const reefs = [
    { x: 838, y: 374, w: 48, h: 28 },
    { x: 886, y: 368, w: 66, h: 38 },
    { x: 940, y: 376, w: 50, h: 29 },
  ];
  for (let i = 0; i < reefs.length; i++) {
    const r = reefs[i];
    const pulse = 0.7 + 0.3 * Math.sin(t * 3.8 + i * 1.6);
    // Bright white crashing surf halo behind & around reef base so rock silhouettes pop off the water
    ctx.fillStyle = `rgba(235, 246, 255, ${0.46 * pulse})`;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 8, r.w * 0.92 * pulse, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    paintBasaltSpire(ctx, r.x, r.y + 9, r.w, r.h);

    ctx.strokeStyle = `rgba(244, 250, 255, ${0.78 * pulse})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(r.x - r.w * 0.65, r.y + 9);
    ctx.quadraticCurveTo(r.x, r.y + 14, r.x + r.w * 0.65, r.y + 8);
    ctx.stroke();
  }
}

export function paintBasaltSpire(ctx, x, baseY, w, h) {
  ctx.save();
  // Deep charcoal-obsidian volcanic rock silhouette
  ctx.fillStyle = '#121216';
  ctx.strokeStyle = '#3a3432';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.54, baseY);
  ctx.lineTo(x - w * 0.30, baseY - h);
  ctx.lineTo(x - w * 0.04, baseY - h * 0.70);
  ctx.lineTo(x + w * 0.18, baseY - h * 0.88);
  ctx.lineTo(x + w * 0.54, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm wet-slate sunset/copper lit face on left ridges so it separates starkly from cool blue ocean!
  ctx.fillStyle = '#6f625a';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.50, baseY - 1);
  ctx.lineTo(x - w * 0.30, baseY - h + 1);
  ctx.lineTo(x - w * 0.08, baseY - h * 0.62);
  ctx.lineTo(x - w * 0.16, baseY - 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(224, 186, 152, 0.48)';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.30, baseY - h + 1);
  ctx.lineTo(x - w * 0.22, baseY - h * 0.82);
  ctx.lineTo(x - w * 0.36, baseY - h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function paintCargoShip(ctx, state, viewMode) {
  // viewMode: 'cliff' | 'lantern' | 'radio'
  const t = state.time;
  const distNorm = Math.max(0, Math.min(1, state.shipVisualDistance / 900));
  const turn = Math.max(0, Math.min(1, state.shipTurnProgress));
  const crashed = Boolean(state.ending && !state.ending.victory);
  const crashP = crashed ? Math.max(0, Math.min(1, state.impactProgress)) : 0;

  let sx;
  let sy;
  let scale;

  if (viewMode === 'lantern') {
    sx = 985 - (1 - distNorm) * 42 + turn * 68 - crashP * 24;
    sy = 324 + (1 - distNorm) * 26 - turn * 20 + crashP * 10;
    scale = (0.74 + (1 - distNorm) * 0.56) * (1 - turn * 0.22);
  } else if (viewMode === 'radio') {
    sx = 992 - (1 - distNorm) * 56 + turn * 48;
    sy = 260 + (1 - distNorm) * 22 - turn * 14;
    scale = (0.58 + (1 - distNorm) * 0.36) * (1 - turn * 0.18);
  } else {
    sx = 474 + (1 - distNorm) * 390 - turn * 42;
    sy = 334 + (1 - distNorm) * 35 - turn * 20 + crashP * 6;
    scale = (0.50 + (1 - distNorm) * 0.44) * (1 - turn * 0.12);
  }

  const wavePitch = Math.sin(t * 2.2) * 0.015;
  const turnRoll = Math.sin(turn * Math.PI) * 0.045;
  const wreckList = crashed ? -(0.14 + 0.14 * Math.sin(Math.min(1, crashP * 1.4) * (Math.PI / 2))) + Math.sin(t * 5.2) * 0.018 : 0;
  const tilt = wavePitch - turnRoll + wreckList;

  if (crashed && viewMode !== 'radio') {
    paintDistressFlare(ctx, sx, sy, crashP, t);
  }

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  const bowDir = turn > 0.45 ? -1 : 1;
  ctx.scale(bowDir, 1);

  // Waterline reflection & white wake foam firmly locking hull to sea
  ctx.fillStyle = 'rgba(7, 14, 26, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 80, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(232, 246, 255, ${0.55 + 0.25 * Math.sin(t * 5)})`;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-84, 2);
  ctx.quadraticCurveTo(0, 5.5, 78, 1);
  ctx.stroke();

  // Rust-red boot-top & weathered dark steel freighter hull
  ctx.fillStyle = '#852b25';
  ctx.beginPath();
  ctx.moveTo(-66, 1);
  ctx.lineTo(68, 1);
  ctx.lineTo(72, -5);
  ctx.lineTo(-68, -5);
  ctx.closePath();
  ctx.fill();

  const hullGrad = ctx.createLinearGradient(0, -24, 0, -4);
  hullGrad.addColorStop(0, '#26364c');
  hullGrad.addColorStop(1, '#121c2a');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = state.beaconLit ? '#f0c474' : '#536b88';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-68, -4);
  ctx.lineTo(72, -4);
  ctx.lineTo(83, -23);
  ctx.lineTo(42, -20);
  ctx.lineTo(-64, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Deck cargo containers & aft bridge house
  ctx.fillStyle = '#924436';
  ctx.fillRect(6, -30, 26, 10);
  ctx.fillStyle = '#2d5c6f';
  ctx.fillRect(35, -28, 18, 8);

  ctx.fillStyle = '#d3dbe3';
  ctx.strokeStyle = '#33465e';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-50, -44, 42, 24);
  ctx.strokeRect(-50, -44, 42, 24);

  ctx.fillStyle = '#e0e6ee';
  ctx.fillRect(-44, -56, 30, 12);
  ctx.fillStyle = '#ffd978';
  ctx.fillRect(-40, -52, 22, 4.5);

  // Smokestack & drifting dark funnel exhaust
  ctx.fillStyle = '#ad3a30';
  ctx.beginPath();
  ctx.moveTo(-36, -56);
  ctx.lineTo(-24, -56);
  ctx.lineTo(-27, -72);
  ctx.lineTo(-39, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#18212e';
  ctx.fillRect(-39, -74, 12, 4);

  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.7 + i * 0.25) % 1;
    ctx.fillStyle = `rgba(98, 114, 136, ${(1 - ph) * 0.3})`;
    ctx.beginPath();
    ctx.arc(-36 - ph * 46, -76 - ph * 14, 5 + ph * 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Masts, running lights & bow searchlight cone
  ctx.strokeStyle = '#a4b7cd';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(52, -20);
  ctx.lineTo(52, -48);
  ctx.moveTo(-26, -56);
  ctx.lineTo(-26, -78);
  ctx.stroke();

  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(52, -49, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = turn > 0.3 ? '#66f09c' : '#ff6357';
  ctx.beginPath();
  ctx.arc(70, -18, 2.8, 0, Math.PI * 2);
  ctx.fill();

  const beamGrad = ctx.createLinearGradient(76, -19, 215, -8);
  beamGrad.addColorStop(0, 'rgba(255, 240, 190, 0.44)');
  beamGrad.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(76, -19);
  ctx.lineTo(215, -34);
  ctx.lineTo(215, 6);
  ctx.closePath();
  ctx.fill();

  // Crisp non-mirrored hull lettering
  ctx.save();
  ctx.scale(bowDir, 1);
  ctx.fillStyle = 'rgba(248, 240, 218, 0.94)';
  ctx.font = 'bold 7.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SS MERDEKA', 0, -9);
  ctx.restore();

  // Reef crash explosion: sea-spray wall, fire, embers & black smoke
  if (crashed) {
    paintCrashPlumeOnBow(ctx, t);
  }

  ctx.restore();
}

function paintCrashPlumeOnBow(ctx, t) {
  const amp = 1 + 0.22 * Math.sin(t * 9.5);
  for (let s = 0; s < 7; s++) {
    const a = -Math.PI * 0.85 + s * 0.24;
    const d = (18 + (s % 3) * 14) * amp;
    ctx.fillStyle = `rgba(226, 244, 255, ${0.72 - (s % 3) * 0.14})`;
    ctx.beginPath();
    ctx.arc(62 + Math.cos(a) * d, -4 + Math.sin(a) * d * 1.15, 9 + (s % 3) * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let k = 0; k < 8; k++) {
    const p = (t * 0.55 + k * 0.125) % 1;
    ctx.fillStyle = `rgba(20, 22, 28, ${(1 - p) * 0.72})`;
    ctx.beginPath();
    ctx.arc(40 - p * 46, -24 - p * 98, 10 + p * 26, 0, Math.PI * 2);
    ctx.fill();
  }
  const f = Math.sin(t * 19) * 6;
  const glow = ctx.createRadialGradient(48, -22, 4, 48, -22, 58 + f * 0.6);
  glow.addColorStop(0, 'rgba(255, 246, 180, 0.96)');
  glow.addColorStop(0.35, 'rgba(255, 134, 42, 0.82)');
  glow.addColorStop(1, 'rgba(210, 44, 24, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(48, -22, 58 + f * 0.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff6d24';
  ctx.beginPath();
  ctx.moveTo(28, -18);
  ctx.quadraticCurveTo(38, -56 - f, 50, -24);
  ctx.quadraticCurveTo(60, -64 + f, 68, -18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffe580';
  ctx.beginPath();
  ctx.moveTo(36, -18);
  ctx.quadraticCurveTo(47, -44 - f * 0.6, 58, -18);
  ctx.closePath();
  ctx.fill();

  for (let e = 0; e < 10; e++) {
    const ep = (t * 1.15 + e * 0.21) % 1;
    ctx.fillStyle = `rgba(255, 212, 110, ${(1 - ep) * 0.95})`;
    ctx.beginPath();
    ctx.arc(48 + Math.sin(e * 3.7) * (24 + ep * 50), -22 - ep * 86 + ep * ep * 20, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintDistressFlare(ctx, sx, sy, crashP, t) {
  ctx.save();
  const arc = Math.min(1, crashP * 1.15);
  const fx = sx - 24 - arc * 56;
  const fy = sy - 42 - Math.sin(arc * Math.PI * 0.58) * 165 + Math.sin(t * 2.4) * 4;

  ctx.strokeStyle = 'rgba(218, 178, 172, 0.34)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sx - 24, sy - 42);
  ctx.quadraticCurveTo(sx - 44, sy - 138, fx, fy);
  ctx.stroke();

  const pulse = 0.88 + 0.12 * Math.sin(t * 14);
  const skyFlare = ctx.createRadialGradient(fx, fy, 4, fx, fy, 150 * pulse);
  skyFlare.addColorStop(0, 'rgba(255, 238, 224, 0.98)');
  skyFlare.addColorStop(0.2, 'rgba(255, 78, 56, 0.85)');
  skyFlare.addColorStop(0.55, 'rgba(214, 38, 32, 0.28)');
  skyFlare.addColorStop(1, 'rgba(214, 38, 32, 0)');
  ctx.fillStyle = skyFlare;
  ctx.beginPath();
  ctx.arc(fx, fy, 150 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff8ee';
  ctx.beginPath();
  ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintMonsoonRain(ctx, t, storm, topY, bottomY, onGlass) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topY, 1280, bottomY - topY);
  ctx.clip();

  // Rain streaks & motion vectors strictly aligned to wind direction (gentle natural rightward squall!)
  const count = Math.floor((onGlass ? 54 : 104) + storm * 76);
  const spanY = bottomY - topY + 48;
  for (let i = 0; i < count; i++) {
    const near = i % 3 === 0;
    const seed = (i * 197.37) % 1;
    const vy = onGlass ? 140 + (i % 5) * 28 : (near ? 580 : 420) + (i % 7) * 48;
    const windRatio = onGlass ? 0.08 : (near ? 0.16 : 0.12) + storm * 0.07;
    const vx = vy * windRatio;

    const len = onGlass ? 13 + (i % 4) * 4 : (near ? 20 : 13) + storm * 9;
    const slantX = len * windRatio;
    const rx = ((i * 59.3 + t * vx) % 1360) - 40;
    const ry = topY + ((seed * spanY + t * vy) % spanY) - 24;

    ctx.strokeStyle = onGlass
      ? 'rgba(208, 232, 250, 0.24)'
      : near
        ? 'rgba(202, 224, 246, 0.30)'
        : 'rgba(164, 192, 222, 0.16)';
    ctx.lineWidth = onGlass ? 1.4 : near ? 1.25 : 0.85;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + slantX, ry + len);
    ctx.stroke();

    if (!onGlass && near && ry > 468 && ry < 562 && i % 6 === 0) {
      ctx.strokeStyle = 'rgba(206, 226, 246, 0.25)';
      ctx.beginPath();
      ctx.ellipse(rx + slantX, ry + len, 4.5, 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
