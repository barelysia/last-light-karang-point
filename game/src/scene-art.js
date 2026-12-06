// Painterly Canvas 2D gouache/storybook coastal illustration engine (1280x720, 100% offline)

import { drawKeeperBram, drawKopiCat, drawPakDarma } from './characters.js';
import { getStormIntensity } from './puzzles.js';

let cachedGrainCanvas = null;

function getGouacheGrain() {
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  // Deterministic linear congruential generator for subtle painterly canvas grain
  let seed = 48271;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 115 + (seed % 34);
    img.data[i] = v;
    img.data[i + 1] = v - 2;
    img.data[i + 2] = v - 6;
    img.data[i + 3] = 15;
  }
  g.putImageData(img, 0, 0);
  cachedGrainCanvas = c;
  return c;
}

export function drawPaintedScene(ctx, state) {
  ctx.save();
  if (state.scene === 'lantern') {
    drawLanternRoomScene(ctx, state);
  } else {
    drawCliffScene(ctx, state);
  }

  // Subtle gouache paper texture across the painted viewport (never over HUD)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 56, 1280, 516);
  ctx.clip();
  const pattern = ctx.createPattern(getGouacheGrain(), 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 56, 1280, 516);
  }
  ctx.restore();

  // Brief warm golden ignition flash (victory) or crimson impact flash (reef crash!)
  if (state.flashAlpha > 0.01) {
    const isCrash = Boolean(state.ending && !state.ending.victory);
    ctx.fillStyle = isCrash
      ? `rgba(255, 86, 52, ${state.flashAlpha * 0.52})`
      : `rgba(255, 236, 174, ${state.flashAlpha * 0.52})`;
    ctx.fillRect(0, 56, 1280, 516);
  }

  ctx.restore();
}

function drawCliffScene(ctx, state) {
  const t = state.time;
  const storm = getStormIntensity(state);

  // 1. Dusk-to-monsoon layered painterly sky
  const skyGrad = ctx.createLinearGradient(0, 56, 0, 326);
  skyGrad.addColorStop(0, '#0a1426');
  skyGrad.addColorStop(0.38, '#172943');
  skyGrad.addColorStop(0.72, state.beaconLit ? '#3b4a64' : '#3a3952');
  skyGrad.addColorStop(0.92, state.beaconLit ? '#8a684e' : '#8d533c');
  skyGrad.addColorStop(1, state.beaconLit ? '#df9e59' : '#cc7845');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 56, 1280, 270);

  // Copper sunset glow peeking under the storm ceiling on the western horizon
  const sunsetGlow = ctx.createRadialGradient(420, 316, 15, 420, 316, 390);
  sunsetGlow.addColorStop(0, 'rgba(246, 173, 94, 0.56)');
  sunsetGlow.addColorStop(0.45, 'rgba(196, 102, 62, 0.24)');
  sunsetGlow.addColorStop(1, 'rgba(196, 102, 62, 0)');
  ctx.fillStyle = sunsetGlow;
  ctx.fillRect(0, 80, 960, 250);

  // Misty crescent moon positioned cleanly in upper-left sky gap
  drawStormMoon(ctx, 186, 114, t);

  // Layered painterly gouache storm clouds with warm amber under-lighting
  drawStormClouds(ctx, t, storm, 56, 268);

  // Distant layered volcanic islands & misty ridges on western horizon
  ctx.fillStyle = '#1b2840';
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.quadraticCurveTo(85, 266, 198, 286);
  ctx.quadraticCurveTo(286, 298, 376, 320);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#121d30';
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.quadraticCurveTo(64, 284, 152, 300);
  ctx.quadraticCurveTo(222, 310, 272, 320);
  ctx.closePath();
  ctx.fill();

  // 2. Churning coastal ocean & moonlight reflections
  drawOceanAndReef(ctx, state, 318, 456);

  // 3. Approaching cargo freighter SS Merdeka (grounded firmly on waterline!)
  drawCargoShipOnHorizon(ctx, state, false);

  // 4. Lighthouse rocky promontory & Karang Point Tower on right
  drawLighthousePromontory(ctx, state);

  // 5. Volumetric golden Fresnel beacon sweep when lit!
  if (state.beaconLit) {
    drawOutdoorBeaconSweep(ctx, state, 1068, 174);
  }

  // 6. Cliff stone walkpath, wooden dock, and foreground silhouettes
  drawCliffForegroundAndDock(ctx, state);

  // 7. Interactive painted world props (Rowboat, Kopi, Oil Drum, Logbook, Radio Shed, Pak Darma)
  drawOldRowboat(ctx, state);
  drawKopiCat(ctx, state);
  drawFuelOilDrum(ctx, state);
  drawLogbookPodium(ctx, state);
  drawRadioShed(ctx, state);
  drawPakDarma(ctx, state);

  // 8. Keeper Bram walking on the cliff path
  drawKeeperBram(ctx, state.player, t, state.beaconLit);

  // 9. Atmospheric slanting monsoon rain & sea spray
  drawMonsoonRain(ctx, t, storm, 56, 570, false);
}

function drawStormMoon(ctx, mx, my, t) {
  ctx.save();
  const mist = ctx.createRadialGradient(mx, my, 8, mx, my, 86);
  mist.addColorStop(0, 'rgba(235, 238, 250, 0.36)');
  mist.addColorStop(0.5, 'rgba(146, 176, 218, 0.14)');
  mist.addColorStop(1, 'rgba(146, 176, 218, 0)');
  ctx.fillStyle = mist;
  ctx.beginPath();
  ctx.arc(mx, my, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f3eedc';
  ctx.beginPath();
  ctx.arc(mx, my, 18, 0, Math.PI * 2);
  ctx.fill();

  // Crescent cutout matching sky tone
  ctx.fillStyle = '#14233b';
  ctx.beginPath();
  ctx.arc(mx + 8, my - 4, 16.5, 0, Math.PI * 2);
  ctx.fill();

  // Faint twilight stars
  const stars = [
    [95, 92], [148, 76], [308, 84], [372, 108], [520, 82], [670, 96], [855, 78],
  ];
  for (let i = 0; i < stars.length; i++) {
    const alpha = 0.25 + 0.25 * Math.sin(t * 1.9 + i * 2.1);
    ctx.fillStyle = `rgba(235, 240, 255, ${alpha})`;
    ctx.fillRect(stars[i][0], stars[i][1], 2, 2);
  }
  ctx.restore();
}

function drawStormClouds(ctx, t, storm, topY, bottomY) {
  ctx.save();
  const drift = t * 4.5;

  // High wispy cirrus streaks catching moonlight
  ctx.strokeStyle = 'rgba(176, 198, 226, 0.14)';
  ctx.lineWidth = 2.2;
  for (let s = 0; s < 5; s++) {
    const sx = ((s * 285 + drift * 0.6) % 1440) - 80;
    const sy = topY + 24 + (s % 3) * 26;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 90, sy - 10, sx + 190, sy + 2);
    ctx.stroke();
  }

  // Sculpted painterly cumulonimbus cloud banks (asymmetric billowing puffs, never flat ovals)
  const banks = [
    { x: 350, y: topY + 76, scale: 1.05, warm: 0.30, puffs: [[-92, 12, 54], [-42, -14, 64], [18, -24, 72], [78, -6, 56], [122, 14, 44]] },
    { x: 760, y: topY + 84, scale: 1.12, warm: 0.24, puffs: [[-105, 16, 58], [-46, -12, 68], [16, -26, 76], [84, -8, 60], [134, 14, 46]] },
    { x: 1140, y: topY + 68, scale: 0.96, warm: 0.18, puffs: [[-88, 12, 52], [-34, -14, 62], [28, -20, 68], [86, 4, 52]] },
    { x: 68, y: bottomY - 58, scale: 0.92, warm: 0.36, puffs: [[-66, 12, 46], [-18, -10, 56], [36, -12, 54], [86, 10, 42]] },
    { x: 560, y: bottomY - 62, scale: 1.02, warm: 0.34, puffs: [[-92, 14, 48], [-36, -8, 58], [26, -14, 62], [84, -2, 50], [128, 14, 38]] },
  ];

  for (let i = 0; i < banks.length; i++) {
    const b = banks[i];
    const cx = ((b.x + drift * (0.35 + (i % 3) * 0.16)) % 1580) - 150;
    const cy = b.y;
    const sc = b.scale;

    // Soft distant warm rim underbelly
    const underGrad = ctx.createRadialGradient(cx, cy + 28 * sc, 8, cx, cy + 20 * sc, 155 * sc);
    underGrad.addColorStop(0, `rgba(238, 158, 92, ${b.warm})`);
    underGrad.addColorStop(1, 'rgba(238, 158, 92, 0)');
    ctx.fillStyle = underGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26 * sc, 150 * sc, 36 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted billowing body with cool-slate top to deep storm-indigo belly gradient
    const bodyGrad = ctx.createLinearGradient(cx, cy - 82 * sc, cx, cy + 44 * sc);
    bodyGrad.addColorStop(0, 'rgba(54, 72, 102, 0.86)');
    bodyGrad.addColorStop(0.48, 'rgba(30, 44, 68, 0.92)');
    bodyGrad.addColorStop(1, 'rgba(18, 27, 45, 0.95)');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    for (const [px, py, pr] of b.puffs) {
      ctx.moveTo(cx + px * sc + pr * sc, cy + py * sc);
      ctx.arc(cx + px * sc, cy + py * sc, pr * sc, 0, Math.PI * 2);
    }
    ctx.fill();

    // Soft moonlit crest rim on top puffs
    ctx.fillStyle = 'rgba(148, 174, 210, 0.15)';
    ctx.beginPath();
    for (let k = 1; k < b.puffs.length - 1; k++) {
      const [px, py, pr] = b.puffs[k];
      ctx.moveTo(cx + px * sc + pr * sc * 0.65, cy + (py - pr * 0.32) * sc);
      ctx.arc(cx + px * sc, cy + (py - pr * 0.32) * sc, pr * sc * 0.56, Math.PI, Math.PI * 2);
    }
    ctx.fill();
  }

  // Subtle distant lightning flicker when storm peaks
  if (storm > 0.52 && Math.sin(t * 7.3) > 0.985) {
    ctx.fillStyle = 'rgba(210, 228, 255, 0.16)';
    ctx.fillRect(0, topY, 1280, bottomY - topY + 60);
  }
  ctx.restore();
}

