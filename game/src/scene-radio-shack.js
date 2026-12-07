// Room 3: Hand-painted mahogany & brass Harbour Radio & Chart Room interior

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

export function drawRadioShackScene(ctx, state) {
  const t = state.time;
  const storm = getStormIntensity(state);

  // 1. Warm mahogany timber back wall & structural beams
  const wallGrad = ctx.createLinearGradient(0, 56, 0, 470);
  wallGrad.addColorStop(0, '#2a1d17');
  wallGrad.addColorStop(0.5, '#3b281e');
  wallGrad.addColorStop(1, '#1e1410');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 56, 1280, 414);

  // Vertical wood tongue-and-groove plank lines & warm brush washes
  ctx.strokeStyle = 'rgba(14, 9, 7, 0.45)';
  ctx.lineWidth = 1.4;
  for (let wx = 28; wx < 1280; wx += 44) {
    ctx.beginPath();
    ctx.moveTo(wx, 56);
    ctx.lineTo(wx, 470);
    ctx.stroke();
  }
  paintBrushWash(ctx, 560, 290, 520, 240, '#e8a852', -0.02, 0.14);

  // Overhead dark rafter beams & hanging brass signal lamp cord
  ctx.fillStyle = '#1b120e';
  ctx.fillRect(0, 56, 1280, 32);
  ctx.fillStyle = '#4e3526';
  ctx.fillRect(0, 84, 1280, 5);

  // 2. Right storm window looking straight out at SS Merdeka on the squall sea!
  ctx.save();
  ctx.beginPath();
  ctx.rect(860, 118, 344, 212);
  ctx.clip();
  paintStormSkyAndClouds(ctx, t, storm, 108, 244, state.beaconLit);
  paintOceanAndReef(ctx, state, 242, 336);
  paintCargoShip(ctx, state, 'radio');
  paintMonsoonRain(ctx, t, storm, 118, 330, true);
  ctx.restore();

  // Heavy painted timber window frame & mullions
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 10;
  ctx.strokeRect(860, 118, 344, 212);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1032, 118);
  ctx.lineTo(1032, 330);
  ctx.moveTo(860, 224);
  ctx.lineTo(1204, 224);
  ctx.stroke();
  ctx.fillStyle = '#5c3f2c';
  ctx.fillRect(848, 326, 368, 14);

  // 3. Left timber exit door back to Cliff & Dock
  drawShackExitDoor(ctx);

  // 4. Reef Tide & Bearing Chart pinned to left-center chart board (Puzzle Clue!)
  drawReefTideChartBoard(ctx, state);

  // 5. Mahogany operator console & glowing VHF Ch.16 Vacuum-Tube Radio
  drawMahoganyRadioConsole(ctx, state);

  // 6. Warm planked wooden floorboards
  const floorGrad = ctx.createLinearGradient(0, 462, 0, 570);
  floorGrad.addColorStop(0, '#332219');
  floorGrad.addColorStop(1, '#19110d');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 462, 1280, 108);

  ctx.strokeStyle = 'rgba(12, 8, 6, 0.52)';
  ctx.lineWidth = 1.5;
  for (let fy = 480; fy < 570; fy += 18) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(1280, fy);
    ctx.stroke();
  }

  // 7. Keeper Bram inside the warm Radio & Chart Room
  drawKeeperBram(ctx, state.player, t, state.beaconLit);

  // 8. Woven gouache paper texture
  paintCanvasOverlay(ctx, state);
}

