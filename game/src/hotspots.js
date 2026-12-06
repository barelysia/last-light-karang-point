// Interactive scene hotspots for Karang Point Cliff & Dock and Lantern Room Gallery

export const SCENE_HOTSPOTS = {
  cliff: [
    {
      id: 'rowboat',
      label: 'Old Rowboat',
      bounds: { x: 84, y: 416, w: 170, h: 102 },
      walkTo: { x: 205, y: 506 },
      marker: { x: 162, y: 446 },
    },
    {
      id: 'cat',
      label: 'Kopi the Cat',
      bounds: { x: 254, y: 438, w: 66, h: 64 },
      walkTo: { x: 298, y: 506 },
      marker: { x: 286, y: 444 },
    },
    {
      id: 'oil_drum',
      label: 'Fuel Oil Drum',
      bounds: { x: 342, y: 406, w: 96, h: 104 },
      walkTo: { x: 392, y: 504 },
      marker: { x: 390, y: 420 },
    },
    {
      id: 'logbook',
      label: "Keeper's Logbook",
      bounds: { x: 492, y: 394, w: 98, h: 112 },
      walkTo: { x: 540, y: 502 },
      marker: { x: 540, y: 404 },
    },
    {
      id: 'radio_shed',
      label: 'Harbour Radio Shed',
      bounds: { x: 616, y: 300, w: 164, h: 176 },
      walkTo: { x: 706, y: 498 },
      marker: { x: 696, y: 334 },
    },
    {
      id: 'pak_darma',
      label: 'Pak Darma',
      bounds: { x: 780, y: 368, w: 86, h: 128 },
      walkTo: { x: 752, y: 502 },
      marker: { x: 822, y: 374 },
    },
    {
      id: 'lighthouse_door',
      label: 'Lighthouse Door',
      bounds: { x: 1004, y: 390, w: 106, h: 128 },
      walkTo: { x: 1018, y: 506 },
      marker: { x: 1054, y: 414 },
    },
  ],
  lantern: [
    {
      id: 'barometer',
      label: 'Storm Barometer',
      bounds: { x: 116, y: 204, w: 136, h: 166 },
      walkTo: { x: 215, y: 508 },
      marker: { x: 184, y: 230 },
    },
    {
      id: 'stairs_down',
      label: 'Spiral Stairs',
      bounds: { x: 256, y: 416, w: 152, h: 126 },
      walkTo: { x: 332, y: 508 },
      marker: { x: 332, y: 444 },
    },
    {
      id: 'fresnel_lamp',
      label: 'Fresnel Lamp Core',
      bounds: { x: 528, y: 128, w: 224, h: 326 },
      walkTo: { x: 544, y: 508 },
      marker: { x: 640, y: 264 },
    },
    {
      id: 'storm_window',
      label: 'Storm Window · SS Merdeka',
      bounds: { x: 840, y: 152, w: 274, h: 242 },
      walkTo: { x: 924, y: 508 },
      marker: { x: 976, y: 226 },
    },
  ],
};

export function getActiveHotspots(scene) {
  return SCENE_HOTSPOTS[scene] || [];
}

export function findHotspotAtPoint(scene, x, y) {
  const list = getActiveHotspots(scene);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    const b = h.bounds;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      return h;
    }
  }
  return null;
}

