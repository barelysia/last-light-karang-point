// Explicit NPC memory system for Pak Darma and multi-stage evolving hotspot lore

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

export function getPakDarmaDialogue(state) {
  const mem = state.npcMemory;
  mem.talkedToDarma += 1;

  if (state.beaconLit) {
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: BEACON RELIT',
      text: 'Look at that golden sweep across the foam, Bram. SS Merdeka is turning clear of the reef. Karang Point stands.',
    };
  }

  if (state.wastedMatches > 0 && !mem.scoldedWastedMatch) {
    mem.scoldedWastedMatch = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: WASTED MATCH',
      text: 'I saw the dead spark from down here, Bram! Do not burn another brass match until a dry spare wick and fresh oil sit in the Fresnel cup.',
    };
  }

  if (state.radioChoice && !mem.acknowledgedRadioChoice) {
    mem.acknowledgedRadioChoice = true;
    if (state.radioChoice === 'slow') {
      return {
        speaker: 'PAK DARMA',
        accent: '#f0b85b',
        memoryTag: 'REMEMBERS: RADIO — HALF-AHEAD',
        text: 'Smart order on Channel 16. Slowing SS Merdeka bought us vital cable lengths — now get up to the Lantern Room and strike the beacon!',
      };
    }
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: RADIO — HOLD COURSE',
      text: 'Bold call telling her to hold course in a monsoon squall! You have nerves of iron, Bram — climb the tower before she eats the reef!',
    };
  }

  if (state.radioAlert && !state.radioChoice) {
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: CH. 16 CALLING',
      text: 'Hear the Harbour Radio crackling inside the shed? Captain Idris on SS Merdeka needs our heading order before she hits 500 metres.',
    };
  }

  if (state.hasWick && state.oilFilled && !mem.praisedOilPrep) {
    mem.praisedOilPrep = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: WICK & OIL READY',
      text: 'Waxed spare wick in your coat and a full brass oil can — you work fast, Bram. Head through the Lighthouse Door and relight the Fresnel lens.',
    };
  }

  if (state.readLogbook && !state.hasWick) {
    mem.mentionedWickLocation = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: LOGBOOK READ',
      text: 'You read my storm entry, good. Yes — I stowed the waxed spare wick under the old rowboat bow bench when my knee gave out on the steps.',
    };
  }

  if (state.oilFilled && !state.hasWick) {
    mem.mentionedLogbook = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'REMEMBERS: OIL CAN FILLED',
      text: 'Good thinking filling the oil can first, Bram, but the main burner wick is charred to ash. Check the Keeper\'s Logbook — I wrote where the spare sits.',
    };
  }

  if (mem.talkedToDarma === 1) {
    mem.mentionedLogbook = true;
    return {
      speaker: 'PAK DARMA',
      accent: '#f0b85b',
      memoryTag: 'MEMORY: WATCH HANDOFF',
      text: 'My knee buckled on the wet iron stairs, Bram. The Fresnel wick burnt dry at dusk — read my Logbook by the shed, fill your oil can, and save SS Merdeka.',
    };
  }

  mem.mentionedWickLocation = true;
  return {
    speaker: 'PAK DARMA',
    accent: '#f0b85b',
    memoryTag: 'REMEMBERS: REPEATED CHECK-IN',
    text: 'Do not linger by an old keeper\'s bench, Bram. Check the Logbook or the rowboat bow locker for the spare wick, top off your oil can, and climb.',
  };
}

