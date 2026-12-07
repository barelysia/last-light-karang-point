// Explicit NPC memory system for Pak Darma, epilogue memory recap, and 4-room evolving lore
export function createNpcMemory() {
 return {
  talkedToDarma: 0,
  mentionedLogbook: false,
  mentionedWickLocation: false,
  praisedOilPrep: false,
  scoldedWastedMatch: false,
  acknowledgedRadioChoice: false,
  acknowledgedCellarPump: false,
  readLogbookCount: 0,
  inspectedHotspots: {},
  pettedKopi: false,
  checkedBarometer: false,
  checkedStormWindow: false,
 };
}
export function getPakDarmaEpilogue(s) {
 const radioNote = s.radioChoice === 'slow' ? 'slowing SS Merdeka on 245° WSW' : s.radioChoice === 'hold' ? 'holding Captain Idris steady on the reef line' : 'racing the storm solo';
 const cellarNote = s.cellarDrained ? ', drained the Flooded Tide Cellar to 45 PSI,' : ',';
 return {
  speaker: 'PAK DARMA',
  accent: '#f2c162',
  memoryTag: 'EPILOGUE · REMEMBERS YOUR WATCH',
  text: `You read my storm log, recovered the rowboat wick${cellarNote} and saved her by ${radioNote}. Karang Point is yours tonight, Bram.`,
 };
}
export function getPakDarmaDialogue(s) {
 const mem = s.npcMemory;
 mem.talkedToDarma += 1;
 if (s.beaconLit) return getPakDarmaEpilogue(s);
 if (s.wastedMatches > 0 && !mem.scoldedWastedMatch) {
  mem.scoldedWastedMatch = true;
  return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: WASTED MATCH', text: 'I saw that cold spark in the dome, Bram! Save your last matches until the spare wick, kerosene oil, and cellar pressure are ready.' };
 }
 if (s.cellarDrained && !mem.acknowledgedCellarPump) {
  mem.acknowledgedCellarPump = true;
  return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: CELLAR PUMP 45 PSI', text: 'I felt the stone courtyard hum when you fitted the red valve wheel and copper fuse down in the Tide Cellar! Full pressure is feeding the tower — climb and ignite it!' };
 }
 if (s.radioChoice && !mem.acknowledgedRadioChoice) {
  mem.acknowledgedRadioChoice = true;
  return s.radioChoice === 'slow'
   ? { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: 245° HALF-AHEAD', text: 'Smart call slowing Captain Idris on Ch. 16! Check the Flooded Tide Cellar hatch beside the tower so the bilge pump feeds pressure upstairs!' }
   : { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: HOLD COURSE CALL', text: 'Telling SS Merdeka to hold course on 245° WSW takes iron nerves! Drain the Flooded Tide Cellar beside the tower and light that Fresnel core fast!' };
 }
 if (s.readLogbook && s.hasWick && !s.oilFilled) {
  return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: LOGBOOK + WICK', text: 'You read my storm log and pried the waxed wick from the rowboat bow already — sharp work, Bram! Fill your Oil Can at the red drum, then hail Captain Idris.' };
 }
 if (s.hasWick && s.oilFilled && !s.radioChoice) {
  mem.praisedOilPrep = true;
  return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: WICK & OIL READY', text: 'Spare wick and full oil can ready. Step inside the Radio Room to hail SS Merdeka on 156.8 MHz, and check the Tide Cellar pump hatch by the tower.' };
 }
 if (s.readLogbook && !s.hasWick) {
  mem.mentionedWickLocation = true;
  return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: LOGBOOK READ', text: 'You read my dusk entry, good. I stowed the waxed spare wick under the old rowboat bow seat — and a surge flooded the Tide Cellar pump under the tower.' };
 }
 if (mem.talkedToDarma === 1) {
  mem.mentionedLogbook = true;
  return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'MEMORY: WATCH HANDOFF', text: 'My knee buckled on the wet steps, Bram. Read my Logbook, fill your oil can, drain the Flooded Tide Cellar pump, and hail SS Merdeka from the Radio Room!' };
 }
 mem.mentionedWickLocation = true;
 return { speaker: 'PAK DARMA', accent: '#f0b85b', memoryTag: 'REMEMBERS: CHECK-IN', text: 'Check the rowboat bow for the spare wick, fill your oil can, hail Ch. 16 inside the Radio Shack, and restore 45 PSI down in the Tide Cellar.' };
}
export function getHotspotInspectLine(id, s) {
 const counts = s.npcMemory.inspectedHotspots;
 counts[id] = (counts[id] || 0) + 1;
 const n = counts[id];
 switch (id) {
  case 'logbook':
   return n === 1
    ? { speaker: "KEEPER'S LOGBOOK", accent: '#e6d3a7', memoryTag: 'CLUE LOGGED · 1/6', text: 'Entry 20:45 — "Fresnel wick charred. Spare wick under Old Rowboat bow. Refill oil at red drum, tune VHF Ch.16 via Tide Chart, and drain the Flooded Tide Cellar pump."' }
    : { speaker: "KEEPER'S LOGBOOK", accent: '#e6d3a7', memoryTag: 'LOGBOOK RE-READ', text: 'Margin note: "King tide flooded the cellar vault — re-fit the red Valve Wheel and Copper Fuse on the bilge pump to feed 45 PSI up the tower riser."' };
  case 'rowboat':
   if (!s.readLogbook && !s.npcMemory.mentionedWickLocation) {
    return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'CLIFF JETTY', text: 'A weathered teak rowboat lashed to the dock. Pak Darma or his Logbook would know if spare parts sit under the bow.' };
   }
   return !s.hasWick
    ? { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'ITEM RECOVERED · 2/6', text: 'Under the bow bench — a waxed canvas cylinder holding a bone-dry braided Spare Wick for the Fresnel burner!' }
    : { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'ROWBOAT CLEARED', text: 'Only coiled hemp rope and rain remain in the bilge while Kopi watches from the mooring post.' };
  case 'oil_drum':
   return !s.oilFilled
    ? { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'FUEL PREPARED · 3/6', text: 'I crank the brass hand-pump until golden kerosene brims inside my Oil Can. Ready for the Lantern Room.' }
    : { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'OIL DRUM CHECKED', text: 'The red steel drum smells sharp of kerosene through the sea spray. My brass Oil Can is already full.' };
  case 'cat':
   s.npcMemory.pettedKopi = true;
   return { speaker: 'KOPI THE DOCK CAT', accent: '#e9b078', memoryTag: s.beaconLit ? 'REMEMBERS: SAFE HARBOUR' : 'REMEMBERS: PETTED', text: s.beaconLit ? 'Kopi blinks slowly in the warm golden sweep of the lighthouse.' : 'Kopi arches against my oilskin boot and purrs above the thunder of the surf.' };
  case 'tide_chart':
   return { speaker: 'REEF TIDE CHART', accent: '#e6d3a7', memoryTag: 'BEARING 245° · 156.8 MHz', text: 'Pinned in red ink: "Ebb tide exposes outer reef teeth. Safe bearing 245° WSW. Fine-tune VHF Channel 16 to 156.8 MHz to break squall static."' };
  case 'vhf_radio':
   if (s.radioChoice) {
    return { speaker: 'CAPTAIN IDRIS · CH.16', accent: '#7ee0a0', memoryTag: `ORDER: ${s.radioChoice.toUpperCase()}`, text: '"Holding 245° WSW on your word, Karang Point — bring that Fresnel beacon online before the outer reef!"' };
   }
   return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'DIAL DRIFTING', text: 'Monsoon static drowns SS Merdeka\'s hail. Study the Reef Tide Chart on the left wall first for the exact carrier & safe bearing.' };
  case 'tool_locker':
   return (!s.hasValve && !s.valveFitted)
    ? { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'ACQUIRED: VALVE WHEEL', text: 'Inside the damp parts bay sits the heavy crimson-brass Valve Wheel knocked loose by the king-tide surge!' }
    : { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'LOCKER EMPTY', text: 'Only rusted cotter pins and damp rags remain inside the cellar locker.' };
  case 'sea_grate':
   return (!s.hasFuse && !s.fuseFitted)
    ? { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'ACQUIRED: COPPER FUSE', text: 'Wedged on the conduit ledge beside the glowing emerald sea-grate — an intact heavy-duty Copper Dynamo Fuse!' }
    : { speaker: 'KEEPER BRAM', accent: '#7ef5d2', memoryTag: 'TIDAL INTAKE', text: 'Emerald sea-foam surges against the iron bars from the cavern beneath Karang Point.' };
  case 'bilge_pump':
   if (s.cellarDrained) {
    return { speaker: 'KEEPER BRAM', accent: '#7ef5c4', memoryTag: '45 PSI · PUMP ACTIVE', text: 'The bilge pump thrums steadily at 45 PSI! Floodwater has drained below the grating and oil riser pressure is open to the dome.' };
   }
   return {
    speaker: 'KEEPER BRAM',
    accent: '#7ef5d2',
    memoryTag: 'PUMP DIAGNOSTIC',
    text: `Gauge reads 0 PSI: ${!s.valveFitted ? 'the valve stem is missing its red Valve Wheel' : 'Valve Wheel fitted'}${!s.fuseFitted ? ' and the dynamo clip needs a Copper Fuse.' : ' — Copper Fuse seated!'}`,
   };
  case 'barometer':
   s.npcMemory.checkedBarometer = true;
   return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'PRESSURE: 984 hPa', text: 'The brass needle sits pinned at 984 hPa — "SEVERE MONSOON SQUALL". Salt rain hammers the gallery panes.' };
  case 'shack_window':
  case 'storm_window':
   s.npcMemory.checkedStormWindow = true;
   return s.beaconLit
    ? { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'VESSEL SAFE', text: 'SS Merdeka\'s starboard lamp swings wide into open deep water as her foghorn salutes our beam.' }
    : { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: `SHIP RANGE: ${Math.max(0, Math.round(s.shipDistance))}M`, text: `SS Merdeka lies ${Math.max(0, Math.round(s.shipDistance))} metres off Karang Reef, her bow light cutting blind through the squall.` };
  case 'fresnel_lamp':
   if (s.beaconLit) return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'BEACON ACTIVE', text: 'Crystal prism rings sweep a golden volumetric blade across the monsoon dark.' };
   if (!s.cellarDrained) return { speaker: 'KEEPER BRAM', accent: '#ff9b73', memoryTag: 'RISER LOCKED (0 PSI)', text: 'The fuel riser pressure gauge reads 0 PSI — floodwater in the Tide Cellar beneath the tower is choking the feed valve!' };
   if (!s.wickInstalled) return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'BURNER CORE', text: '45 PSI riser pressure is live! Install the waxed Spare Wick, pour Oil from your Oil Can, then strike Brass Matches.' };
   if (!s.oilPoured) return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'WICK FITTED', text: 'Fresh Spare Wick clamped in place. Pour kerosene from your Full Oil Can next!' };
   return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'READY TO IGNITE', text: 'Wick soaked and 45 PSI pressure steady — select Brass Matches and ignite the Last Light!' };
  default:
   return { speaker: 'KEEPER BRAM', accent: '#f6d55c', memoryTag: 'KARANG POINT', text: 'Every storm minute brings SS Merdeka closer to Karang Reef.' };
 }
}
