// Illustrated inventory strip with OIL CAN, BRASS MATCHES, and SPARE WICK

import { drawRoundedRectPath } from './hotspots.js';

export const INVENTORY_PANEL = { x: 764, y: 580, w: 498, h: 128 };

export function getInventorySlots(state) {
  const baseX = INVENTORY_PANEL.x + 14;
  const slotY = INVENTORY_PANEL.y + 30;
  const slotW = 150;
  const slotH = 86;
  const gap = 10;

  return [
    {
      key: '1',
      id: 'oil_can',
      title: 'OIL CAN',
      subtitle: state.oilPoured ? 'POURED' : state.oilFilled ? 'FULL OIL' : 'EMPTY',
      available: !state.oilPoured,
      filled: state.oilFilled,
      bounds: { x: baseX, y: slotY, w: slotW, h: slotH },
    },
    {
      key: '2',
      id: 'matches',
      title: 'BRASS MATCHES',
      subtitle: `${state.matchesLeft} LEFT`,
      available: state.matchesLeft > 0,
      filled: state.matchesLeft > 0,
      bounds: { x: baseX + (slotW + gap), y: slotY, w: slotW, h: slotH },
    },
    {
      key: '3',
      id: 'spare_wick',
      title: state.hasWick ? 'SPARE WICK' : state.wickInstalled ? 'WICK FITTED' : 'EMPTY SLOT',
      subtitle: state.hasWick ? 'WAX-SEALED' : state.wickInstalled ? 'INSTALLED' : 'FIND ITEM',
      available: state.hasWick,
      filled: state.hasWick,
      bounds: { x: baseX + (slotW + gap) * 2, y: slotY, w: slotW, h: slotH },
    },
  ];
}

export function findInventorySlotAtPoint(state, x, y) {
  const slots = getInventorySlots(state);
  for (const slot of slots) {
    const b = slot.bounds;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      return slot;
    }
  }
  return null;
}

