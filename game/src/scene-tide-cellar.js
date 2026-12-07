// Room 4: Hand-painted emerald/sea-teal Flooded Tide Cellar & Oil Pressure Pump Room
import { drawKeeperBram } from './characters.js';
import { paintBrushWash } from './painter-brush.js';
import { paintCanvasOverlay } from './scene-exterior.js';
export function drawTideCellarScene(ctx, state) {
 const t = state.time;
 const drained = state.cellarDrained;
 const bg = ctx.createLinearGradient(0, 56, 0, 520);
 bg.addColorStop(0, '#061519');
 bg.addColorStop(0.48, '#0c262c');
 bg.addColorStop(1, '#081c22');
 ctx.fillStyle = bg;
 ctx.fillRect(0, 56, 1280, 514);
 ctx.strokeStyle = 'rgba(20, 62, 68, 0.36)';
 ctx.lineWidth = 1.4;
 for (let row = 0; row < 9; row++) {
  const ry = 88 + row * 44;
  ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(1280, ry); ctx.stroke();
  for (let col = (row % 2) * 48; col < 1280; col += 96) {
   ctx.beginPath(); ctx.moveTo(col, ry); ctx.lineTo(col, ry + 44); ctx.stroke();
  }
 }
 paintBrushWash(ctx, 320, 210, 420, 120, '#1f6c68', -0.04, 0.20);
 paintBrushWash(ctx, 940, 195, 440, 130, '#16585c', 0.03, 0.22);
 ctx.fillStyle = '#051014';
 ctx.beginPath();
 ctx.moveTo(0, 56); ctx.lineTo(1280, 56); ctx.lineTo(1280, 148);
 ctx.quadraticCurveTo(960, 78, 640, 136);
 ctx.quadraticCurveTo(320, 78, 0, 148);
 ctx.closePath(); ctx.fill();
 [355, 645, 985].forEach((lx, i) => {
  const pulse = 0.9 + 0.1 * Math.sin(t * 5 + i * 2);
  const halo = ctx.createRadialGradient(lx, 126, 4, lx, 126, 150 * pulse);
  halo.addColorStop(0, i === 1 ? 'rgba(255, 216, 126, 0.48)' : 'rgba(94, 232, 206, 0.30)');
  halo.addColorStop(1, 'rgba(18, 80, 84, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(lx, 126, 150 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a3d42'; ctx.fillRect(lx - 3, 86, 6, 28);
  ctx.fillStyle = i === 1 ? '#ffe394' : '#96f7e2';
  ctx.beginPath(); ctx.arc(lx, 120, 7, 0, Math.PI * 2); ctx.fill();
 });
 drawFuelRiserPipe(ctx, state);
 drawCellarLadder(ctx, t);
 drawCellarToolLocker(ctx, state);
 drawTidalBilgePump(ctx, state);
 drawSunkenSeaGrate(ctx, state);
 ctx.fillStyle = '#13282e';
 ctx.fillRect(0, 478, 1280, 34);
 ctx.strokeStyle = '#356a70';
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(1280, 478); ctx.stroke();
 for (let gx = 16; gx < 1280; gx += 28) {
  ctx.strokeStyle = 'rgba(110, 206, 204, 0.18)';
  ctx.beginPath(); ctx.moveTo(gx, 478); ctx.lineTo(gx - 10, 512); ctx.stroke();
 }
 drawKeeperBram(ctx, state.player, t, state.beaconLit);
 drawFloodwaterLayer(ctx, t, drained);
 paintCanvasOverlay(ctx, state);
}
function drawFuelRiserPipe(ctx, state) {
 ctx.save();
 const px = 696;
 const pg = ctx.createLinearGradient(px - 14, 0, px + 14, 0);
 pg.addColorStop(0, '#c88746'); pg.addColorStop(0.5, '#f0b874'); pg.addColorStop(1, '#683f1d');
 ctx.fillStyle = pg;
 ctx.fillRect(px - 12, 84, 24, 260);
 [124, 196, 268].forEach((fy) => {
  ctx.fillStyle = '#8b5829'; ctx.fillRect(px - 17, fy, 34, 8);
 });
 if (state.cellarDrained) {
  ctx.strokeStyle = 'rgba(126, 244, 202, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px, 320); ctx.lineTo(px, 92); ctx.stroke();
 }
 ctx.restore();
}
function drawCellarLadder(ctx, t) {
 ctx.save();
 const shaft = ctx.createLinearGradient(132, 68, 132, 340);
 shaft.addColorStop(0, 'rgba(130, 198, 224, 0.34)');
 shaft.addColorStop(1, 'rgba(18, 56, 66, 0)');
 ctx.fillStyle = shaft;
 ctx.fillRect(82, 68, 100, 270);
 ctx.strokeStyle = '#6b8e96';
 ctx.lineWidth = 5;
 ctx.beginPath();
 ctx.moveTo(98, 82); ctx.lineTo(98, 478);
 ctx.moveTo(164, 82); ctx.lineTo(164, 478);
 ctx.stroke();
 ctx.lineWidth = 3.5;
 ctx.strokeStyle = '#9ec2c8';
 for (let ry = 108; ry <= 462; ry += 32) {
  ctx.beginPath(); ctx.moveTo(98, ry); ctx.lineTo(164, ry); ctx.stroke();
 }
 ctx.fillStyle = 'rgba(190, 238, 246, 0.5)';
 for (let i = 0; i < 6; i++) {
  const dy = 80 + ((t * 170 + i * 62) % 360);
  ctx.fillRect(112 + (i % 3) * 18, dy, 2, 10);
 }
 ctx.fillStyle = '#10242a'; ctx.strokeStyle = '#5eb8b4'; ctx.lineWidth = 1.3;
 ctx.fillRect(84, 152, 94, 20); ctx.strokeRect(84, 152, 94, 20);
 ctx.fillStyle = '#c9f5ee'; ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
 ctx.textAlign = 'center'; ctx.fillText('↑ TO CLIFF', 131, 165);
 ctx.restore();
}
function drawCellarToolLocker(ctx, state) {
 ctx.save();
 ctx.translate(310, 346);
 const g = ctx.createLinearGradient(-56, -110, 56, 130);
 g.addColorStop(0, '#24484d'); g.addColorStop(1, '#12262a');
 ctx.fillStyle = g; ctx.strokeStyle = '#0a1619'; ctx.lineWidth = 2;
 ctx.fillRect(-56, -110, 112, 240); ctx.strokeRect(-56, -110, 112, 240);
 ctx.fillStyle = '#0b191d';
 ctx.fillRect(-44, -88, 88, 96);
 ctx.strokeStyle = '#3f767c'; ctx.strokeRect(-44, -88, 88, 96);
 if (!state.hasValve && !state.valveFitted) {
  ctx.strokeStyle = '#e25b45'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -40, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.5;
  for (let a = 0; a < 4; a++) {
   const ang = (a * Math.PI) / 2;
   ctx.beginPath();
   ctx.moveTo(Math.cos(ang) * -22, -40 + Math.sin(ang) * -22);
   ctx.lineTo(Math.cos(ang) * 22, -40 + Math.sin(ang) * 22);
   ctx.stroke();
  }
  ctx.fillStyle = '#f2c86b';
  ctx.beginPath(); ctx.arc(0, -40, 5, 0, Math.PI * 2); ctx.fill();
 }
 ctx.fillStyle = '#9ce6dc'; ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
 ctx.textAlign = 'center'; ctx.fillText('SPARE PARTS', 0, 28);
 ctx.restore();
}
function drawTidalBilgePump(ctx, state) {
 const t = state.time;
 ctx.save();
 ctx.translate(612, 346);
 const body = ctx.createLinearGradient(-88, -120, 92, 130);
 body.addColorStop(0, '#274d54'); body.addColorStop(0.5, '#19353b'); body.addColorStop(1, '#0e2024');
 ctx.fillStyle = body; ctx.strokeStyle = '#091518'; ctx.lineWidth = 2.2;
 ctx.beginPath(); ctx.roundRect(-84, -92, 168, 222, 14); ctx.fill(); ctx.stroke();
 ctx.fillStyle = '#b9853b'; ctx.strokeStyle = '#f0c775'; ctx.lineWidth = 1.6;
 ctx.beginPath(); ctx.roundRect(-48, -142, 96, 52, [28, 28, 4, 4]); ctx.fill(); ctx.stroke();
 ctx.fillStyle = '#f5efe0';
 ctx.beginPath(); ctx.arc(0, -116, 20, 0, Math.PI * 2); ctx.fill();
 ctx.strokeStyle = state.cellarDrained ? '#2fa866' : '#c84338';
 ctx.lineWidth = 2.4;
 const ang = state.cellarDrained ? -0.35 + Math.sin(t * 8) * 0.05 : -2.5;
 ctx.beginPath(); ctx.moveTo(0, -116); ctx.lineTo(Math.cos(ang) * 15, -116 + Math.sin(ang) * 15); ctx.stroke();
 ctx.fillStyle = '#0c1c20'; ctx.strokeStyle = '#56a6a4'; ctx.lineWidth = 1.4;
 ctx.fillRect(-66, -68, 132, 30); ctx.strokeRect(-66, -68, 132, 30);
 ctx.fillStyle = state.cellarDrained ? '#7ef5c4' : '#ff9b73';
 ctx.font = 'bold 10px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
 ctx.fillText(state.cellarDrained ? '45 PSI · PUMP ACTIVE' : '0 PSI · FLOODED LOCK', 0, -49);
 const vx = -36; const vy = 10;
 ctx.fillStyle = '#0d1b1f';
 ctx.beginPath(); ctx.arc(vx, vy, 30, 0, Math.PI * 2); ctx.fill();
 if (state.valveFitted) {
  ctx.save();
  ctx.translate(vx, vy);
  if (state.cellarDrained) ctx.rotate(t * 2.6);
  ctx.strokeStyle = '#e55c44'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.8;
  for (let a = 0; a < 4; a++) {
   const r = (a * Math.PI) / 2;
   ctx.beginPath(); ctx.moveTo(Math.cos(r) * -23, Math.sin(r) * -23); ctx.lineTo(Math.cos(r) * 23, Math.sin(r) * 23); ctx.stroke();
  }
  ctx.restore();
 } else {
  ctx.strokeStyle = '#7e9ea2'; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(vx, vy, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
 }
 ctx.fillStyle = '#d9b061'; ctx.beginPath(); ctx.arc(vx, vy, 6, 0, Math.PI * 2); ctx.fill();
 const fx = 42; const fy = 10;
 ctx.fillStyle = '#0d1b1f'; ctx.strokeStyle = '#80a6aa'; ctx.lineWidth = 1.5;
 ctx.fillRect(fx - 20, fy - 26, 40, 52); ctx.strokeRect(fx - 20, fy - 26, 40, 52);
 if (state.fuseFitted) {
  const fg = ctx.createLinearGradient(fx - 8, fy - 18, fx + 8, fy + 18);
  fg.addColorStop(0, '#f4b468'); fg.addColorStop(0.5, '#7ef5d2'); fg.addColorStop(1, '#c87538');
  ctx.fillStyle = fg; ctx.fillRect(fx - 9, fy - 18, 18, 36);
 } else {
  ctx.fillStyle = '#ff7b66'; ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
  ctx.fillText('NO FUSE', fx, fy + 3);
 }
 ctx.restore();
}
function drawSunkenSeaGrate(ctx, state) {
 const t = state.time;
 ctx.save();
 ctx.translate(1008, 344);
 const glow = ctx.createRadialGradient(0, 10, 12, 0, 10, 135);
 glow.addColorStop(0, 'rgba(72, 226, 198, 0.42)');
 glow.addColorStop(1, 'rgba(16, 74, 82, 0)');
 ctx.fillStyle = glow;
 ctx.beginPath(); ctx.arc(0, 10, 135, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#071b20'; ctx.strokeStyle = '#336c72'; ctx.lineWidth = 4;
 ctx.beginPath(); ctx.roundRect(-96, -98, 192, 226, [96, 96, 4, 4]); ctx.fill(); ctx.stroke();
 ctx.strokeStyle = '#244b52'; ctx.lineWidth = 4.5;
 for (let bx = -64; bx <= 64; bx += 32) {
  ctx.beginPath(); ctx.moveTo(bx, -84); ctx.lineTo(bx, 126); ctx.stroke();
 }
 ctx.beginPath(); ctx.moveTo(-92, 0); ctx.lineTo(92, 0); ctx.stroke();
 if (!state.hasFuse && !state.fuseFitted) {
  const bob = Math.sin(t * 3.5) * 2;
  ctx.fillStyle = '#e59a4c'; ctx.strokeStyle = '#fff0b8'; ctx.lineWidth = 1.6;
  ctx.fillRect(-18, -14 + bob, 36, 14); ctx.strokeRect(-18, -14 + bob, 36, 14);
  ctx.fillStyle = '#7bf5d4'; ctx.fillRect(-8, -12 + bob, 16, 10);
 }
 ctx.restore();
}
function drawFloodwaterLayer(ctx, t, drained) {
 const waterTop = drained ? 536 : 494;
 ctx.save();
 const wg = ctx.createLinearGradient(0, waterTop, 0, 570);
 wg.addColorStop(0, drained ? 'rgba(20, 92, 96, 0.62)' : 'rgba(28, 132, 130, 0.72)');
 wg.addColorStop(1, 'rgba(6, 32, 38, 0.92)');
 ctx.fillStyle = wg;
 ctx.beginPath();
 ctx.moveTo(0, 570);
 for (let x = 0; x <= 1280; x += 24) {
  const amp = drained ? 1.8 : 4.5;
  ctx.lineTo(x, waterTop + Math.sin(x * 0.025 + t * (drained ? 2 : 4.2)) * amp);
 }
 ctx.lineTo(1280, 570);
 ctx.closePath(); ctx.fill();
 ctx.strokeStyle = drained ? 'rgba(120, 236, 218, 0.32)' : 'rgba(138, 250, 228, 0.52)';
 ctx.lineWidth = 1.8;
 for (let i = 0; i < 9; i++) {
  const rx = ((i * 155 + t * 28) % 1320) - 40;
  const ry = waterTop + 10 + (i % 3) * 14;
  if (ry < 566) {
   ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 56, ry); ctx.stroke();
  }
 }
 ctx.restore();
}
