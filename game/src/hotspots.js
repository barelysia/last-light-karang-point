// Interactive scene hotspots across all 4 rooms: Cliff, Radio Shack, Tide Cellar, Lantern Room
export const SCENE_HOTSPOTS = {
 cliff: [
  { id: 'rowboat', label: 'Old Rowboat', bounds: { x: 84, y: 416, w: 170, h: 102 }, walkTo: { x: 205, y: 506 }, marker: { x: 162, y: 446 } },
  { id: 'cat', label: 'Kopi the Cat', bounds: { x: 254, y: 438, w: 66, h: 64 }, walkTo: { x: 298, y: 506 }, marker: { x: 286, y: 444 } },
  { id: 'oil_drum', label: 'Fuel Oil Drum', bounds: { x: 342, y: 406, w: 96, h: 104 }, walkTo: { x: 392, y: 504 }, marker: { x: 390, y: 420 } },
  { id: 'logbook', label: "Keeper's Logbook", bounds: { x: 492, y: 394, w: 98, h: 112 }, walkTo: { x: 540, y: 502 }, marker: { x: 540, y: 404 } },
  { id: 'radio_shed', label: 'Radio & Chart Room', bounds: { x: 616, y: 300, w: 164, h: 176 }, walkTo: { x: 706, y: 498 }, marker: { x: 696, y: 334 } },
  { id: 'pak_darma', label: 'Pak Darma', bounds: { x: 780, y: 368, w: 86, h: 128 }, walkTo: { x: 752, y: 502 }, marker: { x: 822, y: 374 } },
  { id: 'cellar_hatch', label: 'Flooded Tide Cellar Hatch', bounds: { x: 904, y: 468, w: 84, h: 42 }, walkTo: { x: 902, y: 504 }, marker: { x: 946, y: 482 } },
  { id: 'lighthouse_door', label: 'Lighthouse Door', bounds: { x: 1004, y: 390, w: 106, h: 128 }, walkTo: { x: 1018, y: 506 }, marker: { x: 1054, y: 414 } },
 ],
 radio_shack: [
  { id: 'shack_door', label: 'Cliff & Dock Door', bounds: { x: 48, y: 182, w: 120, h: 282 }, walkTo: { x: 156, y: 508 }, marker: { x: 108, y: 266 } },
  { id: 'tide_chart', label: 'Reef Tide Chart', bounds: { x: 218, y: 134, w: 238, h: 200 }, walkTo: { x: 334, y: 508 }, marker: { x: 336, y: 168 } },
  { id: 'vhf_radio', label: 'VHF Ch.16 Radio', bounds: { x: 544, y: 230, w: 256, h: 132 }, walkTo: { x: 648, y: 508 }, marker: { x: 672, y: 250 } },
  { id: 'shack_window', label: 'Storm Window · SS Merdeka', bounds: { x: 856, y: 114, w: 352, h: 222 }, walkTo: { x: 960, y: 508 }, marker: { x: 1032, y: 170 } },
 ],
 tide_cellar: [
  { id: 'cellar_ladder', label: 'Iron Ladder to Cliff', bounds: { x: 78, y: 110, w: 106, h: 368 }, walkTo: { x: 164, y: 492 }, marker: { x: 131, y: 210 } },
  { id: 'tool_locker', label: 'Submerged Parts Locker', bounds: { x: 248, y: 232, w: 124, h: 242 }, walkTo: { x: 310, y: 492 }, marker: { x: 310, y: 298 } },
  { id: 'bilge_pump', label: 'Tidal Bilge & Oil Pump', bounds: { x: 518, y: 198, w: 188, h: 276 }, walkTo: { x: 558, y: 492 }, marker: { x: 612, y: 294 } },
  { id: 'sea_grate', label: 'Sunken Sea-Grate Conduit', bounds: { x: 904, y: 242, w: 208, h: 232 }, walkTo: { x: 916, y: 492 }, marker: { x: 1008, y: 318 } },
 ],
 lantern: [
  { id: 'barometer', label: 'Storm Barometer', bounds: { x: 116, y: 204, w: 136, h: 166 }, walkTo: { x: 215, y: 508 }, marker: { x: 184, y: 230 } },
  { id: 'stairs_down', label: 'Spiral Stairs', bounds: { x: 256, y: 416, w: 152, h: 126 }, walkTo: { x: 332, y: 508 }, marker: { x: 332, y: 444 } },
  { id: 'fresnel_lamp', label: 'Fresnel Lamp Core', bounds: { x: 528, y: 128, w: 224, h: 326 }, walkTo: { x: 544, y: 508 }, marker: { x: 640, y: 264 } },
  { id: 'storm_window', label: 'Storm Window · SS Merdeka', bounds: { x: 840, y: 152, w: 274, h: 242 }, walkTo: { x: 924, y: 508 }, marker: { x: 976, y: 226 } },
 ],
};
export function getActiveHotspots(scene) {
 return SCENE_HOTSPOTS[scene] || [];
}
export function findHotspotAtPoint(scene, x, y) {
 const list = getActiveHotspots(scene);
 for (let i = list.length - 1; i >= 0; i--) {
  const b = list[i].bounds;
  if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return list[i];
 }
 return null;
}
export function getHotspotVerbLabel(hotspot, s) {
 if (!hotspot) return '';
 const item = s.selectedItem;
 if (item) {
  const names = { oil_can: s.oilFilled ? 'Full Oil Can' : 'Oil Can', matches: 'Brass Matches', spare_wick: 'Spare Wick', valve_wheel: 'Valve Wheel', copper_fuse: 'Copper Fuse' };
  if (hotspot.id === 'oil_drum' && item === 'oil_can' && !s.oilFilled && !s.oilPoured) return 'Fill Oil Can at Drum';
  if (hotspot.id === 'bilge_pump' && item === 'valve_wheel') return 'Fit Red Valve Wheel on Pump';
  if (hotspot.id === 'bilge_pump' && item === 'copper_fuse') return 'Slot Copper Fuse into Pump';
  if (hotspot.id === 'fresnel_lamp' && item === 'spare_wick') return 'Install Spare Wick in Lantern';
  if (hotspot.id === 'fresnel_lamp' && item === 'oil_can') return s.oilFilled ? 'Pour Oil into Fresnel Lamp' : 'Use Empty Oil Can on Lamp';
  if (hotspot.id === 'fresnel_lamp' && item === 'matches') return 'Ignite Fresnel Lamp';
  return `Use ${names[item] || item} on ${hotspot.label}`;
 }
 const map = {
  pak_darma: 'Talk to Pak Darma',
  logbook: s.readLogbook ? "Re-read Keeper's Logbook" : "Inspect Keeper's Logbook",
  rowboat: (s.readLogbook || s.npcMemory.mentionedWickLocation) && !s.hasWick && !s.wickInstalled ? 'Take Spare Wick from Rowboat' : 'Inspect Old Rowboat',
  oil_drum: (!s.oilFilled && !s.oilPoured) ? 'Fill Oil Can at Drum' : 'Inspect Fuel Drum',
  cat: 'Pet Kopi the Cat',
  radio_shed: s.radioAlert && !s.radioChoice ? 'Enter Radio Room (Ch. 16 Calling!)' : 'Enter Radio & Chart Room',
  cellar_hatch: 'Descend to Flooded Tide Cellar',
  cellar_ladder: 'Climb Up to Cliff & Dock',
  tool_locker: (!s.hasValve && !s.valveFitted) ? 'Take Red Valve Wheel' : 'Inspect Parts Locker',
  sea_grate: (!s.hasFuse && !s.fuseFitted) ? 'Recover Copper Dynamo Fuse' : 'Inspect Sunken Sea-Grate',
  bilge_pump: s.cellarDrained ? 'Check Pressurized Bilge Pump' : 'Inspect Flooded Bilge Pump',
  shack_door: 'Exit to Cliff & Dock',
  tide_chart: s.chartStudied ? 'Re-read Reef Tide Chart' : 'Study Reef Tide & Bearing Chart',
  vhf_radio: s.radioChoice ? 'Check VHF Radio Log' : s.chartStudied ? 'Tune VHF 156.8 MHz & Hail Ship' : 'Inspect VHF Ch.16 Radio',
  shack_window: 'Watch SS Merdeka',
  storm_window: 'Watch SS Merdeka',
  lighthouse_door: 'Climb to Lantern Room',
  stairs_down: 'Descend to Cliff & Dock',
  fresnel_lamp: s.beaconLit ? 'Admire Lit Fresnel Beacon' : 'Inspect Fresnel Lamp Core',
  barometer: 'Check Storm Barometer',
 };
 return map[hotspot.id] || `Inspect ${hotspot.label}`;
}
export function isHotspotPriority(id, s) {
 if (s.beaconLit) return false;
 if (id === 'logbook' && !s.readLogbook) return true;
 if (id === 'rowboat' && (s.readLogbook || s.npcMemory.mentionedWickLocation) && !s.hasWick && !s.wickInstalled) return true;
 if (id === 'oil_drum' && !s.oilFilled && !s.oilPoured) return true;
 if (id === 'radio_shed' && !s.radioChoice && (s.radioAlert || (s.hasWick && s.oilFilled))) return true;
 if (id === 'cellar_hatch' && !s.cellarDrained && s.radioChoice) return true;
 if (id === 'tool_locker' && !s.hasValve && !s.valveFitted) return true;
 if (id === 'sea_grate' && !s.hasFuse && !s.fuseFitted) return true;
 if (id === 'bilge_pump' && !s.cellarDrained && (s.hasValve || s.hasFuse || s.valveFitted || s.fuseFitted)) return true;
 if (id === 'tide_chart' && !s.chartStudied) return true;
 if (id === 'vhf_radio' && s.chartStudied && !s.radioChoice) return true;
 if (id === 'lighthouse_door' && (s.hasWick || s.wickInstalled) && (s.oilFilled || s.oilPoured) && s.cellarDrained) return true;
 return id === 'fresnel_lamp' && s.scene === 'lantern';
}
export function drawHotspotIndicators(ctx, state, hovered, focused) {
 if (state.ending) return;
 const t = state.time;
 for (const h of getActiveHotspots(state.scene)) {
  const isHov = hovered && hovered.id === h.id;
  const isFoc = focused && focused.id === h.id;
  const prio = isHotspotPriority(h.id, state);
  const urgent = (h.id === 'radio_shed' || h.id === 'vhf_radio') && state.radioAlert && !state.radioChoice;
  const pulse = 0.5 + 0.5 * Math.sin(t * (urgent ? 6.2 : 2.6) + h.marker.x * 0.02);
  const { x: mx, y: my } = h.marker;
  ctx.save();
  if (isHov || isFoc) {
   const b = h.bounds;
   const c = 13;
   ctx.strokeStyle = urgent ? 'rgba(255, 136, 96, 0.92)' : 'rgba(252, 214, 122, 0.92)';
   ctx.lineWidth = isFoc ? 2.4 : 2.0;
   ctx.lineCap = 'round';
   ctx.beginPath();
   ctx.moveTo(b.x + 2, b.y + c); ctx.lineTo(b.x + 2, b.y + 2); ctx.lineTo(b.x + c, b.y + 2);
   ctx.moveTo(b.x + b.w - c, b.y + 2); ctx.lineTo(b.x + b.w - 2, b.y + 2); ctx.lineTo(b.x + b.w - 2, b.y + c);
   ctx.moveTo(b.x + 2, b.y + b.h - c); ctx.lineTo(b.x + 2, b.y + b.h - 2); ctx.lineTo(b.x + c, b.y + b.h - 2);
   ctx.moveTo(b.x + b.w - c, b.y + b.h - 2); ctx.lineTo(b.x + b.w - 2, b.y + b.h - 2); ctx.lineTo(b.x + b.w - 2, b.y + b.h - c);
   ctx.stroke();
  }
  const r = isHov || isFoc ? 8.5 : prio ? 7.2 : 5.4;
  const gr = r + 8 + pulse * 6;
  const glow = ctx.createRadialGradient(mx, my, 1, mx, my, gr);
  const rgb = urgent ? '255, 128, 86' : (prio || isHov || isFoc) ? '250, 208, 110' : '232, 210, 158';
  glow.addColorStop(0, `rgba(${rgb}, ${urgent ? 0.72 : (prio || isHov || isFoc) ? 0.62 : 0.34})`);
  glow.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(mx, my, gr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = urgent ? `rgba(255, 146, 104, ${0.55 + pulse * 0.45})` : isHov || isFoc ? '#ffe59d' : prio ? `rgba(246, 206, 114, ${0.45 + pulse * 0.45})` : 'rgba(230, 214, 174, 0.48)';
  ctx.lineWidth = isHov || isFoc ? 1.8 : 1.25;
  ctx.beginPath(); ctx.moveTo(mx, my - r); ctx.lineTo(mx + r, my); ctx.lineTo(mx, my + r); ctx.lineTo(mx - r, my); ctx.closePath();
  ctx.fillStyle = urgent ? '#ff7d4d' : isHov || isFoc ? '#ffe28f' : 'rgba(18, 28, 44, 0.78)';
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = urgent ? '#fff3d6' : '#f7d176';
  ctx.beginPath(); ctx.arc(mx, my, isHov || isFoc ? 2.4 : 1.9, 0, Math.PI * 2); ctx.fill();
  if (urgent && h.id === 'radio_shed' && !state.radioModalOpen) {
   drawMarkerTag(ctx, mx, my - 30, 'CH. 16 CALLING!', '#ff8b5e', '#ffd5bd');
  } else if (isFoc && !isHov) {
   drawMarkerTag(ctx, mx, Math.max(66, my - 34), getHotspotVerbLabel(h, state), '#f2c26b', '#fff0c4');
  }
  ctx.restore();
 }
}
function drawMarkerTag(ctx, cx, ty, text, border, fill) {
 ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
 const tw = ctx.measureText(text).width + 16;
 const tx = Math.max(18, Math.min(1262 - tw, cx - tw / 2));
 ctx.fillStyle = 'rgba(14, 20, 32, 0.92)';
 ctx.strokeStyle = border;
 ctx.lineWidth = 1.4;
 drawRoundedRectPath(ctx, tx, ty, tw, 21, 6);
 ctx.fill(); ctx.stroke();
 ctx.fillStyle = fill;
 ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
 ctx.fillText(text, tx + tw / 2, ty + 11);
}
export function drawRoundedRectPath(ctx, x, y, w, h, r) {
 const rad = Math.min(r, w / 2, h / 2);
 ctx.beginPath();
 ctx.moveTo(x + rad, y);
 ctx.arcTo(x + w, y, x + w, y + h, rad);
 ctx.arcTo(x + w, y + h, x, y + h, rad);
 ctx.arcTo(x, y + h, x, y, rad);
 ctx.arcTo(x, y, x + w, y, rad);
 ctx.closePath();
}
