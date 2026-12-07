// logic.mjs — the pure heart of The Cartographer of the Sunken Observatory.
// No DOM, no canvas, no clock: the same state machine drives the browser
// game (src/main.mjs) and the headless selftest inside ../main.ts, so a
// playthrough proven here is a playthrough the player can really finish.

export const DIAL_ORDER = ['amber', 'teal', 'violet'];

export const ITEMS = {
  oil: { name: 'Oil Flask', blurb: 'Lamp oil, still slick after all these tides.' },
  crank: { name: 'Rusty Crank', blurb: 'A square-socket crank, orange with rust.' },
  crankOiled: { name: 'Oiled Crank', blurb: 'The crank turns sweetly now.' },
  chart: { name: 'Chart Fragment', blurb: 'Half a star chart, inked in dawn colours.' },
  arm: { name: 'Planet Arm', blurb: 'A brass arm with an empty socket at its end.' },
  opener: { name: 'Letter Opener', blurb: 'Thin, bright, and good for prying.' },
  lens: { name: 'Crystal Lens', blurb: 'A lens the sea polished for a hundred years.' },
  kelp: { name: 'Glow Kelp', blurb: 'It keeps a soft green light of its own.' },
  shell: { name: 'Singing Shell', blurb: 'Hold it close and the tide hums back.' },
  feather: { name: 'Gull Feather', blurb: 'A white feather, traded fair and square.' },
  ink: { name: 'Ink Pot', blurb: 'Squid-dark ink, ready for a finished chart.' },
  compass: { name: 'Tide Compass', blurb: 'Its needle points at whatever the sea is hiding.' },
};

// Every clickable thing, per scene. x/y/w/h are in the 1280x720 stage;
// walkX is where Mira stands to use it. `when` hides a hotspot once its
// job is done (a taken item leaves no sparkle behind).
export const HOTSPOTS = {
  terrace: [
    { id: 'barometer', label: 'Barometer', x: 64, y: 344, w: 82, h: 140, walkX: 160 },
    { id: 'toolbox', label: 'Toolbox', x: 150, y: 470, w: 120, h: 70, walkX: 230, when: (s) => !s.flags.gotCrank },
    { id: 'chartTube', label: 'Chart Tube', x: 430, y: 440, w: 110, h: 60, walkX: 490, when: (s) => !s.flags.gotChart },
    { id: 'oilFlask', label: 'Oil Flask', x: 560, y: 445, w: 60, h: 65, walkX: 585, when: (s) => !s.flags.gotOil },
    { id: 'bellRope', label: 'Bell Rope', x: 880, y: 292, w: 58, h: 168, walkX: 872 },
    { id: 'winch', label: 'Door Winch', x: 930, y: 380, w: 110, h: 130, walkX: 900 },
    { id: 'domeDoor', label: 'Dome Door', x: 1040, y: 300, w: 170, h: 240, walkX: 1010 },
    { id: 'tidePool', label: 'Tidal Pool', x: 660, y: 508, w: 220, h: 52, walkX: 740 },
    { id: 'gull', label: 'Warden Gull', x: 286, y: 296, w: 132, h: 102, walkX: 392 },
  ],
  map: [
    { id: 'chartTable', label: 'Chart Table', x: 90, y: 400, w: 230, h: 110, walkX: 210 },
    { id: 'drawer', label: 'Drawer', x: 350, y: 460, w: 120, h: 70, walkX: 405, when: (s) => !s.flags.gotArm },
    { id: 'desk', label: 'Writing Desk', x: 1010, y: 430, w: 180, h: 90, walkX: 1080, when: (s) => !s.flags.gotOpener || !s.flags.gotInk },
    { id: 'globe', label: 'Star Globe', x: 798, y: 390, w: 98, h: 114, walkX: 848 },
    { id: 'orrery', label: 'The Orrery', x: 540, y: 300, w: 240, h: 200, walkX: 660 },
    { id: 'dialAmber', label: 'Amber Dial', x: 560, y: 486, w: 56, h: 52, walkX: 590 },
    { id: 'dialTeal', label: 'Teal Dial', x: 640, y: 486, w: 56, h: 52, walkX: 668 },
    { id: 'dialViolet', label: 'Violet Dial', x: 720, y: 486, w: 56, h: 52, walkX: 748 },
    { id: 'echo', label: 'Keeper’s Echo', x: 1052, y: 252, w: 96, h: 252, walkX: 1036 },
    { id: 'mirror', label: 'Tall Mirror', x: 1140, y: 220, w: 90, h: 220, walkX: 1120 },
    { id: 'hatch', label: 'Glass Hatch', x: 880, y: 502, w: 130, h: 52, walkX: 940 },
    { id: 'backDoor', label: 'Terrace Door', x: 30, y: 300, w: 90, h: 220, walkX: 130 },
  ],
  corridor: [
    { id: 'clam', label: 'Great Clam', x: 520, y: 434, w: 180, h: 104, walkX: 610, when: (s) => !s.flags.gotLens },
    { id: 'kelpCurtain', label: 'Kelp Curtain', x: 150, y: 300, w: 130, h: 240, walkX: 240 },
    { id: 'valve', label: 'Brass Valve', x: 714, y: 322, w: 88, h: 140, walkX: 770 },
    { id: 'chest', label: 'Sunken Chest', x: 948, y: 448, w: 114, h: 86, walkX: 1004 },
    { id: 'plaque', label: 'Brass Plaque', x: 830, y: 330, w: 120, h: 80, walkX: 890 },
    { id: 'porthole', label: 'Porthole', x: 1030, y: 260, w: 160, h: 160, walkX: 1080 },
    { id: 'stairs', label: 'Stairs Up', x: 30, y: 320, w: 100, h: 200, walkX: 150 },
  ],
  ending: [
    { id: 'starBell', label: 'Star Bell', x: 92, y: 392, w: 92, h: 126, walkX: 156 },
    { id: 'drawingBoard', label: 'Drawing Board', x: 480, y: 430, w: 200, h: 110, walkX: 580 },
    { id: 'nightOrrery', label: 'Turning Orrery', x: 830, y: 330, w: 260, h: 190, walkX: 900 },
    { id: 'gullEnd', label: 'Warden Gull', x: 1092, y: 320, w: 124, h: 104, walkX: 1040 },
    { id: 'telescope', label: 'Telescope', x: 180, y: 360, w: 140, h: 140, walkX: 280 },
  ],
};

