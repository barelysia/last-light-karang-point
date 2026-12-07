// 5-step story puzzle state machine, 3 rooms, Tide Chart + VHF calibration, and storm tension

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
      text: 'Bram! My knee buckled on the wet steps and the Fresnel wick burnt dry. Check my Logbook, fill your oil can, and hail SS Merdeka from the Radio Room!',
    },
    actionToast: null,
    flashAlpha: 0,
    beaconGlow: 0,
    player: { x: 684, y: 492, targetX: 684, targetY: 492, facing: 1, walking: false, walkCycle: 0, stepTimer: 0, pendingAction: null },
  };
}

export function getCompletedTasksCount(s) {
  return (s.readLogbook ? 1 : 0) + (s.hasWick || s.wickInstalled ? 1 : 0) + (s.oilFilled || s.oilPoured ? 1 : 0) + (s.radioChoice ? 1 : 0) + (s.beaconLit ? 1 : 0);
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

  if (!s.radioAlert && !s.radioChoice && s.shipDistance <= 680 && s.shipDistance > 0) {
    s.radioAlert = true;
    s.actionToast = { text: 'CH. 16 HAIL — ENTER RADIO & CHART ROOM!', timer: 4.2, color: '#ff9666' };
    if (audio) { audio.playFoghorn(); audio.playRadioCrackle(); }
  }

  if (s.shipDistance <= 0 && !s.beaconLit) {
    s.ending = computeEndingReport(s, false);
    s.score = s.ending.totalScore;
    s.radioModalOpen = false;
    s.impactProgress = 0.01;
    s.impactShake = 1.0;
    s.flashAlpha = 0.78;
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
    memoryTag: 'ORDER LOCKED · 4/5',
    text: slow
      ? '"Copy Karang Point! Ringing Half-Ahead on bearing 245° WSW — that buys you time on the lighthouse stairs. Bring us that Fresnel beam!"'
      : '"Holding course at full headway on 245° WSW! Light the tower fast, keeper — we are committed to the channel!"',
  };
  s.actionToast = {
    text: slow ? 'SS MERDEKA SLOWED — APPROACH RATE HALVED' : 'SS MERDEKA HOLDING FULL COURSE — HIGH TEMPO',
    timer: 3.8,
    color: slow ? '#7ee0a0' : '#ffae5c',
  };
  if (audio) { audio.playRadioCrackle(); audio.playFoghorn(); }
  advanceStormTime(s, 25, 4, audio);
}

