// Illustrated inventory strip with OIL CAN, BRASS MATCHES, and SPARE WICK

import { drawRoundedRectPath } from './hotspots.js';

export const INVENTORY_PANEL = { x: 764, y: 580, w: 498, h: 128 };

export function getInventorySlots(s) {
  const bx = INVENTORY_PANEL.x + 14;
  const sy = INVENTORY_PANEL.y + 30;
  return [
    { key: '1', id: 'oil_can', title: 'OIL CAN', subtitle: s.oilPoured ? 'POURED' : s.oilFilled ? 'FULL OIL' : 'EMPTY', available: !s.oilPoured, filled: s.oilFilled, bounds: { x: bx, y: sy, w: 150, h: 86 } },
    { key: '2', id: 'matches', title: 'BRASS MATCHES', subtitle: `${s.matchesLeft} LEFT`, available: s.matchesLeft > 0, filled: s.matchesLeft > 0, bounds: { x: bx + 160, y: sy, w: 150, h: 86 } },
    { key: '3', id: 'spare_wick', title: s.hasWick ? 'SPARE WICK' : s.wickInstalled ? 'WICK FITTED' : 'EMPTY SLOT', subtitle: s.hasWick ? 'WAX-SEALED' : s.wickInstalled ? 'INSTALLED' : 'FIND ITEM', available: s.hasWick, filled: s.hasWick, bounds: { x: bx + 320, y: sy, w: 150, h: 86 } },
  ];
}

export function findInventorySlotAtPoint(s, x, y) {
  for (const slot of getInventorySlots(s)) {
    const b = slot.bounds;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return slot;
  }
  return null;
}

