// High-contrast storybook character silhouettes and animations:
// Keeper Bram (protagonist), Pak Darma (memory NPC), and Kopi the dock cat

export function drawKeeperBram(ctx, player, time, beaconLit) {
  const x = player.x;
  const y = player.y;
  const dir = player.facing >= 0 ? 1 : -1;
  const walk = player.walking ? Math.sin(player.walkCycle * 9.5) : 0;
  const bob = player.walking ? Math.abs(Math.cos(player.walkCycle * 9.5)) * 3.5 : Math.sin(time * 2.1) * 1.1;

  ctx.save();
  ctx.translate(x, y);

  // Warm lantern light pool cast onto wet stones/catwalk beneath Bram
  const lanternX = dir * 24;
  const lanternY = -36 - bob + walk * 1.8;
  const groundGlow = ctx.createRadialGradient(lanternX * 0.7, 2, 4, lanternX * 0.7, 2, 68);
  groundGlow.addColorStop(0, 'rgba(255, 206, 102, 0.36)');
  groundGlow.addColorStop(1, 'rgba(255, 206, 102, 0)');
  ctx.fillStyle = groundGlow;
  ctx.beginPath();
  ctx.ellipse(lanternX * 0.7, 4, 68, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ground contact shadow
  ctx.fillStyle = 'rgba(5, 10, 18, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 21, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(dir, 1);

  // Back leg & rubber rain boot
  const stride = walk * 11;
  ctx.strokeStyle = '#141e2e';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -22 - bob);
  ctx.lineTo(-4 - stride, -4);
  ctx.stroke();

  // Front leg & rubber rain boot
  ctx.strokeStyle = '#1e2c40';
  ctx.beginPath();
  ctx.moveTo(5, -22 - bob);
  ctx.lineTo(5 + stride, -3);
  ctx.stroke();

  // Boots with bright rim highlight
  ctx.fillStyle = '#0e1622';
  ctx.beginPath();
  ctx.ellipse(-2 - stride, -1, 8, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(7 + stride, -1, 8.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back arm subtle swing
  ctx.strokeStyle = '#c58f1f';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-10, -56 - bob);
  ctx.lineTo(-15 - walk * 7, -36 - bob);
  ctx.stroke();

  // Iconic bright ochre-yellow maritime raincoat (strong readable silhouette!)
  const coatGrad = ctx.createLinearGradient(-18, -68 - bob, 18, -18 - bob);
  coatGrad.addColorStop(0, '#f7cf54');
  coatGrad.addColorStop(0.55, '#e2a829');
  coatGrad.addColorStop(1, '#b57b18');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#241a0d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, -64 - bob);
  ctx.lineTo(12, -64 - bob);
  ctx.lineTo(19, -20 - bob);
  ctx.quadraticCurveTo(0, -15 - bob, -20, -21 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat lapel, buttons & warm golden rim light
  ctx.strokeStyle = '#ffe999';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(11, -61 - bob);
  ctx.lineTo(17, -23 - bob);
  ctx.stroke();

  ctx.fillStyle = '#3a2a16';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(4, -52 - bob + i * 10, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Maritime navy scarf around collar
  ctx.fillStyle = '#1b3556';
  ctx.beginPath();
  ctx.roundRect(-11, -67 - bob, 22, 8, 4);
  ctx.fill();

  // Head & warm lit face
  ctx.fillStyle = '#e5b892';
  ctx.beginPath();
  ctx.arc(2, -76 - bob, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Crisp eye & brow
  ctx.fillStyle = '#1c1816';
  ctx.beginPath();
  ctx.arc(6.5, -77 - bob, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Sou'wester maritime storm hat (dark navy with golden rim)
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

  // Hat brim highlight
  ctx.strokeStyle = '#f4cd6b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-13, -79.5 - bob);
  ctx.quadraticCurveTo(1, -83 - bob, 15, -80 - bob);
  ctx.stroke();

  // Front arm holding storm lantern
  const armEndX = 21;
  const armEndY = -46 - bob + walk * 1.5;
  ctx.strokeStyle = '#f2be3e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -56 - bob);
  ctx.lineTo(armEndX, armEndY);
  ctx.stroke();

  // Hand-held brass storm lantern
  const lx = armEndX + 3;
  const ly = armEndY + 10;
  const flicker = 0.88 + 0.12 * Math.sin(time * 13.4);
  const haloR = (beaconLit ? 38 : 48) * flicker;
  const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, haloR);
  halo.addColorStop(0, 'rgba(255, 238, 168, 0.85)');
  halo.addColorStop(0.35, 'rgba(255, 192, 84, 0.36)');
  halo.addColorStop(1, 'rgba(255, 175, 64, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Lantern cage & flame
  ctx.strokeStyle = '#6d4c1c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(armEndX + 1, armEndY);
  ctx.lineTo(lx, ly - 8);
  ctx.stroke();

  ctx.fillStyle = '#3d2a12';
  ctx.fillRect(lx - 5, ly - 8, 10, 3);
  ctx.fillRect(lx - 5, ly + 5, 10, 3);

  ctx.fillStyle = '#fff0a6';
  ctx.fillRect(lx - 4, ly - 5, 8, 10);

  ctx.restore();
}

export function drawPakDarma(ctx, state) {
  // Seated retired keeper on the sheltered timber porch beside Radio Shed
  const x = 820;
  const y = 472;
  const t = state.time;
  const breathe = Math.sin(t * 1.8) * 1.1;
  const speaking = state.dialogue && state.dialogue.speaker === 'PAK DARMA';

  ctx.save();
  ctx.translate(x, y);

  // Porch wooden bench
  ctx.fillStyle = '#3b281c';
  ctx.strokeStyle = '#1e140e';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-34, -8, 68, 9);
  ctx.strokeRect(-34, -8, 68, 9);
  ctx.fillRect(-28, 1, 7, 20);
  ctx.fillRect(21, 1, 7, 20);

  // Contact shadow
  ctx.fillStyle = 'rgba(5, 10, 18, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left bent leg (normal boot)
  ctx.strokeStyle = '#1b2636';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-16, 15);
  ctx.stroke();

  // Right extended injured leg with crisp white bandage (tells his story visually!)
  ctx.strokeStyle = '#202d40';
  ctx.beginPath();
  ctx.moveTo(6, -8);
  ctx.lineTo(24, 10);
  ctx.stroke();

  ctx.strokeStyle = '#ede6d6';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(11, -3);
  ctx.lineTo(20, 6);
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#121822';
  ctx.beginPath();
  ctx.ellipse(-18, 17, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(27, 13, 7.5, 4, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Wooden walking cane leaning against bench
  ctx.strokeStyle = '#8b5e34';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-25, -36);
  ctx.lineTo(-30, 19);
  ctx.stroke();

  // Navy wool fisherman sweater & oilskin vest
  const jacketGrad = ctx.createLinearGradient(-20, -56, 20, -4);
  jacketGrad.addColorStop(0, '#2a4262');
  jacketGrad.addColorStop(1, '#162438');
  ctx.fillStyle = jacketGrad;
  ctx.strokeStyle = '#0d1522';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-18, -52 + breathe, 36, 46, 10);
  ctx.fill();
  ctx.stroke();

  // High-contrast crimson-rust scarf (makes Pak Darma pop against the dark shed!)
  ctx.fillStyle = '#b94134';
  ctx.strokeStyle = '#6c221b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-15, -55 + breathe, 30, 11, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-12, -46 + breathe, 8, 18);

  // Head with weathered skin & white beard/moustache
  const nod = speaking ? Math.sin(t * 6.5) * 1.5 : 0;
  ctx.fillStyle = '#d8a680';
  ctx.beginPath();
  ctx.arc(0, -66 + breathe + nod, 11, 0, Math.PI * 2);
  ctx.fill();

  // White moustache & beard
  ctx.fillStyle = '#e7e2d7';
  ctx.beginPath();
  ctx.arc(-2, -61 + breathe + nod, 6.5, 0, Math.PI);
  ctx.fill();

  // Eyes looking toward Bram / sea
  ctx.fillStyle = '#1b1714';
  ctx.beginPath();
  ctx.arc(-4.5, -67 + breathe + nod, 1.5, 0, Math.PI * 2);
  ctx.arc(2.5, -67 + breathe + nod, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Wool fisherman cap
  ctx.fillStyle = '#3b4f68';
  ctx.strokeStyle = '#192433';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -71 + breathe + nod, 11.5, Math.PI, Math.PI * 2);
  ctx.lineTo(-14, -71 + breathe + nod);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rim light from radio shed window on his left shoulder
  ctx.strokeStyle = 'rgba(255, 206, 120, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-17, -48 + breathe);
  ctx.lineTo(-17, -14 + breathe);
  ctx.stroke();

  // Hand gesture when pointing toward lighthouse or logbook
  ctx.strokeStyle = '#2d4768';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-12, -42 + breathe);
  ctx.lineTo(-24, -30 + breathe + (speaking ? Math.sin(t * 5) * 3 : 0));
  ctx.stroke();

  ctx.restore();
}

export function drawKopiCat(ctx, state) {
  // Dock cat perched on wooden mooring post beside the Old Rowboat
  const x = 286;
  const y = 472;
  const t = state.time;
  const happy = state.npcMemory.pettedKopi || state.beaconLit;
  const tailSway = Math.sin(t * (happy ? 4.2 : 2.1)) * 6;

  ctx.save();
  ctx.translate(x, y);

  // Wooden bollard / piling
  ctx.fillStyle = '#4a3525';
  ctx.strokeStyle = '#221710';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-13, 0, 26, 36);
  ctx.strokeRect(-13, 0, 26, 36);

  // Coiled rope band
  ctx.strokeStyle = '#b49263';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 14);
  ctx.lineTo(14, 17);
  ctx.moveTo(-14, 20);
  ctx.lineTo(14, 23);
  ctx.stroke();

  // Curled ginger-cream tail
  ctx.strokeStyle = '#c87e42';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.quadraticCurveTo(-22, -10 + tailSway * 0.5, -18 + tailSway * 0.4, -22);
  ctx.stroke();

  // Seated cat silhouette
  ctx.fillStyle = '#d38a4c';
  ctx.strokeStyle = '#332013';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -10, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream chest patch
  ctx.fillStyle = '#f2dec2';
  ctx.beginPath();
  ctx.ellipse(3, -8, 5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head & pointed ears
  ctx.fillStyle = '#d89052';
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

  // Glowing amber eyes
  ctx.fillStyle = '#ffe06b';
  ctx.beginPath();
  ctx.arc(1, -24.5, 1.5, 0, Math.PI * 2);
  ctx.arc(6.5, -24.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