export function createGame() {
  return {
    scene: 'terrace',
    flags: {},
    inv: [],
    selected: null,
    dialogue: null,
    dialProgress: [],
    steps: 0,
    finished: false,
  };
}

function say(state, speaker, text, choices = null) {
  state.dialogue = { speaker, text, choices };
  return ['dialogue'];
}

function take(state, item, flag) {
  state.flags[flag] = true;
  state.inv.push(item);
  return ['take'];
}

function drop(state, item) {
  state.inv = state.inv.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((h) => !h.when || h.when(state));
}

export function objectiveFor(state) {
  const f = state.flags;
  if (state.finished) return 'The chart is complete. The stars are readable again.';
  if (f.lensInstalled) return 'Night is coming. Return to the terrace and read the stars.';
  if (f.gotLens) return 'Seat the crystal lens in the orrery’s eye.';
  if (f.dialsSolved) return 'Something glitters in the glass corridor below.';
  if (f.armInstalled) return 'Turn the three dials in the chart’s dawn order.';
  if (f.chartPlaced) return 'The orrery is missing its planet arm. Search the room.';
  if (f.doorOpen) return 'Lay the chart fragment on the map table.';
  if (f.crankOiled) return 'Fit the oiled crank to the door winch.';
  if (f.gotCrank && f.gotOil) return 'The crank is rusted stiff. Something slick might help.';
  return 'Search the terrace for a way into the dome.';
}

export function hintFor(state) {
  const f = state.flags;
  if (state.finished) return 'Press Restart to play the tide again.';
  if (f.lensInstalled) return 'Walk through the terrace door, then use the drawing board.';
  if (f.gotLens) return 'Select the crystal lens, then click the orrery.';
  if (f.dialsSolved) return 'The glass hatch is open. Below, pry the great clam.';
  if (f.armInstalled) return 'The chart said: amber wakes, teal follows, violet sleeps last.';
  if (f.chartPlaced) return 'A drawer near the chart table looks promising.';
  if (f.doorOpen) return 'Select the chart fragment, then click the chart table.';
  if (f.crankOiled) return 'Select the oiled crank, then click the door winch.';
  if (f.gotCrank && f.gotOil) return 'Select the oil flask, then click the rusty crank.';
  if (f.gotCrank) return 'An oil flask sits on the bench by the chart tube.';
  return 'The toolbox by the steps has not been opened in years.';
}

