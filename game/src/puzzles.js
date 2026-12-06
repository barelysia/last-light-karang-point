// Story-driven puzzle state machine, storm clock, ship distance, and Harbour Radio decision

import { createNpcMemory, getHotspotInspectLine, getPakDarmaDialogue } from './dialogue-memory.js';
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
    wickInstalled: false,
    oilPoured: false,
    beaconLit: false,

    matchesLeft: 3,
    wastedMatches: 0,

    radioAlert: false,
    radioModalOpen: false,
    radioChoice: null, // 'slow' | 'hold' | null

    selectedItem: null, // 'oil_can' | 'matches' | 'spare_wick' | null
    ending: null,

    npcMemory: createNpcMemory(),
    dialogue: {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'WATCH HANDOFF · 21:00',
      text: 'Bram! My knee gave out on the wet steps and the Fresnel wick burnt dry. Check my Logbook, fill your oil can, and bring Karang Point back to life!',
    },

    actionToast: null,
    flashAlpha: 0,
    beaconGlow: 0,
    player: {
      x: 684,
      y: 492,
      targetX: 684,
      targetY: 492,
      facing: 1,
      walking: false,
      walkCycle: 0,
      stepTimer: 0,
      pendingAction: null,
    },
  };
}

export function getCompletedTasksCount(state) {
  let count = 0;
  if (state.readLogbook) count += 1;
  if (state.hasWick || state.wickInstalled) count += 1;
  if (state.oilFilled || state.oilPoured) count += 1;
  if (state.beaconLit) count += 1;
  return count;
}