export function executeHotspotInteraction(s, hotspotId, selectedItem, audio) {
  if (s.ending) return;
  if (selectedItem && handleItemOnHotspot(s, hotspotId, selectedItem, audio)) return;

  switch (hotspotId) {
    case 'pak_darma':
      s.dialogue = getPakDarmaDialogue(s);
      if (s.npcMemory.talkedToDarma === 1) s.score += 90;
      if (audio) audio.playClick(true);
      advanceStormTime(s, s.npcMemory.talkedToDarma === 1 ? 35 : 20, 3, audio);
      return;

    case 'logbook': {
      const first = !s.readLogbook;
      s.readLogbook = true;
      s.npcMemory.readLogbookCount += 1;
      s.dialogue = getHotspotInspectLine('logbook', s);
      if (first) { s.score += 70; s.actionToast = { text: 'CLUE LOGGED: SPARE WICK IN ROWBOAT BOW', timer: 3.6, color: '#f3cb74' }; }
      if (audio) audio.playPaper();
      advanceStormTime(s, first ? 80 : 20, first ? 7 : 3, audio);
      return;
    }

    case 'rowboat': {
      const knows = s.readLogbook || s.npcMemory.mentionedWickLocation;
      if (knows && !s.hasWick && !s.wickInstalled) {
        s.hasWick = true; s.score += 120;
        s.dialogue = getHotspotInspectLine('rowboat', s);
        s.actionToast = { text: 'ACQUIRED: WAX-SEALED SPARE WICK', timer: 3.6, color: '#f3cb74' };
        if (audio) audio.playClick(true);
        advanceStormTime(s, 80, 8, audio);
      } else {
        s.dialogue = getHotspotInspectLine('rowboat', s);
        if (audio) audio.playClick(false);
        advanceStormTime(s, 25, 3, audio);
      }
      return;
    }

    case 'oil_drum':
      if (!s.oilFilled && !s.oilPoured) {
        s.oilFilled = true; s.score += 120;
        s.dialogue = getHotspotInspectLine('oil_drum', s);
        s.actionToast = { text: 'OIL CAN FILLED WITH GOLDEN KEROSENE', timer: 3.6, color: '#f5be54' };
        if (audio) audio.playOilPour();
        advanceStormTime(s, 80, 8, audio);
      } else {
        s.dialogue = getHotspotInspectLine('oil_drum', s);
        if (audio) audio.playClick(false);
        advanceStormTime(s, 20, 2, audio);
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
      s.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'HARBOUR RADIO & CHART ROOM',
        text: 'Warm mahogany and glowing vacuum tubes. The Reef Tide Chart hangs beside the Ch. 16 radio desk — and SS Merdeka\'s bow light cuts the window outside.',
      };
      if (audio) audio.playFootstep('stone');
      advanceStormTime(s, 25, 3, audio);
      return;

    case 'shack_door':
      s.radioModalOpen = false;
      warpPlayer(s, 'cliff', 706, 500, 1);
      s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'CLIFF & DOCK', text: 'Back out into the coastal squall. Pak Darma watches from the porch bench as waves hammer Karang Point.' };
      if (audio) audio.playFootstep('stone');
      advanceStormTime(s, 20, 2, audio);
      return;

    case 'tide_chart': {
      const first = !s.chartStudied;
      s.chartStudied = true;
      s.dialogue = getHotspotInspectLine('tide_chart', s);
      if (first) { s.score += 80; s.actionToast = { text: 'CHART READ: 245° WSW · TUNE VHF TO 156.8 MHz', timer: 3.8, color: '#f3cb74' }; }
      if (audio) audio.playPaper();
      advanceStormTime(s, first ? 30 : 15, first ? 4 : 2, audio);
      return;
    }

    case 'vhf_radio': {
      if (s.radioChoice) { s.dialogue = getHotspotInspectLine('vhf_radio', s); if (audio) audio.playRadioCrackle(); return; }
      if (!s.chartStudied) { s.dialogue = getHotspotInspectLine('vhf_radio', s); if (audio) audio.playRadioCrackle(); advanceStormTime(s, 20, 2, audio); return; }
      s.radioTuned = true;
      s.radioModalOpen = true;
      const dist = Math.max(0, Math.round(s.shipDistance));
      s.dialogue = {
        speaker: 'CAPTAIN IDRIS · CH.16',
        accent: '#ff9666',
        memoryTag: `156.8 MHz LOCKED · ${dist}M`,
        text: `"Karang Point, your 156.8 MHz carrier just broke the static! We read ${dist} metres off Karang Reef — awaiting your heading order on 245° WSW!"`,
      };
      if (audio) { audio.playRadioCrackle(); audio.playFoghorn(); }
      return;
    }

    case 'lighthouse_door':
      warpPlayer(s, 'lantern', 340, 508, 1);
      s.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'LANTERN ROOM GALLERY',
        text: 'Salt rain lashes the curved gallery glass. The cold crystal Fresnel prisms tower overhead while SS Merdeka\'s bow lamp nears Karang Reef.',
      };
      if (audio) audio.playFootstep('metal');
      advanceStormTime(s, 40, 4, audio);
      return;

    case 'stairs_down':
      warpPlayer(s, 'cliff', 970, 502, -1);
      s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'CLIFF & DOCK', text: 'Back on the rain-slick basalt stones of Karang Point.' };
      if (audio) audio.playFootstep('stone');
      advanceStormTime(s, 30, 3, audio);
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
      s.dialogue = getHotspotInspectLine(hotspotId, s);
      if (audio) audio.playFoghorn();
      advanceStormTime(s, 15, 2, audio);
      return;

    case 'fresnel_lamp':
      s.dialogue = getHotspotInspectLine('fresnel_lamp', s);
      if (audio) audio.playClick(false);
      advanceStormTime(s, 15, 2, audio);
      return;

    default: return;
  }
}

