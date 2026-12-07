// Main game loop, input orchestration, 5-step HUD, Portrait Dialogue Box, and 3-room transitions

import { CoastalAudio } from './audio.js';
import { drawDialoguePortrait } from './characters.js';
import { drawVerbCursor } from './cursor.js';
import { drawEndingReceiptPanel, ENDING_REPLAY_BUTTON, ENDING_VIEW_CLIFF_BUTTON } from './endings.js';
import { drawHotspotIndicators, drawRoundedRectPath, findHotspotAtPoint, getActiveHotspots, getHotspotVerbLabel } from './hotspots.js';
import { drawInventoryStrip, findInventorySlotAtPoint, getInventorySlots } from './inventory.js';
import { applyRadioDecision, createInitialGameState, executeHotspotInteraction, getCompletedTasksCount, getStormClockText } from './puzzles.js';
import { drawExteriorCliffScene } from './scene-exterior.js';
import { drawLanternRoomScene } from './scene-lantern-room.js';
import { drawRadioShackScene } from './scene-radio-shack.js';

const CANVAS_W = 1280;
const CANVAS_H = 720;
const SOUND_BTN = { x: 1152, y: 12, w: 108, h: 32 };
const DIALOGUE_PANEL = { x: 18, y: 580, w: 730, h: 128 };
const RADIO_CARD = { x: 462, y: 74, w: 386, h: 152 };
const RADIO_BTN_SLOW = { x: 476, y: 112, w: 358, h: 48 };
const RADIO_BTN_HOLD = { x: 476, y: 168, w: 358, h: 48 };

class LastLightEngine {
  constructor(canvas, liveRegion) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.liveRegion = liveRegion;
    this.audio = new CoastalAudio();
    this.state = createInitialGameState();
    this.pointer = { x: 390, y: 440, visible: true };
    this.focusedHotspotIndex = -1;
    this.lastFrameTime = 0;

