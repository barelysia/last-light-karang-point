// Ending calculation, best score persistence, and clean left side-panel Score Receipt

import { drawRoundedRectPath } from './hotspots.js';

const BEST_SCORE_KEY = 'last_light_karang_point_best_v1';

export const ENDING_REPLAY_BUTTON = { x: 48, y: 492, w: 196, h: 42 };
export const ENDING_VIEW_CLIFF_BUTTON = { x: 256, y: 492, w: 184, h: 42 };

export function readBestScore() {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  const prev = readBestScore();
  const next = Math.max(prev, Math.floor(score));
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(next));
  } catch {
    // Ignore storage unavailability in restricted contexts
  }
  return next;
}

export function computeEndingReport(state, victory) {
  if (!victory) {
    const partial = Math.max(0, state.score);
    const bestScore = saveBestScore(partial);
    return {
      victory: false,
      grade: 'F',
      title: 'DARKNESS ON THE REEF',
      subtitle: 'SS Merdeka ran aground on Karang Reef.',
      rows: [
        { label: 'Beacon Relit', value: '+0' },
        { label: 'Ship Clearance Margin', value: '0 m' },
        { label: 'Harbour Radio Tactics', value: state.radioChoice === 'slow' ? '+240' : state.radioChoice === 'hold' ? '+160' : '+0' },
        { label: 'Preparation & Memory', value: `+${partial}` },
      ],
      totalScore: partial,
      bestScore,
    };
  }

  const beaconBonus = 600;
  const clearanceBonus = Math.round(Math.max(0, state.shipDistance) * 1.4);
  const radioBonus = state.radioChoice === 'slow' ? 240 : state.radioChoice === 'hold' ? 160 : 0;
  const memoryBonus = (state.npcMemory.talkedToDarma > 0 ? 90 : 0)
    + (state.readLogbook ? 70 : 0)
    + (state.chartStudied ? 80 : 0)
    + (state.npcMemory.pettedKopi ? 40 : 0)
    + (state.npcMemory.checkedBarometer ? 30 : 0);
  const matchPenalty = state.wastedMatches * 60;

  const totalScore = Math.max(400, beaconBonus + clearanceBonus + radioBonus + memoryBonus - matchPenalty);
  const bestScore = saveBestScore(totalScore);

  let grade = 'C';
  let title = 'LAST-SECOND SALVAGE';
  if (totalScore >= 1450) {
    grade = 'A';
    title = 'MASTER KEEPER OF KARANG POINT';
  } else if (totalScore >= 1180) {
    grade = 'B';
    title = 'STEADY WATCHKEEPER';
  }

  const radioLabel = state.radioChoice === 'slow'
    ? 'Half-Ahead Order'
    : state.radioChoice === 'hold'
      ? 'Hold Course Gamble'
      : 'No Radio Contact';

  return {
    victory: true,
    grade,
    title,
    subtitle: `SS Merdeka veered safely away with ${Math.round(state.shipDistance)} m to spare.`,
    rows: [
      { label: 'Fresnel Beacon Lit', value: `+${beaconBonus}` },
      { label: `Reef Clearance (${Math.round(state.shipDistance)} m)`, value: `+${clearanceBonus}` },
      { label: `Radio: ${radioLabel}`, value: `+${radioBonus}` },
      { label: 'Keeper Lore & NPC Memory', value: `+${memoryBonus}` },
      ...(matchPenalty > 0 ? [{ label: `Wasted Matches (${state.wastedMatches})`, value: `-${matchPenalty}` }] : []),
    ],
    totalScore,
    bestScore,
  };
}

