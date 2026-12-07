// Explicit NPC memory system for Pak Darma, epilogue memory recap, and evolving hotspot lore

export function createNpcMemory() {
  return {
    talkedToDarma: 0,
    mentionedLogbook: false,
    mentionedWickLocation: false,
    praisedOilPrep: false,
    scoldedWastedMatch: false,
    acknowledgedRadioChoice: false,
    readLogbookCount: 0,
    inspectedHotspots: {},
    pettedKopi: false,
    checkedBarometer: false,
    checkedStormWindow: false,
  };
}

export function getPakDarmaEpilogue(state) {
  const radioNote = state.radioChoice === 'slow'
    ? 'cutting SS Merdeka to Half-Ahead on 245° WSW'
    : state.radioChoice === 'hold'
      ? 'holding Captain Idris steady on the reef line'
      : 'racing the storm without harbour radio';
  const kopiNote = state.npcMemory.pettedKopi ? ' Even Kopi has claimed your dry coat.' : '';
  return {
    speaker: 'PAK DARMA',
    accent: '#f2c162',
    memoryTag: 'EPILOGUE · REMEMBERS YOUR WATCH',
    text: `You read my storm log, pulled the waxed wick from the rowboat, and saved her by ${radioNote}. Karang Point is yours tonight, Bram.${kopiNote}`,
  };
}

export function getPakDarmaDialogue(state) {
  const mem = state.npcMemory;
  mem.talkedToDarma += 1;

  if (state.beaconLit) {
    return getPakDarmaEpilogue(state);
  }

  if (state.wastedMatches > 0 && !mem.scoldedWastedMatch) {
    mem.scoldedWastedMatch = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: WASTED MATCH',
      text: 'I saw that cold spark in the dome, Bram! Save your last brass matches until both the waxed spare wick and kerosene oil sit in the Fresnel cup.',
    };
  }

  if (state.radioChoice && !mem.acknowledgedRadioChoice) {
    mem.acknowledgedRadioChoice = true;
    if (state.radioChoice === 'slow') {
      return {
        speaker: 'PAK DARMA',
        accent: '#f0b85b',
        memoryTag: 'REMEMBERS: 245° HALF-AHEAD',
        text: 'I heard Captain Idris answer your Half-Ahead order through the shack wall! That bearing bought you precious metres — climb to the Lantern Room now!',
      };
    }
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: HOLD COURSE CALL',
      text: 'Telling SS Merdeka to hold course on 245° WSW takes iron nerves, Bram! Climb the tower stairs and light that Fresnel core before she eats the reef!',
    };
  }

  if (state.readLogbook && state.hasWick && !state.oilFilled) {
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: LOGBOOK + WICK',
      text: 'You read my storm log and pried the waxed wick from the rowboat bow already — sharp work, Bram! Fill your Oil Can at the red drum, then step inside the Radio Shack.',
    };
  }

  if (state.hasWick && state.oilFilled && !state.radioChoice) {
    mem.praisedOilPrep = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: WICK & OIL READY',
      text: 'Spare wick in your pocket and a full brass oil can — good. Step inside the Radio & Chart Room next, check the Reef Tide Chart, and hail Captain Idris on Ch. 16.',
    };
  }

  if (state.chartStudied && !state.radioChoice) {
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: TIDE CHART READ',
      text: 'You checked the 245° WSW bearing on my wall chart — tune the vacuum-tube VHF radio to 156.8 MHz inside the shack and give SS Merdeka her order.',
    };
  }

  if (state.readLogbook && !state.hasWick) {
    mem.mentionedWickLocation = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: LOGBOOK READ',
      text: 'You read my dusk entry, good. I tucked the waxed spare wick beneath the old rowboat bow bench right before my knee buckled on the wet stairs.',
    };
  }

  if (state.oilFilled && !state.hasWick) {
    mem.mentionedLogbook = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: OIL CAN FILLED',
      text: 'Smart filling your Oil Can early, Bram, but the main burner wick is burnt to ash. Read my Logbook by the shack — I wrote where the spare sits.',
    };
  }

  if (mem.talkedToDarma === 1) {
    mem.mentionedLogbook = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'MEMORY: WATCH HANDOFF',
      text: 'My knee gave out on the wet iron steps, Bram. The Fresnel wick burnt dry at dusk — read my Logbook, fill your oil can, and hail SS Merdeka from the Radio Room.',
    };
  }

  mem.mentionedWickLocation = true;
  return {
    speaker: 'PAK DARMA',
    accent: '#f0b85b',
    memoryTag: 'REMEMBERS: SECOND CHECK-IN',
    text: 'Check the Logbook or the rowboat bow locker for the spare wick, top off your oil can at the red drum, then use the Radio Shack before climbing.',
  };
}