export function getHotspotVerbLabel(hotspot, state) {
  if (!hotspot) return '';

  const item = state.selectedItem;
  if (item) {
    const itemName = item === 'oil_can'
      ? (state.oilFilled ? 'Full Oil Can' : 'Oil Can')
      : item === 'matches'
        ? 'Brass Matches'
        : 'Spare Wick';

    if (hotspot.id === 'oil_drum' && item === 'oil_can' && !state.oilFilled && !state.oilPoured) {
      return 'Fill Oil Can at Drum';
    }
    if (hotspot.id === 'fresnel_lamp' && item === 'spare_wick') {
      return 'Install Spare Wick in Lantern';
    }
    if (hotspot.id === 'fresnel_lamp' && item === 'oil_can') {
      return state.oilFilled ? 'Pour Oil into Fresnel Lamp' : 'Use Empty Oil Can on Lamp';
    }
    if (hotspot.id === 'fresnel_lamp' && item === 'matches') {
      return 'Ignite Fresnel Lamp';
    }
    return `Use ${itemName} on ${hotspot.label}`;
  }

  switch (hotspot.id) {
    case 'pak_darma':
      return 'Talk to Pak Darma';
    case 'logbook':
      return state.readLogbook ? "Re-read Keeper's Logbook" : "Inspect Keeper's Logbook";
    case 'rowboat':
      if ((state.readLogbook || state.npcMemory.mentionedWickLocation) && !state.hasWick && !state.wickInstalled) {
        return 'Take Spare Wick from Rowboat';
      }
      return 'Inspect Old Rowboat';
    case 'oil_drum':
      return (!state.oilFilled && !state.oilPoured) ? 'Fill Oil Can at Drum' : 'Inspect Fuel Drum';
    case 'cat':
      return 'Pet Kopi the Cat';
    case 'radio_shed':
      return state.radioAlert && !state.radioChoice ? 'Answer Harbour Radio (Ch. 16)' : 'Inspect Radio Shed';
    case 'lighthouse_door':
      return 'Climb to Lantern Room';
    case 'stairs_down':
      return 'Descend to Cliff & Dock';
    case 'fresnel_lamp':
      return state.beaconLit ? 'Admire Lit Fresnel Beacon' : 'Inspect Fresnel Lamp Core';
    case 'barometer':
      return 'Check Storm Barometer';
    case 'storm_window':
      return 'Watch SS Merdeka';
    default:
      return `Inspect ${hotspot.label}`;
  }
}

export function isHotspotPriority(hotspotId, state) {
  if (state.beaconLit) return false;
  if (hotspotId === 'radio_shed' && state.radioAlert && !state.radioChoice) return true;
  if (hotspotId === 'logbook' && !state.readLogbook) return true;
  if (hotspotId === 'rowboat' && (state.readLogbook || state.npcMemory.mentionedWickLocation) && !state.hasWick && !state.wickInstalled) return true;
  if (hotspotId === 'oil_drum' && !state.oilFilled && !state.oilPoured) return true;
  if (hotspotId === 'lighthouse_door' && (state.hasWick || state.wickInstalled) && (state.oilFilled || state.oilPoured)) return true;
  if (hotspotId === 'fresnel_lamp' && state.scene === 'lantern') return true;
  return false;
}