function drawOceanAndReef(ctx, state, horizonY, bottomY) {
  const t = state.time;
  const storm = getStormIntensity(state);

  const seaGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
  seaGrad.addColorStop(0, '#223854');
  seaGrad.addColorStop(0.28, '#162b45');
  seaGrad.addColorStop(0.68, '#0f2036');
  seaGrad.addColorStop(1, '#091526');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, horizonY, 1280, bottomY - horizonY);

  // Shimmering sunset & moonlight reflections on water
  for (let i = 0; i < 16; i++) {
    const wy = horizonY + 8 + i * 8;
    const waveShift = Math.sin(t * 2.1 + i * 0.9) * 14;
    const width = 95 - i * 3.5;
    ctx.fillStyle = `rgba(236, 168, 98, ${Math.max(0.05, 0.24 - i * 0.012)})`;
    ctx.fillRect(365 + waveShift - width / 2, wy, width, 2.5);
  }

  // Rolling painterly wave crests
  for (let band = 0; band < 5; band++) {
    const by = horizonY + 22 + band * 25;
    const amp = 3.2 + band * 1.4 + storm * 2.6;
    ctx.strokeStyle = band < 2 ? 'rgba(130, 174, 212, 0.24)' : 'rgba(176, 212, 236, 0.30)';
    ctx.lineWidth = 1.4 + band * 0.35;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 24) {
      const y = by + Math.sin(x * 0.018 + t * (1.5 + band * 0.25) + band) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Jagged Karang Point Outer Reef rocks with crashing foam (clearly visible between Radio Shed & Lighthouse!)
  const reefPoints = [
    { x: 842, y: 372, w: 38, h: 19 },
    { x: 884, y: 367, w: 54, h: 27 },
    { x: 932, y: 375, w: 42, h: 21 },
  ];
  for (let i = 0; i < reefPoints.length; i++) {
    const r = reefPoints[i];
    ctx.fillStyle = '#18212e';
    ctx.strokeStyle = '#33455c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(r.x - r.w / 2, r.y + 8);
    ctx.lineTo(r.x - r.w * 0.28, r.y - r.h);
    ctx.lineTo(r.x + r.w * 0.14, r.y - r.h * 0.72);
    ctx.lineTo(r.x + r.w / 2, r.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dynamic foaming surf around the reef teeth
    const foamPulse = 0.65 + 0.35 * Math.sin(t * 3.4 + i * 1.7);
    ctx.fillStyle = `rgba(224, 240, 250, ${0.42 * foamPulse})`;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 8, r.w * 0.74 * foamPulse, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawCargoShipOnHorizon(ctx, state, interiorView) {
  const t = state.time;
  const distNorm = Math.max(0, Math.min(1, state.shipVisualDistance / 900));
  const turn = Math.max(0, Math.min(1, state.shipTurnProgress));
  const crashed = Boolean(state.ending && !state.ending.victory);
  const crashP = crashed ? Math.max(0, Math.min(1, state.impactProgress)) : 0;

  // Position and scale: smoothly approaches Karang Reef in open right-center water (never hidden behind Radio Shed!);
  // when beacon is lit, veers safely outward; when crashed, slams visibly onto the jagged reef rocks!
  let sx;
  let sy;
  let scale;

  if (interiorView) {
    // Framed prominently inside the Lantern Room Storm Window (right side of gallery)
    sx = 980 - (1 - distNorm) * 40 + turn * 68 - crashP * 24;
    sy = 324 + (1 - distNorm) * 26 - turn * 20 + crashP * 10;
    scale = (0.72 + (1 - distNorm) * 0.56) * (1 - turn * 0.22);
  } else {
    // Approaches from open left-center sea (478) straight into visible outer reef rocks (865) beside Lighthouse
    sx = 478 + (1 - distNorm) * 386 - turn * 18;
    sy = 334 + (1 - distNorm) * 35 - turn * 20 + crashP * 6;
    scale = (0.48 + (1 - distNorm) * 0.44) * (1 - turn * 0.12);
  }

  // Smooth realistic wave pitch + turn roll returning cleanly to 0°; OR dramatic listing tilt when wrecked on reef!
  const gentleWavePitch = Math.sin(t * 2.2) * 0.014;
  const turnRoll = Math.sin(turn * Math.PI) * 0.045;
  const wreckList = crashed ? -(0.14 + 0.14 * Math.sin(Math.min(1, crashP * 1.4) * (Math.PI / 2))) + Math.sin(t * 5.2) * 0.018 : 0;
  const tilt = gentleWavePitch - turnRoll + wreckList;

  // Dramatic red SOS distress flare arcing high into the storm sky when crashed!
  if (crashed) {
    drawDistressFlareAndSkyGlow(ctx, sx, sy, crashP, t);
  }

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // If turning away to open water, flip facing gently once past halfway
  const bowDir = turn > 0.45 ? -1 : 1;
  ctx.scale(bowDir, 1);

  // Dark water reflection & wake anchored firmly on waterline (y = 0)
  ctx.fillStyle = 'rgba(8, 16, 28, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 78, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // White bow foam wave right on the waterline
  const wakeAlpha = 0.52 + 0.25 * Math.sin(t * 5.2);
  ctx.strokeStyle = `rgba(228, 244, 255, ${wakeAlpha})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-84, 2);
  ctx.quadraticCurveTo(0, 5, 76, 1);
  ctx.stroke();

  // Lower rust-red waterline boot-top stripe
  ctx.fillStyle = '#7e2a25';
  ctx.beginPath();
  ctx.moveTo(-66, 1);
  ctx.lineTo(68, 1);
  ctx.lineTo(72, -5);
  ctx.lineTo(-68, -5);
  ctx.closePath();
  ctx.fill();

  // Main steel freighter hull (dark maritime slate with warm golden highlight when beacon is lit)
  ctx.fillStyle = '#182435';
  ctx.strokeStyle = state.beaconLit ? '#e4ba72' : '#4a627f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-68, -4);
  ctx.lineTo(72, -4);
  ctx.lineTo(82, -22);
  ctx.lineTo(42, -20);
  ctx.lineTo(-64, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cargo deck containers / hatches
  ctx.fillStyle = '#8b4135';
  ctx.fillRect(6, -30, 26, 10);
  ctx.fillStyle = '#2f5a6d';
  ctx.fillRect(35, -28, 18, 8);

  // White aft bridge superstructure
  ctx.fillStyle = '#cfd7e0';
  ctx.strokeStyle = '#33465e';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-50, -44, 42, 24);
  ctx.strokeRect(-50, -44, 42, 24);

  // Upper bridge cabin & warm glowing bridge windows
  ctx.fillStyle = '#dce3eb';
  ctx.fillRect(-44, -56, 30, 12);
  ctx.fillStyle = '#ffd573';
  ctx.fillRect(-40, -52, 22, 4.5);

  // Funnel smokestack (maroon band) + trailing storm smoke
  ctx.fillStyle = '#a6382e';
  ctx.beginPath();
  ctx.moveTo(-36, -56);
  ctx.lineTo(-24, -56);
  ctx.lineTo(-27, -72);
  ctx.lineTo(-39, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#192230';
  ctx.fillRect(-39, -74, 12, 4);

  // Smoke puffs drifting downwind
  for (let i = 0; i < 4; i++) {
    const phase = ((t * 0.7 + i * 0.25) % 1);
    ctx.fillStyle = `rgba(110, 126, 148, ${(1 - phase) * 0.28})`;
    ctx.beginPath();
    ctx.arc(-36 - phase * 44, -76 - phase * 14, 5 + phase * 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Navigation mast & starboard/port lamps
  ctx.strokeStyle = '#9db1c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(52, -20);
  ctx.lineTo(52, -48);
  ctx.moveTo(-26, -56);
  ctx.lineTo(-26, -78);
  ctx.stroke();

  // Masthead white lamp + red/green side lamps
  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(52, -49, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = turn > 0.3 ? '#66f09c' : '#ff6357';
  ctx.beginPath();
  ctx.arc(70, -18, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Bow searchlight cone sweeping into the storm
  const beamGrad = ctx.createLinearGradient(76, -19, 210, -8);
  beamGrad.addColorStop(0, 'rgba(255, 240, 190, 0.42)');
  beamGrad.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(76, -19);
  ctx.lineTo(212, -34);
  ctx.lineTo(212, 6);
  ctx.closePath();
  ctx.fill();

  // Vessel name lettering on hull (never mirrored even when ship reverses heading!)
  ctx.save();
  ctx.scale(bowDir, 1);
  ctx.fillStyle = 'rgba(248, 240, 218, 0.92)';
  ctx.font = 'bold 7.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SS MERDEKA', 0, -9);
  ctx.restore();

  // Dramatic reef crash effects on bow: massive wave plume, roaring fire, embers & billowing black smoke!
  if (crashed) {
    // Explosive white sea-spray wall erupting at bow impact
    const sprayAmp = 1 + 0.22 * Math.sin(t * 9.5);
    for (let s = 0; s < 7; s++) {
      const angle = -Math.PI * 0.85 + s * 0.24;
      const dist = (18 + (s % 3) * 14) * sprayAmp;
      ctx.fillStyle = `rgba(226, 244, 255, ${0.72 - (s % 3) * 0.14})`;
      ctx.beginPath();
      ctx.arc(62 + Math.cos(angle) * dist, -4 + Math.sin(angle) * dist * 1.15, 9 + (s % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick billowing black oil smoke column rising from bow & deck
    for (let k = 0; k < 8; k++) {
      const p = (t * 0.55 + k * 0.125) % 1;
      ctx.fillStyle = `rgba(20, 22, 28, ${(1 - p) * 0.72})`;
      ctx.beginPath();
      ctx.arc(40 - p * 46, -24 - p * 98, 10 + p * 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // Roaring orange-gold fire glow & flickering tongues on the breached bow
    const fireFlicker = Math.sin(t * 19) * 6;
    const fireGlow = ctx.createRadialGradient(48, -22, 4, 48, -22, 58 + fireFlicker * 0.6);
    fireGlow.addColorStop(0, 'rgba(255, 246, 180, 0.96)');
    fireGlow.addColorStop(0.35, 'rgba(255, 134, 42, 0.82)');
    fireGlow.addColorStop(0.75, 'rgba(210, 44, 24, 0.35)');
    fireGlow.addColorStop(1, 'rgba(210, 44, 24, 0)');
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(48, -22, 58 + fireFlicker * 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Jagged flame tongues
    ctx.fillStyle = '#ff6d24';
    ctx.beginPath();
    ctx.moveTo(28, -18);
    ctx.quadraticCurveTo(38, -56 - fireFlicker, 50, -24);
    ctx.quadraticCurveTo(60, -64 + fireFlicker, 68, -18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe580';
    ctx.beginPath();
    ctx.moveTo(36, -18);
    ctx.quadraticCurveTo(47, -44 - fireFlicker * 0.6, 58, -18);
    ctx.closePath();
    ctx.fill();

    // Flying red-hot sparks & embers bursting upward
    for (let e = 0; e < 12; e++) {
      const ep = (t * 1.15 + e * 0.19) % 1;
      const ex = 48 + Math.sin(e * 3.7) * (24 + ep * 52);
      const ey = -22 - ep * 88 + ep * ep * 22;
      ctx.fillStyle = `rgba(255, 212, 110, ${(1 - ep) * 0.95})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2 * (1 - ep * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawDistressFlareAndSkyGlow(ctx, sx, sy, crashP, t) {
  ctx.save();
  // Parabolic arc of bright red SOS marine parachute flare launched from SS Merdeka
  const arc = Math.min(1, crashP * 1.15);
  const fx = sx - 24 - arc * 56;
  const fy = sy - 42 - Math.sin(arc * Math.PI * 0.58) * 165 + Math.sin(t * 2.4) * 4;

  // Smoke trail behind flare
  ctx.strokeStyle = 'rgba(218, 178, 172, 0.32)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx - 24, sy - 42);
  ctx.quadraticCurveTo(sx - 44, sy - 138, fx, fy);
  ctx.stroke();

  // Crimson sky & water glow cast by the hanging distress flare
  const pulse = 0.88 + 0.12 * Math.sin(t * 14);
  const skyFlare = ctx.createRadialGradient(fx, fy, 4, fx, fy, 148 * pulse);
  skyFlare.addColorStop(0, 'rgba(255, 238, 224, 0.98)');
  skyFlare.addColorStop(0.18, 'rgba(255, 78, 56, 0.85)');
  skyFlare.addColorStop(0.55, 'rgba(214, 38, 32, 0.28)');
  skyFlare.addColorStop(1, 'rgba(214, 38, 32, 0)');
  ctx.fillStyle = skyFlare;
  ctx.beginPath();
  ctx.arc(fx, fy, 148 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Red flare reflection shimmering on dark ocean below
  const waterGlow = ctx.createRadialGradient(fx, sy + 10, 6, fx, sy + 10, 96);
  waterGlow.addColorStop(0, 'rgba(255, 86, 62, 0.42)');
  waterGlow.addColorStop(1, 'rgba(255, 86, 62, 0)');
  ctx.fillStyle = waterGlow;
  ctx.beginPath();
  ctx.ellipse(fx, sy + 10, 96, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp bright flare core
  ctx.fillStyle = '#fff8ee';
  ctx.beginPath();
  ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLighthousePromontory(ctx, state) {
  // Dramatic layered cliff basalt rock holding Karang Point Lighthouse on right
  const rockGrad = ctx.createLinearGradient(910, 390, 1280, 560);
  rockGrad.addColorStop(0, '#2a3748');
  rockGrad.addColorStop(0.5, '#1d2736');
  rockGrad.addColorStop(1, '#111824');
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(860, 520);
  ctx.lineTo(930, 442);
  ctx.lineTo(1008, 412);
  ctx.lineTo(1148, 412);
  ctx.lineTo(1280, 456);
  ctx.lineTo(1280, 572);
  ctx.lineTo(860, 572);
  ctx.closePath();
  ctx.fill();

  // Rim highlight on rock facets
  ctx.strokeStyle = 'rgba(182, 198, 218, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(932, 443);
  ctx.lineTo(1008, 413);
  ctx.lineTo(1146, 413);
  ctx.stroke();

  // Lighthouse stone tower body (tapered masonry cylinder)
  const tx = 1068;
  const baseY = 508;
  const topY = 206;

  const towerGrad = ctx.createLinearGradient(tx - 62, topY, tx + 62, baseY);
  towerGrad.addColorStop(0, '#eae3d2');
  towerGrad.addColorStop(0.52, '#cfc6b3');
  towerGrad.addColorStop(1, '#7a7f8c');
  ctx.fillStyle = towerGrad;
  ctx.strokeStyle = '#242c3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx - 58, baseY);
  ctx.lineTo(tx - 38, topY);
  ctx.lineTo(tx + 38, topY);
  ctx.lineTo(tx + 58, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two signature maritime crimson-red horizontal daymark bands
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tx - 58, baseY);
  ctx.lineTo(tx - 38, topY);
  ctx.lineTo(tx + 38, topY);
  ctx.lineTo(tx + 58, baseY);
  ctx.closePath();
  ctx.clip();

  const redBandGrad = ctx.createLinearGradient(tx - 58, 0, tx + 58, 0);
  redBandGrad.addColorStop(0, '#c24338');
  redBandGrad.addColorStop(0.55, '#9d2f27');
  redBandGrad.addColorStop(1, '#5d1d1c');
  ctx.fillStyle = redBandGrad;
  ctx.fillRect(tx - 65, 250, 130, 52);
  ctx.fillRect(tx - 65, 344, 130, 48);
  ctx.restore();

  // Wind-bent coastal cypress pines framing the lighthouse bluff
  drawWindSweptPine(ctx, 944, 456, 0.92, state.time);
  drawWindSweptPine(ctx, 1188, 464, 1.05, state.time + 1.4);

  // Subtle horizontal stone masonry courses & cylindrical shading on tower
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tx - 58, baseY);
  ctx.lineTo(tx - 38, topY);
  ctx.lineTo(tx + 38, topY);
  ctx.lineTo(tx + 58, baseY);
  ctx.closePath();
  ctx.clip();

  ctx.strokeStyle = 'rgba(26, 36, 52, 0.16)';
  ctx.lineWidth = 1;
  for (let my = topY + 18; my < baseY; my += 18) {
    ctx.beginPath();
    ctx.moveTo(tx - 62, my);
    ctx.lineTo(tx + 62, my);
    ctx.stroke();
  }

  // Deep cool-indigo cylindrical shadow on far-right edge of tower
  const cylShade = ctx.createLinearGradient(tx - 58, 0, tx + 58, 0);
  cylShade.addColorStop(0, 'rgba(255, 232, 186, 0.16)');
  cylShade.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
  cylShade.addColorStop(1, 'rgba(10, 18, 34, 0.42)');
  ctx.fillStyle = cylShade;
  ctx.fillRect(tx - 65, topY, 130, baseY - topY);
  ctx.restore();

  // Tower staircase porthole windows (warm glow inside)
  [276, 368].forEach((wy) => {
    ctx.fillStyle = '#252f40';
    ctx.beginPath();
    ctx.roundRect(tx - 8, wy - 12, 16, 24, 8);
    ctx.fill();
    ctx.fillStyle = state.beaconLit ? '#ffd875' : '#a8844c';
    ctx.beginPath();
    ctx.roundRect(tx - 5, wy - 9, 10, 18, 5);
    ctx.fill();
  });

  // Gallery deck balcony & wrought-iron railing
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(tx - 50, topY - 8, 100, 10);
  ctx.strokeStyle = '#18202c';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(tx - 48, topY - 22, 96, 14);
  for (let rx = tx - 40; rx <= tx + 40; rx += 10) {
    ctx.beginPath();
    ctx.moveTo(rx, topY - 22);
    ctx.lineTo(rx, topY - 8);
    ctx.stroke();
  }

  // Lantern glass chamber at top of tower
  const glassTop = 148;
  const glassH = 50;
  ctx.fillStyle = state.beaconLit ? '#ffe89b' : '#2c4059';
  ctx.strokeStyle = '#1b2636';
  ctx.lineWidth = 2;
  ctx.fillRect(tx - 32, glassTop, 64, glassH);
  ctx.strokeRect(tx - 32, glassTop, 64, glassH);

  // Fresnel core glow inside glass
  if (state.beaconLit) {
    const core = ctx.createRadialGradient(tx, glassTop + 25, 4, tx, glassTop + 25, 48);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.35, 'rgba(255, 224, 122, 0.92)');
    core.addColorStop(1, 'rgba(255, 190, 68, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(tx, glassTop + 25, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vertical mullions on lantern glass
  ctx.strokeStyle = '#1d2736';
  ctx.lineWidth = 2;
  [-16, 0, 16].forEach((ox) => {
    ctx.beginPath();
    ctx.moveTo(tx + ox, glassTop);
    ctx.lineTo(tx + ox, glassTop + glassH);
    ctx.stroke();
  });

  // Patina copper dome roof & lightning spire
  const domeGrad = ctx.createLinearGradient(tx - 38, 114, tx + 38, 148);
  domeGrad.addColorStop(0, '#4f827c');
  domeGrad.addColorStop(0.55, '#315958');
  domeGrad.addColorStop(1, '#1d363a');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(tx - 38, glassTop);
  ctx.quadraticCurveTo(tx, 102, tx + 38, glassTop);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#17282b';
  ctx.stroke();

  // Spire finial
  ctx.strokeStyle = '#c5a467';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tx, 118);
  ctx.lineTo(tx, 88);
  ctx.stroke();
  ctx.fillStyle = '#e5be6d';
  ctx.beginPath();
  ctx.arc(tx, 113, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Heavy arched wooden Lighthouse Door at tower base (usable hotspot!)
  const dx = 1024;
  const dy = 416;
  ctx.fillStyle = '#2c3545';
  ctx.beginPath();
  ctx.roundRect(dx - 8, dy - 8, 72, 100, [36, 36, 2, 2]);
  ctx.fill();

  const doorGrad = ctx.createLinearGradient(dx, dy, dx + 56, dy + 92);
  doorGrad.addColorStop(0, '#6a4124');
  doorGrad.addColorStop(1, '#3d2415');
  ctx.fillStyle = doorGrad;
  ctx.strokeStyle = '#1b110b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(dx, dy, 56, 92, [28, 28, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Brass hinges & round handle
  ctx.fillStyle = '#e2b862';
  ctx.fillRect(dx + 5, dy + 34, 14, 4);
  ctx.fillRect(dx + 5, dy + 68, 14, 4);
  ctx.beginPath();
  ctx.arc(dx + 44, dy + 54, 4, 0, Math.PI * 2);
  ctx.fill();

  // Warm sconce lamp above Lighthouse Door
  const sconceGlow = ctx.createRadialGradient(dx + 28, dy - 16, 2, dx + 28, dy - 16, 36);
  sconceGlow.addColorStop(0, 'rgba(255, 214, 120, 0.72)');
  sconceGlow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = sconceGlow;
  ctx.beginPath();
  ctx.arc(dx + 28, dy - 16, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe599';
  ctx.beginPath();
  ctx.arc(dx + 28, dy - 16, 4.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawOutdoorBeaconSweep(ctx, state, ox, oy) {
  const t = state.time;
  const sweepAngle = Math.sin(t * 0.65) * 0.14;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Primary sweeping volumetric golden cone across the storm sky toward SS Merdeka
  const leftBeam = ctx.createLinearGradient(ox, oy, 110, oy + 120);
  leftBeam.addColorStop(0, 'rgba(255, 236, 158, 0.84)');
  leftBeam.addColorStop(0.45, 'rgba(255, 206, 98, 0.36)');
  leftBeam.addColorStop(1, 'rgba(255, 190, 74, 0)');
  ctx.fillStyle = leftBeam;
  ctx.beginPath();
  ctx.moveTo(ox, oy - 10);
  ctx.lineTo(40, oy - 74 + sweepAngle * 240);
  ctx.lineTo(40, oy + 195 + sweepAngle * 240);
  ctx.lineTo(ox, oy + 10);
  ctx.closePath();
  ctx.fill();

  // Secondary counter-beam sweeping right over the cliff
  const rightBeam = ctx.createLinearGradient(ox, oy, 1280, oy - 40);
  rightBeam.addColorStop(0, 'rgba(255, 232, 152, 0.66)');
  rightBeam.addColorStop(1, 'rgba(255, 204, 92, 0)');
  ctx.fillStyle = rightBeam;
  ctx.beginPath();
  ctx.moveTo(ox, oy - 10);
  ctx.lineTo(1280, oy - 86 - sweepAngle * 140);
  ctx.lineTo(1280, oy + 46 - sweepAngle * 140);
  ctx.lineTo(ox, oy + 10);
  ctx.closePath();
  ctx.fill();

  // Golden water shimmer beneath beacon sweep
  const seaGlow = ctx.createRadialGradient(620, 355, 18, 620, 355, 340);
  seaGlow.addColorStop(0, 'rgba(255, 218, 122, 0.36)');
  seaGlow.addColorStop(1, 'rgba(255, 214, 116, 0)');
  ctx.fillStyle = seaGlow;
  ctx.beginPath();
  ctx.ellipse(620, 355, 340, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4-point star flare centered on the blazing Fresnel dome
  const starGrad = ctx.createRadialGradient(ox, oy, 2, ox, oy, 64);
  starGrad.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
  starGrad.addColorStop(0.4, 'rgba(255, 224, 128, 0.42)');
  starGrad.addColorStop(1, 'rgba(255, 210, 92, 0)');
  ctx.fillStyle = starGrad;
  ctx.beginPath();
  ctx.arc(ox, oy, 64, 0, Math.PI * 2);
  ctx.fill();

  // Golden rain motes glittering inside the primary volumetric beam
  ctx.fillStyle = 'rgba(255, 244, 198, 0.65)';
  for (let i = 0; i < 24; i++) {
    const f = ((i * 0.17 + t * 0.25) % 1);
    const gx = ox - 45 - f * 560;
    const gy = oy + (f * 92) + Math.sin(i * 4.3 + t * 3) * (14 + f * 58);
    ctx.beginPath();
    ctx.arc(gx, gy, 1.4 + (i % 2) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawWindSweptPine(ctx, x, y, scale, t) {
  const lean = 8 + Math.sin(t * 2.8) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Dark gnarled coastal trunk
  ctx.strokeStyle = '#1b2029';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean * 0.4, -26, lean, -54);
  ctx.stroke();

  // Layered wind-sculpted pine foliage tiers
  ctx.fillStyle = '#17292e';
  const tiers = [
    { ox: lean * 0.4, oy: -22, rx: 28, ry: 9 },
    { ox: lean * 0.7, oy: -38, rx: 24, ry: 8 },
    { ox: lean * 1.0, oy: -52, rx: 18, ry: 7 },
  ];
  for (const tier of tiers) {
    ctx.beginPath();
    ctx.ellipse(tier.ox + 6, tier.oy, tier.rx, tier.ry, -0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle moonlight rim on top pine crest
  ctx.fillStyle = 'rgba(130, 168, 178, 0.22)';
  ctx.beginPath();
  ctx.ellipse(lean + 4, -55, 14, 3.5, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCliffForegroundAndDock(ctx, state) {
  // Timber dock deck on left (x: 0..465, y: 452..570)
  const dockGrad = ctx.createLinearGradient(0, 452, 0, 570);
  dockGrad.addColorStop(0, '#3a2d24');
  dockGrad.addColorStop(1, '#1c1512');
  ctx.fillStyle = dockGrad;
  ctx.fillRect(0, 456, 468, 116);

  // Planking lines on wooden dock
  ctx.strokeStyle = 'rgba(12, 9, 8, 0.55)';
  ctx.lineWidth = 1.5;
  for (let py = 468; py < 568; py += 14) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(468, py);
    ctx.stroke();
  }

  // Wet stone cliff courtyard & walkpath (x: 450..1280, y: 456..572)
  const stoneGrad = ctx.createLinearGradient(450, 456, 450, 572);
  stoneGrad.addColorStop(0, '#303b4a');
  stoneGrad.addColorStop(0.45, '#232c3a');
  stoneGrad.addColorStop(1, '#141a24');
  ctx.fillStyle = stoneGrad;
  ctx.beginPath();
  ctx.moveTo(445, 456);
  ctx.lineTo(1280, 456);
  ctx.lineTo(1280, 572);
  ctx.lineTo(435, 572);
  ctx.closePath();
  ctx.fill();

  // Subtle wet flagstone reflections
  ctx.strokeStyle = 'rgba(162, 188, 216, 0.14)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const sx = 465 + i * 92;
    ctx.beginPath();
    ctx.roundRect(sx, 488 + (i % 2) * 14, 72, 24, 5);
    ctx.stroke();
  }

  // Low seawall masonry parapet separating cliff path from ocean
  ctx.fillStyle = '#3c485a';
  ctx.fillRect(450, 444, 490, 15);
  ctx.strokeStyle = '#1b222e';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(450, 444, 490, 15);

  // Wind-bent coastal grass tufts along foreground lip
  const sway = Math.sin(state.time * 3.8) * 5;
  ctx.strokeStyle = '#2d4739';
  ctx.lineWidth = 2;
  [48, 330, 474, 886, 1168, 1228].forEach((gx) => {
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.moveTo(gx + b * 4, 570);
      ctx.quadraticCurveTo(gx + b * 5 + sway, 550, gx + b * 7 + sway * 1.4, 538 + Math.abs(b) * 4);
      ctx.stroke();
    }
  });
}

function drawOldRowboat(ctx, state) {
  const bob = Math.sin(state.time * 2.4) * 2.5;
  const x = 166;
  const y = 472 + bob;

  ctx.save();
  ctx.translate(x, y);

  // Water ripple beneath boat
  ctx.fillStyle = 'rgba(10, 18, 30, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 84, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boat wooden hull (weathered coastal teal-blue & warm teak gunwale)
  const hullGrad = ctx.createLinearGradient(-76, -12, 76, 22);
  hullGrad.addColorStop(0, '#3b647d');
  hullGrad.addColorStop(0.55, '#284960');
  hullGrad.addColorStop(1, '#1a2f42');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#141e2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.quadraticCurveTo(0, -16, 78, -8);
  ctx.lineTo(62, 20);
  ctx.quadraticCurveTo(0, 28, -62, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Teak gunwale rim & interior benches
  ctx.strokeStyle = '#9a6a40';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.quadraticCurveTo(0, -16, 78, -8);
  ctx.stroke();

  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(-34, -8, 12, 16);
  ctx.fillRect(14, -9, 12, 16);

  // Bow locker hatch (highlights softly if spare wick is still inside & discovered!)
  const wickHint = (state.readLogbook || state.npcMemory.mentionedWickLocation) && !state.hasWick && !state.wickInstalled;
  ctx.fillStyle = state.hasWick || state.wickInstalled ? '#241a12' : '#7c5130';
  ctx.strokeStyle = wickHint ? '#ffd978' : '#2a1b12';
  ctx.lineWidth = wickHint ? 2 : 1.3;
  ctx.beginPath();
  ctx.moveTo(42, -9);
  ctx.lineTo(74, -8);
  ctx.lineTo(62, 4);
  ctx.lineTo(38, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Resting wooden oar inside boat
  ctx.strokeStyle = '#b48252';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-54, -2);
  ctx.lineTo(28, -14);
  ctx.stroke();

  // Mooring rope tied to Kopi's bollard
  ctx.strokeStyle = '#c09c6a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(74, -6);
  ctx.quadraticCurveTo(96, 12, 112, 14);
  ctx.stroke();

  ctx.restore();
}

function drawFuelOilDrum(ctx, state) {
  const x = 390;
  const y = 468;

  ctx.save();
  ctx.translate(x, y);

  // Shadow
  ctx.fillStyle = 'rgba(5, 10, 18, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red maritime kerosene steel drum with golden band
  const drumGrad = ctx.createLinearGradient(-26, -34, 26, 34);
  drumGrad.addColorStop(0, '#c64b3b');
  drumGrad.addColorStop(0.5, '#993227');
  drumGrad.addColorStop(1, '#581c18');
  ctx.fillStyle = drumGrad;
  ctx.strokeStyle = '#221010';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-26, -34, 52, 68, 5);
  ctx.fill();
  ctx.stroke();

  // Yellow kerosene stripe & embossed ribs
  ctx.fillStyle = '#e8b84b';
  ctx.fillRect(-25, -8, 50, 14);
  ctx.fillStyle = '#25170e';
  ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 2);

  ctx.strokeStyle = 'rgba(255, 224, 178, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-25, -18);
  ctx.lineTo(25, -18);
  ctx.moveTo(-25, 16);
  ctx.lineTo(25, 16);
  ctx.stroke();

  // Brass hand-pump rising from drum top
  ctx.strokeStyle = '#dfae54';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.lineTo(8, -56);
  ctx.lineTo(22, -52);
  ctx.stroke();

  ctx.strokeStyle = '#a87528';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -48);
  ctx.lineTo(-10, -56);
  ctx.stroke();

  // Small golden shimmer if oil can not filled yet
  if (!state.oilFilled && !state.oilPoured) {
    ctx.fillStyle = 'rgba(255, 212, 102, 0.78)';
    ctx.beginPath();
    ctx.arc(22, -46 + (state.time * 18) % 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawLogbookPodium(ctx, state) {
  const x = 540;
  const y = 458;

  ctx.save();
  ctx.translate(x, y);

  // Shadow
  ctx.fillStyle = 'rgba(5, 10, 18, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Timber weather-sheltered reading podium
  ctx.fillStyle = '#4c3423';
  ctx.strokeStyle = '#1e140e';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-10, -14, 20, 56);
  ctx.strokeRect(-10, -14, 20, 56);

  // Slanted desk board
  ctx.fillStyle = '#68472e';
  ctx.beginPath();
  ctx.moveTo(-36, -18);
  ctx.lineTo(36, -18);
  ctx.lineTo(30, -34);
  ctx.lineTo(-30, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Open cream parchment Keeper's Logbook
  ctx.fillStyle = '#f2e6cb';
  ctx.strokeStyle = '#755331';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-24, -21);
  ctx.lineTo(-1, -23);
  ctx.lineTo(-1, -35);
  ctx.lineTo(-22, -33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(1, -23);
  ctx.lineTo(24, -21);
  ctx.lineTo(22, -33);
  ctx.lineTo(1, -35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny warm reading lantern under rain hood
  const glow = ctx.createRadialGradient(0, -36, 3, 0, -36, 44);
  glow.addColorStop(0, 'rgba(255, 214, 128, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 128, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -36, 44, 0, Math.PI * 2);
  ctx.fill();

  // Small protective canopy roof over logbook
  ctx.fillStyle = '#2d3f54';
  ctx.strokeStyle = '#141d28';
  ctx.beginPath();
  ctx.moveTo(-36, -50);
  ctx.lineTo(0, -64);
  ctx.lineTo(36, -50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawRadioShed(ctx, state) {
  const x = 696;
  const y = 392;
  const t = state.time;

  ctx.save();
  ctx.translate(x, y);

  // Shed body (weathered coastal clapboard)
  const wallGrad = ctx.createLinearGradient(-74, -52, 74, 82);
  wallGrad.addColorStop(0, '#3a4b61');
  wallGrad.addColorStop(1, '#222d3d');
  ctx.fillStyle = wallGrad;
  ctx.strokeStyle = '#111824';
  ctx.lineWidth = 2;
  ctx.fillRect(-72, -46, 144, 126);
  ctx.strokeRect(-72, -46, 144, 126);

  // Clapboard vertical timber lines
  ctx.strokeStyle = 'rgba(12, 18, 28, 0.35)';
  ctx.lineWidth = 1.2;
  for (let wx = -56; wx <= 56; wx += 16) {
    ctx.beginPath();
    ctx.moveTo(wx, -46);
    ctx.lineTo(wx, 80);
    ctx.stroke();
  }

  // Corrugated sloped roof overhanging Pak Darma's porch on right
  ctx.fillStyle = '#4e3c36';
  ctx.strokeStyle = '#1b1414';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-84, -44);
  ctx.lineTo(10, -76);
  ctx.lineTo(148, -42);
  ctx.lineTo(148, -32);
  ctx.lineTo(-84, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Porch timber post supporting overhang right of Pak Darma
  ctx.fillStyle = '#473123';
  ctx.fillRect(134, -34, 9, 114);

  // Painted signboard "HARBOUR RADIO · CH.16"
  ctx.fillStyle = '#162234';
  ctx.strokeStyle = '#caa059';
  ctx.lineWidth = 1.3;
  ctx.fillRect(-58, -36, 116, 20);
  ctx.strokeRect(-58, -36, 116, 20);
  ctx.fillStyle = '#f2deb1';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOUR RADIO · CH.16', 0, -23);

  // Warm illuminated radio-room window
  const winGlow = ctx.createRadialGradient(-18, 12, 6, -18, 12, 68);
  winGlow.addColorStop(0, state.radioAlert ? 'rgba(255, 168, 92, 0.65)' : 'rgba(255, 208, 116, 0.50)');
  winGlow.addColorStop(1, 'rgba(255, 184, 88, 0)');
  ctx.fillStyle = winGlow;
  ctx.beginPath();
  ctx.arc(-18, 12, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = state.radioAlert ? '#ffb96e' : '#f2c56d';
  ctx.strokeStyle = '#1b2432';
  ctx.lineWidth = 2;
  ctx.fillRect(-50, -6, 62, 42);
  ctx.strokeRect(-50, -6, 62, 42);

  // Window panes & radio console silhouette inside
  ctx.fillStyle = '#4b3324';
  ctx.fillRect(-44, 18, 50, 16);
  ctx.strokeStyle = '#1e2736';
  ctx.beginPath();
  ctx.moveTo(-19, -6);
  ctx.lineTo(-19, 36);
  ctx.moveTo(-50, 14);
  ctx.lineTo(12, 14);
  ctx.stroke();

  // Radio shed narrow timber door
  ctx.fillStyle = '#523726';
  ctx.fillRect(24, -4, 38, 84);
  ctx.strokeRect(24, -4, 38, 84);
  ctx.fillStyle = '#d9b15f';
  ctx.beginPath();
  ctx.arc(31, 40, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Tall VHF radio mast on roof
  ctx.strokeStyle = '#9bb0c7';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(8, -74);
  ctx.lineTo(8, -148);
  ctx.moveTo(-12, -132);
  ctx.lineTo(28, -132);
  ctx.moveTo(-6, -118);
  ctx.lineTo(22, -118);
  ctx.stroke();

  // Flashing red-amber antenna beacon & radio wave arcs when SS Merdeka hails!
  const alertPulse = state.radioAlert && !state.radioChoice ? (0.45 + 0.55 * Math.sin(t * 7.5)) : 0.25;
  ctx.fillStyle = state.radioAlert && !state.radioChoice ? `rgba(255, 102, 74, ${alertPulse})` : '#7294b4';
  ctx.beginPath();
  ctx.arc(8, -150, state.radioAlert && !state.radioChoice ? 5 : 3, 0, Math.PI * 2);
  ctx.fill();

  if (state.radioAlert && !state.radioChoice) {
    for (let r = 0; r < 3; r++) {
      const waveR = 14 + ((t * 36 + r * 14) % 42);
      const alpha = Math.max(0, 1 - waveR / 56);
      ctx.strokeStyle = `rgba(255, 142, 92, ${alpha * 0.85})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, -150, waveR, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawLanternRoomScene(ctx, state) {
  const t = state.time;
  const storm = getStormIntensity(state);

  // 1. Panoramic exterior storm sky visible through 360° curved glass gallery
  const skyGrad = ctx.createLinearGradient(0, 56, 0, 340);
  skyGrad.addColorStop(0, '#091222');
  skyGrad.addColorStop(0.55, '#192c48');
  skyGrad.addColorStop(0.88, state.beaconLit ? '#7a5d47' : '#584452');
  skyGrad.addColorStop(1, state.beaconLit ? '#d49a56' : '#a86743');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 56, 1280, 290);

  drawStormClouds(ctx, t, storm, 56, 250);

  // Wide turbulent sea outside the glass panes
  drawOceanAndReef(ctx, state, 306, 446);

  // SS Merdeka clearly visible through the right Storm Observation Window!
  drawCargoShipOnHorizon(ctx, state, true);

  // Exterior rain streaks running down the curved glass
  drawMonsoonRain(ctx, t, storm, 56, 438, true);

  // 2. Curved iron gallery dome mullions & ceiling cornice
  const ironGrad = ctx.createLinearGradient(0, 56, 0, 122);
  ironGrad.addColorStop(0, '#121a28');
  ironGrad.addColorStop(1, '#253145');
  ctx.fillStyle = ironGrad;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(1280, 56);
  ctx.lineTo(1280, 128);
  ctx.quadraticCurveTo(640, 82, 0, 128);
  ctx.closePath();
  ctx.fill();

  // Heavy structural vertical gallery stanchions
  ctx.strokeStyle = '#182232';
  ctx.lineWidth = 10;
  [90, 275, 485, 815, 1130].forEach((mx) => {
    ctx.beginPath();
    ctx.moveTo(mx, 96);
    ctx.lineTo(mx, 442);
    ctx.stroke();

    // Subtle brass rivet highlight
    ctx.strokeStyle = 'rgba(205, 168, 102, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx + 4, 106);
    ctx.lineTo(mx + 4, 436);
    ctx.stroke();
    ctx.strokeStyle = '#182232';
    ctx.lineWidth = 10;
  });

  // Lower iron wainscoting wall below glass sill
  const wallGrad = ctx.createLinearGradient(0, 428, 0, 572);
  wallGrad.addColorStop(0, '#273446');
  wallGrad.addColorStop(0.25, '#1b2535');
  wallGrad.addColorStop(1, '#101723');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 428, 1280, 144);

  // Brass windowsill rail
  ctx.fillStyle = '#9c7840';
  ctx.fillRect(0, 424, 1280, 8);
  ctx.fillStyle = '#e8c47a';
  ctx.fillRect(0, 424, 1280, 2);

  // Cast-iron catwalk floor grid
  ctx.fillStyle = '#1a2332';
  ctx.fillRect(0, 488, 1280, 84);
  ctx.strokeStyle = 'rgba(170, 194, 224, 0.14)';
  ctx.lineWidth = 1.2;
  for (let gx = 40; gx < 1260; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 488);
    ctx.lineTo(gx - 28, 572);
    ctx.stroke();
  }

  // 3. Left wall Storm Barometer & Reef Navigation Chart
  drawGalleryBarometer(ctx, state);

  // 4. Spiral Stairwell Hatch (left-bottom floor opening)
  drawSpiralStairsHatch(ctx);

  // 5. Right observation brass spyglass rail beside Storm Window
  drawObservationBrassRail(ctx);

  // 6. Volumetric golden Fresnel beacon sweeping out the windows when lit!
  if (state.beaconLit) {
    drawLanternRoomVolumetricBeams(ctx, state);
  }

  // 7. Centerpiece giant Fresnel Lens & Brass Burner Assembly
  drawFresnelLensAssembly(ctx, state);

  // 8. Keeper Bram standing on the lantern gallery catwalk
  drawKeeperBram(ctx, state.player, t, state.beaconLit);
}

function drawGalleryBarometer(ctx, state) {
  const x = 184;
  const y = 278;

  ctx.save();
  ctx.translate(x, y);

  // Framed marine reef chart behind barometer
  ctx.fillStyle = '#2c231c';
  ctx.fillRect(-66, -68, 132, 146);
  ctx.fillStyle = '#d9c9a8';
  ctx.fillRect(-58, -60, 116, 130);

  // Chart contour lines
  ctx.strokeStyle = 'rgba(72, 92, 118, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-48, 42);
  ctx.quadraticCurveTo(-8, 14, 44, 34);
  ctx.moveTo(-44, 54);
  ctx.quadraticCurveTo(4, 36, 48, 52);
  ctx.stroke();

  // Brass circular barometer dial mounted over chart
  const rimGrad = ctx.createLinearGradient(-34, -44, 34, 24);
  rimGrad.addColorStop(0, '#f3ca74');
  rimGrad.addColorStop(0.5, '#b68132');
  rimGrad.addColorStop(1, '#6f4818');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(0, -10, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f6eedc';
  ctx.beginPath();
  ctx.arc(0, -10, 31, 0, Math.PI * 2);
  ctx.fill();

  // Pressure ticks & STORM red zone
  ctx.strokeStyle = '#c24338';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -10, 24, Math.PI * 0.78, Math.PI * 1.22);
  ctx.stroke();

  // Trembling storm needle pointing sharply left into STORM
  const needleAngle = Math.PI * 0.96 + Math.sin(state.time * 4.2) * 0.03;
  ctx.strokeStyle = '#1c2432';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(Math.cos(needleAngle) * 23, -10 + Math.sin(needleAngle) * 23);
  ctx.stroke();

  ctx.fillStyle = '#241b12';
  ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORM', 0, 12);
  ctx.fillText('984 hPa', 0, 56);

  ctx.restore();
}

function drawSpiralStairsHatch(ctx) {
  const x = 332;
  const y = 478;
  ctx.save();
  ctx.translate(x, y);

  // Dark stairwell floor opening
  ctx.fillStyle = '#090f18';
  ctx.strokeStyle = '#53657c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 18, 66, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Descending spiral cast-iron steps
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2b384a' : '#202b3a';
    ctx.fillRect(-42 + i * 16, 4 + i * 7, 36, 6);
  }

  // Brass safety rail stanchions
  ctx.strokeStyle = '#d3a554';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-64, 16);
  ctx.lineTo(-64, -36);
  ctx.quadraticCurveTo(0, -48, 64, -36);
  ctx.lineTo(64, 16);
  ctx.stroke();

  // Directional brass plaque
  ctx.fillStyle = '#152030';
  ctx.strokeStyle = '#caa056';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-44, -26, 88, 18);
  ctx.strokeRect(-44, -26, 88, 18);
  ctx.fillStyle = '#f2dfb3';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLIFF STAIRS ↓', 0, -14);

  ctx.restore();
}

function drawObservationBrassRail(ctx) {
  ctx.save();
  // Mounted brass spyglass on right sill pointing toward SS Merdeka
  ctx.strokeStyle = '#c89b4d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1062, 424);
  ctx.lineTo(1062, 392);
  ctx.stroke();

  ctx.save();
  ctx.translate(1062, 390);
  ctx.rotate(-0.22);
  const tubeGrad = ctx.createLinearGradient(-28, -5, 24, 5);
  tubeGrad.addColorStop(0, '#f3ca72');
  tubeGrad.addColorStop(1, '#8c5c22');
  ctx.fillStyle = tubeGrad;
  ctx.fillRect(-26, -5, 52, 10);
  ctx.restore();
  ctx.restore();
}

function drawLanternRoomVolumetricBeams(ctx, state) {
  const cx = 640;
  const cy = 264;
  const sweep = Math.sin(state.time * 0.9) * 18;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Wide right beam pouring directly out toward SS Merdeka
  const rightBeam = ctx.createLinearGradient(cx, cy, 1280, cy + 28);
  rightBeam.addColorStop(0, 'rgba(255, 242, 178, 0.88)');
  rightBeam.addColorStop(0.42, 'rgba(255, 206, 98, 0.44)');
  rightBeam.addColorStop(1, 'rgba(255, 192, 74, 0.06)');
  ctx.fillStyle = rightBeam;
  ctx.beginPath();
  ctx.moveTo(cx + 30, cy - 36);
  ctx.lineTo(1280, cy - 150 + sweep);
  ctx.lineTo(1280, cy + 168 + sweep);
  ctx.lineTo(cx + 30, cy + 36);
  ctx.closePath();
  ctx.fill();

  // Left balancing beam illuminating the gallery
  const leftBeam = ctx.createLinearGradient(cx, cy, 0, cy - 12);
  leftBeam.addColorStop(0, 'rgba(255, 238, 170, 0.62)');
  leftBeam.addColorStop(1, 'rgba(255, 200, 92, 0.04)');
  ctx.fillStyle = leftBeam;
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - 32);
  ctx.lineTo(0, cy - 115 - sweep);
  ctx.lineTo(0, cy + 115 - sweep);
  ctx.lineTo(cx - 30, cy + 32);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawFresnelLensAssembly(ctx, state) {
  const cx = 640;
  const cy = 264;
  const t = state.time;

  ctx.save();
  ctx.translate(cx, cy);

  // Heavy cast-iron & brass pedestal reaching floor
  const pedGrad = ctx.createLinearGradient(-72, 102, 72, 232);
  pedGrad.addColorStop(0, '#404e62');
  pedGrad.addColorStop(0.5, '#253142');
  pedGrad.addColorStop(1, '#141c28');
  ctx.fillStyle = pedGrad;
  ctx.strokeStyle = '#0e141f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-66, 114);
  ctx.lineTo(66, 114);
  ctx.lineTo(84, 226);
  ctx.lineTo(-84, 226);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass rotation gear ring
  ctx.fillStyle = '#c89742';
  ctx.fillRect(-74, 100, 148, 16);
  ctx.strokeStyle = '#5e3d16';
  ctx.strokeRect(-74, 100, 148, 16);

  // Oil reservoir sight-glass in pedestal front (visually shows EMPTY vs GOLDEN OIL!)
  ctx.fillStyle = '#18212e';
  ctx.strokeStyle = '#d7ad5c';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-34, 134, 68, 42);
  ctx.strokeRect(-34, 134, 68, 42);

  if (state.oilPoured) {
    const oilGrad = ctx.createLinearGradient(0, 142, 0, 174);
    oilGrad.addColorStop(0, '#ffe076');
    oilGrad.addColorStop(1, '#c97b1e');
    ctx.fillStyle = oilGrad;
    ctx.fillRect(-31, 144, 62, 29);
  }
  ctx.fillStyle = state.oilPoured ? '#1b1408' : '#96a9c2';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.oilPoured ? 'OIL FULL' : 'OIL DRY', 0, 162);

  // Brass central burner cup & wick state inside the Fresnel lens
  ctx.fillStyle = '#b47f30';
  ctx.fillRect(-26, 22, 52, 46);
  ctx.strokeStyle = '#f3cc7a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-26, 22, 52, 46);

  // Wick visual: charred black stub -> clean white braided cotton -> roaring flame!
  if (state.beaconLit) {
    const flicker = Math.sin(t * 16) * 4;
    const flameHalo = ctx.createRadialGradient(0, -10, 6, 0, -10, 108);
    flameHalo.addColorStop(0, 'rgba(255, 255, 232, 0.98)');
    flameHalo.addColorStop(0.35, 'rgba(255, 212, 92, 0.78)');
    flameHalo.addColorStop(1, 'rgba(255, 178, 52, 0)');
    ctx.fillStyle = flameHalo;
    ctx.beginPath();
    ctx.arc(0, -10, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5b8';
    ctx.beginPath();
    ctx.moveTo(0, -56 - flicker);
    ctx.quadraticCurveTo(28, -14, 16, 22);
    ctx.lineTo(-16, 22);
    ctx.quadraticCurveTo(-28, -14, 0, -56 - flicker);
    ctx.fill();
  } else if (state.wickInstalled) {
    // Crisp white fresh cotton wick ready to be lit
    ctx.fillStyle = '#f7f1df';
    ctx.strokeStyle = '#b59f7a';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-10, -12, 20, 34);
    ctx.strokeRect(-10, -12, 20, 34);
  } else {
    // Charred broken stub
    ctx.fillStyle = '#25211e';
    ctx.beginPath();
    ctx.moveTo(-9, 22);
    ctx.lineTo(-7, 6);
    ctx.lineTo(0, 12);
    ctx.lineTo(8, 4);
    ctx.lineTo(9, 22);
    ctx.closePath();
    ctx.fill();
  }

  // Concentric glass Fresnel prism dome rings wrapping around burner
  const lensTint = state.beaconLit ? 'rgba(255, 235, 164, 0.42)' : 'rgba(176, 214, 240, 0.24)';
  ctx.fillStyle = lensTint;
  ctx.strokeStyle = state.beaconLit ? '#fff0b2' : '#94b8d4';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-84, -108, 168, 208, 48);
  ctx.fill();
  ctx.stroke();

  // Horizontal prismatic glass ridges
  for (let ry = -84; ry <= 78; ry += 22) {
    ctx.strokeStyle = state.beaconLit ? 'rgba(255, 244, 198, 0.65)' : 'rgba(196, 226, 246, 0.35)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-80, ry);
    ctx.quadraticCurveTo(0, ry - 8, 80, ry);
    ctx.stroke();
  }

  // Bullseye central refracting ring
  ctx.strokeStyle = state.beaconLit ? '#fff7d4' : '#b7d4e8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -6, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -6, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Heavy brass vertical structural ribs of the Fresnel cage
  ctx.strokeStyle = '#c59240';
  ctx.lineWidth = 5;
  [-74, 74].forEach((rx) => {
    ctx.beginPath();
    ctx.moveTo(rx, -102);
    ctx.lineTo(rx, 100);
    ctx.stroke();
  });

  // Brass top vent crown
  ctx.fillStyle = '#a4752c';
  ctx.strokeStyle = '#f2cc7a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-52, -126, 104, 22, [14, 14, 2, 2]);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawMonsoonRain(ctx, t, storm, topY, bottomY, onGlass) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topY, 1280, bottomY - topY);
  ctx.clip();

  const count = Math.floor((onGlass ? 54 : 88) + storm * 74);
  ctx.strokeStyle = onGlass ? 'rgba(202, 226, 246, 0.24)' : 'rgba(188, 214, 238, 0.28)';
  ctx.lineWidth = onGlass ? 1.5 : 1.1;

  for (let i = 0; i < count; i++) {
    const seed = (i * 197.37) % 1;
    const speed = onGlass ? 160 + (i % 5) * 35 : 520 + (i % 7) * 65;
    const rx = ((i * 53.7 + t * (onGlass ? 18 : 195)) % 1360) - 40;
    const ry = topY + ((seed * 600 + t * speed) % (bottomY - topY + 40)) - 20;
    const len = onGlass ? 14 + (i % 4) * 5 : 16 + storm * 14;
    const slant = onGlass ? 2.5 : -8 - storm * 7;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + slant, ry + len);
    ctx.stroke();
  }

  ctx.restore();
}
