// Hand-painted gouache Karang Point Cliff & Dock exterior scene

import { drawKeeperBram, drawKopiCat, drawPakDarma } from './characters.js';
import {
  getWovenPaperPattern,
  paintBasaltSpire,
  paintBrushWash,
  paintCargoShip,
  paintMonsoonRain,
  paintOceanAndReef,
  paintStormSkyAndClouds,
} from './painter-brush.js';
import { getStormIntensity } from './puzzles.js';

export function drawExteriorCliffScene(ctx, state) {
  const t = state.time;
  const storm = getStormIntensity(state);

  // 1. Hand-painted gouache storm sky & torn clouds
  paintStormSkyAndClouds(ctx, t, storm, 56, 322, state.beaconLit);

  // 2. Layered volcanic coastal headlands on western horizon
  ctx.fillStyle = '#1b2840';
  ctx.beginPath();
  ctx.moveTo(0, 322);
  ctx.lineTo(42, 286);
  ctx.lineTo(118, 270);
  ctx.lineTo(192, 288);
  ctx.lineTo(278, 296);
  ctx.lineTo(368, 322);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#111b2e';
  ctx.beginPath();
  ctx.moveTo(0, 322);
  ctx.lineTo(68, 292);
  ctx.lineTo(156, 302);
  ctx.lineTo(246, 322);
  ctx.closePath();
  ctx.fill();

  // 3. Churning storm sea & jagged Karang Reef teeth
  paintOceanAndReef(ctx, state, 320, 458);

  // 4. SS Merdeka cargo freighter
  paintCargoShip(ctx, state, 'cliff');

  // 5. Textured basalt headland & Karang Point Lighthouse Tower
  drawLighthouseAndBluff(ctx, state);

  // 6. Volumetric golden Fresnel beacon sweep across the squall when lit
  if (state.beaconLit) {
    drawExteriorVolumetricBeacon(ctx, state, 1068, 174);
  }

  // 7. Wet timber jetty & rain-slick basalt cliff courtyard
  drawJettyAndCourtyard(ctx, state);

  // 8. Painted world props & NPCs
  drawOldRowboat(ctx, state);
  drawKopiCat(ctx, state);
  drawFuelOilDrum(ctx, state);
  drawLogbookPodium(ctx, state);
  drawRadioShackExterior(ctx, state);
  drawPakDarma(ctx, state);

  // 9. Keeper Bram walking on the cliff path
  drawKeeperBram(ctx, state.player, t, state.beaconLit);

  // 10. Layered monsoon rain & wet ground splashes
  paintMonsoonRain(ctx, t, storm, 56, 570, false);

  // 11. Subtle woven gouache canvas grain over viewport
  paintCanvasOverlay(ctx, state);
}