    this._bindEvents();
    this._announceDialogue();
    requestAnimationFrame((ts) => this._loop(ts));
  }

  resetGame() {
    this.state = createInitialGameState();
    this.focusedHotspotIndex = -1;
    this.audio.setStormIntensity(0.25);
    this._announceDialogue();
  }

  _bindEvents() {
    this.canvas.addEventListener('pointermove', (ev) => {
      const pt = this._toCanvasCoords(ev);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.visible = true;
      if (this.focusedHotspotIndex !== -1) this.focusedHotspotIndex = -1;
    });
    this.canvas.addEventListener('pointerleave', () => { this.pointer.visible = false; });
    this.canvas.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      this.audio.unlock();
      this.canvas.focus();
      const pt = this._toCanvasCoords(ev);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.visible = true;
      this._handleClick(pt.x, pt.y);
    });
    window.addEventListener('keydown', (ev) => {
      this.audio.unlock();
      this._handleKeyDown(ev);
    });
  }

  _toCanvasCoords(ev) {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * CANVAS_W, y: ((ev.clientY - r.top) / r.height) * CANVAS_H };
  }

  _hit(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  _handleKeyDown(ev) {
    if (ev.key === 'm' || ev.key === 'M') { this.audio.toggleMute(); return; }
    if (ev.key === 'Escape') {
      if (this.state.radioModalOpen) { this.state.radioModalOpen = false; return; }
      if (this.state.selectedItem) { this.state.selectedItem = null; this.audio.playClick(false); return; }
      this.focusedHotspotIndex = -1;
      return;
    }
    if (this.state.ending) {
      if (['Enter', ' ', 'r', 'R'].includes(ev.key)) { ev.preventDefault(); this.resetGame(); }
      return;
    }
    if (this.state.radioModalOpen) {
      if (ev.key === '1' || ev.key === 'Enter') { ev.preventDefault(); applyRadioDecision(this.state, 'slow', this.audio); this._announceDialogue(); }
      else if (ev.key === '2') { ev.preventDefault(); applyRadioDecision(this.state, 'hold', this.audio); this._announceDialogue(); }
      return;
    }
    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      const slot = getInventorySlots(this.state)[Number(ev.key) - 1];
      if (slot && slot.available) {
        this.state.selectedItem = this.state.selectedItem === slot.id ? null : slot.id;
        this.audio.playClick(true);
      }
      return;
    }
    if (ev.key === 'Tab') {
      ev.preventDefault();
      const list = getActiveHotspots(this.state.scene);
      if (!list.length) return;
      this.focusedHotspotIndex = ev.shiftKey
        ? (this.focusedHotspotIndex <= 0 ? list.length - 1 : this.focusedHotspotIndex - 1)
        : (this.focusedHotspotIndex + 1) % list.length;
      const focused = list[this.focusedHotspotIndex];
      if (focused) { this.pointer.x = focused.marker.x; this.pointer.y = focused.marker.y; this.pointer.visible = true; }
      this.audio.playClick(false);
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      const focused = getActiveHotspots(this.state.scene)[this.focusedHotspotIndex];
      if (focused) { ev.preventDefault(); this._walkAndInteract(focused); }
    }
  }

  _handleClick(x, y) {
    if (this._hit(SOUND_BTN, x, y)) { this.audio.toggleMute(); return; }
    if (this.state.ending) {
      if (this._hit(ENDING_REPLAY_BUTTON, x, y)) { this.audio.playClick(true); this.resetGame(); return; }
      if (this._hit(ENDING_VIEW_CLIFF_BUTTON, x, y)) {
        this.audio.playClick(false);
        this.state.scene = this.state.scene === 'cliff' ? 'lantern' : 'cliff';
        const p = this.state.player;
        p.x = p.targetX = this.state.scene === 'cliff' ? 740 : 540;
        p.y = p.targetY = this.state.scene === 'cliff' ? 500 : 508;
      }
      return;
    }
    if (this.state.radioModalOpen) {
      if (this._hit(RADIO_BTN_SLOW, x, y)) { applyRadioDecision(this.state, 'slow', this.audio); this._announceDialogue(); return; }
      if (this._hit(RADIO_BTN_HOLD, x, y)) { applyRadioDecision(this.state, 'hold', this.audio); this._announceDialogue(); return; }
      if (!this._hit(RADIO_CARD, x, y)) this.state.radioModalOpen = false;
      return;
    }
    const slot = findInventorySlotAtPoint(this.state, x, y);
    if (slot) {
      if (slot.available) {
        this.state.selectedItem = this.state.selectedItem === slot.id ? null : slot.id;
        this.audio.playClick(true);
      } else this.audio.playClick(false);
      return;
    }
    if (y < 56 || y > 570) return;

    const hotspot = findHotspotAtPoint(this.state.scene, x, y);
    if (hotspot) { this.focusedHotspotIndex = -1; this._walkAndInteract(hotspot); return; }

    this.state.selectedItem = null;
    this.focusedHotspotIndex = -1;
    const minX = this.state.scene === 'cliff' ? 118 : 150;
    const maxX = this.state.scene === 'cliff' ? 1055 : 1090;
    this._startWalkTo(Math.max(minX, Math.min(maxX, x)), this.state.scene === 'cliff' ? Math.max(486, Math.min(538, y)) : 508, null);
  }

  _walkAndInteract(hotspot) {
    const p = this.state.player;
    const action = { hotspotId: hotspot.id, item: this.state.selectedItem };
    if (Math.hypot(hotspot.walkTo.x - p.x, hotspot.walkTo.y - p.y) <= 26) {
      p.facing = hotspot.marker.x >= p.x ? 1 : -1;
      p.walking = false;
      p.pendingAction = null;
      executeHotspotInteraction(this.state, action.hotspotId, action.item, this.audio);
      this._announceDialogue();
      return;
    }
    this._startWalkTo(hotspot.walkTo.x, hotspot.walkTo.y, action);
  }

  _startWalkTo(tx, ty, pendingAction) {
    const p = this.state.player;
    p.targetX = tx;
    p.targetY = ty;
    p.pendingAction = pendingAction;
    if (Math.abs(tx - p.x) > 3) p.facing = tx >= p.x ? 1 : -1;
    p.walking = true;
  }

  _announceDialogue() {
    if (this.liveRegion && this.state.dialogue) this.liveRegion.textContent = `${this.state.dialogue.speaker}: ${this.state.dialogue.text}`;
  }

  _loop(ts) {
    if (!this.lastFrameTime) this.lastFrameTime = ts;
    const dt = Math.min(0.05, (ts - this.lastFrameTime) / 1000);
    this.lastFrameTime = ts;
    this._update(dt);
    this._render();
    requestAnimationFrame((n) => this._loop(n));
  }

  _update(dt) {
    const st = this.state;
    st.time += dt;
    st.shipVisualDistance += (st.shipDistance - st.shipVisualDistance) * Math.min(1, dt * 3.8);
    if (st.beaconLit) {
      st.shipTurnProgress = Math.min(1, st.shipTurnProgress + dt * 0.34);
      st.beaconGlow = Math.min(1, st.beaconGlow + dt * 1.4);
    }
    if (st.ending && !st.ending.victory) {
      st.impactProgress = Math.min(1, st.impactProgress + dt * 0.55);
      st.impactShake = Math.max(0, st.impactShake - dt * 0.92);
    }
    if (st.flashAlpha > 0) st.flashAlpha = Math.max(0, st.flashAlpha - dt * 1.4);
    if (st.actionToast) { st.actionToast.timer -= dt; if (st.actionToast.timer <= 0) st.actionToast = null; }

    const p = st.player;
    if (p.walking) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const speed = 350;
      if (dist <= speed * dt + 2) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.walking = false;
        const action = p.pendingAction;
        p.pendingAction = null;
        if (action) {
          const target = getActiveHotspots(st.scene).find((h) => h.id === action.hotspotId);
          if (target) p.facing = target.marker.x >= p.x ? 1 : -1;
          executeHotspotInteraction(st, action.hotspotId, action.item, this.audio);
          this._announceDialogue();
        }
      } else {
        p.x += (dx / dist) * speed * dt;
        p.y += (dy / dist) * speed * dt;
        p.walkCycle += dt;
        p.stepTimer += dt;
        if (p.stepTimer >= 0.28) { p.stepTimer = 0; this.audio.playFootstep(st.scene === 'lantern' ? 'metal' : 'stone'); }
      }
    }
  }

  _render() {
    const ctx = this.ctx;
    const st = this.state;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.save();
    if (st.impactShake > 0.01) {
      const m = st.impactShake * st.impactShake * 15;
      ctx.translate(Math.sin(st.time * 68) * m, Math.cos(st.time * 54) * m * 0.7);
    }
    if (st.scene === 'lantern') drawLanternRoomScene(ctx, st);
    else if (st.scene === 'radio_shack') drawRadioShackScene(ctx, st);
    else drawExteriorCliffScene(ctx, st);
    ctx.restore();

    const hovH = !st.ending && !st.radioModalOpen ? findHotspotAtPoint(st.scene, this.pointer.x, this.pointer.y) : null;
    const focH = !st.ending && !st.radioModalOpen && this.focusedHotspotIndex >= 0 ? getActiveHotspots(st.scene)[this.focusedHotspotIndex] || null : null;
    drawHotspotIndicators(ctx, st, hovH, focH);

    if (st.radioModalOpen && !st.ending) this._drawRadioDecisionCard(ctx);
    if (st.ending) drawEndingReceiptPanel(ctx, st, this.pointer);
    this._drawTopHud(ctx);
    if (st.actionToast && !st.ending && !st.radioModalOpen) this._drawActionToast(ctx, st.actionToast);
    this._drawDialogueBox(ctx);

    const hovS = !st.ending && !st.radioModalOpen ? findInventorySlotAtPoint(st, this.pointer.x, this.pointer.y) : null;
    drawInventoryStrip(ctx, st, hovS);
    const cur = this._resolveCursorMeta(hovH, hovS);
    drawVerbCursor(ctx, this.pointer, cur.label, cur.mode);
  }

  _resolveCursorMeta(hovH, hovS) {
    const st = this.state;
    const { x: px, y: py } = this.pointer;
    if (this._hit(SOUND_BTN, px, py)) return { label: this.audio.muted ? 'Unmute Sound [M]' : 'Mute Sound [M]', mode: 'ui' };
    if (st.ending) {
      if (this._hit(ENDING_REPLAY_BUTTON, px, py)) return { label: 'Start New Watch', mode: 'ui' };
      if (this._hit(ENDING_VIEW_CLIFF_BUTTON, px, py)) return { label: 'Switch Camera View', mode: 'ui' };
      return { label: '', mode: 'default' };
    }
    if (st.radioModalOpen) {
      return (this._hit(RADIO_BTN_SLOW, px, py) || this._hit(RADIO_BTN_HOLD, px, py))
        ? { label: '', mode: 'use' }
        : { label: 'Select Heading Order', mode: 'ui' };
    }
    if (hovS) {
      if (!hovS.available) return { label: 'Slot Empty', mode: 'default' };
      return { label: st.selectedItem === hovS.id ? `Put Away ${hovS.title}` : `Select ${hovS.title}`, mode: 'ui' };
    }
    if (hovH) return { label: getHotspotVerbLabel(hovH, st), mode: st.selectedItem ? 'use' : 'hotspot' };
    if (py >= 56 && py <= 570) return st.selectedItem ? { label: `Use ${st.selectedItem.replace('_', ' ')} on...`, mode: 'use' } : { label: 'Walk here', mode: 'default' };
    return { label: '', mode: 'default' };
  }

  _drawPill(ctx, x, y, w, h, stroke, fill = 'rgba(18, 30, 48, 0.9)') {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
  }

  _drawTopHud(ctx) {
    const st = this.state;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 15, 27, 0.92)';
    ctx.fillRect(0, 0, CANVAS_W, 56);
    ctx.fillStyle = 'rgba(210, 168, 92, 0.45)';
    ctx.fillRect(0, 55, CANVAS_W, 1.5);

    ctx.fillStyle = '#f5ca69';
    ctx.beginPath(); ctx.arc(28, 28, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 160, 0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(28, 28, 10, 0, Math.PI * 2); ctx.stroke();

    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#f9f1df';
    ctx.fillText('LAST LIGHT', 46, 21);
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#b9c9de';
    ctx.fillText(st.scene === 'lantern' ? 'LANTERN ROOM GALLERY' : st.scene === 'radio_shack' ? 'HARBOUR RADIO & CHART ROOM' : 'KARANG POINT CLIFF & DOCK', 46, 39);

    const cx = 446;
    this._drawPill(ctx, cx, 11, 352, 34, 'rgba(196, 158, 90, 0.4)');
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#f0c872';
    ctx.fillText(`TASK ${getCompletedTasksCount(st)}/5`, cx + 14, 28);

    const pips = [st.readLogbook, st.hasWick || st.wickInstalled, st.oilFilled || st.oilPoured, Boolean(st.radioChoice), st.beaconLit];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = pips[i] ? '#f6cb67' : 'rgba(124, 146, 174, 0.32)';
      ctx.strokeStyle = pips[i] ? '#fff1be' : 'rgba(156, 178, 206, 0.48)';
      drawRoundedRectPath(ctx, cx + 92 + i * 24, 22, 16, 12, 3);
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#d3e0f0'; ctx.textAlign = 'right';
    ctx.fillText(`STORM ${getStormClockText(st)}`, cx + 338, 28);

    const dist = Math.max(0, Math.round(st.shipDistance));
    const urgent = !st.beaconLit && dist <= 450;
    this._drawPill(ctx, 814, 11, 184, 34, st.beaconLit ? 'rgba(130, 224, 162, 0.55)' : urgent ? 'rgba(255, 116, 98, 0.65)' : 'rgba(196, 158, 90, 0.4)');
    ctx.textAlign = 'center'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = st.beaconLit ? '#8ce3a8' : urgent ? '#ff7d6b' : '#f7cf74';
    ctx.fillText(st.beaconLit ? 'SS MERDEKA  CLEAR' : `SS MERDEKA  ${dist}m`, 906, 28);

    this._drawPill(ctx, 1008, 11, 134, 34, 'rgba(196, 158, 90, 0.4)');
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#a8bed8'; ctx.textAlign = 'left';
    ctx.fillText('SCORE', 1020, 28);
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#ffe082'; ctx.textAlign = 'right';
    ctx.fillText(String(st.score), 1130, 28);

    const sHover = this._hit(SOUND_BTN, this.pointer.x, this.pointer.y);
    this._drawPill(ctx, SOUND_BTN.x, SOUND_BTN.y, SOUND_BTN.w, SOUND_BTN.h, this.audio.muted ? 'rgba(164, 180, 200, 0.4)' : 'rgba(232, 186, 94, 0.55)', sHover ? 'rgba(34, 52, 78, 0.95)' : 'rgba(18, 30, 48, 0.9)');
    ctx.textAlign = 'center'; ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillStyle = this.audio.muted ? '#9db0c8' : '#f7d88b';
    ctx.fillText(this.audio.muted ? '[M] SOUND OFF' : '[M] SOUND ON', SOUND_BTN.x + SOUND_BTN.w / 2, SOUND_BTN.y + 16.5);
    ctx.restore();
  }

  _drawDialogueBox(ctx) {
    const p = DIALOGUE_PANEL;
    const dlg = this.state.dialogue;
    ctx.save();
    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, 'rgba(13, 21, 35, 0.96)');
    grad.addColorStop(1, 'rgba(8, 14, 24, 0.98)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(205, 160, 84, 0.58)';
    ctx.lineWidth = 1.6;
    drawRoundedRectPath(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.fill(); ctx.stroke();

    drawDialoguePortrait(ctx, dlg.speaker, p.x + 12, p.y + 12, 92, 104, this.state.time);

    const left = p.x + 118;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = dlg.accent || '#f0b85b';
    ctx.fillText(dlg.speaker, left, p.y + 24);

    if (dlg.memoryTag) {
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(dlg.memoryTag).width + 16;
      const tx = p.x + p.w - tw - 14;
      this._drawPill(ctx, tx, p.y + 14, tw, 20, 'rgba(240, 194, 100, 0.44)', 'rgba(240, 194, 100, 0.14)');
      ctx.fillStyle = '#f2d391'; ctx.textAlign = 'center';
      ctx.fillText(dlg.memoryTag, tx + tw / 2, p.y + 24.5);
    }

    ctx.textAlign = 'left';
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#f4efe2';
    this._drawWrappedText(ctx, dlg.text, left, p.y + 50, p.w - 134, 22, 3);
    ctx.restore();
  }

  _drawRadioDecisionCard(ctx) {
    const c = RADIO_CARD;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)'; ctx.shadowBlur = 20;
    const grad = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
    grad.addColorStop(0, 'rgba(15, 24, 38, 0.96)');
    grad.addColorStop(1, 'rgba(9, 15, 26, 0.98)');
    ctx.fillStyle = grad; ctx.strokeStyle = '#ff9868'; ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, c.x, c.y, c.w, c.h, 11);
    ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();

    ctx.fillStyle = '#ff9f70'; ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('TRANSMIT TACTICAL ORDER · BEARING 245° WSW', c.x + 16, c.y + 21);

    this._drawRadioBtn(ctx, RADIO_BTN_SLOW, '[1]  SLOW TO HALF-AHEAD', 'Halves approach speed · Safe margin · +240 pts', '#7ee0a0');
    this._drawRadioBtn(ctx, RADIO_BTN_HOLD, '[2]  HOLD COURSE ON REEF LINE', 'Full headway gamble · Tighter clock · +160 pts', '#ffb164');
    ctx.restore();
  }

  _drawRadioBtn(ctx, rect, title, desc, accent) {
    const hover = this._hit(rect, this.pointer.x, this.pointer.y);
    ctx.fillStyle = hover ? 'rgba(34, 52, 78, 0.96)' : 'rgba(18, 30, 48, 0.92)';
    ctx.strokeStyle = hover ? accent : 'rgba(196, 166, 108, 0.45)';
    ctx.lineWidth = hover ? 2 : 1.3;
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif'; ctx.fillStyle = hover ? accent : '#f8f1de';
    ctx.fillText(title, rect.x + 13, rect.y + 17);
    ctx.font = '11px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#bccce0';
    ctx.fillText(desc, rect.x + 13, rect.y + 34);
  }

  _drawActionToast(ctx, toast) {
    ctx.save();
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(toast.text).width + 28;
    ctx.globalAlpha = Math.min(1, toast.timer * 1.4);
    this._drawPill(ctx, 18, 540, w, 28, toast.color || '#f5cb6e', 'rgba(12, 20, 34, 0.92)');
    ctx.fillStyle = toast.color || '#ffe18e';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, 32, 554.5);
    ctx.restore();
  }

  _drawWrappedText(ctx, text, x, y, maxW, lineH, maxLines) {
    const words = text.split(/\s+/);
    let line = '';
    let count = 0;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y + count * lineH);
        line = word;
        count += 1;
        if (count >= maxLines - 1) break;
      } else line = test;
    }
    if (line && count < maxLines) ctx.fillText(line, x, y + count * lineH);
  }
}

const canvasEl = document.getElementById('game-canvas');
if (canvasEl) new LastLightEngine(canvasEl, document.getElementById('sr-live'));
