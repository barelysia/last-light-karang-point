// Main game loop, input orchestration, Top HUD, Dialogue Box, Radio Decision Card, and scene transitions

import { CoastalAudio } from './audio.js';
import { drawVerbCursor } from './cursor.js';
import {
  drawEndingReceiptPanel,
  ENDING_REPLAY_BUTTON,
  ENDING_VIEW_CLIFF_BUTTON,
} from './endings.js';
import {
  drawHotspotIndicators,
  drawRoundedRectPath,
  findHotspotAtPoint,
  getActiveHotspots,
  getHotspotVerbLabel,
} from './hotspots.js';
import {
  drawInventoryStrip,
  findInventorySlotAtPoint,
  getInventorySlots,
} from './inventory.js';
import {
  applyRadioDecision,
  createInitialGameState,
  executeHotspotInteraction,
  getCompletedTasksCount,
  getStormClockText,
} from './puzzles.js';
import { drawPaintedScene } from './scene-art.js';

const CANVAS_W = 1280;
const CANVAS_H = 720;

const SOUND_BTN = { x: 1152, y: 12, w: 108, h: 32 };
const DIALOGUE_PANEL = { x: 18, y: 580, w: 730, h: 128 };

// Clean upper-left Radio Decision Card — zero overlap with HUD, characters, lighthouse, or ship
const RADIO_CARD = { x: 32, y: 78, w: 454, h: 244 };
const RADIO_BTN_SLOW = { x: 50, y: 196, w: 418, h: 52 };
const RADIO_BTN_HOLD = { x: 50, y: 256, w: 418, h: 52 };

class LastLightEngine {
  constructor(canvas, liveRegion) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.liveRegion = liveRegion;
    this.audio = new CoastalAudio();
    this.state = createInitialGameState();

    this.pointer = { x: 822, y: 392, visible: true };
    this.focusedHotspotIndex = -1;
    this.lastFrameTime = 0;

    this._bindEvents();
    this._announceDialogue();

