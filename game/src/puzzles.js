// 6-step story puzzle state machine across 4 painted rooms (Cliff, Radio Shack, Tide Cellar, Lantern Room)
import { createNpcMemory, getHotspotInspectLine, getPakDarmaDialogue, getPakDarmaEpilogue } from './dialogue-memory.js';
import { computeEndingReport } from './endings.js';
export function createInitialGameState() {
 return {
  scene: 'cliff',
  time: 0,
  stormMinutes: 0,
  shipDistance: 900,
  shipVisualDistance: 900,
  shipTurnProgress: 0,
  impactProgress: 0,
  impactShake: 0,
  score: 0,
  readLogbook: false,
  hasWick: false,
  oilFilled: false,
  chartStudied: false,
  radioTuned: false,
  hasValve: false,
  valveFitted: false,
  hasFuse: false,
  fuseFitted: false,
  cellarDrained: false,
  wickInstalled: false,
  oilPoured: false,
  beaconLit: false,
  matchesLeft: 3,
  wastedMatches: 0,
  radioAlert: false,
  radioModalOpen: false,
  radioChoice: null,
  selectedItem: null,
  ending: null,
  npcMemory: createNpcMemory(),
  dialogue: {
   speaker: 'PAK DARMA',
   accent: '#f0b85b',
   memoryTag: 'WATCH HANDOFF · 21:00',
   text: 'Bram! My knee buckled on the wet steps. Check my Logbook, fill your oil can, drain the Flooded Tide Cellar pump, and hail SS Merdeka on Ch. 16!',
  },
  actionToast: null,
  flashAlpha: 0,
  beaconGlow: 0,
  player: { x: 684, y: 492, targetX: 684, targetY: 492, facing: 1, walking: false, walkCycle: 0, stepTimer: 0, pendingAction: null },
 };
}
export function getCompletedTasksCount(s) {
 return (s.readLogbook ? 1 : 0) + (s.hasWick || s.wickInstalled ? 1 : 0) + (s.oilFilled || s.oilPoured ? 1 : 0) + (s.radioChoice ? 1 : 0) + (s.cellarDrained ? 1 : 0) + (s.beaconLit ? 1 : 0);
}
export function getStormClockText(s) {
 return `${String(21 + Math.floor(s.stormMinutes / 60)).padStart(2, '0')}:${String(s.stormMinutes % 60).padStart(2, '0')}`;
}
export function getStormIntensity(s) {
 if (s.beaconLit) return 0.48;
 return Math.max(0.22, Math.min(1, 0.24 + (1 - Math.max(0, Math.min(900, s.shipDistance)) / 900) * 0.76));
}
function warpPlayer(s, scene, x, y, facing) {
 s.scene = scene;
 s.player.x = s.player.targetX = x;
 s.player.y = s.player.targetY = y;
 s.player.facing = facing;
 s.player.walking = false;
}
export function advanceStormTime(s, baseMeters, mins, audio) {
 if (s.ending) return;
 const mult = s.radioChoice === 'slow' ? 0.5 : s.radioChoice === 'hold' ? 1.1 : 1;
 s.shipDistance = Math.max(0, s.shipDistance - Math.round(baseMeters * mult));
 s.stormMinutes += mins;
 if (audio) audio.setStormIntensity(getStormIntensity(s));
 if (!s.radioAlert && !s.radioChoice && s.shipDistance <= 690 && s.shipDistance > 0) {
  s.radioAlert = true;
  s.actionToast = { text: 'CH. 16 HAIL — ENTER RADIO & CHART ROOM!', timer: 4.0, color: '#ff9666' };
  if (audio) { audio.playFoghorn(); audio.playRadioCrackle(); }
 }
 if (s.shipDistance <= 0 && !s.beaconLit) {
  s.ending = computeEndingReport(s, false);
  s.score = s.ending.totalScore;
  s.radioModalOpen = false;
  s.impactProgress = 0.01; s.impactShake = 1.0; s.flashAlpha = 0.78;
  s.dialogue = {
   speaker: 'CAPTAIN IDRIS · CH.16',
   accent: '#e85d5d',
   memoryTag: 'MAYDAY — REEF IMPACT',
   text: 'Steel tears against Karang Reef! A red distress flare arcs into the squall as smoke pours from SS Merdeka — hit Play Again to run a sharper watch.',
  };
  if (audio) audio.playReefCrash();
 }
}
export function applyRadioDecision(s, choice, audio) {
 if (s.ending || s.radioChoice) return;
 s.radioChoice = choice;
 s.radioModalOpen = false;
 s.radioAlert = false;
 const slow = choice === 'slow';
 s.score += slow ? 240 : 160;
 s.dialogue = {
  speaker: 'CAPTAIN IDRIS · CH.16',
  accent: slow ? '#7ee0a0' : '#ffb164',
  memoryTag: 'ORDER LOCKED · 4/6',
  text: slow
   ? '"Copy Karang Point! Ringing Half-Ahead on bearing 245° WSW — drain your cellar fuel pump and bring us that Fresnel beam!"'
   : '"Holding full headway on 245° WSW! Pressurize your tower lamp fast, keeper — we are committed!"',
 };
 s.actionToast = { text: slow ? 'SS MERDEKA SLOWED — APPROACH RATE HALVED' : 'SS MERDEKA HOLDING FULL COURSE', timer: 3.6, color: slow ? '#7ee0a0' : '#ffae5c' };
 if (audio) { audio.playRadioCrackle(); audio.playFoghorn(); }
 advanceStormTime(s, 20, 3, audio);
}
export function executeHotspotInteraction(s, id, selectedItem, audio) {
 if (s.ending) return;
 if (selectedItem && handleItemOnHotspot(s, id, selectedItem, audio)) return;
 switch (id) {
  case 'pak_darma':
   s.dialogue = getPakDarmaDialogue(s);
   if (s.npcMemory.talkedToDarma === 1) s.score += 90;
   if (audio) audio.playClick(true);
   advanceStormTime(s, s.npcMemory.talkedToDarma === 1 ? 30 : 15, 3, audio);
   return;
  case 'logbook': {
   const first = !s.readLogbook;
   s.readLogbook = true; s.npcMemory.readLogbookCount += 1;
   s.dialogue = getHotspotInspectLine('logbook', s);
   if (first) { s.score += 70; s.actionToast = { text: 'CLUE LOGGED: SPARE WICK IN ROWBOAT BOW', timer: 3.4, color: '#f3cb74' }; }
   if (audio) audio.playPaper();
   advanceStormTime(s, first ? 65 : 15, first ? 6 : 2, audio);
   return;
  }
  case 'rowboat': {
   const knows = s.readLogbook || s.npcMemory.mentionedWickLocation;
   if (knows && !s.hasWick && !s.wickInstalled) {
    s.hasWick = true; s.score += 110;
    s.dialogue = getHotspotInspectLine('rowboat', s);
    s.actionToast = { text: 'ACQUIRED: WAX-SEALED SPARE WICK', timer: 3.4, color: '#f3cb74' };
    if (audio) audio.playClick(true);
    advanceStormTime(s, 65, 6, audio);
   } else {
    s.dialogue = getHotspotInspectLine('rowboat', s);
    if (audio) audio.playClick(false);
    advanceStormTime(s, 20, 2, audio);
   }
   return;
  }
  case 'oil_drum':
   if (!s.oilFilled && !s.oilPoured) {
    s.oilFilled = true; s.score += 110;
    s.dialogue = getHotspotInspectLine('oil_drum', s);
    s.actionToast = { text: 'OIL CAN FILLED WITH GOLDEN KEROSENE', timer: 3.4, color: '#f5be54' };
    if (audio) audio.playOilPour();
    advanceStormTime(s, 65, 6, audio);
   } else {
    s.dialogue = getHotspotInspectLine('oil_drum', s);
    if (audio) audio.playClick(false);
    advanceStormTime(s, 15, 2, audio);
   }
   return;
  case 'cat': {
   const first = !s.npcMemory.pettedKopi;
   s.dialogue = getHotspotInspectLine('cat', s);
   if (first) s.score += 40;
   if (audio) audio.playCatPurr();
   advanceStormTime(s, 15, 2, audio);
   return;
  }
  case 'radio_shed':
   warpPlayer(s, 'radio_shack', 178, 508, 1);
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'HARBOUR RADIO & CHART ROOM', text: 'Warm mahogany and glowing vacuum tubes. Study the Reef Tide Chart on the wall to calibrate Channel 16.' };
   if (audio) audio.playFootstep('stone');
   advanceStormTime(s, 20, 2, audio);
   return;
  case 'shack_door':
   s.radioModalOpen = false;
   warpPlayer(s, 'cliff', 706, 500, 1);
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'CLIFF & DOCK', text: 'Back out in the squall. The Flooded Tide Cellar hatch glows emerald right beside the lighthouse base.' };
   if (audio) audio.playFootstep('stone');
   advanceStormTime(s, 15, 2, audio);
   return;
  case 'cellar_hatch':
   warpPlayer(s, 'tide_cellar', 176, 492, 1);
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'THE FLOODED TIDE CELLAR', text: 'Emerald floodwater swirls beneath the iron grating! The bilge & fuel pressure pump is dead at 0 PSI — it needs its Valve Wheel and Copper Fuse.' };
   if (audio) audio.playFootstep('metal');
   advanceStormTime(s, 20, 2, audio);
   return;
  case 'cellar_ladder':
   warpPlayer(s, 'cliff', 912, 504, -1);
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'CLIFF & DOCK', text: s.cellarDrained ? '45 PSI fuel pressure hums up into the lighthouse tower!' : 'Back on the wet stones above the flooded cellar.' };
   if (audio) audio.playFootstep('metal');
   advanceStormTime(s, 15, 2, audio);
   return;
  case 'tool_locker':
   if (!s.hasValve && !s.valveFitted) {
    s.dialogue = getHotspotInspectLine('tool_locker', s);
    s.hasValve = true; s.score += 80;
    s.actionToast = { text: 'ACQUIRED: RED VALVE WHEEL [4]', timer: 3.4, color: '#7ef5d2' };
    if (audio) audio.playClick(true);
    advanceStormTime(s, 30, 3, audio);
   } else {
    s.dialogue = getHotspotInspectLine('tool_locker', s);
    if (audio) audio.playClick(false);
   }
   return;
  case 'sea_grate':
   if (!s.hasFuse && !s.fuseFitted) {
    s.dialogue = getHotspotInspectLine('sea_grate', s);
    s.hasFuse = true; s.score += 80;
    s.actionToast = { text: 'ACQUIRED: COPPER DYNAMO FUSE [5]', timer: 3.4, color: '#7ef5d2' };
    if (audio) audio.playClick(true);
    advanceStormTime(s, 30, 3, audio);
   } else {
    s.dialogue = getHotspotInspectLine('sea_grate', s);
    if (audio) audio.playClick(false);
   }
   return;
  case 'bilge_pump':
   s.dialogue = getHotspotInspectLine('bilge_pump', s);
   if (audio) audio.playClick(false);
   return;
  case 'tide_chart': {
   const first = !s.chartStudied;
   s.chartStudied = true;
   s.dialogue = getHotspotInspectLine('tide_chart', s);
   if (first) { s.score += 80; s.actionToast = { text: 'CHART READ: 245° WSW · TUNE VHF TO 156.8 MHz', timer: 3.4, color: '#f3cb74' }; }
   if (audio) audio.playPaper();
   advanceStormTime(s, first ? 25 : 15, first ? 3 : 2, audio);
   return;
  }
  case 'vhf_radio': {
   if (s.radioChoice || !s.chartStudied) {
    s.dialogue = getHotspotInspectLine('vhf_radio', s);
    if (audio) audio.playRadioCrackle();
    if (!s.chartStudied) advanceStormTime(s, 15, 2, audio);
    return;
   }
   s.radioTuned = true; s.radioModalOpen = true;
   const dist = Math.max(0, Math.round(s.shipDistance));
   s.dialogue = { speaker: 'CAPTAIN IDRIS · CH.16', accent: '#ff9666', memoryTag: `156.8 MHz LOCKED · ${dist}M`, text: `"Karang Point, your 156.8 MHz carrier just broke the static! We read ${dist} metres off Karang Reef — awaiting your heading order on 245° WSW!"` };
   if (audio) { audio.playRadioCrackle(); audio.playFoghorn(); }
   return;
  }
  case 'lighthouse_door':
   warpPlayer(s, 'lantern', 340, 508, 1);
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'LANTERN ROOM GALLERY', text: s.cellarDrained ? '45 PSI fuel pressure hums beneath the Fresnel pedestal! Fit the Spare Wick, pour Oil, and ignite the beacon!' : 'The Fresnel prisms stand cold — and the fuel riser gauge reads 0 PSI until the Flooded Tide Cellar pump is restored.' };
   if (audio) audio.playFootstep('metal');
   advanceStormTime(s, 30, 3, audio);
   return;
  case 'stairs_down':
   warpPlayer(s, 'cliff', 970, 502, -1);
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'CLIFF & DOCK', text: 'Back on the rain-slick basalt stones of Karang Point.' };
   if (audio) audio.playFootstep('stone');
   advanceStormTime(s, 20, 2, audio);
   return;
  case 'barometer': {
   const first = !s.npcMemory.checkedBarometer;
   s.dialogue = getHotspotInspectLine('barometer', s);
   if (first) s.score += 30;
   if (audio) audio.playClick(false);
   advanceStormTime(s, 15, 2, audio);
   return;
  }
  case 'shack_window':
  case 'storm_window':
   s.dialogue = getHotspotInspectLine(id, s);
   if (audio) audio.playFoghorn();
   advanceStormTime(s, 15, 2, audio);
   return;
  case 'fresnel_lamp':
   s.dialogue = getHotspotInspectLine('fresnel_lamp', s);
   if (audio) audio.playClick(false);
   return;
  default: return;
 }
}
function tryActivateCellarPump(s, audio) {
 if (s.valveFitted && s.fuseFitted && !s.cellarDrained) {
  s.cellarDrained = true;
  s.score += 160;
  s.actionToast = { text: 'TIDE CELLAR DRAINED · 45 PSI RISER ACTIVE!', timer: 4.0, color: '#7ef5c4' };
  s.dialogue = { speaker: 'KEEPER BRAM', accent: '#7ef5c4', memoryTag: 'PUMP ONLINE · 5/6', text: 'The copper fuse sparks and the red valve wheel spins! Emerald floodwater surges out through the sea-grate as 45 PSI pressure climbs to the Lantern Room!' };
  if (audio) audio.playOilPour();
 }
}
function handleItemOnHotspot(s, hotspotId, itemId, audio) {
 if (hotspotId === 'oil_drum' && itemId === 'oil_can') {
  s.selectedItem = null;
  if (!s.oilFilled && !s.oilPoured) {
   s.oilFilled = true; s.score += 110;
   s.dialogue = getHotspotInspectLine('oil_drum', s);
   s.actionToast = { text: 'OIL CAN FILLED WITH GOLDEN KEROSENE', timer: 3.4, color: '#f5be54' };
   if (audio) audio.playOilPour();
   advanceStormTime(s, 65, 6, audio);
  }
  return true;
 }
 if (hotspotId === 'bilge_pump' && (itemId === 'valve_wheel' || itemId === 'copper_fuse')) {
  s.selectedItem = null;
  if (itemId === 'valve_wheel' && s.hasValve) {
   s.hasValve = false; s.valveFitted = true; s.score += 60;
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'VALVE WHEEL FITTED', text: 'I bolt the crimson Valve Wheel onto the pump stem and torque it open. Now slot the Copper Fuse into the dynamo clip!' };
   if (audio) audio.playClick(true);
   advanceStormTime(s, 25, 3, audio);
   tryActivateCellarPump(s, audio);
   return true;
  }
  if (itemId === 'copper_fuse' && s.hasFuse) {
   s.hasFuse = false; s.fuseFitted = true; s.score += 60;
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'COPPER FUSE SEATED', text: 'The Copper Fuse snaps cleanly into the brass dynamo contacts! Fit the red Valve Wheel next to spin up the bilge pump!' };
   if (audio) audio.playClick(true);
   advanceStormTime(s, 25, 3, audio);
   tryActivateCellarPump(s, audio);
   return true;
  }
 }
 if (hotspotId === 'fresnel_lamp') {
  s.selectedItem = null;
  if (!s.cellarDrained) {
   s.dialogue = getHotspotInspectLine('fresnel_lamp', s);
   if (audio) audio.playClick(false);
   return true;
  }
  if (itemId === 'spare_wick' && !s.wickInstalled) {
   s.wickInstalled = true; s.hasWick = false; s.score += 130;
   s.actionToast = { text: 'SPARE WICK INSTALLED IN FRESNEL BURNER', timer: 3.4, color: '#f5cb6e' };
   s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'BURNER STEP 1/3', text: s.oilPoured ? 'Fresh Spare Wick seated in kerosene! Strike Brass Matches now!' : 'Waxed Spare Wick threaded cleanly into the brass collar. Next: pour kerosene from your Full Oil Can.' };
   if (audio) audio.playClick(true);
   advanceStormTime(s, 45, 4, audio);
   return true;
  }
  if (itemId === 'oil_can') {
   if (!s.oilFilled) {
    s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'OIL CAN EMPTY', text: 'The Oil Can is empty — fill it at the red Oil Drum on the Cliff & Dock.' };
    if (audio) audio.playClick(false);
    return true;
   }
   if (!s.oilPoured) {
    s.oilPoured = true; s.oilFilled = false; s.score += 130;
    s.actionToast = { text: 'KEROSENE POURED INTO FRESNEL RESERVOIR', timer: 3.4, color: '#f5be54' };
    s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'RESERVOIR PRIMED', text: s.wickInstalled ? 'Golden kerosene saturates the fresh wick at 45 PSI! Strike Brass Matches to ignite the beacon!' : 'Kerosene fills the basin. Fit the Spare Wick from the rowboat next!' };
    if (audio) audio.playOilPour();
    advanceStormTime(s, 45, 4, audio);
   }
   return true;
  }
  if (itemId === 'matches' && !s.beaconLit) {
   if (!s.wickInstalled || !s.oilPoured) {
    if (s.matchesLeft > 1) {
     s.matchesLeft -= 1; s.wastedMatches += 1;
     s.dialogue = { speaker: 'KEEPER BRAM', accent: '#ff9666', memoryTag: `MATCH WASTED (${s.matchesLeft} LEFT)`, text: 'The flame dies! Fit both the Spare Wick and kerosene oil before striking — Pak Darma will remember that wasted spark.' };
     if (audio) audio.playMatchStrike(false);
     advanceStormTime(s, 40, 3, audio);
    } else {
     s.dialogue = { speaker: 'KEEPER BRAM', accent: '#ff9666', memoryTag: 'LAST MATCH GUARDED', text: 'Only one dry match left — I will wait until both wick and oil are ready.' };
    }
    return true;
   }
   s.matchesLeft = Math.max(0, s.matchesLeft - 1);
   s.beaconLit = true; s.flashAlpha = 0.85; s.radioModalOpen = false; s.radioAlert = false;
   s.ending = computeEndingReport(s, true);
   s.score = s.ending.totalScore;
   s.dialogue = getPakDarmaEpilogue(s);
   s.actionToast = { text: 'BEACON RELIT — SS MERDEKA CLEARS KARANG REEF!', timer: 5.5, color: '#ffe07d' };
   if (audio) { audio.playMatchStrike(true); audio.playFoghorn(); audio.playVictoryFanfare(); }
   return true;
  }
 }
 s.selectedItem = null;
 s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'STORY CHECK', text: 'Match each tool to its mechanism: Valve Wheel & Copper Fuse on the Tide Cellar pump, Oil & Wick at the Fresnel core.' };
 if (audio) audio.playClick(false);
 return true;
}