export function drawInventoryStrip(ctx, s, hoveredSlot) {
  const p = INVENTORY_PANEL;
  ctx.save();
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, 'rgba(13, 21, 35, 0.96)');
  grad.addColorStop(1, 'rgba(8, 14, 24, 0.98)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(205, 160, 84, 0.55)';
  ctx.lineWidth = 1.6;
  drawRoundedRectPath(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fill(); ctx.stroke();

  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e5be74'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', p.x + 15, p.y + 15);
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = s.selectedItem ? '#ffe082' : '#9eb0c8'; ctx.textAlign = 'right';
  ctx.fillText(s.selectedItem ? `HOLDING ${s.selectedItem.replace('_', ' ').toUpperCase()} — CLICK SCENE TARGET` : 'CLICK ITEM OR PRESS 1–3 TO USE', p.x + p.w - 14, p.y + 15);

  for (const slot of getInventorySlots(s)) {
    const b = slot.bounds;
    const sel = s.selectedItem === slot.id;
    const hov = hoveredSlot && hoveredSlot.id === slot.id;
    ctx.fillStyle = sel ? 'rgba(72, 53, 22, 0.92)' : hov && slot.available ? 'rgba(28, 42, 64, 0.94)' : slot.available ? 'rgba(18, 29, 46, 0.92)' : 'rgba(12, 18, 30, 0.65)';
    ctx.strokeStyle = sel ? '#ffd978' : hov && slot.available ? '#d8ad5f' : slot.available ? 'rgba(162, 134, 82, 0.45)' : 'rgba(104, 122, 148, 0.25)';
    ctx.lineWidth = sel ? 2.2 : 1.3;
    drawRoundedRectPath(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = sel ? '#ffd978' : 'rgba(176, 194, 218, 0.55)';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(slot.key, b.x + 7, b.y + 13);

    const cx = b.x + b.w / 2;
    const cy = b.y + 34;
    if (slot.id === 'oil_can') drawOilCanIcon(ctx, cx, cy, s.oilFilled, s.oilPoured);
    else if (slot.id === 'matches') drawBrassMatchesIcon(ctx, cx, cy, s.matchesLeft);
    else if (s.hasWick) drawSpareWickIcon(ctx, cx, cy);
    else drawEmptySlotIcon(ctx, cx, cy, s.wickInstalled);

    ctx.textAlign = 'center'; ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = slot.available ? '#f6efe0' : '#7a8ba2';
    ctx.fillText(slot.title, cx, b.y + 64);
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillStyle = slot.id === 'oil_can' && s.oilFilled ? '#ffd66b' : slot.id === 'spare_wick' && s.hasWick ? '#8ce0a8' : slot.available ? '#b8c8dc' : '#5c6c82';
    ctx.fillText(slot.subtitle, cx, b.y + 77);
  }
  ctx.restore();
}

function drawOilCanIcon(ctx, cx, cy, filled, poured) {
  ctx.save();
  ctx.globalAlpha = poured ? 0.42 : 1;
  if (filled) {
    const a = ctx.createRadialGradient(cx, cy, 4, cx, cy, 26);
    a.addColorStop(0, 'rgba(255, 200, 74, 0.42)'); a.addColorStop(1, 'rgba(255, 200, 74, 0)');
    ctx.fillStyle = a; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#d79e4a'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx + 26, cy - 22); ctx.stroke();
  if (filled) { ctx.fillStyle = '#ffcf54'; ctx.beginPath(); ctx.arc(cx + 28, cy - 17, 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#b97e33'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx - 17, cy + 2, 8.5, Math.PI * 0.45, Math.PI * 1.55); ctx.stroke();
  const g = ctx.createLinearGradient(cx - 14, cy - 8, cx + 14, cy + 16);
  g.addColorStop(0, filled ? '#f2c15a' : '#9c8360'); g.addColorStop(0.5, filled ? '#cf8d32' : '#736149'); g.addColorStop(1, filled ? '#8c5519' : '#4f4437');
  ctx.fillStyle = g; ctx.strokeStyle = '#f5dc9f'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx - 14, cy + 15); ctx.lineTo(cx - 10, cy - 6); ctx.lineTo(cx + 10, cy - 6); ctx.lineTo(cx + 14, cy + 15); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5b864'; ctx.fillRect(cx - 6, cy - 12, 12, 6); ctx.strokeRect(cx - 6, cy - 12, 12, 6);
  ctx.fillStyle = 'rgba(255, 244, 210, 0.35)'; ctx.fillRect(cx - 6, cy - 3, 4, 15);
  ctx.restore();
}

function drawBrassMatchesIcon(ctx, cx, cy, count) {
  ctx.save();
  ctx.globalAlpha = count > 0 ? 1 : 0.35;
  ctx.fillStyle = '#d9bc86'; ctx.strokeStyle = '#8b6633'; ctx.lineWidth = 1.2;
  ctx.fillRect(cx + 2, cy - 11, 22, 22); ctx.strokeRect(cx + 2, cy - 11, 22, 22);
  for (let i = 0; i < Math.max(1, Math.min(3, count)); i++) {
    const sy = cy - 6 + i * 6;
    ctx.strokeStyle = '#f3dfae'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx + 4, sy); ctx.lineTo(cx + 17, sy); ctx.stroke();
    ctx.fillStyle = '#d94538'; ctx.beginPath(); ctx.ellipse(cx + 19, sy, 3.3, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  const g = ctx.createLinearGradient(cx - 24, cy - 14, cx + 6, cy + 14);
  g.addColorStop(0, '#e3b358'); g.addColorStop(0.55, '#b67d2e'); g.addColorStop(1, '#754b18');
  ctx.fillStyle = g; ctx.strokeStyle = '#f8e0a4'; ctx.lineWidth = 1.3;
  drawRoundedRectPath(ctx, cx - 24, cy - 14, 30, 28, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff0bc';
  ctx.beginPath(); ctx.moveTo(cx - 9, cy - 7); ctx.quadraticCurveTo(cx - 3, cy, cx - 9, cy + 7); ctx.quadraticCurveTo(cx - 15, cy, cx - 9, cy - 7); ctx.fill();
  ctx.restore();
}

function drawSpareWickIcon(ctx, cx, cy) {
  ctx.save();
  const a = ctx.createRadialGradient(cx, cy, 4, cx, cy, 24);
  a.addColorStop(0, 'rgba(155, 228, 178, 0.34)'); a.addColorStop(1, 'rgba(155, 228, 178, 0)');
  ctx.fillStyle = a; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#efe7d2'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx - 2, cy + 1, 12, 0.25, Math.PI * 1.85); ctx.stroke();
  ctx.strokeStyle = '#b9a684'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.arc(cx - 2, cy + 1, 12, 0.25, Math.PI * 1.85); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#c84b3e'; ctx.strokeStyle = '#f4c7a8'; ctx.lineWidth = 1.1;
  ctx.fillRect(cx + 5, cy - 8, 9, 14); ctx.strokeRect(cx + 5, cy - 8, 9, 14);
  ctx.strokeStyle = '#f8f2e2'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + 14, cy - 1); ctx.quadraticCurveTo(cx + 22, cy - 7, cx + 25, cy - 2); ctx.stroke();
  ctx.restore();
}

function drawEmptySlotIcon(ctx, cx, cy, installed) {
  ctx.save();
  ctx.strokeStyle = installed ? 'rgba(130, 214, 160, 0.55)' : 'rgba(128, 148, 176, 0.32)';
  ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  if (installed) {
    ctx.strokeStyle = '#8ce0a8'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx - 6, cy + 1); ctx.lineTo(cx - 1, cy + 6); ctx.lineTo(cx + 7, cy - 5); ctx.stroke();
  }
  ctx.restore();
}
