// Hand-painted Fresnel Lantern Room Gallery interior overlooking the storm & SS Merdeka

import { drawKeeperBram } from './characters.js';
import {
  paintBrushWash,
  paintCargoShip,
  paintMonsoonRain,
  paintOceanAndReef,
  paintStormSkyAndClouds,
} from './painter-brush.js';
import { getStormIntensity } from './puzzles.js';
import { paintCanvasOverlay } from './scene-exterior.js';

export function drawLanternRoomScene(ctx, state) {
  const t = state.time;
  const storm = getStormIntensity(state);

  // 1. Panoramic exterior storm sky & gouache clouds seen through 360° dome glass
  paintStormSkyAndClouds(ctx, t, storm, 56, 312, state.beaconLit);
  paintOceanAndReef(ctx, state, 308, 444);
  paintCargoShip(ctx, state, 'lantern');
  paintMonsoonRain(ctx, t, storm, 56, 434, true);

  // Curved glass dome reflection highlights & raindrops clinging to panes
  paintGlassReflectionsAndDrops(ctx, t);

  // 2. Curved iron dome cornice & heavy riveted mullions
  const domeTop = ctx.createLinearGradient(0, 56, 0, 126);
  domeTop.addColorStop(0, '#101724');
  domeTop.addColorStop(1, '#263448');
  ctx.fillStyle = domeTop;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(1280, 56);
  ctx.lineTo(1280, 126);
  ctx.quadraticCurveTo(640, 80, 0, 126);
  ctx.closePath();
  ctx.fill();

  [90, 275, 485, 815, 1130].forEach((mx) => {
    ctx.strokeStyle = '#172131';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(mx, 94);
    ctx.lineTo(mx, 440);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(214, 178, 108, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(mx + 4, 104);
    ctx.lineTo(mx + 4, 434);
    ctx.stroke();
  });

  // Lower iron wainscoting wall & brass gallery sill
  const wallGrad = ctx.createLinearGradient(0, 426, 0, 570);
  wallGrad.addColorStop(0, '#2a374a');
  wallGrad.addColorStop(0.26, '#1c2636');
  wallGrad.addColorStop(1, '#101723');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 426, 1280, 144);

  ctx.fillStyle = '#a47e42';
  ctx.fillRect(0, 422, 1280, 8);
  ctx.fillStyle = '#f0cb7e';
  ctx.fillRect(0, 422, 1280, 2);

  // Cast-iron gallery catwalk floor & golden lantern floor bounce
  ctx.fillStyle = '#182130';
  ctx.fillRect(0, 488, 1280, 82);
  paintBrushWash(ctx, 640, 524, 480, 44, state.beaconLit ? '#ffcf6b' : '#425878', 0, state.beaconLit ? 0.34 : 0.16);
  ctx.strokeStyle = 'rgba(170, 194, 224, 0.14)';
  ctx.lineWidth = 1.2;
  for (let gx = 40; gx < 1260; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 488);
    ctx.lineTo(gx - 28, 570);
    ctx.stroke();
  }

  // 3. Left wall Storm Barometer + Spiral Stairwell Hatch + Right Brass Spyglass
  drawGalleryBarometer(ctx, state);
  drawSpiralStairsHatch(ctx);
  drawObservationSpyglass(ctx);

  // 4. Volumetric golden beams when Fresnel Lamp is ignited
  if (state.beaconLit) {
    drawInteriorVolumetricBeams(ctx, state);
  }

  // 5. Centerpiece crystal Fresnel Lens & Brass Burner Assembly
  drawFresnelLensCore(ctx, state);

  // 6. Keeper Bram on the gallery catwalk
  drawKeeperBram(ctx, state.player, t, state.beaconLit);

  // 7. Gouache canvas grain & ignition flash
  paintCanvasOverlay(ctx, state);
}