export function getHotspotInspectLine(hotspotId, state) {
  const counts = state.npcMemory.inspectedHotspots;
  counts[hotspotId] = (counts[hotspotId] || 0) + 1;
  const n = counts[hotspotId];

  switch (hotspotId) {
    case 'logbook':
      return n === 1
        ? {
            speaker: "KEEPER'S LOGBOOK",
            accent: '#e6d3a7',
            memoryTag: 'CLUE LOGGED · 1/5',
            text: 'Entry 20:45 — "Main Fresnel wick charred through. Waxed spare wick stowed under Old Rowboat bow seat. Refill oil can at fuel drum; calibrate VHF Ch. 16 via wall Tide Chart."',
          }
        : {
            speaker: "KEEPER'S LOGBOOK",
            accent: '#e6d3a7',
            memoryTag: 'LOGBOOK RE-READ',
            text: 'Pak Darma\'s inked margin note: "SS Merdeka draws 7 metres. Tune the vacuum-tube radio inside the shack using the Reef Tide Chart bearing before climbing the tower."',
          };

    case 'rowboat':
      if (!state.readLogbook && !state.npcMemory.mentionedWickLocation) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: n > 1 ? 'RE-EXAMINED ROWBOAT' : 'CLIFF JETTY',
          text: n === 1
            ? 'A salt-worn teak rowboat lashed tight to the jetty. Rain pools along the ribs — Pak Darma or his Logbook would know if spare gear sits under the bow.'
            : 'The bow locker lid is swollen shut with spray. Better check the Keeper\'s Logbook or ask Pak Darma before prying blindly.',
        };
      }
      if (!state.hasWick) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'ITEM RECOVERED · 2/5',
          text: 'Under the bow bench — a waxed canvas cylinder! Inside lies a bone-dry braided Spare Wick for the Fresnel burner.',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'ROWBOAT CLEARED',
        text: 'Only coiled hemp line and rain remain in the bilge. Kopi keeps watch from the mooring post beside the bow.',
      };

    case 'oil_drum':
      if (!state.oilFilled) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'FUEL PREPARED · 3/5',
          text: 'I crank the brass hand-pump until golden kerosene brims inside my Oil Can. Heavy and ready for the Fresnel reservoir.',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'OIL DRUM CHECKED',
        text: 'The red steel drum still smells sharp of kerosene through the monsoon spray. My brass Oil Can is already brimming full.',
      };

    case 'cat':
      state.npcMemory.pettedKopi = true;
      return {
        speaker: 'KOPI THE DOCK CAT',
        accent: '#e9b078',
        memoryTag: state.beaconLit ? 'REMEMBERS: SAFE HARBOUR' : n === 1 ? 'DOCK COMPANION' : 'REMEMBERS: PETTED',
        text: state.beaconLit
          ? 'Kopi blinks contentedly in the warm golden sweep of the lighthouse and curls onto a dry coil of rope.'
          : n === 1
            ? 'Kopi presses against my yellow oilskin and chirps toward the rowboat bow — even the dock cat knows where Darma stowed the spare wick.'
            : 'Kopi shakes salt rain from his whiskers and glares out at SS Merdeka\'s bow light cutting through the dark.',
      };

    case 'tide_chart':
      return {
        speaker: 'REEF TIDE CHART',
        accent: '#e6d3a7',
        memoryTag: 'BEARING 245° · 156.8 MHz',
        text: n === 1
          ? 'Pinned in red ink across Karang Point: "Ebb tide -1.4m exposes outer reef teeth. Safe channel bearing 245° WSW. Fine-tune VHF Channel 16 to 156.8 MHz to break squall static."'
          : 'The crimson bearing line 245° WSW clears Karang Reef by two cable lengths — exactly the frequency & heading Captain Idris needs on the VHF radio.',
      };

    case 'vhf_radio':
      if (state.radioChoice === 'slow') {
        return {
          speaker: 'CAPTAIN IDRIS · CH.16',
          accent: '#7ee0a0',
          memoryTag: 'ORDER LOCKED: HALF-AHEAD',
          text: '"Telegraph holding Half-Ahead on 245° WSW, Karang Point. Eyes glued to your tower dome — bring that Fresnel light home!"',
        };
      }
      if (state.radioChoice === 'hold') {
        return {
          speaker: 'CAPTAIN IDRIS · CH.16',
          accent: '#ffb164',
          memoryTag: 'ORDER LOCKED: HOLD COURSE',
          text: '"Holding present speed on 245° WSW! Give us a golden beam before the outer teeth, keeper!"',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'DIAL DRIFTING',
        text: 'Heavy monsoon static drowns out SS Merdeka\'s distress call. The brass frequency dial has drifted — study the Reef Tide Chart on the left wall for the exact carrier & bearing.',
      };

    case 'barometer':
      state.npcMemory.checkedBarometer = true;
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'PRESSURE: 984 hPa',
        text: n === 1
          ? 'The brass needle sits pinned at 984 hPa — "SEVERE MONSOON SQUALL". Salt rain hammers the curved gallery glass in rhythmic sheets.'
          : 'Dropping past 982 hPa now. Every extra minute up here sends heavier rollers across Karang Reef.',
      };

    case 'shack_window':
    case 'storm_window':
      state.npcMemory.checkedStormWindow = true;
      return state.beaconLit
        ? {
            speaker: 'KEEPER BRAM',
            accent: '#f6d55c',
            memoryTag: 'VESSEL SAFE',
            text: 'Through the rain-streaked glass, SS Merdeka\'s green starboard lamp swings wide toward open water. Her foghorn answers our beam.',
          }
        : {
            speaker: 'KEEPER BRAM',
            accent: '#f6d55c',
            memoryTag: `SHIP RANGE: ${Math.max(0, Math.round(state.shipDistance))}M`,
            text: `SS Merdeka lies ${Math.max(0, Math.round(state.shipDistance))} metres off Karang Reef. Her bow searchlight cuts blind through the squall — she needs our beacon.`,
          };

    case 'fresnel_lamp':
      if (state.beaconLit) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'BEACON ACTIVE',
          text: 'The brass clockwork turns the prism rings smoothly, pouring a volumetric blade of gold across the monsoon dark.',
        };
      }
      if (!state.wickInstalled && !state.oilPoured) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'BURNER DIAGNOSIS',
          text: 'The Fresnel core is cold: old cotton wick charred stiff, brass oil cup dry. Fit the Spare Wick, pour Oil from your Oil Can, then strike Brass Matches.',
        };
      }
      if (state.wickInstalled && !state.oilPoured) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'WICK FITTED',
          text: 'The fresh Spare Wick sits snug in the brass collar. Next, select your Full Oil Can and pour kerosene into the Fresnel reservoir.',
        };
      }
      if (!state.wickInstalled && state.oilPoured) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'OIL POURED',
          text: 'Golden kerosene brims in the brass basin, but the charred old wick will never draw flame. Fit the waxed Spare Wick first.',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'READY TO IGNITE',
        text: 'Fresh wick soaked in golden kerosene — the Fresnel burner is primed! Select Brass Matches and ignite the Last Light.',
      };

    default:
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'KARANG POINT',
        text: 'Salt wind whips across the headland. Every minute counts while SS Merdeka closes on Karang Reef.',
      };
  }
}