// One click on a hotspot. If an inventory item is selected, the click is
// an attempt to use that item there; otherwise it is a plain interaction.
export function applyHotspot(state, id) {
  state.steps += 1;
  const f = state.flags;
  const held = state.selected;
  const mira = (text, choices = null) => say(state, 'Mira', text, choices);

  if (state.scene === 'terrace') {
    if (id === 'toolbox') {
      const ev = take(state, 'crank', 'gotCrank');
      return [...ev, ...mira('A square-socket crank. Rust has claimed it, but the shape is right.')];
    }
    if (id === 'chartTube') {
      const ev = take(state, 'chart', 'gotChart');
      return [...ev, ...mira('Half a star chart, inked in dawn colours. The other half is the sky itself.')];
    }
    if (id === 'oilFlask') {
      const ev = take(state, 'oil', 'gotOil');
      return [...ev, ...mira('Lamp oil. Still slick, after all these tides.')];
    }
    if (id === 'winch') {
      if (f.doorOpen) return mira('The winch rests, its work done. The door stands open.');
      if (held === 'crankOiled') {
        drop(state, 'crankOiled');
        f.doorOpen = true;
        state.selected = null;
        return ['door', ...mira('The oiled crank turns sweetly. Somewhere inside the dome, bolts sigh and give.')];
      }
      if (held === 'crank') return ['error', ...mira('It fits the socket, but rust holds it fast. It needs oil before it will turn.')];
      if (held) return ['error', ...mira('That will not turn a winch. The socket wants a crank.')];
      return mira('A square socket, empty. A crank belongs here.');
    }
    if (id === 'domeDoor') {
      if (!f.doorOpen) return mira('Sealed by the tide-lock. The winch beside it must open the way.');
      state.scene = f.lensInstalled ? 'ending' : 'map';
      return ['travel', ...mira(state.scene === 'ending'
        ? 'Night has fallen while I worked. The sky is open above the terrace.'
        : 'Inside at last. The air smells of paper, brass, and low tide.')];
    }
    if (id === 'barometer') {
      if (!f.readBarometer) {
        f.readBarometer = true;
        return mira('The needle is falling fast — a storm by midnight. Then I had better finish before the glass turns.');
      }
      return mira('Still falling. The storm will not wait for slow cartographers.');
    }
    if (id === 'bellRope') {
      if (held === 'shell') return ['bell', ...mira('I hold the shell to the bell’s hum, and the tide inside it answers in harmony.')];
      if (!f.bellRung) {
        f.bellRung = true;
        return ['bell', ...mira('The harbour bell speaks once, low and bronze. On its post, the warden gull startles, then pretends it did not.')];
      }
      return ['bell', ...mira('One more toll for the tide. The gull has stopped pretending to be startled.')];
    }
    if (id === 'tidePool') {
      if (!f.gotShell) {
        const ev = take(state, 'shell', 'gotShell');
        return [...ev, ...mira('The pool holds the whole dusk upside down — and a shell that sings when I lift it. The gull is watching it with professional interest.')];
      }
      return mira('My reflection is already drawing maps. It has the easier job.');
    }
    if (id === 'gull') {
      if (held === 'shell') {
        drop(state, 'shell');
        state.selected = null;
        const ev = take(state, 'feather', 'gotFeather');
        return [...ev, ...say(state, 'Warden Gull', '“Kraa!” The warden accepts the singing shell with grave ceremony, and pays one white feather for it. A fair trade, by gull law.')];
      }
      return say(state, 'Warden Gull', 'The observatory’s warden regards me as a minor weather event — but a promising one. It caws, and waits.', [
        { id: 'gullAsk', label: 'Ask for directions' },
        { id: 'gullTrade', label: 'Offer a trade' },
        { id: 'gullLeave', label: 'Step away' },
      ]);
    }
  }

  if (state.scene === 'map') {
    if (id === 'chartTable') {
      if (f.chartPlaced) return mira('Amber wakes, teal follows, violet sleeps last. The chart is sure of it.');
      if (held === 'chart') {
        drop(state, 'chart');
        f.chartPlaced = true;
        state.selected = null;
        return ['solve', ...mira('The fragment fits the table’s groove. Three dawn colours, in order: amber, teal, violet.')];
      }
      return mira('A groove in the table waits for a chart fragment.');
    }
    if (id === 'drawer') {
      const ev = take(state, 'arm', 'gotArm');
      return [...ev, ...mira('A brass planet arm, wrapped in oilcloth. The orrery has missed this.')];
    }
    if (id === 'desk') {
      if (!f.gotOpener) {
        const ev = take(state, 'opener', 'gotOpener');
        return [...ev, ...mira('A letter opener, thin and bright. Good for prying stubborn things.')];
      }
      const ev = take(state, 'ink', 'gotInk');
      return [...ev, ...mira('And an ink pot, squid-dark and still liquid. A finished chart will want this.')];
    }
    if (id === 'globe') {
      if (held === 'compass') return mira('The compass needle swings away from north and points down, through the floor. Something below still calls to it.');
      if (!f.chartPlaced) return mira('A star globe, painted with the southern sky. Its band runs amber, teal, violet — dawn order, even here.');
      return mira('I spin the globe once. Somewhere under this room, the real sea is doing the same trick with the stars.');
    }
    if (id === 'orrery') {
      if (f.lensInstalled) return mira('The lens drinks the lamplight and throws a small, patient beam at the ceiling.');
      if (held === 'lens') {
        if (!f.dialsSolved) return ['error', ...mira('The eye is misaligned. The dials must be set before the lens can seat.')];
        drop(state, 'lens');
        f.lensInstalled = true;
        state.selected = null;
        return ['solve', ...mira('The lens seats with a click like a held breath released. Tonight, this machine will read the sky.')];
      }
      if (held === 'arm') {
        drop(state, 'arm');
        f.armInstalled = true;
        state.selected = null;
        return ['solve', ...mira('The planet arm swings home. Now the dials below will answer — in the chart’s order.')];
      }
      if (!f.armInstalled) return mira('A beautiful machine, missing its planet arm and its crystal eye.');
      return mira('The arm is home. Three dials wait below, in dawn colours.');
    }
    if (id.startsWith('dial')) {
      if (!f.armInstalled) return mira('The dials turn loosely. Without the planet arm, they drive nothing.');
      if (f.dialsSolved) return mira('The dials rest at amber, teal, violet. The hatch below stands open.');
      const colour = id.slice(4).toLowerCase();
      const expected = DIAL_ORDER[state.dialProgress.length];
      if (colour === expected) {
        state.dialProgress.push(colour);
        if (state.dialProgress.length === DIAL_ORDER.length) {
          f.dialsSolved = true;
          state.dialProgress = [];
          return ['solve', ...mira('Amber, teal, violet — the orrery turns once, and the glass hatch sighs open below.')];
        }
        return ['click', ...mira(`The ${colour} dial settles with a soft chime. ${state.dialProgress.length} of 3.`)];
      }
      state.dialProgress = [];
      return ['error', ...mira('A dull clunk. The dials reset. The chart’s order, Mira. Dawn order.')];
    }
    if (id === 'echo' || id === 'mirror') {
      return say(state, 'The Keeper’s Echo', 'You have the cartographer’s hands. Ask, and the glass will answer once.', [
        { id: 'askDials', label: 'Ask about the dials' },
        { id: 'askLens', label: 'Ask about the lens' },
        { id: 'askLeave', label: 'Step away' },
      ]);
    }
    if (id === 'hatch') {
      if (!f.dialsSolved) return mira('A glass hatch, sealed. Something in this room must release it.');
      state.scene = 'corridor';
      return ['travel', ...mira('Down into the glass corridor. The sea is on the other side of a finger’s width of glass.')];
    }
    if (id === 'backDoor') {
      state.scene = f.lensInstalled ? 'ending' : 'terrace';
      return ['travel', ...mira('Back to the terrace air.')];
    }
  }

  if (state.scene === 'corridor') {
    if (id === 'clam') {
      if (held === 'opener') {
        drop(state, 'opener');
        state.selected = null;
        const ev = take(state, 'lens', 'gotLens');
        return [...ev, ...mira('The opener slips the shell’s lip. Inside, where a pearl should be: a crystal lens, polished by the sea.')];
      }
      if (state.inv.includes('opener')) return mira('Sealed tight. The letter opener in my satchel could pry this shell.');
      return mira('A great clam, sealed tight. I need something thin and strong to pry it.');
    }
    if (id === 'kelpCurtain') {
      if (f.gotKelp) return mira('One strand is lantern enough. The rest can keep the corridor lit.');
      const ev = take(state, 'kelp', 'gotKelp');
      return [...ev, ...mira('Glow kelp. It keeps a soft green light, like a held lantern.')];
    }
    if (id === 'valve') {
      if (held === 'kelp') return ['click', ...mira('I hold the glow kelp in the bubble stream. It brightens, delighted, like a lantern showing off.')];
      if (!f.valveTurned) {
        f.valveTurned = true;
        return ['click', ...mira('The brass valve turns with a sigh of old pipes. A column of bubbles rushes up the glass, and the whole corridor brightens.')];
      }
      return mira('The valve rests open. The bubbles keep their slow parade past the glass.');
    }
    if (id === 'chest') {
      if (!f.gotCompass) {
        const ev = take(state, 'compass', 'gotCompass');
        return [...ev, ...mira('A sunken chest, its lid swollen loose. Inside: a tide compass, its needle already pointing at something the sea is hiding.')];
      }
      return mira('Empty now, but for silt and one very brave crab. The crab declines to be charted.');
    }
    if (id === 'plaque') return mira('“We mapped the stars so the tide would not take them.” The keeper had a poet’s streak.');
    if (id === 'porthole') return mira('Fish drift past like slow punctuation. One of them is definitely judging my technique.');
    if (id === 'stairs') {
      state.scene = 'map';
      return ['travel', ...mira('Up the glass stairs, back to lamplight and paper.')];
    }
  }

  if (state.scene === 'ending') {
    if (id === 'drawingBoard') {
      state.finished = true;
      if (held === 'feather') return ['finish', ...say(state, 'Mira', 'There — the last star inked, and the warden’s feather tucked into the chart’s corner as witness. The observatory can be read again, and so can the sky.')];
      if (held === 'ink') return ['finish', ...say(state, 'Mira', 'One dip of squid-dark ink, and the final star takes its place. Every tide accounted for. The observatory can be read again — and so can the sky.')];
      return ['finish', ...say(state, 'Mira', 'There. Every star in its place, every tide accounted for. The observatory can be read again — and so can the sky.')];
    }
    if (id === 'starBell') {
      if (held === 'shell') return ['bell', ...mira('Bell and shell, bronze and tide, ring together — and for a moment the stars seem to ring back.')];
      return ['bell', ...mira('I toll the star bell once for the finished chart. Somewhere above, the sky politely pretends not to notice.')];
    }
    if (id === 'gullEnd') {
      return say(state, 'Warden Gull', 'The warden has flown up to inspect the finished work. It caws once, which in gull law is a standing ovation.', [
        { id: 'gullBless', label: 'Thank the warden' },
        { id: 'gullBye', label: 'Step away' },
      ]);
    }
    if (id === 'nightOrrery') return mira('The orrery turns in time with the real sky above it. Machine and heaven, agreeing at last.');
    if (id === 'telescope') {
      if (held === 'compass') return mira('The tide compass settles, needle calm at last. Everything the sea was hiding has been found.');
      return mira('Through the glass: a thousand patient fires. I will need more paper.');
    }
  }

  return mira('Nothing answers to that. Not yet.');
}