export function drawEndingReceiptPanel(ctx, state, pointer) {
  const ending = state.ending;
  if (!ending) return;

  // Compact left side-panel (x: 22..474, y: 74..552) leaving the entire right 63% open
  // so the golden Fresnel beam and SS Merdeka veering away shine unobstructed!
  const px = 22;
  const py = 74;
  const pw = 452;
  const ph = 478;

  ctx.save();

  // Panel shadow & maritime frame
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 24;
  const grad = ctx.createLinearGradient(px, py, px, py + ph);
  grad.addColorStop(0, 'rgba(11, 20, 34, 0.94)');
  grad.addColorStop(1, 'rgba(7, 13, 24, 0.96)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = ending.victory ? '#f2c464' : '#e0675c';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, px, py, pw, ph, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  // Top banner ribbon
  ctx.fillStyle = ending.victory ? 'rgba(242, 196, 100, 0.14)' : 'rgba(224, 103, 92, 0.16)';
  drawRoundedRectPath(ctx, px + 14, py + 14, pw - 28, 76, 8);
  ctx.fill();

  // Grade medallion
  const gx = px + 54;
  const gy = py + 52;
  ctx.fillStyle = ending.victory ? '#f5c65d' : '#d9574c';
  ctx.beginPath();
  ctx.arc(gx, gy, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3cf';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#0e1624';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ending.grade, gx, gy + 2);

  // Title unlocked & grade header
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = ending.victory ? '#f3ca72' : '#ff9c94';
  ctx.fillText(ending.victory ? `GRADE ${ending.grade} · TITLE UNLOCKED` : 'WATCH REPORT · REEF IMPACT', px + 96, py + 34);

  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(ending.title, px + 94, py + 56, pw - 114);

  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#c4d2e4';
  ctx.fillText(ending.subtitle, px + 94, py + 76, pw - 114);

  // Score receipt breakdown
  let ry = py + 118;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9db3cf';
  ctx.fillText('HARBOUR WATCH SCORE RECEIPT', px + 24, ry);

  ry += 14;
  ctx.strokeStyle = 'rgba(210, 174, 104, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + 24, ry);
  ctx.lineTo(px + pw - 24, ry);
  ctx.stroke();

  ry += 24;
  for (const row of ending.rows) {
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#e8e3d6';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, px + 24, ry);

    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = row.value.startsWith('-') ? '#ff8b80' : '#f7d074';
    ctx.textAlign = 'right';
    ctx.fillText(row.value, px + pw - 24, ry);
    ry += 30;
  }

  // Total & Best Score summary box
  const sumY = py + 318;
  ctx.fillStyle = 'rgba(22, 34, 54, 0.9)';
  ctx.strokeStyle = 'rgba(242, 196, 100, 0.45)';
  ctx.lineWidth = 1.4;
  drawRoundedRectPath(ctx, px + 20, sumY, pw - 40, 74, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#b4c6de';
  ctx.fillText('TOTAL SCORE', px + 36, sumY + 24);
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillStyle = '#ffe184';
  ctx.fillText(String(ending.totalScore), px + 36, sumY + 52);

  ctx.textAlign = 'right';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#b4c6de';
  ctx.fillText('BEST SCORE', px + pw - 36, sumY + 24);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#9fe3b4';
  ctx.fillText(String(ending.bestScore), px + pw - 36, sumY + 52);

  // Buttons at bottom of panel
  drawEndingButton(ctx, ENDING_REPLAY_BUTTON, 'PLAY AGAIN', true, pointer);
  const toggleLabel = state.scene === 'cliff' ? 'VIEW LANTERN' : 'VIEW CLIFF';
  drawEndingButton(ctx, ENDING_VIEW_CLIFF_BUTTON, toggleLabel, false, pointer);

  ctx.restore();
}

function drawEndingButton(ctx, rect, text, primary, pointer) {
  const hovered = pointer && pointer.x >= rect.x && pointer.x <= rect.x + rect.w
    && pointer.y >= rect.y && pointer.y <= rect.y + rect.h;

  ctx.fillStyle = primary
    ? (hovered ? '#ffda78' : '#ebb850')
    : (hovered ? 'rgba(42, 62, 92, 0.95)' : 'rgba(22, 35, 56, 0.92)');
  ctx.strokeStyle = primary ? '#fff0bc' : 'rgba(205, 169, 102, 0.6)';
  ctx.lineWidth = 1.5;
  drawRoundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = primary ? '#111927' : '#f1e9d8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
}