function drawShackExitDoor(ctx) {
  ctx.save();
  ctx.fillStyle = '#1b120d';
  ctx.fillRect(46, 178, 124, 286);
  const doorGrad = ctx.createLinearGradient(54, 186, 162, 462);
  doorGrad.addColorStop(0, '#5a3c28');
  doorGrad.addColorStop(1, '#342216');
  ctx.fillStyle = doorGrad;
  ctx.strokeStyle = '#140d09';
  ctx.lineWidth = 2;
  ctx.fillRect(54, 186, 108, 276);
  ctx.strokeRect(54, 186, 108, 276);

  // Small frosted storm glass pane in door
  ctx.fillStyle = '#24364e';
  ctx.fillRect(76, 212, 64, 72);
  ctx.strokeStyle = '#20140e';
  ctx.strokeRect(76, 212, 64, 72);

  // Brass exit plaque & knob
  ctx.fillStyle = '#151e2c';
  ctx.strokeStyle = '#d3a656';
  ctx.lineWidth = 1.2;
  ctx.fillRect(68, 302, 80, 20);
  ctx.strokeRect(68, 302, 80, 20);
  ctx.fillStyle = '#f4e0b2';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('← TO CLIFF', 108, 315);

  ctx.fillStyle = '#eab95e';
  ctx.beginPath();
  ctx.arc(146, 352, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReefTideChartBoard(ctx, state) {
  ctx.save();
  // Cork/mahogany frame holding Karang Point hydrographic chart
  const bx = 224;
  const by = 140;
  const bw = 226;
  const bh = 188;

  ctx.fillStyle = '#1f1510';
  ctx.fillRect(bx - 8, by - 8, bw + 16, bh + 16);
  const parchment = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  parchment.addColorStop(0, '#efe1bf');
  parchment.addColorStop(1, '#cfb98e');
  ctx.fillStyle = parchment;
  ctx.fillRect(bx, by, bw, bh);

  // Hand-drawn bathymetry & Karang Reef contour arcs
  ctx.strokeStyle = 'rgba(46, 72, 102, 0.58)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(bx + 18, by + 138);
  ctx.quadraticCurveTo(bx + 94, by + 84, bx + 206, by + 114);
  ctx.moveTo(bx + 24, by + 158);
  ctx.quadraticCurveTo(bx + 112, by + 108, bx + 204, by + 144);
  ctx.stroke();

  // Safe channel bearing line (245° WSW) highlighted in crimson ink
  ctx.strokeStyle = '#b9382e';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(bx + 42, by + 98);
  ctx.lineTo(bx + 184, by + 64);
  ctx.stroke();
  ctx.setLineDash([]);

  // Compass rose in top-left corner of chart
  ctx.strokeStyle = '#384658';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(bx + 46, by + 48, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 46, by + 24);
  ctx.lineTo(bx + 46, by + 72);
  ctx.moveTo(bx + 22, by + 48);
  ctx.lineTo(bx + 70, by + 48);
  ctx.stroke();

  // Crisp readable chart notes (strictly bounded inside parchment margins)
  ctx.fillStyle = '#251c14';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('KARANG REEF CHART', bx + 74, by + 32, 144);
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#8b2620';
  ctx.fillText('SAFE BEARING: 245° WSW', bx + 74, by + 50, 144);
  ctx.fillStyle = '#243a54';
  ctx.fillText('VHF CH.16 · 156.8 MHz', bx + 74, by + 172, 144);

  // Brass pins at corners
  ctx.fillStyle = state.chartStudied ? '#6ed697' : '#e0b357';
  [[bx + 8, by + 8], [bx + bw - 8, by + 8], [bx + 8, by + bh - 8], [bx + bw - 8, by + bh - 8]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawMahoganyRadioConsole(ctx, state) {
  const t = state.time;
  ctx.save();

  // Warm banker's desk lamp casting emerald & golden pool over radio desk
  const lampX = 508;
  const lampY = 258;
  const deskGlow = ctx.createRadialGradient(lampX + 42, lampY + 74, 14, lampX + 42, lampY + 74, 210);
  deskGlow.addColorStop(0, 'rgba(255, 214, 122, 0.44)');
  deskGlow.addColorStop(0.55, 'rgba(218, 146, 62, 0.16)');
  deskGlow.addColorStop(1, 'rgba(218, 146, 62, 0)');
  ctx.fillStyle = deskGlow;
  ctx.beginPath();
  ctx.arc(lampX + 42, lampY + 74, 210, 0, Math.PI * 2);
  ctx.fill();

  // Heavy mahogany radio desk
  const deskGrad = ctx.createLinearGradient(456, 356, 456, 468);
  deskGrad.addColorStop(0, '#6a442a');
  deskGrad.addColorStop(0.25, '#4b2f1d');
  deskGrad.addColorStop(1, '#261710');
  ctx.fillStyle = deskGrad;
  ctx.strokeStyle = '#180f0a';
  ctx.lineWidth = 2;
  ctx.fillRect(454, 354, 368, 18);
  ctx.strokeRect(454, 354, 368, 18);
  ctx.fillRect(470, 372, 24, 92);
  ctx.fillRect(782, 372, 24, 92);

  // Brass banker's lamp stand & green glass shade on left of desk
  ctx.strokeStyle = '#cfa04e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lampX, 354);
  ctx.lineTo(lampX, lampY + 12);
  ctx.stroke();
  ctx.fillStyle = '#b98734';
  ctx.fillRect(lampX - 16, 346, 32, 8);
  ctx.fillStyle = '#2c6c56';
  ctx.strokeStyle = '#e5bc68';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lampX - 24, lampY - 4, 48, 22, [10, 10, 3, 3]);
  ctx.fill();
  ctx.stroke();

  // Vintage VHF Ch.16 Vacuum-Tube Marine Radio Chassis
  const rx = 552;
  const ry = 238;
  const rw = 240;
  const rh = 116;

  const radioGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  radioGrad.addColorStop(0, '#364454');
  radioGrad.addColorStop(1, '#1c2530');
  ctx.fillStyle = radioGrad;
  ctx.strokeStyle = '#c89b4d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 8);
  ctx.fill();
  ctx.stroke();

  // Illuminated green/amber marine frequency dial
  const tuned = state.radioTuned || Boolean(state.radioChoice);
  ctx.fillStyle = tuned ? '#1c3c2f' : '#2f2419';
  ctx.strokeStyle = '#d4aa5a';
  ctx.lineWidth = 1.4;
  ctx.fillRect(rx + 18, ry + 18, 134, 44);
  ctx.strokeRect(rx + 18, ry + 18, 134, 44);

  // Glowing dial scale & animated signal wave
  ctx.strokeStyle = tuned ? '#7ef0b0' : '#ffb35c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let wx = 0; wx <= 120; wx += 6) {
    const amp = tuned ? 7 : (state.radioAlert ? 11 : 4);
    const wy = ry + 40 + Math.sin(wx * 0.24 + t * (tuned ? 9 : 18)) * amp * Math.sin((wx / 120) * Math.PI);
    if (wx === 0) ctx.moveTo(rx + 25 + wx, wy);
    else ctx.lineTo(rx + 25 + wx, wy);
  }
  ctx.stroke();

  ctx.fillStyle = tuned ? '#a8f7c8' : '#ffd18c';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(tuned ? 'CH.16 · 156.8 MHz LOCKED' : 'CH.16 · DRIFTING STATIC', rx + 22, ry + 30);

  // Round brass speaker grille on right side of radio
  const spX = rx + 194;
  const spY = ry + 54;
  ctx.fillStyle = '#151c26';
  ctx.strokeStyle = '#d8ae5e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(spX, spY, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let gy = -20; gy <= 20; gy += 8) {
    const hw = Math.sqrt(Math.max(0, 26 * 26 - gy * gy));
    ctx.strokeStyle = 'rgba(214, 174, 96, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(spX - hw, spY + gy);
    ctx.lineTo(spX + hw, spY + gy);
    ctx.stroke();
  }

  // Glowing vacuum tubes peeking along top vent + brass tuning knobs
  for (let v = 0; v < 3; v++) {
    const vx = rx + 34 + v * 36;
    ctx.fillStyle = tuned ? 'rgba(255, 198, 92, 0.85)' : 'rgba(255, 128, 64, 0.65)';
    ctx.beginPath();
    ctx.arc(vx, ry - 4, 5.5, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  [rx + 36, rx + 82, rx + 128].forEach((kx) => {
    ctx.fillStyle = '#c89744';
    ctx.strokeStyle = '#20180e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(kx, ry + 86, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff0be';
    ctx.fillRect(kx - 1, ry + 78, 2, 7);
  });

  // Handset microphone resting beside console
  ctx.strokeStyle = '#11161f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx + 178, ry + 98);
  ctx.lineTo(rx + 216, ry + 98);
  ctx.stroke();

  ctx.restore();
}
