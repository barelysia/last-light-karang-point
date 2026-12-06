// Custom responsive maritime verb cursor with contextual action badge

import { drawRoundedRectPath } from './hotspots.js';

export function drawVerbCursor(ctx, pointer, label, mode) {
  if (!pointer || !pointer.visible) return;
  const x = pointer.x;
  const y = pointer.y;

  ctx.save();

  // Outer brass compass ring changes shape/color by interaction mode
  const isAction = mode === 'hotspot' || mode === 'use' || mode === 'ui';
  const ringColor = mode === 'use'
    ? '#ffe07d'
    : mode === 'hotspot'
      ? '#f7c96e'
      : mode === 'ui'
        ? '#9cd3ff'
        : 'rgba(230, 224, 206, 0.85)';

  // Crisp shadow for readability on bright lighthouse glow or dark waves
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 5;

  // Maritime pointer diamond / crosshair
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = isAction ? 2.1 : 1.5;
  ctx.beginPath();
  ctx.arc(x, y, isAction ? 10 : 7, 0, Math.PI * 2);
  ctx.stroke();

  // Compass ticks when over interactive target
  if (isAction) {
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x, y + 14);
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y);
    ctx.lineTo(x + 14, y);
    ctx.stroke();
  }

  // Center pinpoint
  ctx.fillStyle = mode === 'use' ? '#fff4c2' : '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  // Contextual verb pill beside cursor
  if (label) {
    ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
    const padX = 10;
    const pillH = 24;
    const textW = ctx.measureText(label).width;
    const pillW = textW + padX * 2;

    let px = x + 16;
    let py = y - 12;
    if (px + pillW > 1266) px = x - pillW - 16;
    if (py < 60) py = y + 16;
    if (py + pillH > 708) py = 708 - pillH;

    ctx.fillStyle = mode === 'use' ? 'rgba(42, 30, 10, 0.94)' : 'rgba(9, 16, 28, 0.92)';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, px, py, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = mode === 'use' ? '#ffea9f' : '#f7f1e3';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + padX, py + pillH / 2 + 0.5);
  }

  ctx.restore();
}