export function getStormClockText(state) {
  const totalMin = state.stormMinutes;
  const hour = 21 + Math.floor(totalMin / 60);
  const minute = totalMin % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function getStormIntensity(state) {
  if (state.beaconLit) return 0.48;
  const distFactor = 1 - Math.max(0, Math.min(900, state.shipDistance)) / 900;
  return Math.max(0.22, Math.min(1, 0.24 + distFactor * 0.76));
}

export function advanceStormTime(state, baseMeters, minutesSpent, audio) {
  if (state.ending) return;
  let multiplier = 1;
  if (state.radioChoice === 'slow') multiplier = 0.5;
  if (state.radioChoice === 'hold') multiplier = 1.1;

  const deltaMeters = Math.round(baseMeters * multiplier);
  state.shipDistance = Math.max(0, state.shipDistance - deltaMeters);
  state.stormMinutes += minutesSpent;

  if (audio) {
    audio.setStormIntensity(getStormIntensity(state));
  }

  if (!state.radioAlert && !state.radioChoice && state.shipDistance <= 650 && state.shipDistance > 0) {
    state.radioAlert = true;
    state.actionToast = { text: 'CH. 16 INCOMING — SS MERDEKA HAILING RADIO SHED!', timer: 4.5, color: '#ff9666' };
    if (audio) {
      audio.playFoghorn();
      audio.playRadioCrackle();
    }
  }

  if (state.shipDistance <= 0 && !state.beaconLit) {
    state.ending = computeEndingReport(state, false);
    state.score = state.ending.totalScore;
    state.radioModalOpen = false;
    state.impactProgress = 0.01;
    state.impactShake = 1.0;
    state.flashAlpha = 0.78;
    state.dialogue = {
      speaker: 'HARBOUR RADIO · CH.16',
      accent: '#e85d5d',
      memoryTag: 'MAYDAY — REEF IMPACT',
      text: 'Steel tears against Karang Reef! A red distress flare arcs into the squall as smoke pours from SS Merdeka — hit Play Again to run a sharper watch.',
    };
    if (audio) audio.playReefCrash();
  }
}

export function applyRadioDecision(state, choice, audio) {
  if (state.ending || state.radioChoice) return;
  state.radioChoice = choice;
  state.radioModalOpen = false;
  state.radioAlert = false;

  if (choice === 'slow') {
    state.score += 240;
    state.dialogue = {
      speaker: 'HARBOUR RADIO · CH.16',
      accent: '#78d59b',
      memoryTag: 'ORDER: SLOW TO HALF-AHEAD',
      text: '"Copy Karang Point! Ringing Half-Ahead now — that buys you time on the stairs. Give us a steady Fresnel beam, keeper!"',
    };
    state.actionToast = { text: 'SS MERDEKA SLOWED — APPROACH RATE HALVED', timer: 3.8, color: '#7ee0a0' };
  } else {
    state.score += 160;
    state.dialogue = {
      speaker: 'HARBOUR RADIO · CH.16',
      accent: '#ffae5c',
      memoryTag: 'ORDER: HOLD COURSE',
      text: '"Understood, Karang Point — holding speed on the outer buoy line! Light that lantern fast, we are committed!"',
    };
    state.actionToast = { text: 'SS MERDEKA HOLDING FULL COURSE — HIGH TEMPO', timer: 3.8, color: '#ffae5c' };
  }

  if (audio) {
    audio.playRadioCrackle();
    audio.playFoghorn();
  }
  advanceStormTime(state, 30, 4, audio);
}

export function executeHotspotInteraction(state, hotspotId, selectedItem, audio) {
  if (state.ending) return;

  // Handle item-use interactions first
  if (selectedItem) {
    const handled = handleItemOnHotspot(state, hotspotId, selectedItem, audio);
    if (handled) return;
  }

  switch (hotspotId) {
    case 'pak_darma': {
      state.dialogue = getPakDarmaDialogue(state);
      if (state.npcMemory.talkedToDarma === 1) {
        state.score += 90;
      }
      if (audio) audio.playClick(true);
      advanceStormTime(state, state.npcMemory.talkedToDarma === 1 ? 45 : 25, 4, audio);
      return;
    }

    case 'logbook': {
      const firstRead = !state.readLogbook;
      state.readLogbook = true;
      state.npcMemory.readLogbookCount += 1;
      state.dialogue = getHotspotInspectLine('logbook', state);
      if (firstRead) {
        state.score += 70;
        state.actionToast = { text: 'CLUE LOGGED: SPARE WICK IN ROWBOAT BOW', timer: 3.6, color: '#f3cb74' };
      }
      if (audio) audio.playPaper();
      advanceStormTime(state, firstRead ? 100 : 25, firstRead ? 8 : 3, audio);
      return;
    }

    case 'rowboat': {
      const knowsLocation = state.readLogbook || state.npcMemory.mentionedWickLocation;
      if (knowsLocation && !state.hasWick && !state.wickInstalled) {
        state.hasWick = true;
        state.score += 120;
        state.dialogue = getHotspotInspectLine('rowboat', state);
        state.actionToast = { text: 'ACQUIRED: WAX-SEALED SPARE WICK', timer: 3.6, color: '#f3cb74' };
        if (audio) audio.playClick(true);
        advanceStormTime(state, 100, 9, audio);
      } else {
        state.dialogue = getHotspotInspectLine('rowboat', state);
        if (audio) audio.playClick(false);
        advanceStormTime(state, 30, 4, audio);
      }
      return;
    }

    case 'oil_drum': {
      if (!state.oilFilled && !state.oilPoured) {
        state.oilFilled = true;
        state.score += 120;
        state.dialogue = getHotspotInspectLine('oil_drum', state);
        state.actionToast = { text: 'OIL CAN FILLED WITH KEROSENE', timer: 3.6, color: '#f5be54' };
        if (audio) audio.playOilPour();
        advanceStormTime(state, 100, 9, audio);
      } else {
        state.dialogue = getHotspotInspectLine('oil_drum', state);
        if (audio) audio.playClick(false);
        advanceStormTime(state, 20, 3, audio);
      }
      return;
    }

    case 'cat': {
      const firstPet = !state.npcMemory.pettedKopi;
      state.dialogue = getHotspotInspectLine('cat', state);
      if (firstPet) state.score += 40;
      if (audio) audio.playCatPurr();
      advanceStormTime(state, 20, 2, audio);
      return;
    }

    case 'radio_shed': {
      if (state.radioAlert && !state.radioChoice) {
        state.radioModalOpen = true;
        const liveDist = Math.max(0, Math.round(state.shipDistance));
        state.dialogue = {
          speaker: 'HARBOUR RADIO · CH.16',
          accent: '#ff8a5b',
          memoryTag: `LIVE HAIL · ${liveDist}M`,
          text: `"Karang Point Lighthouse, this is SS Merdeka at ${liveDist} metres! Visibility zero in squall — do we cut speed to Half-Ahead or hold our reef line?"`,
        };
        if (audio) audio.playRadioCrackle();
        return;
      }
      state.dialogue = getHotspotInspectLine('radio_shed', state);
      if (audio) audio.playRadioCrackle();
      advanceStormTime(state, 25, 3, audio);
      return;
    }

    case 'lighthouse_door': {
      state.scene = 'lantern';
      state.player.x = 340;
      state.player.y = 508;
      state.player.targetX = 340;
      state.player.targetY = 508;
      state.player.facing = 1;
      state.player.walking = false;
      state.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'LANTERN ROOM GALLERY',
        text: 'Wind howls against the curved gallery glass. The cold Fresnel prisms wait in the centre — SS Merdeka\'s bow light cuts the dark outside.',
      };
      if (audio) audio.playFootstep('metal');
      advanceStormTime(state, 50, 5, audio);
      return;
    }

    case 'stairs_down': {
      state.scene = 'cliff';
      state.player.x = 970;
      state.player.y = 502;
      state.player.targetX = 970;
      state.player.targetY = 502;
      state.player.facing = -1;
      state.player.walking = false;
      state.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'CLIFF & DOCK',
        text: 'Back on the rain-slick stones of Karang Point. Pak Darma watches from the radio porch.',
      };
      if (audio) audio.playFootstep('stone');
      advanceStormTime(state, 40, 4, audio);
      return;
    }

    case 'barometer': {
      const firstCheck = !state.npcMemory.checkedBarometer;
      state.dialogue = getHotspotInspectLine('barometer', state);
      if (firstCheck) state.score += 30;
      if (audio) audio.playClick(false);
      advanceStormTime(state, 20, 2, audio);
      return;
    }

    case 'storm_window': {
      state.dialogue = getHotspotInspectLine('storm_window', state);
      if (audio) audio.playFoghorn();
      advanceStormTime(state, 20, 2, audio);
      return;
    }

    case 'fresnel_lamp': {
      // Smart click convenience: if carrying spare wick or full oil, still explain clearly or assist
      state.dialogue = getHotspotInspectLine('fresnel_lamp', state);
      if (audio) audio.playClick(false);
      advanceStormTime(state, 20, 2, audio);
      return;
    }

    default:
      return;
  }
}

