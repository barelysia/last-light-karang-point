// Hand-painted storybook silhouettes, walk animation, and close-up dialogue portraits

export function drawKeeperBram(ctx, player, time, beaconLit) {
  const x = player.x;
  const y = player.y;
  const dir = player.facing >= 0 ? 1 : -1;
  const walk = player.walking ? Math.sin(player.walkCycle * 9.5) : 0;
  const bob = player.walking ? Math.abs(Math.cos(player.walkCycle * 9.5)) * 3.5 : Math.sin(time * 2.1) * 1.1;

  ctx.save();
  ctx.translate(x, y);

  // Warm lantern light pool cast onto wet stones / mahogany floor
  const lxWorld = dir * 24;
  const groundGlow = ctx.createRadialGradient(lxWorld * 0.7, 2, 4, lxWorld * 0.7, 2, 74);
  groundGlow.addColorStop(0, 'rgba(255, 210, 108, 0.42)');
  groundGlow.addColorStop(1, 'rgba(255, 206, 102, 0)');
  ctx.fillStyle = groundGlow;
  ctx.beginPath();
  ctx.ellipse(lxWorld * 0.7, 4, 74, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(5, 10, 18, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 21, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(dir, 1);

  const stride = walk * 11;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#141e2e';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-4, -22 - bob);
  ctx.lineTo(-4 - stride, -4);
  ctx.stroke();

  ctx.strokeStyle = '#1f2e42';
  ctx.beginPath();
  ctx.moveTo(5, -22 - bob);
  ctx.lineTo(5 + stride, -3);
  ctx.stroke();

  ctx.fillStyle = '#0e1622';
  ctx.beginPath();
  ctx.ellipse(-2 - stride, -1, 8, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(7 + stride, -1, 8.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back arm
  ctx.strokeStyle = '#c28a1d';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-10, -56 - bob);
  ctx.lineTo(-15 - walk * 7, -36 - bob);
  ctx.stroke();

  // Ochre-yellow slicker raincoat with wet folds & warm lantern rim highlight
  const coatGrad = ctx.createLinearGradient(-18, -68 - bob, 19, -18 - bob);
  coatGrad.addColorStop(0, '#fae072');
  coatGrad.addColorStop(0.5, '#e2a729');
  coatGrad.addColorStop(1, '#9c6712');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#241a0d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -64 - bob);
  ctx.lineTo(12, -64 - bob);
  ctx.lineTo(20, -20 - bob);
  ctx.quadraticCurveTo(0, -14 - bob, -21, -21 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Raincoat wet drape folds + glowing right-edge rim from lantern
  ctx.strokeStyle = 'rgba(92, 56, 12, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-5, -56 - bob);
  ctx.lineTo(-9, -22 - bob);
  ctx.moveTo(2, -54 - bob);
  ctx.lineTo(3, -20 - bob);
  ctx.stroke();

  ctx.strokeStyle = '#fff0aa';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(11, -61 - bob);
  ctx.lineTo(18, -22 - bob);
  ctx.stroke();

  // Navy wool scarf
  ctx.fillStyle = '#1b3556';
  ctx.beginPath();
  ctx.roundRect(-11, -67 - bob, 22, 8, 4);
  ctx.fill();

  // Head & warmly lit profile
  ctx.fillStyle = '#e7bb94';
  ctx.beginPath();
  ctx.arc(2, -76 - bob, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1816';
  ctx.beginPath();
  ctx.arc(6.5, -77 - bob, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Maritime sou'wester storm hat
  ctx.fillStyle = '#182b44';
  ctx.strokeStyle = '#0c1522';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, -79 - bob);
  ctx.quadraticCurveTo(0, -84 - bob, 16, -80 - bob);
  ctx.lineTo(12, -89 - bob);
  ctx.quadraticCurveTo(0, -94 - bob, -11, -87 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#f5cf6e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-13, -79.5 - bob);
  ctx.quadraticCurveTo(1, -83 - bob, 15, -80 - bob);
  ctx.stroke();

  // Front arm carrying brass storm lantern
  const ax = 21;
  const ay = -46 - bob + walk * 1.5;
  ctx.strokeStyle = '#f4c242';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -56 - bob);
  ctx.lineTo(ax, ay);
  ctx.stroke();

  const lx = ax + 3;
  const ly = ay + 10;
  const flick = 0.88 + 0.12 * Math.sin(time * 13.4);
  const haloR = (beaconLit ? 40 : 52) * flick;
  const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, haloR);
  halo.addColorStop(0, 'rgba(255, 240, 174, 0.88)');
  halo.addColorStop(0.36, 'rgba(255, 192, 84, 0.38)');
  halo.addColorStop(1, 'rgba(255, 175, 64, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#6d4c1c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ax + 1, ay);
  ctx.lineTo(lx, ly - 8);
  ctx.stroke();
  ctx.fillStyle = '#3d2a12';
  ctx.fillRect(lx - 5, ly - 8, 10, 3);
  ctx.fillRect(lx - 5, ly + 5, 10, 3);
  ctx.fillStyle = '#fff1a8';
  ctx.fillRect(lx - 4, ly - 5, 8, 10);

  ctx.restore();
}

export function drawPakDarma(ctx, state) {
  const t = state.time;
  const breathe = Math.sin(t * 1.8) * 1.1;
  const speaking = state.dialogue && state.dialogue.speaker === 'PAK DARMA';

  ctx.save();
  ctx.translate(820, 472);

  // Wooden bench & shadow
  ctx.fillStyle = '#3d291c';
  ctx.strokeStyle = '#1e140e';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-34, -8, 68, 9);
  ctx.strokeRect(-34, -8, 68, 9);
  ctx.fillRect(-28, 1, 7, 20);
  ctx.fillRect(21, 1, 7, 20);

  ctx.fillStyle = 'rgba(5, 10, 18, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs + white bandaged injured knee
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1b2636';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-16, 15);
  ctx.stroke();

  ctx.strokeStyle = '#202d40';
  ctx.beginPath();
  ctx.moveTo(6, -8);
  ctx.lineTo(24, 10);
  ctx.stroke();

  ctx.strokeStyle = '#f0e9d8';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(11, -3);
  ctx.lineTo(20, 6);
  ctx.stroke();

  ctx.fillStyle = '#121822';
  ctx.beginPath();
  ctx.ellipse(-18, 17, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(27, 13, 7.5, 4, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Wooden walking cane
  ctx.strokeStyle = '#8f6036';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-25, -36);
  ctx.lineTo(-30, 19);
  ctx.stroke();

  // Fisherman navy coat & crimson scarf
  const jg = ctx.createLinearGradient(-20, -56, 20, -4);
  jg.addColorStop(0, '#2e4769');
  jg.addColorStop(1, '#152235');
  ctx.fillStyle = jg;
  ctx.strokeStyle = '#0d1522';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-18, -52 + breathe, 36, 46, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#be4336';
  ctx.strokeStyle = '#6c221b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-15, -55 + breathe, 30, 11, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-12, -46 + breathe, 8, 18);

  const nod = speaking ? Math.sin(t * 6.5) * 1.5 : 0;
  ctx.fillStyle = '#daa882';
  ctx.beginPath();
  ctx.arc(0, -66 + breathe + nod, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ece7dc';
  ctx.beginPath();
  ctx.arc(-2, -61 + breathe + nod, 6.8, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#1b1714';
  ctx.beginPath();
  ctx.arc(-4.5, -67 + breathe + nod, 1.5, 0, Math.PI * 2);
  ctx.arc(2.5, -67 + breathe + nod, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b5069';
  ctx.strokeStyle = '#192433';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -71 + breathe + nod, 11.5, Math.PI, Math.PI * 2);
  ctx.lineTo(-14, -71 + breathe + nod);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 210, 124, 0.58)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-17, -48 + breathe);
  ctx.lineTo(-17, -14 + breathe);
  ctx.stroke();

  ctx.strokeStyle = '#2e496b';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-12, -42 + breathe);
  ctx.lineTo(-24, -30 + breathe + (speaking ? Math.sin(t * 5) * 3 : 0));
  ctx.stroke();
  ctx.restore();
}

export function drawKopiCat(ctx, state) {
  const t = state.time;
  const happy = state.npcMemory.pettedKopi || state.beaconLit;
  const tailSway = Math.sin(t * (happy ? 4.2 : 2.1)) * 6;

  ctx.save();
  ctx.translate(286, 472);

  ctx.fillStyle = '#4c3626';
  ctx.strokeStyle = '#221710';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-13, 0, 26, 36);
  ctx.strokeRect(-13, 0, 26, 36);

  ctx.strokeStyle = '#b99666';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 14);
  ctx.lineTo(14, 17);
  ctx.moveTo(-14, 20);
  ctx.lineTo(14, 23);
  ctx.stroke();

  ctx.strokeStyle = '#cc8144';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.quadraticCurveTo(-22, -10 + tailSway * 0.5, -18 + tailSway * 0.4, -22);
  ctx.stroke();

  ctx.fillStyle = '#d68d4f';
  ctx.strokeStyle = '#332013';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -10, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f4e0c4';
  ctx.beginPath();
  ctx.ellipse(3, -8, 5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dc9354';
  ctx.beginPath();
  ctx.arc(3, -24, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4, -28);
  ctx.lineTo(-5, -36);
  ctx.lineTo(1, -31);
  ctx.moveTo(5, -31);
  ctx.lineTo(10, -36);
  ctx.lineTo(11, -28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffe36e';
  ctx.beginPath();
  ctx.arc(1, -24.5, 1.5, 0, Math.PI * 2);
  ctx.arc(6.5, -24.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDialoguePortrait(ctx, speaker, x, y, w, h, time) {
  ctx.save();
  // Framed maritime portrait vignette
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();

  const bg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.45, 8, x + w * 0.5, y + h * 0.5, w * 0.85);
  if (speaker.includes('PAK DARMA')) {
    bg.addColorStop(0, '#5a432d');
    bg.addColorStop(1, '#192232');
  } else if (speaker.includes('RADIO') || speaker.includes('IDRIS')) {
    bg.addColorStop(0, '#3e2d24');
    bg.addColorStop(1, '#121c29');
  } else if (speaker.includes('KOPI')) {
    bg.addColorStop(0, '#4f3a2c');
    bg.addColorStop(1, '#172233');
  } else if (speaker.includes('LOGBOOK') || speaker.includes('CHART')) {
    bg.addColorStop(0, '#54432e');
    bg.addColorStop(1, '#1b202b');
  } else {
    bg.addColorStop(0, '#473d2c');
    bg.addColorStop(1, '#142033');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * 0.54;

  if (speaker.includes('PAK DARMA')) {
    // Shoulders & navy coat + crimson scarf
    ctx.fillStyle = '#243a56';
    ctx.beginPath();
    ctx.ellipse(cx, y + h + 8, 42, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c24336';
    ctx.beginPath();
    ctx.roundRect(cx - 26, cy + 16, 52, 18, 8);
    ctx.fill();
    // Weathered face & full white beard
    ctx.fillStyle = '#dca982';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eee8dc';
    ctx.beginPath();
    ctx.arc(cx, cy + 7, 17, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.fillRect(cx - 12, cy + 2, 24, 6);
    // Warm wise eyes, bushy white brows, nose bridge & fisherman cap
    ctx.strokeStyle = '#ece6d8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 9); ctx.lineTo(cx - 3, cy - 8);
    ctx.moveTo(cx + 3, cy - 8); ctx.lineTo(cx + 12, cy - 9);
    ctx.stroke();
    ctx.fillStyle = '#1b1614';
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 4.5, 2.3, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy - 4.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 82, 54, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx, cy - 4); ctx.lineTo(cx + 1, cy + 2); ctx.stroke();
    ctx.fillStyle = '#344963';
    ctx.beginPath();
    ctx.arc(cx, cy - 11, 22, Math.PI, Math.PI * 2);
    ctx.lineTo(cx - 26, cy - 11);
    ctx.closePath();
    ctx.fill();
    // Side warm rim light
    ctx.strokeStyle = 'rgba(255, 216, 130, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 20.5, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();
  } else if (speaker.includes('RADIO') || speaker.includes('IDRIS')) {
    // Brass maritime speaker grille + glowing VHF signal wave
    ctx.fillStyle = '#18212d';
    ctx.strokeStyle = '#dfb563';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let gy = -20; gy <= 20; gy += 7) {
      const hw = Math.sqrt(Math.max(0, 25 * 25 - gy * gy));
      ctx.strokeStyle = 'rgba(220, 178, 96, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - 4 + gy);
      ctx.lineTo(cx + hw, cy - 4 + gy);
      ctx.stroke();
    }
    // Live audio waveform bar at bottom
    ctx.strokeStyle = '#82f0b2';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let wx = -24; wx <= 24; wx += 4) {
      const wy = cy + 32 + Math.sin(wx * 0.4 + time * 14) * 5;
      if (wx === -24) ctx.moveTo(cx + wx, wy);
      else ctx.lineTo(cx + wx, wy);
    }
    ctx.stroke();
  } else if (speaker.includes('KOPI')) {
    ctx.fillStyle = '#dc9354';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 19, cy - 6);
    ctx.lineTo(cx - 22, cy - 28);
    ctx.lineTo(cx - 4, cy - 15);
    ctx.moveTo(cx + 4, cy - 15);
    ctx.lineTo(cx + 22, cy - 28);
    ctx.lineTo(cx + 19, cy - 6);
    ctx.fill();
    ctx.fillStyle = '#ffe26a';
    ctx.beginPath();
    ctx.arc(cx - 8, cy + 2, 3.6, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy + 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b140d';
    ctx.fillRect(cx - 8.8, cy - 0.5, 1.6, 5);
    ctx.fillRect(cx + 7.2, cy - 0.5, 1.6, 5);
  } else if (speaker.includes('LOGBOOK') || speaker.includes('CHART')) {
    ctx.fillStyle = '#efe1be';
    ctx.strokeStyle = '#8b6336';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 26, cy - 26, 52, 54);
    ctx.strokeRect(cx - 26, cy - 26, 52, 54);
    ctx.strokeStyle = '#5c4328';
    ctx.lineWidth = 1.4;
    for (let ly = -14; ly <= 14; ly += 8) {
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + ly);
      ctx.lineTo(cx + 18, cy + ly);
      ctx.stroke();
    }
    ctx.strokeStyle = '#b9382e';
    ctx.beginPath();
    ctx.arc(cx + 10, cy + 12, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Keeper Bram portrait: ochre slicker, navy scarf & sou'wester storm hat
    ctx.fillStyle = '#e5ab2c';
    ctx.beginPath();
    ctx.ellipse(cx, y + h + 8, 42, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b3556';
    ctx.beginPath();
    ctx.roundRect(cx - 24, cy + 16, 48, 16, 7);
    ctx.fill();
    ctx.fillStyle = '#e8bc95';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332417';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 8); ctx.lineTo(cx - 3, cy - 7.5);
    ctx.moveTo(cx + 3, cy - 7.5); ctx.lineTo(cx + 11, cy - 8);
    ctx.stroke();
    ctx.fillStyle = '#1c1816';
    ctx.beginPath();
    ctx.arc(cx - 6.5, cy - 3.5, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 6.5, cy - 3.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(146, 94, 62, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - 4, cy + 6); ctx.quadraticCurveTo(cx, cy + 8.5, cx + 4, cy + 6); ctx.stroke();
    ctx.fillStyle = '#182b44';
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 9);
    ctx.quadraticCurveTo(cx, cy - 17, cx + 28, cy - 9);
    ctx.lineTo(cx + 21, cy - 26);
    ctx.quadraticCurveTo(cx, cy - 34, cx - 21, cy - 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f6d26f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 9);
    ctx.quadraticCurveTo(cx, cy - 16, cx + 26, cy - 9);
    ctx.stroke();
  }

  ctx.restore();

  // Crisp brass portrait frame border
  ctx.save();
  ctx.strokeStyle = 'rgba(218, 174, 96, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.stroke();
  ctx.restore();
}
