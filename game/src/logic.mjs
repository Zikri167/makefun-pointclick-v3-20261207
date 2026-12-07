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
};

// Every clickable thing, per scene. x/y/w/h are in the 1280x720 stage;
// walkX is where Mira stands to use it. `when` hides a hotspot once its
// job is done (a taken item leaves no sparkle behind).
export const HOTSPOTS = {
  terrace: [
    { id: 'toolbox', label: 'Toolbox', x: 150, y: 470, w: 120, h: 70, walkX: 230, when: (s) => !s.flags.gotCrank },
    { id: 'chartTube', label: 'Chart Tube', x: 430, y: 440, w: 110, h: 60, walkX: 490, when: (s) => !s.flags.gotChart },
    { id: 'oilFlask', label: 'Oil Flask', x: 560, y: 445, w: 60, h: 65, walkX: 585, when: (s) => !s.flags.gotOil },
    { id: 'winch', label: 'Door Winch', x: 930, y: 380, w: 110, h: 130, walkX: 900 },
    { id: 'domeDoor', label: 'Dome Door', x: 1040, y: 300, w: 170, h: 240, walkX: 1010 },
    { id: 'tidePool', label: 'Tidal Pool', x: 660, y: 508, w: 220, h: 52, walkX: 740 },
    { id: 'gull', label: 'Gull', x: 300, y: 330, w: 90, h: 60, walkX: 360 },
  ],
  map: [
    { id: 'chartTable', label: 'Chart Table', x: 90, y: 400, w: 230, h: 110, walkX: 210 },
    { id: 'drawer', label: 'Drawer', x: 350, y: 460, w: 120, h: 70, walkX: 405, when: (s) => !s.flags.gotArm },
    { id: 'desk', label: 'Writing Desk', x: 1010, y: 430, w: 180, h: 90, walkX: 1080, when: (s) => !s.flags.gotOpener },
    { id: 'orrery', label: 'The Orrery', x: 540, y: 300, w: 240, h: 200, walkX: 660 },
    { id: 'dialAmber', label: 'Amber Dial', x: 560, y: 486, w: 56, h: 52, walkX: 590 },
    { id: 'dialTeal', label: 'Teal Dial', x: 640, y: 486, w: 56, h: 52, walkX: 668 },
    { id: 'dialViolet', label: 'Violet Dial', x: 720, y: 486, w: 56, h: 52, walkX: 748 },
    { id: 'mirror', label: 'Tall Mirror', x: 1140, y: 220, w: 90, h: 220, walkX: 1120 },
    { id: 'hatch', label: 'Glass Hatch', x: 880, y: 502, w: 130, h: 52, walkX: 940 },
    { id: 'backDoor', label: 'Terrace Door', x: 30, y: 300, w: 90, h: 220, walkX: 130 },
  ],
  corridor: [
    { id: 'clam', label: 'Great Clam', x: 520, y: 434, w: 180, h: 104, walkX: 610, when: (s) => !s.flags.gotLens },
    { id: 'kelpCurtain', label: 'Kelp Curtain', x: 150, y: 300, w: 130, h: 240, walkX: 240 },
    { id: 'plaque', label: 'Brass Plaque', x: 830, y: 330, w: 120, h: 80, walkX: 890 },
    { id: 'porthole', label: 'Porthole', x: 1030, y: 260, w: 160, h: 160, walkX: 1080 },
    { id: 'stairs', label: 'Stairs Up', x: 30, y: 320, w: 100, h: 200, walkX: 150 },
  ],
  ending: [
    { id: 'drawingBoard', label: 'Drawing Board', x: 480, y: 430, w: 200, h: 110, walkX: 580 },
    { id: 'nightOrrery', label: 'Turning Orrery', x: 830, y: 330, w: 260, h: 190, walkX: 900 },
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
    if (id === 'tidePool') return mira('The pool holds the whole dusk upside down. My reflection is already drawing maps.');
    if (id === 'gull') return mira('The gull regards me as a minor weather event. Fair enough.');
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
      const ev = take(state, 'opener', 'gotOpener');
      return [...ev, ...mira('A letter opener, thin and bright. Good for prying stubborn things.')];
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
    if (id === 'mirror') {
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
      return ['finish', ...say(state, 'Mira', 'There. Every star in its place, every tide accounted for. The observatory can be read again — and so can the sky.')];
    }
    if (id === 'nightOrrery') return mira('The orrery turns in time with the real sky above it. Machine and heaven, agreeing at last.');
    if (id === 'telescope') return mira('Through the glass: a thousand patient fires. I will need more paper.');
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
  act('stairs', applyHotspot(s, 'stairs'));
  applySelect(s, 'lens');
  act('orrery-lens', applyHotspot(s, 'orrery'));
  act('backDoor', applyHotspot(s, 'backDoor'));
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