export function drawHotspotIndicators(ctx, state, hoveredHotspot, focusedHotspot) {
  if (state.ending) return;
  const list = getActiveHotspots(state.scene);
  const t = state.time;

  for (const h of list) {
    const isHovered = hoveredHotspot && hoveredHotspot.id === h.id;
    const isFocused = focusedHotspot && focusedHotspot.id === h.id;
    const priority = isHotspotPriority(h.id, state);
    const radioUrgent = h.id === 'radio_shed' && state.radioAlert && !state.radioChoice;

    const pulse = 0.5 + 0.5 * Math.sin(t * (radioUrgent ? 6.2 : 2.6) + h.marker.x * 0.02);
    const mx = h.marker.x;
    const my = h.marker.y;

    ctx.save();

    // Painterly brass corner brackets & soft halo on hover or keyboard focus (never obscures art)
    if (isHovered || isFocused) {
      const b = h.bounds;
      const col = radioUrgent ? 'rgba(255, 136, 96, 0.92)' : 'rgba(252, 214, 122, 0.92)';
      const corner = 14;
      ctx.strokeStyle = col;
      ctx.lineWidth = isFocused ? 2.4 : 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      // Top-left
      ctx.moveTo(b.x + 2, b.y + corner);
      ctx.lineTo(b.x + 2, b.y + 2);
      ctx.lineTo(b.x + corner, b.y + 2);
      // Top-right
      ctx.moveTo(b.x + b.w - corner, b.y + 2);
      ctx.lineTo(b.x + b.w - 2, b.y + 2);
      ctx.lineTo(b.x + b.w - 2, b.y + corner);
      // Bottom-left
      ctx.moveTo(b.x + 2, b.y + b.h - corner);
      ctx.lineTo(b.x + 2, b.y + b.h - 2);
      ctx.lineTo(b.x + corner, b.y + b.h - 2);
      // Bottom-right
      ctx.moveTo(b.x + b.w - corner, b.y + b.h - 2);
      ctx.lineTo(b.x + b.w - 2, b.y + b.h - 2);
      ctx.lineTo(b.x + b.w - 2, b.y + b.h - corner);
      ctx.stroke();
    }

    // Compact diegetic brass diamond beacon (keeps scene clean & clearly signals usability)
    const radius = isHovered || isFocused ? 8.5 : priority ? 7.2 : 5.4;
    const glowRadius = radius + 8 + pulse * 6;
    const glowGrad = ctx.createRadialGradient(mx, my, 1, mx, my, glowRadius);
    if (radioUrgent) {
      glowGrad.addColorStop(0, 'rgba(255, 128, 86, 0.72)');
      glowGrad.addColorStop(1, 'rgba(255, 128, 86, 0)');
    } else if (priority || isHovered || isFocused) {
      glowGrad.addColorStop(0, 'rgba(250, 208, 110, 0.62)');
      glowGrad.addColorStop(1, 'rgba(250, 208, 110, 0)');
    } else {
      glowGrad.addColorStop(0, 'rgba(232, 210, 158, 0.34)');
      glowGrad.addColorStop(1, 'rgba(232, 210, 158, 0)');
    }
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(mx, my, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Outer thin brass ring
    ctx.strokeStyle = radioUrgent
      ? `rgba(255, 146, 104, ${0.55 + pulse * 0.45})`
      : isHovered || isFocused
        ? '#ffe59d'
        : priority
          ? `rgba(246, 206, 114, ${0.45 + pulse * 0.45})`
          : 'rgba(230, 214, 174, 0.48)';
    ctx.lineWidth = isHovered || isFocused ? 1.8 : 1.25;
    ctx.beginPath();
    ctx.moveTo(mx, my - radius);
    ctx.lineTo(mx + radius, my);
    ctx.lineTo(mx, my + radius);
    ctx.lineTo(mx - radius, my);
    ctx.closePath();
    ctx.fillStyle = radioUrgent ? '#ff7d4d' : isHovered || isFocused ? '#ffe28f' : 'rgba(18, 28, 44, 0.78)';
    ctx.fill();
    ctx.stroke();

    // Crisp center dot
    ctx.fillStyle = radioUrgent ? '#fff3d6' : '#f7d176';
    ctx.beginPath();
    ctx.arc(mx, my, isHovered || isFocused ? 2.4 : 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Small crisp tag ONLY on urgent radio hail or keyboard focus (hover uses the verb cursor!)
    if (radioUrgent && !state.radioModalOpen) {
      const tag = 'CH. 16 CALLING!';
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(tag).width + 16;
      const tx = mx - tw / 2;
      const ty = my - 30;
      ctx.fillStyle = 'rgba(28, 14, 14, 0.88)';
      ctx.strokeStyle = '#ff8b5e';
      ctx.lineWidth = 1.4;
      drawRoundedRectPath(ctx, tx, ty, tw, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd5bd';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, mx, ty + 10.5);
    } else if (isFocused && !isHovered) {
      const tag = getHotspotVerbLabel(h, state);
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(tag).width + 18;
      const tx = Math.max(18, Math.min(1262 - tw, mx - tw / 2));
      const ty = Math.max(66, my - 34);
      ctx.fillStyle = 'rgba(10, 18, 32, 0.92)';
      ctx.strokeStyle = '#f2c26b';
      ctx.lineWidth = 1.4;
      drawRoundedRectPath(ctx, tx, ty, tw, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff0c4';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, tx + tw / 2, ty + 11.5);
    }

    ctx.restore();
  }
}

export function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