export function applyCombine(state, a, b) {
  state.steps += 1;
  const pair = [a, b].sort().join('+');
  if (pair === 'crank+oil') {
    drop(state, 'oil');
    drop(state, 'crank');
    state.inv.push('crankOiled');
    state.flags.crankOiled = true;
    state.selected = 'crankOiled';
    return ['combine', ...say(state, 'Mira', 'Oil works into every rusted tooth. The crank turns sweetly now.')];
  }
  return ['error', ...say(state, 'Mira', 'Those two have nothing to say to each other.')];
}

export function applyChoice(state, choiceId) {
  state.steps += 1;
  if (choiceId === 'askDials') {
    state.flags.askedDials = true;
    return say(state, 'The Keeper’s Echo', 'Dawn order, child: amber wakes first, teal follows, and violet sleeps last. The chart on the table remembers it too.');
  }
  if (choiceId === 'askLens') {
    state.flags.askedLens = true;
    return say(state, 'The Keeper’s Echo', 'The sea keeps the orrery’s eye. Below, in the glass corridor, a great clam holds it — and yields to thin bright steel.');
  }
  if (choiceId === 'gullAsk') {
    return say(state, 'Warden Gull', `“Kraa-kraa.” (Translation, roughly: ${hintFor(state)})`);
  }
  if (choiceId === 'gullTrade') {
    if (state.inv.includes('shell')) {
      drop(state, 'shell');
      state.selected = null;
      const ev = take(state, 'feather', 'gotFeather');
      return [...ev, ...say(state, 'Warden Gull', '“Kraa!” The warden accepts the singing shell with grave ceremony, and pays one white feather for it. A fair trade, by gull law.')];
    }
    return say(state, 'Warden Gull', '“Kraa.” (Translation: the warden trades only for things that sing. The tidal pool keeps such things.)');
  }
  if (choiceId === 'gullBless') {
    state.flags.gullBlessed = true;
    return say(state, 'Warden Gull', '“Kraa.” (Translation: the warden approves the chart, the cartographer, and the general state of the sky.)');
  }
  if (choiceId === 'gullLeave' || choiceId === 'gullBye') {
    return say(state, 'Mira', 'The warden resumes its watch. Some of us have charts to finish.');
  }
  return say(state, 'Mira', 'The glass dims. Some answers are enough.');
}