export function drawInventoryStrip(ctx, state, hoveredSlot) {
  const p = INVENTORY_PANEL;
  ctx.save();

  // Panel backdrop
  const panelGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  panelGrad.addColorStop(0, 'rgba(13, 21, 35, 0.96)');
  panelGrad.addColorStop(1, 'rgba(8, 14, 24, 0.98)');
  ctx.fillStyle = panelGrad;
  ctx.strokeStyle = 'rgba(205, 160, 84, 0.55)';
  ctx.lineWidth = 1.6;
  drawRoundedRectPath(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fill();
  ctx.stroke();

  // Header line
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e5be74';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', p.x + 15, p.y + 15);

  const hintText = state.selectedItem
    ? `HOLDING ${state.selectedItem.replace('_', ' ').toUpperCase()} — CLICK SCENE TARGET`
    : 'CLICK ITEM OR PRESS 1–3 TO USE';
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = state.selectedItem ? '#ffe082' : '#9eb0c8';
  ctx.textAlign = 'right';
  ctx.fillText(hintText, p.x + p.w - 14, p.y + 15);

  const slots = getInventorySlots(state);
  for (const slot of slots) {
    const b = slot.bounds;
    const isSelected = state.selectedItem === slot.id;
    const isHovered = hoveredSlot && hoveredSlot.id === slot.id;

    // Slot card background
    ctx.fillStyle = isSelected
      ? 'rgba(72, 53, 22, 0.92)'
      : isHovered && slot.available
        ? 'rgba(28, 42, 64, 0.94)'
        : slot.available
          ? 'rgba(18, 29, 46, 0.92)'
          : 'rgba(12, 18, 30, 0.65)';
    ctx.strokeStyle = isSelected
      ? '#ffd978'
      : isHovered && slot.available
        ? '#d8ad5f'
        : slot.available
          ? 'rgba(162, 134, 82, 0.45)'
          : 'rgba(104, 122, 148, 0.25)';
    ctx.lineWidth = isSelected ? 2.2 : 1.3;
    drawRoundedRectPath(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    // Key shortcut chip
    ctx.fillStyle = isSelected ? '#ffd978' : 'rgba(176, 194, 218, 0.55)';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(slot.key, b.x + 7, b.y + 13);

    // Draw custom vector illustration inside slot
    const cx = b.x + b.w / 2;
    const cy = b.y + 34;
    if (slot.id === 'oil_can') {
      drawOilCanIcon(ctx, cx, cy, state.oilFilled, state.oilPoured);
    } else if (slot.id === 'matches') {
      drawBrassMatchesIcon(ctx, cx, cy, state.matchesLeft);
    } else if (slot.id === 'spare_wick') {
      if (state.hasWick) {
        drawSpareWickIcon(ctx, cx, cy);
      } else {
        drawEmptySlotIcon(ctx, cx, cy, state.wickInstalled);
      }
    }

    // Item title & status badge
    ctx.textAlign = 'center';
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = slot.available ? '#f6efe0' : '#7a8ba2';
    ctx.fillText(slot.title, cx, b.y + 64);

    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillStyle = slot.id === 'oil_can' && state.oilFilled
      ? '#ffd66b'
      : slot.id === 'spare_wick' && state.hasWick
        ? '#8ce0a8'
        : slot.available
          ? '#b8c8dc'
          : '#5c6c82';
    ctx.fillText(slot.subtitle, cx, b.y + 77);
  }

  ctx.restore();
}

function drawOilCanIcon(ctx, cx, cy, filled, poured) {
  ctx.save();
  ctx.globalAlpha = poured ? 0.42 : 1;

  // Warm golden aura when filled
  if (filled) {
    const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 26);
    aura.addColorStop(0, 'rgba(255, 200, 74, 0.42)');
    aura.addColorStop(1, 'rgba(255, 200, 74, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  // Long angled spout
  ctx.strokeStyle = '#d79e4a';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy - 8);
  ctx.lineTo(cx + 26, cy - 22);
  ctx.stroke();

  // Golden oil drop at spout tip when full
  if (filled) {
    ctx.fillStyle = '#ffcf54';
    ctx.beginPath();
    ctx.arc(cx + 28, cy - 17, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Handle loop on left
  ctx.strokeStyle = '#b97e33';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx - 17, cy + 2, 8.5, Math.PI * 0.45, Math.PI * 1.55);
  ctx.stroke();

  // Brass can body (trapezoid dome)
  const bodyGrad = ctx.createLinearGradient(cx - 14, cy - 8, cx + 14, cy + 16);
  bodyGrad.addColorStop(0, filled ? '#f2c15a' : '#9c8360');
  bodyGrad.addColorStop(0.5, filled ? '#cf8d32' : '#736149');
  bodyGrad.addColorStop(1, filled ? '#8c5519' : '#4f4437');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#f5dc9f';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + 15);
  ctx.lineTo(cx - 10, cy - 6);
  ctx.lineTo(cx + 10, cy - 6);
  ctx.lineTo(cx + 14, cy + 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top collar & cap
  ctx.fillStyle = '#e5b864';
  ctx.fillRect(cx - 6, cy - 12, 12, 6);
  ctx.strokeRect(cx - 6, cy - 12, 12, 6);

  // Highlight stripe
  ctx.fillStyle = 'rgba(255, 244, 210, 0.35)';
  ctx.fillRect(cx - 6, cy - 3, 4, 15);

  ctx.restore();
}

function drawBrassMatchesIcon(ctx, cx, cy, count) {
  ctx.save();
  ctx.globalAlpha = count > 0 ? 1 : 0.35;

  // Inner sliding tray protruding right with red-tipped matchsticks
  ctx.fillStyle = '#d9bc86';
  ctx.strokeStyle = '#8b6633';
  ctx.lineWidth = 1.2;
  ctx.fillRect(cx + 2, cy - 11, 22, 22);
  ctx.strokeRect(cx + 2, cy - 11, 22, 22);

  // Matchsticks visible inside tray
  const visibleSticks = Math.max(1, Math.min(3, count));
  for (let i = 0; i < visibleSticks; i++) {
    const sy = cy - 6 + i * 6;
    ctx.strokeStyle = '#f3dfae';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + 4, sy);
    ctx.lineTo(cx + 17, sy);
    ctx.stroke();

    ctx.fillStyle = '#d94538';
    ctx.beginPath();
    ctx.ellipse(cx + 19, sy, 3.3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass maritime outer matchbox case
  const boxGrad = ctx.createLinearGradient(cx - 24, cy - 14, cx + 6, cy + 14);
  boxGrad.addColorStop(0, '#e3b358');
  boxGrad.addColorStop(0.55, '#b67d2e');
  boxGrad.addColorStop(1, '#754b18');
  ctx.fillStyle = boxGrad;
  ctx.strokeStyle = '#f8e0a4';
  ctx.lineWidth = 1.3;
  drawRoundedRectPath(ctx, cx - 24, cy - 14, 30, 28, 3);
  ctx.fill();
  ctx.stroke();

  // Embossed lighthouse flame emblem on matchbox
  ctx.fillStyle = '#fff0bc';
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 7);
  ctx.quadraticCurveTo(cx - 3, cy, cx - 9, cy + 7);
  ctx.quadraticCurveTo(cx - 15, cy, cx - 9, cy - 7);
  ctx.fill();

  ctx.restore();
}

function drawSpareWickIcon(ctx, cx, cy) {
  ctx.save();
  // Soft mint/gold highlight
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 24);
  aura.addColorStop(0, 'rgba(155, 228, 178, 0.34)');
  aura.addColorStop(1, 'rgba(155, 228, 178, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Coiled braided cotton wick
  ctx.strokeStyle = '#efe7d2';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 2, cy + 1, 12, 0.25, Math.PI * 1.85);
  ctx.stroke();

  // Braided texture lines
  ctx.strokeStyle = '#b9a684';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(cx - 2, cy + 1, 12, 0.25, Math.PI * 1.85);
  ctx.stroke();
  ctx.setLineDash([]);

  // Red wax seal band
  ctx.fillStyle = '#c84b3e';
  ctx.strokeStyle = '#f4c7a8';
  ctx.lineWidth = 1.1;
  ctx.fillRect(cx + 5, cy - 8, 9, 14);
  ctx.strokeRect(cx + 5, cy - 8, 9, 14);

  // Wick tail
  ctx.strokeStyle = '#f8f2e2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 14, cy - 1);
  ctx.quadraticCurveTo(cx + 22, cy - 7, cx + 25, cy - 2);
  ctx.stroke();

  ctx.restore();
}

function drawEmptySlotIcon(ctx, cx, cy, installed) {
  ctx.save();
  ctx.strokeStyle = installed ? 'rgba(130, 214, 160, 0.55)' : 'rgba(128, 148, 176, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (installed) {
    ctx.strokeStyle = '#8ce0a8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 1);
    ctx.lineTo(cx - 1, cy + 6);
    ctx.lineTo(cx + 7, cy - 5);
    ctx.stroke();
  }
  ctx.restore();
}