function handleItemOnHotspot(s, hotspotId, itemId, audio) {
  if (hotspotId === 'oil_drum' && itemId === 'oil_can') {
    s.selectedItem = null;
    if (!s.oilFilled && !s.oilPoured) {
      s.oilFilled = true; s.score += 120;
      s.dialogue = getHotspotInspectLine('oil_drum', s);
      s.actionToast = { text: 'OIL CAN FILLED WITH GOLDEN KEROSENE', timer: 3.6, color: '#f5be54' };
      if (audio) audio.playOilPour();
      advanceStormTime(s, 80, 8, audio);
    } else {
      s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'OIL CAN FULL', text: 'My brass Oil Can is already topped to the brim. Carry it up to the Fresnel Lamp Core.' };
      if (audio) audio.playClick(false);
    }
    return true;
  }

  if (hotspotId === 'fresnel_lamp') {
    s.selectedItem = null;
    if (itemId === 'spare_wick') {
      if (s.wickInstalled) return true;
      s.wickInstalled = true; s.hasWick = false; s.score += 140;
      s.actionToast = { text: 'SPARE WICK INSTALLED IN FRESNEL BURNER', timer: 3.6, color: '#f5cb6e' };
      s.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'BURNER STEP 1/3',
        text: s.oilPoured ? 'Fresh Spare Wick threaded cleanly into the kerosene-soaked cup! Strike Brass Matches now to light the beacon!' : 'I peel out the charred stub and thread the waxed Spare Wick into the brass collar. Next: pour kerosene from my Full Oil Can.',
      };
      if (audio) audio.playClick(true);
      advanceStormTime(s, 60, 5, audio);
      return true;
    }

    if (itemId === 'oil_can') {
      if (!s.oilFilled) {
        s.dialogue = { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'OIL CAN EMPTY', text: 'Only fumes inside the Oil Can. Go down to Cliff & Dock and pump kerosene from the red Oil Drum first.' };
        if (audio) audio.playClick(false);
        return true;
      }
      if (s.oilPoured) return true;
      s.oilPoured = true; s.oilFilled = false; s.score += 140;
      s.actionToast = { text: 'KEROSENE POURED INTO FRESNEL RESERVOIR', timer: 3.6, color: '#f5be54' };
      s.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'RESERVOIR PRIMED',
        text: s.wickInstalled ? 'Golden kerosene saturates the fresh wick! Everything is primed — strike your Brass Matches on the Fresnel Lamp!' : 'Golden kerosene fills the brass basin. Now fit the waxed Spare Wick from the rowboat before striking a match.',
      };
      if (audio) audio.playOilPour();
      advanceStormTime(s, 60, 5, audio);
      return true;
    }

    if (itemId === 'matches') {
      if (s.beaconLit) return true;
      if (!s.wickInstalled || !s.oilPoured) {
        if (s.matchesLeft > 1) {
          s.matchesLeft -= 1; s.wastedMatches += 1;
          s.dialogue = {
            speaker: 'KEEPER BRAM',
            accent: '#ff9666',
            memoryTag: `MATCH WASTED (${s.matchesLeft} LEFT)`,
            text: !s.wickInstalled ? 'The match sputters out against the charred stub! Fit the dry Spare Wick first — Pak Darma will remember I wasted a match.' : 'Dry cotton refuses to hold a flame! Pour kerosene from your Full Oil Can before striking again.',
          };
          if (audio) audio.playMatchStrike(false);
          advanceStormTime(s, 50, 4, audio);
        } else {
          s.dialogue = { speaker: 'KEEPER BRAM', accent: '#ff9666', memoryTag: 'LAST MATCH PROTECTED', text: 'Only one brass match left — I will not strike it until both the Spare Wick and kerosene oil are seated in the burner.' };
          if (audio) audio.playClick(false);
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
  s.dialogue = hotspotId === 'pak_darma'
    ? {
        speaker: 'PAK DARMA',
        accent: '#f0b85b',
        memoryTag: 'REMEMBERS: ITEM SHOWN',
        text: itemId === 'spare_wick' ? 'That is the waxed wick I hid in the rowboat! Take it upstairs to the Fresnel core.' : itemId === 'oil_can' ? (s.oilFilled ? 'Full kerosene — pour it into the Fresnel basin upstairs!' : 'Hollow tin, Bram! Pump kerosene from the red fuel drum beside the jetty.') : 'Keep those brass matches dry until both the spare wick and oil sit inside the Fresnel burner!',
      }
    : { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'STORY CHECK', text: 'That does not belong there — fuel at the red drum, tide bearing inside the Radio Room, and wick + oil + match at the Fresnel core.' };
  if (audio) audio.playClick(false);
  return true;
}