export function applySelect(state, item) {
  state.selected = state.selected === item ? null : item;
  return ['click'];
}

// The full intended solution, played against the same functions the
// browser calls. main.ts runs this as its selftest.
export function simulateSolve() {
  const s = createGame();
  const trace = [];
  const act = (label, events) => trace.push(`${label}:${events.join(',')}`);
  act('toolbox', applyHotspot(s, 'toolbox'));
  act('chartTube', applyHotspot(s, 'chartTube'));
  act('oilFlask', applyHotspot(s, 'oilFlask'));
  act('tidePool', applyHotspot(s, 'tidePool'));
  act('barometer', applyHotspot(s, 'barometer'));
  act('bellRope', applyHotspot(s, 'bellRope'));
  act('gull', applyHotspot(s, 'gull'));
  act('gullTrade', applyChoice(s, 'gullTrade'));
  act('rusty-winch', applyHotspot(s, 'winch'));
  const rustyFailed = !s.flags.doorOpen;
  applySelect(s, 'crank');
  act('rusty-use', applyHotspot(s, 'winch'));
  const rustyUseFailed = !s.flags.doorOpen;
  act('combine', applyCombine(s, 'oil', 'crank'));
  act('oiled-winch', applyHotspot(s, 'winch'));
  act('door', applyHotspot(s, 'domeDoor'));
  applySelect(s, 'chart');
  act('chartTable', applyHotspot(s, 'chartTable'));
  act('drawer', applyHotspot(s, 'drawer'));
  act('desk', applyHotspot(s, 'desk'));
  act('desk-ink', applyHotspot(s, 'desk'));
  act('globe', applyHotspot(s, 'globe'));
  act('echo', applyHotspot(s, 'echo'));
  act('mirror', applyHotspot(s, 'mirror'));
  act('askDials', applyChoice(s, 'askDials'));
  applySelect(s, 'arm');
  act('orrery-arm', applyHotspot(s, 'orrery'));
  act('dial-wrong', applyHotspot(s, 'dialTeal'));
  const wrongDialReset = s.dialProgress.length === 0 && !s.flags.dialsSolved;
  act('dial-amber', applyHotspot(s, 'dialAmber'));
  act('dial-teal', applyHotspot(s, 'dialTeal'));
  act('dial-violet', applyHotspot(s, 'dialViolet'));
  act('hatch', applyHotspot(s, 'hatch'));
  act('clam-bare', applyHotspot(s, 'clam'));
  const bareClamFailed = !s.flags.gotLens;
  applySelect(s, 'opener');
  act('clam-pry', applyHotspot(s, 'clam'));
  act('kelp', applyHotspot(s, 'kelpCurtain'));
  act('valve', applyHotspot(s, 'valve'));
  act('chest', applyHotspot(s, 'chest'));
  act('stairs', applyHotspot(s, 'stairs'));
  applySelect(s, 'lens');
  act('orrery-lens', applyHotspot(s, 'orrery'));
  act('backDoor', applyHotspot(s, 'backDoor'));
  act('starBell', applyHotspot(s, 'starBell'));
  act('gullEnd', applyHotspot(s, 'gullEnd'));
  act('gullBless', applyChoice(s, 'gullBless'));
  applySelect(s, 'feather');
  act('drawingBoard', applyHotspot(s, 'drawingBoard'));
  return {
    finished: s.finished,
    scene: s.scene,
    steps: s.steps,
    inventory: [...s.inv],
    checks: { rustyFailed, rustyUseFailed, wrongDialReset, bareClamFailed },
    objective: objectiveFor(s),
    trace,
  };
}