export function getHotspotInspectLine(hotspotId, state) {
  const counts = state.npcMemory.inspectedHotspots;
  counts[hotspotId] = (counts[hotspotId] || 0) + 1;
  const n = counts[hotspotId];

  switch (hotspotId) {
    case 'logbook':
      if (n === 1) {
        return {
          speaker: "KEEPER'S LOGBOOK",
          accent: '#e6d3a7',
          memoryTag: 'CLUE DISCOVERED',
          text: 'Entry 20:45 — "Main Fresnel wick charred through. Sealed spare wick tucked beneath the Old Rowboat bow seat. Refill brass can at the red fuel drum."',
        };
      }
      return {
        speaker: "KEEPER'S LOGBOOK",
        accent: '#e6d3a7',
        memoryTag: 'LOGBOOK RE-READ',
        text: 'Margin note in Pak Darma\'s shaky hand: "SS Merdeka drafts 7 metres. If she closes under 600 m before the lens turns, hail her on Harbour Radio Ch. 16."',
      };

    case 'rowboat':
      if (!state.readLogbook && !state.npcMemory.mentionedWickLocation) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: n > 1 ? 'RE-EXAMINED ROWBOAT' : 'CLIFF DOCK',
          text: n === 1
            ? 'A weathered teak rowboat lashed tight to the jetty. Rain pools along the floorboards — there must be a reason Pak Darma checked it before dusk.'
            : 'The bow locker lid is jammed with salt crust. The Keeper\'s Logbook or Pak Darma would tell me if spare parts were stowed in here.',
        };
      }
      if (!state.hasWick) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'ITEM RECOVERED',
          text: 'Under the bow seat — a waxed canvas cylinder! Inside lies a bone-dry braided Spare Wick for the Fresnel burner.',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'ROWBOAT CLEARED',
        text: 'Only coiled hemp rope and bail-water remain in the rowboat. Kopi watches the storm swell from the piling beside it.',
      };

    case 'oil_drum':
      if (!state.oilFilled) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'FUEL PREPARED',
          text: 'I work the brass hand-pump until golden kerosene brims inside my Oil Can. Heavy in the hand, ready for the Lantern Room.',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'OIL DRUM CHECKED',
        text: 'The red kerosene drum still holds half a season of fuel, smelling sharp through the sea spray. My brass Oil Can is already full.',
      };

    case 'cat':
      state.npcMemory.pettedKopi = true;
      if (state.beaconLit) {
        return {
          speaker: 'KOPI THE DOCK CAT',
          accent: '#e9b078',
          memoryTag: 'REMEMBERS: FRIENDLY KEEPER',
          text: 'Kopi blinks slowly in the warm golden sweep of the lighthouse and settles onto a dry coil of mooring rope.',
        };
      }
      return {
        speaker: 'KOPI THE DOCK CAT',
        accent: '#e9b078',
        memoryTag: n === 1 ? 'DOCK COMPANION' : 'REMEMBERS: PETTED',
        text: n === 1
          ? 'Kopi arches against my oilskin boot and lets out a brisk chirp toward the rowboat bow — even the harbour cat knows where Darma hid the spare wick.'
          : 'Kopi shakes rain from his ears and glares out at the approaching cargo freighter as if daring the reef to try.',
      };

    case 'radio_shed':
      if (state.radioChoice === 'slow') {
        return {
          speaker: 'HARBOUR RADIO · CH.16',
          accent: '#ff8a5b',
          memoryTag: 'ORDER SENT: HALF-AHEAD',
          text: '"Copy Karang Point, engine telegraph at Half-Ahead. Watching for your Fresnel beam through the squall — Captain Idris, SS Merdeka."',
        };
      }
      if (state.radioChoice === 'hold') {
        return {
          speaker: 'HARBOUR RADIO · CH.16',
          accent: '#ff8a5b',
          memoryTag: 'ORDER SENT: HOLD COURSE',
          text: '"Holding present heading on your mark, Karang Point. Give us light before the outer teeth — Captain Idris, SS Merdeka."',
        };
      }
      return {
        speaker: 'HARBOUR RADIO · CH.16',
        accent: '#ff8a5b',
        memoryTag: 'VHF STAND-BY',
        text: 'Static hisses across Marine Channel 16. SS Merdeka is still beyond clear harbour hailing range — she will raise us as she nears 600 metres.',
      };

    case 'barometer':
      state.npcMemory.checkedBarometer = true;
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: 'PRESSURE: 984 hPa',
        text: n === 1
          ? 'The brass needle has plunged to 984 hPa — "SEVERE MONSOON SQUALL". Salt rain hammers the gallery glass in rhythmic sheets.'
          : 'Still dropping past 982 hPa. Every extra minute up here brings taller swells against Karang Point Reef.',
      };

    case 'storm_window':
      state.npcMemory.checkedStormWindow = true;
      if (state.beaconLit) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'VESSEL SAFE',
          text: 'Through the streaming panes, SS Merdeka\'s green starboard lamp swings wide toward open water. Her foghorn answers our beam in gratitude.',
        };
      }
      return {
        speaker: 'KEEPER BRAM',
        accent: '#f6d55c',
        memoryTag: `SHIP RANGE: ${Math.max(0, Math.round(state.shipDistance))}M`,
        text: `SS Merdeka lies ${Math.max(0, Math.round(state.shipDistance))} metres off Karang Reef. Her bow searchlight cuts blind through the squall — she cannot see the rocks without our beacon.`,
      };

    case 'fresnel_lamp':
      if (state.beaconLit) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'BEACON ACTIVE',
          text: 'The brass clockwork turns the prism rings smoothly, throwing a warm volumetric blade of gold across the monsoon dark.',
        };
      }
      if (!state.wickInstalled && !state.oilPoured) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'BURNER DIAGNOSIS',
          text: 'The Fresnel core is cold: the old cotton wick is charred stiff and the brass oil cup is bone dry. Install a Spare Wick, pour Oil, then strike Brass Matches.',
        };
      }
      if (state.wickInstalled && !state.oilPoured) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'WICK FITTED',
          text: 'The fresh Spare Wick sits snug in the brass collar. Next, use a full Oil Can on the Fresnel burner before striking a match.',
        };
      }
      if (!state.wickInstalled && state.oilPoured) {
        return {
          speaker: 'KEEPER BRAM',
          accent: '#f6d55c',
          memoryTag: 'OIL POURED',
          text: 'Golden kerosene fills the brass reservoir, but the charred old wick will never draw flame. Fit the dry Spare Wick from the rowboat first.',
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
        text: 'Salt wind whips across the headland. Every minute counts while SS Merdeka closes on the reef.',
      };
  }
}