function paintGlassReflectionsAndDrops(ctx, t) {
  ctx.save();
  // Diagonal glass sheen streaks across curved dome panes
  ctx.strokeStyle = 'rgba(208, 228, 248, 0.08)';
  ctx.lineWidth = 18;
  [180, 380, 960, 1185].forEach((gx) => {
    ctx.beginPath();
    ctx.moveTo(gx, 110);
    ctx.lineTo(gx - 42, 418);
    ctx.stroke();
  });

  // Slow glistening rain beads running down storm window panes
  ctx.fillStyle = 'rgba(220, 238, 255, 0.42)';
  for (let d = 0; d < 26; d++) {
    const dx = 112 + ((d * 47) % 1080);
    const dy = 116 + ((d * 73 + t * (16 + (d % 4) * 6)) % 300);
    ctx.beginPath();
    ctx.ellipse(dx, dy, 1.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGalleryBarometer(ctx, state) {
  ctx.save();
  ctx.translate(184, 276);
  ctx.fillStyle = '#2d221b';
  ctx.fillRect(-66, -68, 132, 146);
  ctx.fillStyle = '#e0d0ae';
  ctx.fillRect(-58, -60, 116, 130);

  ctx.strokeStyle = 'rgba(72, 92, 118, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-48, 42);
  ctx.quadraticCurveTo(-8, 14, 44, 34);
  ctx.stroke();

  const rim = ctx.createLinearGradient(-34, -44, 34, 24);
  rim.addColorStop(0, '#f4cc76');
  rim.addColorStop(0.5, '#b88232');
  rim.addColorStop(1, '#6f4818');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(0, -10, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8f0de';
  ctx.beginPath();
  ctx.arc(0, -10, 31, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#c54338';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -10, 24, Math.PI * 0.78, Math.PI * 1.22);
  ctx.stroke();

  const ang = Math.PI * 0.96 + Math.sin(state.time * 4.2) * 0.03;
  ctx.strokeStyle = '#1c2432';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(Math.cos(ang) * 23, -10 + Math.sin(ang) * 23);
  ctx.stroke();

  ctx.fillStyle = '#241b12';
  ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORM', 0, 12);
  ctx.fillText('984 hPa', 0, 56);
  ctx.restore();
}

function drawSpiralStairsHatch(ctx) {
  ctx.save();
  ctx.translate(332, 478);
  ctx.fillStyle = '#090f18';
  ctx.strokeStyle = '#53657c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 18, 66, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2b384a' : '#202b3a';
    ctx.fillRect(-42 + i * 16, 4 + i * 7, 36, 6);
  }

  ctx.strokeStyle = '#d8aa56';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-64, 16);
  ctx.lineTo(-64, -36);
  ctx.quadraticCurveTo(0, -48, 64, -36);
  ctx.lineTo(64, 16);
  ctx.stroke();

  ctx.fillStyle = '#152030';
  ctx.strokeStyle = '#caa056';
  ctx.lineWidth = 1.2;
  ctx.fillRect(-46, -26, 92, 18);
  ctx.strokeRect(-46, -26, 92, 18);
  ctx.fillStyle = '#f2dfb3';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLIFF STAIRS ↓', 0, -14);
  ctx.restore();
}

function drawObservationSpyglass(ctx) {
  ctx.save();
  ctx.strokeStyle = '#cfa050';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1062, 422);
  ctx.lineTo(1062, 390);
  ctx.stroke();
  ctx.translate(1062, 388);
  ctx.rotate(-0.22);
  const g = ctx.createLinearGradient(-28, -5, 24, 5);
  g.addColorStop(0, '#f5ce76');
  g.addColorStop(1, '#8c5c22');
  ctx.fillStyle = g;
  ctx.fillRect(-26, -5, 52, 10);
  ctx.restore();
}

function drawInteriorVolumetricBeams(ctx, state) {
  const cx = 640;
  const cy = 264;
  const sweep = Math.sin(state.time * 0.9) * 18;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const rb = ctx.createLinearGradient(cx, cy, 1280, cy + 28);
  rb.addColorStop(0, 'rgba(255, 244, 180, 0.90)');
  rb.addColorStop(0.45, 'rgba(255, 208, 98, 0.45)');
  rb.addColorStop(1, 'rgba(255, 192, 74, 0.06)');
  ctx.fillStyle = rb;
  ctx.beginPath();
  ctx.moveTo(cx + 30, cy - 36);
  ctx.lineTo(1280, cy - 150 + sweep);
  ctx.lineTo(1280, cy + 168 + sweep);
  ctx.lineTo(cx + 30, cy + 36);
  ctx.closePath();
  ctx.fill();

  const lb = ctx.createLinearGradient(cx, cy, 0, cy - 12);
  lb.addColorStop(0, 'rgba(255, 238, 170, 0.62)');
  lb.addColorStop(1, 'rgba(255, 200, 92, 0.04)');
  ctx.fillStyle = lb;
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - 32);
  ctx.lineTo(0, cy - 115 - sweep);
  ctx.lineTo(0, cy + 115 - sweep);
  ctx.lineTo(cx - 30, cy + 32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFresnelLensCore(ctx, state) {
  const t = state.time;
  ctx.save();
  ctx.translate(640, 264);

  // Heavy iron & brass clockwork pedestal
  const ped = ctx.createLinearGradient(-72, 102, 72, 226);
  ped.addColorStop(0, '#45546a');
  ped.addColorStop(0.5, '#253142');
  ped.addColorStop(1, '#121a26');
  ctx.fillStyle = ped;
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

  // Rotating brass gear teeth ring
  ctx.fillStyle = '#cf9c46';
  ctx.fillRect(-74, 100, 148, 16);
  ctx.strokeStyle = '#5e3d16';
  ctx.strokeRect(-74, 100, 148, 16);
  for (let gx = -68; gx <= 68; gx += 12) {
    ctx.fillStyle = '#f3cc7a';
    ctx.fillRect(gx, 103, 5, 10);
  }

  // Oil reservoir sight-glass
  ctx.fillStyle = '#18212e';
  ctx.strokeStyle = '#dbb160';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-34, 134, 68, 42);
  ctx.strokeRect(-34, 134, 68, 42);
  if (state.oilPoured) {
    const og = ctx.createLinearGradient(0, 142, 0, 174);
    og.addColorStop(0, '#ffe37c');
    og.addColorStop(1, '#cc7d1e');
    ctx.fillStyle = og;
    ctx.fillRect(-31, 144, 62, 29);
  }
  ctx.fillStyle = state.oilPoured ? '#1b1408' : '#96a9c2';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.oilPoured ? 'OIL FULL' : 'OIL DRY', 0, 162);

  // Brass central burner cup
  ctx.fillStyle = '#ba8332';
  ctx.fillRect(-26, 22, 52, 46);
  ctx.strokeStyle = '#f5cf7e';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-26, 22, 52, 46);

  // Wick / Flame state inside core
  if (state.beaconLit) {
    const fl = Math.sin(t * 16) * 4;
    const halo = ctx.createRadialGradient(0, -10, 6, 0, -10, 114);
    halo.addColorStop(0, 'rgba(255, 255, 234, 0.98)');
    halo.addColorStop(0.35, 'rgba(255, 214, 94, 0.80)');
    halo.addColorStop(1, 'rgba(255, 178, 52, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -10, 114, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff6bc';
    ctx.beginPath();
    ctx.moveTo(0, -58 - fl);
    ctx.quadraticCurveTo(28, -14, 16, 22);
    ctx.lineTo(-16, 22);
    ctx.quadraticCurveTo(-28, -14, 0, -58 - fl);
    ctx.fill();
  } else if (state.wickInstalled) {
    ctx.fillStyle = '#f8f2e0';
    ctx.strokeStyle = '#b59f7a';
    ctx.fillRect(-10, -12, 20, 34);
    ctx.strokeRect(-10, -12, 20, 34);
  } else {
    ctx.fillStyle = '#24201d';
    ctx.beginPath();
    ctx.moveTo(-9, 22);
    ctx.lineTo(-7, 6);
    ctx.lineTo(0, 12);
    ctx.lineTo(8, 4);
    ctx.lineTo(9, 22);
    ctx.closePath();
    ctx.fill();
  }

  // Multi-tier catadioptric crystal Fresnel prism cage
  const glassGrad = ctx.createLinearGradient(-84, -108, 84, 100);
  glassGrad.addColorStop(0, state.beaconLit ? 'rgba(255, 246, 194, 0.50)' : 'rgba(204, 232, 252, 0.30)');
  glassGrad.addColorStop(0.5, state.beaconLit ? 'rgba(255, 226, 134, 0.34)' : 'rgba(148, 192, 226, 0.16)');
  glassGrad.addColorStop(1, state.beaconLit ? 'rgba(255, 240, 178, 0.44)' : 'rgba(186, 220, 246, 0.24)');
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = state.beaconLit ? '#fff2b8' : '#9cc0dc';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-84, -108, 168, 208, 48);
  ctx.fill();
  ctx.stroke();

  for (let ry = -84; ry <= 78; ry += 20) {
    ctx.strokeStyle = state.beaconLit ? 'rgba(255, 248, 208, 0.72)' : 'rgba(208, 234, 252, 0.42)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-80, ry);
    ctx.quadraticCurveTo(0, ry - 9, 80, ry);
    ctx.stroke();
  }

  // Specular curved crystal sheen on left edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-62, -82);
  ctx.quadraticCurveTo(-70, -4, -60, 74);
  ctx.stroke();

  // Concentric bullseye refracting rings
  [48, 32, 18].forEach((r, idx) => {
    ctx.strokeStyle = state.beaconLit ? '#fff7d4' : '#c2dcf0';
    ctx.lineWidth = idx === 0 ? 3 : 1.8;
    ctx.beginPath();
    ctx.arc(0, -6, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Heavy vertical brass prism ribs & top crown
  ctx.strokeStyle = '#ca9742';
  ctx.lineWidth = 5;
  [-74, 74].forEach((rx) => {
    ctx.beginPath();
    ctx.moveTo(rx, -102);
    ctx.lineTo(rx, 100);
    ctx.stroke();
  });

  ctx.fillStyle = '#aa7a2e';
  ctx.strokeStyle = '#f5d07e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-52, -126, 104, 22, [14, 14, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