    // Expose read-only inspection & playtest helper on window (no external dependencies)
    window.__LAST_LIGHT__ = {
      getState: () => this.state,
      setPointer: (x, y) => {
        this.pointer.x = x;
        this.pointer.y = y;
        this.pointer.visible = true;
      },
      clickAt: (x, y) => this._handleClick(x, y),
      reset: () => this.resetGame(),
    };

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
      // Clear keyboard focus ring as soon as mouse takes over so only one target highlights cleanly
      if (this.focusedHotspotIndex !== -1) {
        this.focusedHotspotIndex = -1;
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.pointer.visible = false;
    });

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
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((ev.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  _hitRect(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  _handleKeyDown(ev) {
    if (ev.key === 'm' || ev.key === 'M') {
      this.audio.toggleMute();
      return;
    }

    if (ev.key === 'Escape') {
      if (this.state.radioModalOpen) {
        this.state.radioModalOpen = false;
        return;
      }
      if (this.state.selectedItem) {
        this.state.selectedItem = null;
        this.audio.playClick(false);
        return;
      }
      this.focusedHotspotIndex = -1;
      return;
    }

    if (this.state.ending) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        this.resetGame();
      }
      return;
    }

    if (this.state.radioModalOpen) {
      if (ev.key === '1' || ev.key === 'Enter') {
        ev.preventDefault();
        applyRadioDecision(this.state, 'slow', this.audio);
        this._announceDialogue();
      } else if (ev.key === '2') {
        ev.preventDefault();
        applyRadioDecision(this.state, 'hold', this.audio);
        this._announceDialogue();
      }
      return;
    }

    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      const idx = Number(ev.key) - 1;
      const slots = getInventorySlots(this.state);
      const slot = slots[idx];
      if (slot && slot.available) {
        this.state.selectedItem = this.state.selectedItem === slot.id ? null : slot.id;
        this.audio.playClick(true);
      }
      return;
    }

    if (ev.key === 'Tab') {
      ev.preventDefault();
      const list = getActiveHotspots(this.state.scene);
      if (list.length === 0) return;
      if (ev.shiftKey) {
        this.focusedHotspotIndex = this.focusedHotspotIndex <= 0 ? list.length - 1 : this.focusedHotspotIndex - 1;
      } else {
        this.focusedHotspotIndex = (this.focusedHotspotIndex + 1) % list.length;
      }
      const focused = list[this.focusedHotspotIndex];
      if (focused) {
        this.pointer.x = focused.marker.x;
        this.pointer.y = focused.marker.y;
        this.pointer.visible = true;
      }
      this.audio.playClick(false);
      return;
    }

    if (ev.key === 'Enter' || ev.key === ' ') {
      const list = getActiveHotspots(this.state.scene);
      const focused = list[this.focusedHotspotIndex];
      if (focused) {
        ev.preventDefault();
        this._walkAndInteract(focused);
      }
    }
  }

  _handleClick(x, y) {
    // 1. Top-right Sound Toggle button
    if (this._hitRect(SOUND_BTN, x, y)) {
      this.audio.toggleMute();
      return;
    }

    // 2. Ending Receipt buttons
    if (this.state.ending) {
      if (this._hitRect(ENDING_REPLAY_BUTTON, x, y)) {
        this.audio.playClick(true);
        this.resetGame();
        return;
      }
      if (this._hitRect(ENDING_VIEW_CLIFF_BUTTON, x, y)) {
        this.audio.playClick(false);
        this.state.scene = this.state.scene === 'cliff' ? 'lantern' : 'cliff';
        this.state.player.x = this.state.scene === 'cliff' ? 740 : 540;
        this.state.player.targetX = this.state.player.x;
        this.state.player.y = this.state.scene === 'cliff' ? 500 : 508;
        this.state.player.targetY = this.state.player.y;
        return;
      }
      return;
    }

    // 3. Harbour Radio Tactical Choice buttons
    if (this.state.radioModalOpen) {
      if (this._hitRect(RADIO_BTN_SLOW, x, y)) {
        applyRadioDecision(this.state, 'slow', this.audio);
        this._announceDialogue();
        return;
      }
      if (this._hitRect(RADIO_BTN_HOLD, x, y)) {
        applyRadioDecision(this.state, 'hold', this.audio);
        this._announceDialogue();
        return;
      }
      if (!this._hitRect(RADIO_CARD, x, y)) {
        this.state.radioModalOpen = false;
      }
      return;
    }

    // 4. Bottom Inventory Strip click
    const invSlot = findInventorySlotAtPoint(this.state, x, y);
    if (invSlot) {
      if (invSlot.available) {
        this.state.selectedItem = this.state.selectedItem === invSlot.id ? null : invSlot.id;
        this.audio.playClick(true);
      } else {
        this.audio.playClick(false);
      }
      return;
    }

    // Ignore clicks in HUD bar or dialogue frame
    if (y < 56 || y > 570) return;

    // 5. Scene Hotspot click (instant walk-cancel & redirect!)
    const hotspot = findHotspotAtPoint(this.state.scene, x, y);
    if (hotspot) {
      this.focusedHotspotIndex = -1;
      this._walkAndInteract(hotspot);
      return;
    }

    // 6. Click walkable ground to move Keeper Bram immediately
    this.state.selectedItem = null;
    this.focusedHotspotIndex = -1;
    const minX = this.state.scene === 'cliff' ? 118 : 165;
    const maxX = this.state.scene === 'cliff' ? 1055 : 1090;
    const clampedX = Math.max(minX, Math.min(maxX, x));
    const clampedY = this.state.scene === 'cliff' ? Math.max(486, Math.min(538, y)) : 508;
    this._startWalkTo(clampedX, clampedY, null);
  }

  _walkAndInteract(hotspot) {
    const p = this.state.player;
    const dx = hotspot.walkTo.x - p.x;
    const dy = hotspot.walkTo.y - p.y;
    const dist = Math.hypot(dx, dy);

    const action = { hotspotId: hotspot.id, item: this.state.selectedItem };
    if (dist <= 26) {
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
    if (Math.abs(tx - p.x) > 3) {
      p.facing = tx >= p.x ? 1 : -1;
    }
    p.walking = true;
  }

  _announceDialogue() {
    if (!this.liveRegion || !this.state.dialogue) return;
    this.liveRegion.textContent = `${this.state.dialogue.speaker}: ${this.state.dialogue.text}`;
  }

  _loop(ts) {
    if (!this.lastFrameTime) this.lastFrameTime = ts;
    const dt = Math.min(0.05, (ts - this.lastFrameTime) / 1000);
    this.lastFrameTime = ts;

    this._update(dt);
    this._render();
    requestAnimationFrame((nextTs) => this._loop(nextTs));
  }

  _update(dt) {
    const st = this.state;
    st.time += dt;

    // Smooth visual interpolation of SS Merdeka distance
    st.shipVisualDistance += (st.shipDistance - st.shipVisualDistance) * Math.min(1, dt * 3.8);

    // Victory turn animation (smooth curve to open water, hull locked on waterline)
    if (st.beaconLit) {
      st.shipTurnProgress = Math.min(1, st.shipTurnProgress + dt * 0.34);
      st.beaconGlow = Math.min(1, st.beaconGlow + dt * 1.4);
    }

    // Dramatic reef impact crash progression & decaying camera shake
    if (st.ending && !st.ending.victory) {
      st.impactProgress = Math.min(1, st.impactProgress + dt * 0.55);
      st.impactShake = Math.max(0, st.impactShake - dt * 0.92);
    }

    if (st.flashAlpha > 0) {
      st.flashAlpha = Math.max(0, st.flashAlpha - dt * 1.4);
    }

    if (st.actionToast) {
      st.actionToast.timer -= dt;
      if (st.actionToast.timer <= 0) st.actionToast = null;
    }

    // Keeper Bram brisk responsive walk update
    const p = st.player;
    if (p.walking) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const speed = 340;

      if (dist <= speed * dt + 2) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.walking = false;
        const action = p.pendingAction;
        p.pendingAction = null;
        if (action) {
          const hotspots = getActiveHotspots(st.scene);
          const target = hotspots.find((h) => h.id === action.hotspotId);
          if (target) p.facing = target.marker.x >= p.x ? 1 : -1;
          executeHotspotInteraction(st, action.hotspotId, action.item, this.audio);
          this._announceDialogue();
        }
      } else {
        p.x += (dx / dist) * speed * dt;
        p.y += (dy / dist) * speed * dt;
        p.walkCycle += dt;
        p.stepTimer += dt;
        if (p.stepTimer >= 0.28) {
          p.stepTimer = 0;
          this.audio.playFootstep(st.scene === 'lantern' ? 'metal' : 'stone');
        }
      }
    }
  }

  _render() {
    const ctx = this.ctx;
    const st = this.state;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 1. Rich painterly Canvas 2D world (with violent impact camera shake on reef crash!)
    ctx.save();
    if (st.impactShake > 0.01) {
      const mag = st.impactShake * st.impactShake * 15;
      const sx = Math.sin(st.time * 68) * mag;
      const sy = Math.cos(st.time * 54) * mag * 0.7;
      ctx.translate(sx, sy);
    }
    drawPaintedScene(ctx, st);
    ctx.restore();

    // 2. Clean diegetic hotspot beacons & keyboard focus rings
    const hoveredHotspot = !st.ending && !st.radioModalOpen
      ? findHotspotAtPoint(st.scene, this.pointer.x, this.pointer.y)
      : null;
    const activeHotspots = getActiveHotspots(st.scene);
    const focusedHotspot = !st.ending && !st.radioModalOpen && this.focusedHotspotIndex >= 0
      ? activeHotspots[this.focusedHotspotIndex] || null
      : null;
    drawHotspotIndicators(ctx, st, hoveredHotspot, focusedHotspot);

    // 3. Harbour Radio Tactical Choice Card (when active)
    if (st.radioModalOpen && !st.ending) {
      this._drawRadioDecisionCard(ctx);
    }

    // 4. Ending left side-panel Score Receipt (keeps beacon & turning ship clear on right!)
    if (st.ending) {
      drawEndingReceiptPanel(ctx, st, this.pointer);
    }

    // 5. Crisp Top HUD bar (y: 0..56)
    this._drawTopHud(ctx);

    // 6. Subtle action toast notification right above bottom dock (non-overlapping)
    if (st.actionToast && !st.ending) {
      this._drawActionToast(ctx, st.actionToast);
    }

    // 7. Bottom Dock: Left Dialogue Box + Right Illustrated Inventory Strip
    this._drawDialogueBox(ctx);
    const hoveredSlot = !st.ending && !st.radioModalOpen
      ? findInventorySlotAtPoint(st, this.pointer.x, this.pointer.y)
      : null;
    drawInventoryStrip(ctx, st, hoveredSlot);

    // 8. Custom Responsive Maritime Verb Cursor
    const cursorMeta = this._resolveCursorMeta(hoveredHotspot, hoveredSlot);
    drawVerbCursor(ctx, this.pointer, cursorMeta.label, cursorMeta.mode);
  }

  _resolveCursorMeta(hoveredHotspot, hoveredSlot) {
    const st = this.state;
    const px = this.pointer.x;
    const py = this.pointer.y;

    if (this._hitRect(SOUND_BTN, px, py)) {
      return { label: this.audio.muted ? 'Unmute Sound [M]' : 'Mute Sound [M]', mode: 'ui' };
    }

    if (st.ending) {
      if (this._hitRect(ENDING_REPLAY_BUTTON, px, py)) return { label: 'Start New Watch', mode: 'ui' };
      if (this._hitRect(ENDING_VIEW_CLIFF_BUTTON, px, py)) return { label: 'Switch Camera View', mode: 'ui' };
      return { label: '', mode: 'default' };
    }

    if (st.radioModalOpen) {
      if (this._hitRect(RADIO_BTN_SLOW, px, py)) return { label: '', mode: 'use' };
      if (this._hitRect(RADIO_BTN_HOLD, px, py)) return { label: '', mode: 'use' };
      return { label: 'Choose Radio Order', mode: 'ui' };
    }

    if (hoveredSlot) {
      if (!hoveredSlot.available) return { label: 'Slot Empty', mode: 'default' };
      const selected = st.selectedItem === hoveredSlot.id;
      return {
        label: selected ? `Put Away ${hoveredSlot.title}` : `Select ${hoveredSlot.title}`,
        mode: 'ui',
      };
    }

    if (hoveredHotspot) {
      return {
        label: getHotspotVerbLabel(hoveredHotspot, st),
        mode: st.selectedItem ? 'use' : 'hotspot',
      };
    }

    if (py >= 56 && py <= 570) {
      if (st.selectedItem) {
        return { label: `Use ${st.selectedItem.replace('_', ' ')} on...`, mode: 'use' };
      }
      return { label: 'Walk here', mode: 'default' };
    }

    return { label: '', mode: 'default' };
  }

  _drawTopHud(ctx) {
    const st = this.state;
    ctx.save();

    // Sleek dark nautical bar
    ctx.fillStyle = 'rgba(9, 15, 27, 0.92)';
    ctx.fillRect(0, 0, CANVAS_W, 56);
    ctx.fillStyle = 'rgba(210, 168, 92, 0.45)';
    ctx.fillRect(0, 55, CANVAS_W, 1.5);

    // Left block: Game Title + Location Pill
    ctx.fillStyle = '#f5ca69';
    ctx.beginPath();
    ctx.arc(28, 28, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 160, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(28, 28, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillStyle = '#f9f1df';
    ctx.fillText('LAST LIGHT', 46, 21);

    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#b9c9de';
    const locLabel = st.scene === 'lantern' ? 'LANTERN ROOM GALLERY' : 'KARANG POINT CLIFF & DOCK';
    ctx.fillText(locLabel, 46, 39);

    // Center block: Task Progress (0/4) + Storm Clock
    const tasksDone = getCompletedTasksCount(st);
    const centerX = 468;

    ctx.fillStyle = 'rgba(18, 30, 48, 0.9)';
    ctx.strokeStyle = 'rgba(196, 158, 90, 0.4)';
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, centerX, 11, 326, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#f0c872';
    ctx.fillText(`TASK ${tasksDone}/4`, centerX + 14, 28);

    const pipStates = [
      st.readLogbook,
      st.hasWick || st.wickInstalled,
      st.oilFilled || st.oilPoured,
      st.beaconLit,
    ];
    for (let i = 0; i < 4; i++) {
      const px = centerX + 96 + i * 24;
      ctx.fillStyle = pipStates[i] ? '#f6cb67' : 'rgba(124, 146, 174, 0.32)';
      ctx.strokeStyle = pipStates[i] ? '#fff1be' : 'rgba(156, 178, 206, 0.48)';
      ctx.lineWidth = 1.2;
      drawRoundedRectPath(ctx, px, 22, 16, 12, 3);
      ctx.fill();
      ctx.stroke();
    }

    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#d3e0f0';
    ctx.textAlign = 'right';
    ctx.fillText(`STORM ${getStormClockText(st)}`, centerX + 312, 28);

    // Right block: SS Merdeka Distance + Live Score + Audio Toggle
    const dist = Math.max(0, Math.round(st.shipDistance));
    const urgent = !st.beaconLit && dist <= 450;
    const distText = st.beaconLit ? 'SS MERDEKA  CLEAR' : `SS MERDEKA  ${dist}m`;
    const distColor = st.beaconLit ? '#8ce3a8' : urgent ? '#ff7d6b' : '#f7cf74';

    ctx.fillStyle = 'rgba(18, 30, 48, 0.9)';
    ctx.strokeStyle = st.beaconLit ? 'rgba(130, 224, 162, 0.55)' : urgent ? 'rgba(255, 116, 98, 0.65)' : 'rgba(196, 158, 90, 0.4)';
    drawRoundedRectPath(ctx, 814, 11, 184, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = distColor;
    ctx.fillText(distText, 906, 28);

    // Synchronized Score pill
    ctx.fillStyle = 'rgba(18, 30, 48, 0.9)';
    ctx.strokeStyle = 'rgba(196, 158, 90, 0.4)';
    drawRoundedRectPath(ctx, 1008, 11, 134, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#a8bed8';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE', 1020, 28);
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.textAlign = 'right';
    ctx.fillText(String(st.score), 1130, 28);

    // Sound Toggle button
    const soundHover = this._hitRect(SOUND_BTN, this.pointer.x, this.pointer.y);
    ctx.fillStyle = soundHover ? 'rgba(34, 52, 78, 0.95)' : 'rgba(18, 30, 48, 0.9)';
    ctx.strokeStyle = this.audio.muted ? 'rgba(164, 180, 200, 0.4)' : 'rgba(232, 186, 94, 0.55)';
    drawRoundedRectPath(ctx, SOUND_BTN.x, SOUND_BTN.y, SOUND_BTN.w, SOUND_BTN.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillStyle = this.audio.muted ? '#9db0c8' : '#f7d88b';
    ctx.fillText(this.audio.muted ? '[M] SOUND OFF' : '[M] SOUND ON', SOUND_BTN.x + SOUND_BTN.w / 2, SOUND_BTN.y + 16.5);

    ctx.restore();
  }

  _drawDialogueBox(ctx) {
    const p = DIALOGUE_PANEL;
    const dlg = this.state.dialogue;
    ctx.save();

    // Panel background
    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, 'rgba(13, 21, 35, 0.96)');
    grad.addColorStop(1, 'rgba(8, 14, 24, 0.98)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(205, 160, 84, 0.55)';
    ctx.lineWidth = 1.6;
    drawRoundedRectPath(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.fill();
    ctx.stroke();

    // Left vertical accent bar colored by speaker
    ctx.fillStyle = dlg.accent || '#f0b85b';
    drawRoundedRectPath(ctx, p.x + 12, p.y + 14, 4, p.h - 28, 2);
    ctx.fill();

    // Speaker name & memory tag on top row
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = dlg.accent || '#f0b85b';
    ctx.fillText(dlg.speaker, p.x + 28, p.y + 24);

    if (dlg.memoryTag) {
      ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
      const tagW = ctx.measureText(dlg.memoryTag).width + 18;
      const tx = p.x + p.w - tagW - 16;
      ctx.fillStyle = 'rgba(240, 194, 100, 0.14)';
      ctx.strokeStyle = 'rgba(240, 194, 100, 0.42)';
      ctx.lineWidth = 1;
      drawRoundedRectPath(ctx, tx, p.y + 14, tagW, 20, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f2d391';
      ctx.textAlign = 'center';
      ctx.fillText(dlg.memoryTag, tx + tagW / 2, p.y + 24.5);
    }

    // Wrapped crisp dialogue text
    ctx.textAlign = 'left';
    ctx.font = '15.5px Georgia, serif';
    ctx.fillStyle = '#f4efe2';
    this._drawWrappedText(ctx, dlg.text, p.x + 28, p.y + 52, p.w - 48, 23, 3);

    ctx.restore();
  }

  _drawRadioDecisionCard(ctx) {
    const c = RADIO_CARD;
    ctx.save();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = 22;
    const grad = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
    grad.addColorStop(0, 'rgba(14, 23, 38, 0.96)');
    grad.addColorStop(1, 'rgba(9, 15, 26, 0.98)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#ff9766';
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, c.x, c.y, c.w, c.h, 12);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Header
    ctx.fillStyle = '#ff9b6a';
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`HARBOUR RADIO · CH.16 · SS MERDEKA AT ${Math.round(this.state.shipDistance)}M`, c.x + 20, c.y + 26);

    ctx.fillStyle = '#f4efe2';
    ctx.font = '14.5px Georgia, serif';
    this._drawWrappedText(
      ctx,
      '"Karang Point, visibility is zero in the squall! Give Captain Idris our heading order before the outer reef:"',
      c.x + 20,
      c.y + 56,
      c.w - 40,
      20,
      3,
    );

    this._drawRadioOptionButton(
      ctx,
      RADIO_BTN_SLOW,
      '[1]  ORDER: SLOW TO HALF-AHEAD',
      'Halves ship approach speed · Safe tactical margin · +240 bonus',
      '#7ee0a0',
    );
    this._drawRadioOptionButton(
      ctx,
      RADIO_BTN_HOLD,
      '[2]  ORDER: HOLD COURSE & TRUST REEF LINE',
      'Full speed gamble · Tighter countdown · High-nerve watch',
      '#ffb164',
    );

    ctx.restore();
  }

  _drawRadioOptionButton(ctx, rect, title, desc, accent) {
    const hover = this._hitRect(rect, this.pointer.x, this.pointer.y);
    ctx.fillStyle = hover ? 'rgba(34, 52, 78, 0.96)' : 'rgba(18, 30, 48, 0.92)';
    ctx.strokeStyle = hover ? accent : 'rgba(196, 166, 108, 0.45)';
    ctx.lineWidth = hover ? 2 : 1.3;
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = hover ? accent : '#f8f1de';
    ctx.fillText(title, rect.x + 14, rect.y + 19);

    ctx.font = '11.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#bccce0';
    ctx.fillText(desc, rect.x + 14, rect.y + 38);
  }

  _drawActionToast(ctx, toast) {
    ctx.save();
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(toast.text).width + 28;
    const x = 18;
    const y = 540;
    const alpha = Math.min(1, toast.timer * 1.4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(12, 20, 34, 0.92)';
    ctx.strokeStyle = toast.color || '#f5cb6e';
    ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, x, y, w, 28, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = toast.color || '#ffe18e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, x + 14, y + 14.5);
    ctx.restore();
  }

  _drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(/\s+/);
    let line = '';
    let lineCount = 0;

    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y + lineCount * lineHeight);
        line = words[i];
        lineCount += 1;
        if (lineCount >= maxLines - 1) break;
      } else {
        line = test;
      }
    }

    if (line && lineCount < maxLines) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
    }
  }
}

const canvasEl = document.getElementById('game-canvas');
const liveEl = document.getElementById('sr-live');
if (canvasEl) {
  new LastLightEngine(canvasEl, liveEl);
}