function handleItemOnHotspot(state, hotspotId, itemId, audio) {
  if (hotspotId === 'oil_drum' && itemId === 'oil_can') {
    state.selectedItem = null;
    if (!state.oilFilled && !state.oilPoured) {
      state.oilFilled = true;
      state.score += 120;
      state.dialogue = getHotspotInspectLine('oil_drum', state);
      state.actionToast = { text: 'OIL CAN FILLED WITH KEROSENE', timer: 3.6, color: '#f5be54' };
      if (audio) audio.playOilPour();
      advanceStormTime(state, 100, 9, audio);
    } else {
      state.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'OIL CAN FULL',
        text: 'My brass Oil Can is already topped to the brim. Carry it up to the Fresnel Lamp Core.',
      };
      if (audio) audio.playClick(false);
    }
    return true;
  }

  if (hotspotId === 'fresnel_lamp') {
    if (itemId === 'spare_wick') {
      state.selectedItem = null;
      if (state.wickInstalled) {
        state.dialogue = {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'WICK FITTED',
          text: 'The dry spare wick is already clamped firmly in the burner collar.',
        };
        return true;
      }
      state.wickInstalled = true;
      state.hasWick = false;
      state.score += 140;
      state.actionToast = { text: 'SPARE WICK INSTALLED IN FRESNEL BURNER', timer: 3.6, color: '#f5cb6e' };
      state.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'STEP 1 OF 3 COMPLETE',
        text: state.oilPoured
          ? 'Fresh Spare Wick threaded cleanly into the kerosene-soaked cup! Now strike Brass Matches to light the beacon!'
          : 'I peel out the charred stub and thread the fresh Spare Wick into the brass collar. Next: pour kerosene from my Oil Can.',
      };
      if (audio) audio.playClick(true);
      advanceStormTime(state, 80, 6, audio);
      return true;
    }

    if (itemId === 'oil_can') {
      state.selectedItem = null;
      if (!state.oilFilled) {
        state.dialogue = {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'OIL CAN EMPTY',
          text: 'Only fumes inside the Oil Can. I need to go down to the Cliff & Dock and fill it at the red Oil Drum first.',
        };
        if (audio) audio.playClick(false);
        return true;
      }
      if (state.oilPoured) {
        state.dialogue = {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'RESERVOIR FULL',
          text: 'The Fresnel oil reservoir is already brimming with kerosene.',
        };
        return true;
      }
      state.oilPoured = true;
      state.oilFilled = false;
      state.score += 140;
      state.actionToast = { text: 'KEROSENE POURED INTO FRESNEL RESERVOIR', timer: 3.6, color: '#f5be54' };
      state.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'RESERVOIR PRIMED',
        text: state.wickInstalled
          ? 'Golden kerosene saturates the fresh wick! Everything is primed — strike the Brass Matches on the Fresnel Lamp!'
          : 'Golden kerosene fills the brass basin. Now I still need the wax-sealed Spare Wick before a flame will hold.',
      };
      if (audio) audio.playOilPour();
      advanceStormTime(state, 80, 6, audio);
      return true;
    }

    if (itemId === 'matches') {
      state.selectedItem = null;
      if (state.beaconLit) {
        state.dialogue = {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'BEACON ALREADY LIT',
          text: 'The Fresnel heart is already blazing gold across the strait.',
        };
        return true;
      }

      if (!state.wickInstalled || !state.oilPoured) {
        if (state.matchesLeft > 1) {
          state.matchesLeft -= 1;
          state.wastedMatches += 1;
          state.dialogue = {
            speaker: 'KEEPER BRAM',
            accent: '#ff9666',
            memoryTag: `MATCH WASTED (${state.matchesLeft} LEFT)`,
            text: !state.wickInstalled
              ? 'The match flares and dies against the charred stub! I need the dry Spare Wick fitted first — Pak Darma will have words about wasting matches.'
              : 'The flame sputters on dry cotton! I must pour kerosene from the full Oil Can before striking again.',
          };
          if (audio) audio.playMatchStrike(false);
          advanceStormTime(state, 60, 5, audio);
        } else {
          state.dialogue = {
            speaker: 'KEEPER BRAM',
            accent: '#ff9666',
            memoryTag: 'LAST MATCH PROTECTED',
            text: 'Only one dry match left in the brass box — I refuse to waste it until both the Spare Wick and kerosene oil are in place.',
          };
          if (audio) audio.playClick(false);
        }
        return true;
      }

      // SUCCESS: Light the Fresnel Beacon!
      state.matchesLeft = Math.max(0, state.matchesLeft - 1);
      state.beaconLit = true;
      state.flashAlpha = 0.85;
      state.radioModalOpen = false;
      state.radioAlert = false;
      state.ending = computeEndingReport(state, true);
      state.score = state.ending.totalScore;
      state.dialogue = {
        speaker: 'KEEPER BRAM',
        accent: '#ffe07d',
        memoryTag: 'LAST LIGHT IGNITED',
        text: 'The wick catches with a roar! Prism rings ignite in molten gold — outside the glass, SS Merdeka swings wide of Karang Reef!',
      };
      state.actionToast = { text: 'BEACON RELIT — SS MERDEKA CLEARS KARANG REEF!', timer: 5.5, color: '#ffe07d' };
      if (audio) {
        audio.playMatchStrike(true);
        audio.playFoghorn();
        audio.playVictoryFanfare();
      }
      return true;
    }
  }

  // Contextual humorous/helpful fallback when combining item with non-matching world object
  state.selectedItem = null;
  if (hotspotId === 'pak_darma') {
    state.dialogue = {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'MEMORY: ITEM SHOWN',
      text: itemId === 'spare_wick'
        ? 'That is the exact waxed wick I hid in the rowboat! Carry it straight up to the Fresnel burner, Bram.'
        : itemId === 'oil_can'
          ? (state.oilFilled ? 'Full kerosene — good. Pour it into the Fresnel basin upstairs!' : 'That oil can sounds hollow, Bram. Pump kerosene from the red fuel drum right beside the jetty.')
          : 'Keep those brass matches dry until the fresh wick and oil are both seated in the Fresnel burner!',
    };
    if (audio) audio.playClick(false);
    return true;
  }

  state.dialogue = {
    speaker: 'KEEPER BRAM',
    accent: '#f6d55c',
    memoryTag: 'STORY CHECK',
    text: 'That does not belong there — think like a lighthouse keeper: fuel from the drum, spare wick from the rowboat, ignition at the Fresnel core.',
  };
  if (audio) audio.playClick(false);
  return true;
}
