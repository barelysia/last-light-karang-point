// Illustrated 5-slot inventory strip: OIL CAN, BRASS MATCHES, SPARE WICK, VALVE WHEEL, COPPER FUSE
import { drawRoundedRectPath } from './hotspots.js';
export const INVENTORY_PANEL = { x: 764, y: 580, w: 498, h: 128 };
export function getInventorySlots(s) {
 const bx = INVENTORY_PANEL.x + 12;
 const sy = INVENTORY_PANEL.y + 30;
 const sw = 90;
 const gap = 6;
 return [
  { key: '1', id: 'oil_can', title: 'OIL CAN', subtitle: s.oilPoured ? 'POURED' : s.oilFilled ? 'FULL' : 'EMPTY', available: !s.oilPoured, bounds: { x: bx, y: sy, w: sw, h: 86 } },
  { key: '2', id: 'matches', title: 'MATCHES', subtitle: `${s.matchesLeft} LEFT`, available: s.matchesLeft > 0, bounds: { x: bx + (sw + gap), y: sy, w: sw, h: 86 } },
  { key: '3', id: 'spare_wick', title: s.hasWick ? 'WICK' : s.wickInstalled ? 'WICK' : 'SLOT 3', subtitle: s.hasWick ? 'SEALED' : s.wickInstalled ? 'FITTED' : 'EMPTY', available: s.hasWick, bounds: { x: bx + (sw + gap) * 2, y: sy, w: sw, h: 86 } },
  { key: '4', id: 'valve_wheel', title: s.hasValve ? 'VALVE' : s.valveFitted ? 'VALVE' : 'SLOT 4', subtitle: s.hasValve ? 'WHEEL' : s.valveFitted ? 'FITTED' : 'EMPTY', available: s.hasValve, bounds: { x: bx + (sw + gap) * 3, y: sy, w: sw, h: 86 } },
  { key: '5', id: 'copper_fuse', title: s.hasFuse ? 'FUSE' : s.fuseFitted ? 'FUSE' : 'SLOT 5', subtitle: s.hasFuse ? 'COPPER' : s.fuseFitted ? 'FITTED' : 'EMPTY', available: s.hasFuse, bounds: { x: bx + (sw + gap) * 4, y: sy, w: sw, h: 86 } },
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
 grad.addColorStop(0, 'rgba(13, 21, 35, 0.96)'); grad.addColorStop(1, 'rgba(8, 14, 24, 0.98)');
 ctx.fillStyle = grad; ctx.strokeStyle = 'rgba(205, 160, 84, 0.55)'; ctx.lineWidth = 1.6;
 drawRoundedRectPath(ctx, p.x, p.y, p.w, p.h, 10);
 ctx.fill(); ctx.stroke();
 ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
 ctx.fillStyle = '#e5be74'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
 ctx.fillText('INVENTORY', p.x + 14, p.y + 15);
 ctx.font = '10.5px "Trebuchet MS", sans-serif';
 ctx.fillStyle = s.selectedItem ? '#ffe082' : '#9eb0c8'; ctx.textAlign = 'right';
 ctx.fillText(s.selectedItem ? `HOLDING ${s.selectedItem.replace('_', ' ').toUpperCase()} — CLICK TARGET` : 'CLICK ITEM OR PRESS 1–5', p.x + p.w - 13, p.y + 15);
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
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(slot.key, b.x + 6, b.y + 12);
  const cx = b.x + b.w / 2; const cy = b.y + 34;
  if (slot.id === 'oil_can') drawOilCanIcon(ctx, cx, cy, s.oilFilled, s.oilPoured);
  else if (slot.id === 'matches') drawBrassMatchesIcon(ctx, cx, cy, s.matchesLeft);
  else if (slot.id === 'spare_wick') s.hasWick ? drawSpareWickIcon(ctx, cx, cy) : drawEmptySlotIcon(ctx, cx, cy, s.wickInstalled);
  else if (slot.id === 'valve_wheel') s.hasValve ? drawValveWheelIcon(ctx, cx, cy) : drawEmptySlotIcon(ctx, cx, cy, s.valveFitted);
  else if (slot.id === 'copper_fuse') s.hasFuse ? drawCopperFuseIcon(ctx, cx, cy) : drawEmptySlotIcon(ctx, cx, cy, s.fuseFitted);
  ctx.textAlign = 'center'; ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = slot.available ? '#f6efe0' : '#7a8ba2';
  ctx.fillText(slot.title, cx, b.y + 64);
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = slot.available ? '#ffd66b' : slot.subtitle === 'FITTED' || slot.subtitle === 'POURED' ? '#8ce0a8' : '#5c6c82';
  ctx.fillText(slot.subtitle, cx, b.y + 77);
 }
 ctx.restore();
}
function drawOilCanIcon(ctx, cx, cy, filled, poured) {
 ctx.save();
 ctx.globalAlpha = poured ? 0.42 : 1;
 ctx.strokeStyle = '#d79e4a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
 ctx.beginPath(); ctx.moveTo(cx + 6, cy - 8); ctx.lineTo(cx + 21, cy - 20); ctx.stroke();
 if (filled) { ctx.fillStyle = '#ffcf54'; ctx.beginPath(); ctx.arc(cx + 23, cy - 15, 2.8, 0, Math.PI * 2); ctx.fill(); }
 ctx.strokeStyle = '#b97e33'; ctx.lineWidth = 2.4;
 ctx.beginPath(); ctx.arc(cx - 14, cy + 2, 7.5, Math.PI * 0.45, Math.PI * 1.55); ctx.stroke();
 ctx.fillStyle = filled ? '#df9c3b' : '#736149'; ctx.strokeStyle = '#f5dc9f'; ctx.lineWidth = 1.2;
 ctx.beginPath(); ctx.moveTo(cx - 12, cy + 14); ctx.lineTo(cx - 8, cy - 6); ctx.lineTo(cx + 8, cy - 6); ctx.lineTo(cx + 12, cy + 14); ctx.closePath();
 ctx.fill(); ctx.stroke();
 ctx.fillStyle = '#e5b864'; ctx.fillRect(cx - 5, cy - 11, 10, 5);
 ctx.restore();
}
function drawBrassMatchesIcon(ctx, cx, cy, count) {
 ctx.save();
 ctx.globalAlpha = count > 0 ? 1 : 0.35;
 ctx.fillStyle = '#d9bc86'; ctx.strokeStyle = '#8b6633'; ctx.lineWidth = 1.1;
 ctx.fillRect(cx + 2, cy - 10, 18, 20); ctx.strokeRect(cx + 2, cy - 10, 18, 20);
 for (let i = 0; i < Math.max(1, Math.min(3, count)); i++) {
  const sy = cy - 5 + i * 5;
  ctx.strokeStyle = '#f3dfae'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx + 3, sy); ctx.lineTo(cx + 14, sy); ctx.stroke();
  ctx.fillStyle = '#d94538'; ctx.beginPath(); ctx.arc(cx + 16, sy, 2.4, 0, Math.PI * 2); ctx.fill();
 }
 ctx.fillStyle = '#c88c34'; ctx.strokeStyle = '#f8e0a4'; ctx.lineWidth = 1.2;
 drawRoundedRectPath(ctx, cx - 20, cy - 12, 24, 24, 3); ctx.fill(); ctx.stroke();
 ctx.restore();
}
function drawSpareWickIcon(ctx, cx, cy) {
 ctx.save();
 ctx.strokeStyle = '#efe7d2'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
 ctx.beginPath(); ctx.arc(cx - 2, cy + 1, 10, 0.25, Math.PI * 1.85); ctx.stroke();
 ctx.fillStyle = '#c84b3e'; ctx.fillRect(cx + 4, cy - 7, 8, 12);
 ctx.restore();
}
function drawValveWheelIcon(ctx, cx, cy) {
 ctx.save();
 ctx.strokeStyle = '#e55c44'; ctx.lineWidth = 4;
 ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke();
 ctx.lineWidth = 2;
 ctx.beginPath(); ctx.moveTo(cx - 13, cy); ctx.lineTo(cx + 13, cy); ctx.moveTo(cx, cy - 13); ctx.lineTo(cx, cy + 13); ctx.stroke();
 ctx.fillStyle = '#f2c86b'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
 ctx.restore();
}
function drawCopperFuseIcon(ctx, cx, cy) {
 ctx.save();
 ctx.fillStyle = '#d98a3c'; ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 1.2;
 ctx.fillRect(cx - 15, cy - 7, 30, 14); ctx.strokeRect(cx - 15, cy - 7, 30, 14);
 ctx.fillStyle = '#7bf5d4'; ctx.fillRect(cx - 6, cy - 5, 12, 10);
 ctx.restore();
}
function drawEmptySlotIcon(ctx, cx, cy, installed) {
 ctx.save();
 ctx.strokeStyle = installed ? 'rgba(130, 214, 160, 0.55)' : 'rgba(128, 148, 176, 0.30)';
 ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
 ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
 if (installed) {
  ctx.strokeStyle = '#8ce0a8'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx - 5, cy + 1); ctx.lineTo(cx - 1, cy + 5); ctx.lineTo(cx + 6, cy - 4); ctx.stroke();
 }
 ctx.restore();
}