function drawLighthouseAndBluff(ctx, state) {
  // Multi-faceted basalt headland bluff
  const bluffGrad = ctx.createLinearGradient(890, 398, 1280, 560);
  bluffGrad.addColorStop(0, '#2f3d50');
  bluffGrad.addColorStop(0.5, '#1d2838');
  bluffGrad.addColorStop(1, '#101724');
  ctx.fillStyle = bluffGrad;
  ctx.beginPath();
  ctx.moveTo(870, 512);
  ctx.lineTo(932, 438);
  ctx.lineTo(1002, 408);
  ctx.lineTo(1152, 410);
  ctx.lineTo(1280, 454);
  ctx.lineTo(1280, 570);
  ctx.lineTo(870, 570);
  ctx.closePath();
  ctx.fill();

  // Basalt rock facet highlights & dark crevices
  paintBasaltSpire(ctx, 944, 466, 62, 34);
  paintBasaltSpire(ctx, 1204, 474, 72, 38);
  paintBrushWash(ctx, 1060, 432, 160, 26, '#485b74', -0.06, 0.24);

  // Wind-swept coastal pines framing the bluff
  drawCoastalPine(ctx, 942, 456, 0.94, state.time);
  drawCoastalPine(ctx, 1192, 464, 1.08, state.time + 1.3);

  // Tapered masonry lighthouse tower
  const tx = 1068;
  const baseY = 508;
  const topY = 206;

  const towerGrad = ctx.createLinearGradient(tx - 60, topY, tx + 60, baseY);
  towerGrad.addColorStop(0, '#f0e7d4');
  towerGrad.addColorStop(0.45, '#d5cab4');
  towerGrad.addColorStop(0.82, '#8b909c');
  towerGrad.addColorStop(1, '#4c5669');
  ctx.fillStyle = towerGrad;
  ctx.strokeStyle = '#1e2634';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx - 58, baseY);
  ctx.lineTo(tx - 38, topY);
  ctx.lineTo(tx + 38, topY);
  ctx.lineTo(tx + 58, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clipped crimson daymarks, weathered plaster patches & stone courses
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tx - 58, baseY);
  ctx.lineTo(tx - 38, topY);
  ctx.lineTo(tx + 38, topY);
  ctx.lineTo(tx + 58, baseY);
  ctx.closePath();
  ctx.clip();

  const redGrad = ctx.createLinearGradient(tx - 58, 0, tx + 58, 0);
  redGrad.addColorStop(0, '#ca4a3c');
  redGrad.addColorStop(0.5, '#9d2f27');
  redGrad.addColorStop(1, '#4f181a');
  ctx.fillStyle = redGrad;
  ctx.fillRect(tx - 64, 250, 128, 52);
  ctx.fillRect(tx - 64, 344, 128, 48);

  // Hand-painted masonry block courses & warm sunset edge rim
  ctx.strokeStyle = 'rgba(24, 32, 46, 0.22)';
  ctx.lineWidth = 1;
  for (let my = topY + 14; my < baseY; my += 15) {
    ctx.beginPath();
    ctx.moveTo(tx - 62, my);
    ctx.lineTo(tx + 62, my);
    ctx.stroke();
  }
  paintBrushWash(ctx, tx - 28, 316, 26, 220, '#ffdfb0', 0.05, 0.14);
  paintBrushWash(ctx, tx + 32, 340, 34, 240, '#0a1220', -0.05, 0.34);
  ctx.restore();

  // Warm staircase windows
  [276, 368].forEach((wy) => {
    ctx.fillStyle = '#202a3b';
    ctx.beginPath();
    ctx.roundRect(tx - 8, wy - 12, 16, 24, 8);
    ctx.fill();
    ctx.fillStyle = state.beaconLit ? '#ffe082' : '#b28b50';
    ctx.beginPath();
    ctx.roundRect(tx - 5, wy - 9, 10, 18, 5);
    ctx.fill();
  });

  // Corbelled stone cornice & ornate wrought-iron gallery balcony
  ctx.fillStyle = '#334054';
  ctx.fillRect(tx - 52, topY - 8, 104, 10);
  ctx.fillStyle = '#1c2534';
  for (let cx = tx - 46; cx <= tx + 46; cx += 11) {
    ctx.fillRect(cx - 2, topY + 2, 5, 7);
  }
  ctx.strokeStyle = '#151d29';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(tx - 48, topY - 23, 96, 15);
  for (let rx = tx - 40; rx <= tx + 40; rx += 8) {
    ctx.beginPath();
    ctx.moveTo(rx, topY - 23);
    ctx.lineTo(rx, topY - 8);
    ctx.stroke();
  }

  // Lantern chamber glass & glowing Fresnel heart
  const glassTop = 148;
  const glassH = 50;
  ctx.fillStyle = state.beaconLit ? '#ffea9e' : '#263952';
  ctx.strokeStyle = '#192332';
  ctx.lineWidth = 2;
  ctx.fillRect(tx - 32, glassTop, 64, glassH);
  ctx.strokeRect(tx - 32, glassTop, 64, glassH);

  if (state.beaconLit) {
    const core = ctx.createRadialGradient(tx, glassTop + 25, 4, tx, glassTop + 25, 54);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.35, 'rgba(255, 224, 122, 0.94)');
    core.addColorStop(1, 'rgba(255, 190, 68, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(tx, glassTop + 25, 54, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal astragal mullions & patina copper dome
  ctx.strokeStyle = '#1b2433';
  ctx.lineWidth = 1.8;
  [-16, 0, 16].forEach((ox) => {
    ctx.beginPath();
    ctx.moveTo(tx + ox, glassTop);
    ctx.lineTo(tx + ox, glassTop + glassH);
    ctx.stroke();
  });

  const domeGrad = ctx.createLinearGradient(tx - 38, 112, tx + 38, 148);
  domeGrad.addColorStop(0, '#5a948c');
  domeGrad.addColorStop(0.55, '#345f5d');
  domeGrad.addColorStop(1, '#1a3236');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(tx - 38, glassTop);
  ctx.quadraticCurveTo(tx, 100, tx + 38, glassTop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#d3b06a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tx, 118);
  ctx.lineTo(tx, 86);
  ctx.stroke();
  ctx.fillStyle = '#f0c975';
  ctx.beginPath();
  ctx.arc(tx, 113, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Arched heavy timber Lighthouse Door + sconce lamp
  const dx = 1024;
  const dy = 416;
  ctx.fillStyle = '#2a3444';
  ctx.beginPath();
  ctx.roundRect(dx - 8, dy - 8, 72, 100, [36, 36, 2, 2]);
  ctx.fill();

  const doorGrad = ctx.createLinearGradient(dx, dy, dx + 56, dy + 92);
  doorGrad.addColorStop(0, '#724627');
  doorGrad.addColorStop(1, '#3b2214');
  ctx.fillStyle = doorGrad;
  ctx.strokeStyle = '#19100a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(dx, dy, 56, 92, [28, 28, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e5bc66';
  ctx.fillRect(dx + 5, dy + 34, 14, 4);
  ctx.fillRect(dx + 5, dy + 68, 14, 4);
  ctx.beginPath();
  ctx.arc(dx + 44, dy + 54, 4, 0, Math.PI * 2);
  ctx.fill();

  const sconce = ctx.createRadialGradient(dx + 28, dy - 16, 2, dx + 28, dy - 16, 40);
  sconce.addColorStop(0, 'rgba(255, 218, 128, 0.78)');
  sconce.addColorStop(1, 'rgba(255, 218, 128, 0)');
  ctx.fillStyle = sconce;
  ctx.beginPath();
  ctx.arc(dx + 28, dy - 16, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffea9c';
  ctx.beginPath();
  ctx.arc(dx + 28, dy - 16, 4.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawExteriorVolumetricBeacon(ctx, state, ox, oy) {
  const t = state.time;
  const sweep = Math.sin(t * 0.65) * 0.12;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const leftBeam = ctx.createLinearGradient(ox, oy, 120, oy + 125);
  leftBeam.addColorStop(0, 'rgba(255, 242, 174, 0.90)');
  leftBeam.addColorStop(0.42, 'rgba(255, 208, 98, 0.42)');
  leftBeam.addColorStop(1, 'rgba(255, 190, 74, 0)');
  ctx.fillStyle = leftBeam;
  ctx.beginPath();
  ctx.moveTo(ox, oy - 12);
  ctx.lineTo(40, oy - 78 + sweep * 220);
  ctx.lineTo(40, oy + 204 + sweep * 220);
  ctx.lineTo(ox, oy + 12);
  ctx.closePath();
  ctx.fill();

  const rightBeam = ctx.createLinearGradient(ox, oy, 1280, oy - 40);
  rightBeam.addColorStop(0, 'rgba(255, 236, 158, 0.70)');
  rightBeam.addColorStop(1, 'rgba(255, 204, 92, 0)');
  ctx.fillStyle = rightBeam;
  ctx.beginPath();
  ctx.moveTo(ox, oy - 10);
  ctx.lineTo(1280, oy - 86 - sweep * 140);
  ctx.lineTo(1280, oy + 48 - sweep * 140);
  ctx.lineTo(ox, oy + 10);
  ctx.closePath();
  ctx.fill();

  const seaGlow = ctx.createRadialGradient(620, 354, 20, 620, 354, 360);
  seaGlow.addColorStop(0, 'rgba(255, 222, 126, 0.42)');
  seaGlow.addColorStop(1, 'rgba(255, 214, 116, 0)');
  ctx.fillStyle = seaGlow;
  ctx.beginPath();
  ctx.ellipse(620, 354, 360, 46, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glittering golden rain motes inside beam
  ctx.fillStyle = 'rgba(255, 246, 204, 0.72)';
  for (let i = 0; i < 28; i++) {
    const f = ((i * 0.16 + t * 0.24) % 1);
    const gx = ox - 45 - f * 580;
    const gy = oy + f * 96 + Math.sin(i * 4.1 + t * 3) * (14 + f * 60);
    ctx.beginPath();
    ctx.arc(gx, gy, 1.5 + (i % 2) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCoastalPine(ctx, x, y, scale, t) {
  const lean = 9 + Math.sin(t * 2.8) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#1b2029';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean * 0.4, -26, lean, -54);
  ctx.stroke();

  ctx.fillStyle = '#15292d';
  [[lean * 0.4, -22, 28, 9], [lean * 0.7, -38, 24, 8], [lean, -52, 18, 7]].forEach(([ox, oy, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(ox + 6, oy, rx, ry, -0.14, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawJettyAndCourtyard(ctx, state) {
  // Weathered timber dock on left
  const dockGrad = ctx.createLinearGradient(0, 456, 0, 570);
  dockGrad.addColorStop(0, '#413127');
  dockGrad.addColorStop(1, '#1a1310');
  ctx.fillStyle = dockGrad;
  ctx.fillRect(0, 456, 468, 114);

  ctx.strokeStyle = 'rgba(10, 8, 7, 0.58)';
  ctx.lineWidth = 1.5;
  for (let py = 468; py < 568; py += 14) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(468, py);
    ctx.stroke();
  }

  // Wet basalt stone courtyard on right
  const stoneGrad = ctx.createLinearGradient(450, 456, 450, 570);
  stoneGrad.addColorStop(0, '#333f50');
  stoneGrad.addColorStop(0.45, '#222b3a');
  stoneGrad.addColorStop(1, '#131924');
  ctx.fillStyle = stoneGrad;
  ctx.fillRect(444, 456, 836, 114);

  // Rain puddles reflecting amber radio window & sky
  paintBrushWash(ctx, 680, 514, 150, 26, '#e8b664', 0.02, 0.16);
  paintBrushWash(ctx, 1045, 524, 130, 24, '#f0be6a', -0.02, 0.15);
  paintBrushWash(ctx, 560, 536, 160, 22, '#6284ad', 0.01, 0.15);

  ctx.strokeStyle = 'rgba(168, 194, 224, 0.14)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.roundRect(465 + i * 92, 488 + (i % 2) * 14, 72, 24, 5);
    ctx.stroke();
  }

  // Seawall masonry parapet
  ctx.fillStyle = '#3d4a5e';
  ctx.fillRect(450, 444, 490, 15);
  ctx.strokeStyle = '#19202c';
  ctx.strokeRect(450, 444, 490, 15);

  // Wind-bent foreground coastal grass tufts
  const sway = Math.sin(state.time * 3.8) * 5;
  ctx.strokeStyle = '#2d493a';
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
  const bob = Math.sin(state.time * 2.4) * 2.4;
  ctx.save();
  ctx.translate(166, 472 + bob);

  ctx.fillStyle = 'rgba(10, 18, 30, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 84, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const hull = ctx.createLinearGradient(-76, -12, 76, 22);
  hull.addColorStop(0, '#416c86');
  hull.addColorStop(0.55, '#294b63');
  hull.addColorStop(1, '#182c3f');
  ctx.fillStyle = hull;
  ctx.strokeStyle = '#121c28';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.quadraticCurveTo(0, -16, 78, -8);
  ctx.lineTo(62, 20);
  ctx.quadraticCurveTo(0, 28, -62, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#9e6d42';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-78, -6);
  ctx.quadraticCurveTo(0, -16, 78, -8);
  ctx.stroke();

  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(-34, -8, 12, 16);
  ctx.fillRect(14, -9, 12, 16);

  const wickHint = (state.readLogbook || state.npcMemory.mentionedWickLocation) && !state.hasWick && !state.wickInstalled;
  ctx.fillStyle = state.hasWick || state.wickInstalled ? '#221810' : '#825532';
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

  ctx.strokeStyle = '#b98656';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-54, -2);
  ctx.lineTo(28, -14);
  ctx.stroke();

  ctx.strokeStyle = '#c49f6c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(74, -6);
  ctx.quadraticCurveTo(96, 12, 112, 14);
  ctx.stroke();
  ctx.restore();
}

function drawFuelOilDrum(ctx, state) {
  ctx.save();
  ctx.translate(390, 468);
  ctx.fillStyle = 'rgba(5, 10, 18, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const drum = ctx.createLinearGradient(-26, -34, 26, 34);
  drum.addColorStop(0, '#cc4f3f');
  drum.addColorStop(0.5, '#993227');
  drum.addColorStop(1, '#541a16');
  ctx.fillStyle = drum;
  ctx.strokeStyle = '#221010';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-26, -34, 52, 68, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ebb94d';
  ctx.fillRect(-25, -8, 50, 14);
  ctx.fillStyle = '#25170e';
  ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 2);

  ctx.strokeStyle = '#e2b156';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.lineTo(8, -56);
  ctx.lineTo(22, -52);
  ctx.stroke();

  if (!state.oilFilled && !state.oilPoured) {
    ctx.fillStyle = 'rgba(255, 214, 102, 0.8)';
    ctx.beginPath();
    ctx.arc(22, -46 + (state.time * 18) % 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLogbookPodium(ctx, state) {
  ctx.save();
  ctx.translate(540, 458);
  ctx.fillStyle = 'rgba(5, 10, 18, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4e3523';
  ctx.strokeStyle = '#1d140e';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-10, -14, 20, 56);
  ctx.strokeRect(-10, -14, 20, 56);

  ctx.fillStyle = '#6b492f';
  ctx.beginPath();
  ctx.moveTo(-36, -18);
  ctx.lineTo(36, -18);
  ctx.lineTo(30, -34);
  ctx.lineTo(-30, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f4e8cd';
  ctx.strokeStyle = '#755331';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-24, -21);
  ctx.lineTo(24, -21);
  ctx.lineTo(22, -34);
  ctx.lineTo(-22, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const glow = ctx.createRadialGradient(0, -36, 3, 0, -36, 46);
  glow.addColorStop(0, 'rgba(255, 218, 132, 0.58)');
  glow.addColorStop(1, 'rgba(255, 218, 132, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -36, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2d4056';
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

function drawRadioShackExterior(ctx, state) {
  const t = state.time;
  ctx.save();
  ctx.translate(696, 392);

  const wall = ctx.createLinearGradient(-74, -52, 74, 82);
  wall.addColorStop(0, '#3e5168');
  wall.addColorStop(1, '#202b3b');
  ctx.fillStyle = wall;
  ctx.strokeStyle = '#111824';
  ctx.lineWidth = 2;
  ctx.fillRect(-72, -46, 144, 126);
  ctx.strokeRect(-72, -46, 144, 126);

  ctx.strokeStyle = 'rgba(10, 16, 26, 0.36)';
  ctx.lineWidth = 1.2;
  for (let wx = -56; wx <= 56; wx += 16) {
    ctx.beginPath();
    ctx.moveTo(wx, -46);
    ctx.lineTo(wx, 80);
    ctx.stroke();
  }

  // Corrugated timber roof overhanging Pak Darma's bench
  ctx.fillStyle = '#533e36';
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

  ctx.fillStyle = '#473123';
  ctx.fillRect(134, -34, 9, 114);

  // Brass-framed signboard
  ctx.fillStyle = '#162234';
  ctx.strokeStyle = '#d1a65c';
  ctx.lineWidth = 1.3;
  ctx.fillRect(-60, -36, 120, 20);
  ctx.strokeRect(-60, -36, 120, 20);
  ctx.fillStyle = '#f5e2b5';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOUR RADIO · CH.16', 0, -23);

  // Warm interior window glow
  const winGlow = ctx.createRadialGradient(-18, 14, 6, -18, 14, 72);
  winGlow.addColorStop(0, state.radioAlert ? 'rgba(255, 168, 92, 0.72)' : 'rgba(255, 212, 118, 0.56)');
  winGlow.addColorStop(1, 'rgba(255, 184, 88, 0)');
  ctx.fillStyle = winGlow;
  ctx.beginPath();
  ctx.arc(-18, 14, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = state.radioAlert ? '#ffbc72' : '#f4c870';
  ctx.strokeStyle = '#1b2432';
  ctx.lineWidth = 2;
  ctx.fillRect(-50, -6, 62, 42);
  ctx.strokeRect(-50, -6, 62, 42);
  ctx.fillStyle = '#4b3324';
  ctx.fillRect(-44, 18, 50, 16);
  ctx.strokeStyle = '#1e2736';
  ctx.beginPath();
  ctx.moveTo(-19, -6);
  ctx.lineTo(-19, 36);
  ctx.moveTo(-50, 14);
  ctx.lineTo(12, 14);
  ctx.stroke();

  // Enterable wooden door with brass handle
  ctx.fillStyle = '#5c3d28';
  ctx.fillRect(24, -4, 38, 84);
  ctx.strokeRect(24, -4, 38, 84);
  ctx.fillStyle = '#e5bd68';
  ctx.beginPath();
  ctx.arc(31, 40, 3, 0, Math.PI * 2);
  ctx.fill();

  // Tall VHF mast + animated signal arcs when ship hails
  ctx.strokeStyle = '#a2b6cc';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(8, -74);
  ctx.lineTo(8, -148);
  ctx.moveTo(-12, -132);
  ctx.lineTo(28, -132);
  ctx.moveTo(-6, -118);
  ctx.lineTo(22, -118);
  ctx.stroke();

  const alertOn = state.radioAlert && !state.radioChoice;
  const pulse = alertOn ? 0.45 + 0.55 * Math.sin(t * 7.5) : 0.3;
  ctx.fillStyle = alertOn ? `rgba(255, 102, 74, ${pulse})` : '#7294b4';
  ctx.beginPath();
  ctx.arc(8, -150, alertOn ? 5 : 3, 0, Math.PI * 2);
  ctx.fill();

  if (alertOn) {
    for (let r = 0; r < 3; r++) {
      const waveR = 14 + ((t * 36 + r * 14) % 42);
      ctx.strokeStyle = `rgba(255, 144, 94, ${Math.max(0, 1 - waveR / 56) * 0.88})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, -150, waveR, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function paintCanvasOverlay(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 56, 1280, 514);
  ctx.clip();
  const pat = getWovenPaperPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 56, 1280, 514);
  }
  if (state.flashAlpha > 0.01) {
    const isCrash = Boolean(state.ending && !state.ending.victory);
    ctx.fillStyle = isCrash
      ? `rgba(255, 86, 52, ${state.flashAlpha * 0.52})`
      : `rgba(255, 236, 174, ${state.flashAlpha * 0.52})`;
    ctx.fillRect(0, 56, 1280, 514);
  }
  ctx.restore();
}
