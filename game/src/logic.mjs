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
    { id: 'toolbox', label: 'Toolbox', x: 150, y: 470, w: 120, h: 70, walkX: 230 },
    { id: 'chartTube', label: 'Chart Tube', x: 430, y: 440, w: 110, h: 60, walkX: 490, when: (s) => !s.flags.gotChart },
    { id: 'oilFlask', label: 'Oil Flask', x: 560, y: 445, w: 60, h: 65, walkX: 585, when: (s) => !s.flags.gotOil },
    { id: 'bellRope', label: 'Bell Rope', x: 880, y: 292, w: 58, h: 168, walkX: 872 },
    { id: 'winch', label: 'Door Winch', x: 930, y: 380, w: 110, h: 130, walkX: 900 },
    { id: 'domeDoor', label: 'Dome Door', x: 1040, y: 300, w: 170, h: 240, walkX: 1010 },
    { id: 'tidePool', label: 'Tidal Pool', x: 620, y: 508, w: 200, h: 52, walkX: 700 },
    { id: 'gull', label: 'Warden Gull', x: 286, y: 296, w: 132, h: 102, walkX: 392 },
    { id: 'nara', label: 'Nara · Tide-Wright', x: 812, y: 318, w: 96, h: 222, walkX: 760 },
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
    { id: 'nara', label: 'Nara · Tide-Wright', x: 398, y: 312, w: 88, h: 236, walkX: 500 },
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
    { id: 'naraEnd', label: 'Nara · Tide-Wright', x: 762, y: 318, w: 96, h: 222, walkX: 720 },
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

function say(state, speaker, text, choices = null, extra = null) {
  state.dialogue = { speaker, text, choices, ...(extra ?? {}) };
  return ['dialogue'];
}

// Nara speaks with Mira beside her: the box carries both portraits and
// the scene shows a bubble over each of them, so a conversation reads
// as two people talking, never as one voice in an empty room.
function duo(state, speaker, partner, text, bubbles, choices = null) {
  return say(state, speaker, text, choices, { partner, bubbles });
}

const NARA = 'Nara, the tide-wright';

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
  if (state.finished) return 'Objective complete: chart finished, orrery turning, stars readable again.';
  if (f.lensInstalled) return 'Night is coming. Return to the terrace and read the stars.';
  if (f.gotLens) return 'Seat the crystal lens in the orrery’s eye.';
  if (f.dialsSolved) return 'Something glitters in the glass corridor below.';
  if (f.armInstalled) return 'Turn the three dials in the chart’s dawn order.';
  if (f.chartPlaced) return 'The orrery is missing its planet arm. Search the room.';
  if (f.doorOpen) return 'Lay the chart fragment on the map table.';
  if (f.crankOiled && !f.naraBraced) return 'Ask Nara to brace the winch, then fit the oiled crank.';
  if (f.crankOiled) return 'Nara has the winch braced. Fit the oiled crank and turn.';
  if (f.gotCrank && f.gotOil) return 'Take the rusty crank and oil to Nara, the tide-wright.';
  if (f.gotCrank) return 'Nara keeps the terrace tools. Ask her about the crank.';
  return 'Search the terrace with Nara for a way into the dome.';
}

export function hintFor(state) {
  const f = state.flags;
  if (state.finished) return 'Objective complete. Press Restart to play the tide again.';
  if (f.lensInstalled) return 'Walk through the terrace door, then use the drawing board.';
  if (f.gotLens) return 'Select the crystal lens, then click the orrery.';
  if (f.dialsSolved) return 'The glass hatch is open. Below, pry the great clam.';
  if (f.armInstalled) return 'Nara will point at the dials: amber wakes, teal follows, violet sleeps last.';
  if (f.chartPlaced) return 'A drawer near the chart table looks promising.';
  if (f.doorOpen) return 'Select the chart fragment, then click the chart table.';
  if (f.crankOiled && !f.naraBraced) return 'Click Nara and ask her to brace the winch frame.';
  if (f.crankOiled) return 'Select the oiled crank, then click the door winch.';
  if (f.gotCrank && f.gotOil) return 'Select the rusty crank, then click Nara — her vice and oil can do the rest.';
  if (f.gotCrank) return 'An oil flask sits on the bench by the chart tube. Nara will want it.';
  return 'The toolbox by the steps has not been opened in years. Nara keeps its key oiled.';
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
      if (f.gotCrank) {
        return duo(state, NARA, 'Mira',
          '“Empty but for my spare washers, Mira. The crank’s already in your satchel — rust and all.” “Then it’s your vice I need, Nara.”',
          [{ who: 'nara', text: 'Crank’s in your satchel, Mira.' }, { who: 'mira', text: 'Then I need your vice, Nara.' }]);
      }
      const ev = take(state, 'crank', 'gotCrank');
      return [...ev, ...duo(state, NARA, 'Mira',
        '“There she is — square-socket, rust-orange, exactly the winch’s size.” “You kept it all these tides?” “A tide-wright keeps every tool the sea might ask for.”',
        [{ who: 'nara', text: 'Square-socket! That’s the one.' }, { who: 'mira', text: 'You kept it, Nara?' }])];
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
      if (held === 'crankOiled' && !f.naraBraced) {
        return ['error', ...duo(state, NARA, 'Mira',
          '“Hold on, Mira — that frame walks under load. Give me a breath to brace it, then you turn.” “Together, then. Tell me when.”',
          [{ who: 'nara', text: 'Wait — let me brace it first!' }, { who: 'mira', text: 'Together, then.' }])];
      }
      if (held === 'crankOiled') {
        drop(state, 'crankOiled');
        f.doorOpen = true;
        state.selected = null;
        return ['door', ...duo(state, 'Mira', NARA,
          '“It turns! Nara, the bolts are giving —” “Steady, steady… there! The tide-lock sighs open. In we go, cartographer.”',
          [{ who: 'mira', text: 'It turns! The bolts are giving!' }, { who: 'nara', text: 'Steady… there! Open!' }])];
      }
      if (held === 'crank') return ['error', ...duo(state, NARA, 'Mira',
        '“Fits the socket, but rust has it by the throat. Bring it to my vice with that oil flask, Mira.”',
        [{ who: 'nara', text: 'Rust has it. My vice, Mira.' }, { who: 'mira', text: 'On my way.' }])];
      if (held) return ['error', ...mira('That will not turn a winch. The socket wants a crank.')];
      return mira('A square socket, empty. A crank belongs here — and Nara’s shoulder on the frame.');
    }
    if (id === 'domeDoor') {
      if (!f.doorOpen) return mira('Sealed by the tide-lock. The winch beside it must open the way.');
      state.scene = f.lensInstalled ? 'ending' : 'map';
      if (state.scene === 'map') f.naraJoined = true;
      return ['travel', ...duo(state, 'Mira', NARA, state.scene === 'ending'
        ? '“Night has fallen while we worked, Nara. The sky is open above the terrace.” “Then read it, Mira. I’ll hold the lantern.”'
        : '“Inside at last — paper, brass, and low tide.” “Mind the hatch, Mira. I’ll follow you in and keep the dials honest.”',
        state.scene === 'ending'
          ? [{ who: 'mira', text: 'The sky is open, Nara.' }, { who: 'nara', text: 'Then read it. I’ll hold the light.' }]
          : [{ who: 'mira', text: 'Inside at last!' }, { who: 'nara', text: 'Right behind you, Mira.' }])];
    }
    if (id === 'barometer') {
      if (!f.readBarometer) {
        f.readBarometer = true;
        return duo(state, NARA, 'Mira',
          '“Needle’s falling like a dropped wrench, Mira — storm by midnight, glass turning.” “Then we finish the chart before the sky closes, Nara.” “Fast hands, then. Yours on the stars, mine on the iron.”',
          [{ who: 'nara', text: 'Storm by midnight, Mira!' }, { who: 'mira', text: 'Then we work fast.' }]);
      }
      return duo(state, NARA, 'Mira',
        '“Still falling. The storm won’t wait for slow cartographers — or slow tide-wrights.” “Noted. Back to work, both of us.”',
        [{ who: 'nara', text: 'Still falling…' }, { who: 'mira', text: 'Back to work, then.' }]);
    }
    if (id === 'bellRope') {
      if (held === 'shell') return ['bell', ...mira('I hold the shell to the bell’s hum, and the tide inside it answers in harmony.')];
      if (!f.bellRung) {
        f.bellRung = true;
        return ['bell', ...duo(state, 'Mira', NARA,
          '“One toll for the tide, Nara.” “Pull it true, Mira — the warden’s pretending not to listen.” The harbour bell speaks once, low and bronze.',
          [{ who: 'mira', text: 'One toll for the tide.' }, { who: 'nara', text: 'Pull it true, Mira!' }])];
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
    if (id === 'nara') {
      f.naraMet = true;
      const canOil = state.inv.includes('crank') && state.inv.includes('oil');
      if (canOil && (held === 'crank' || held === 'oil')) {
        drop(state, 'crank');
        drop(state, 'oil');
        state.inv.push('crankOiled');
        f.crankOiled = true;
        f.naraOiled = true;
        state.selected = 'crankOiled';
        return ['combine', ...duo(state, NARA, 'Mira',
          '“Vice, oil, patience — there. Hear that? Sweet as a harbour bell. Your crank turns again, Mira.” “You’re a marvel, Nara.” “I’m a tide-wright. Now let me brace that winch frame before you heave on it.”',
          [{ who: 'nara', text: 'Vice, oil… hear that? Sweet!' }, { who: 'mira', text: 'You’re a marvel, Nara.' }])];
      }
      if (held === 'crank') {
        return duo(state, NARA, 'Mira',
          '“Rust-orange and stubborn. I can free it, Mira, but not dry — fetch the oil flask off the bench first.”',
          [{ who: 'nara', text: 'Not dry, Mira. Fetch the oil.' }, { who: 'mira', text: 'The bench flask. Got it.' }]);
      }
      if (held === 'oil') {
        return duo(state, NARA, 'Mira',
          '“Good oil, that. Now hand me the rusty crank with it — select the crank, then click me, and my vice does the rest.”',
          [{ who: 'nara', text: 'Good oil. Now the crank.' }, { who: 'mira', text: 'Crank first, then you.' }]);
      }
      if (held === 'shell') {
        return duo(state, NARA, 'Mira',
          '“A singing shell! The warden trades fair for those — one white feather, gull law. Offer it and see.”',
          [{ who: 'nara', text: 'The warden trades for singing shells!' }, { who: 'mira', text: 'One feather, gull law.' }]);
      }
      if (held === 'crankOiled' && !f.naraBraced) {
        f.naraBraced = true;
        return ['click', ...duo(state, NARA, 'Mira',
          '“Frame’s braced, shoulder set. Fit the crank and turn, Mira — I’ll keep her honest.” “Turning… now!”',
          [{ who: 'nara', text: 'Braced! Turn, Mira!' }, { who: 'mira', text: 'Turning… now!' }])];
      }
      return duo(state, NARA, 'Mira',
        '“Nara, tide-wright, keeper of every hinge this dome owns. You chart, Mira — I keep the iron and the tide honest. What do you need?”',
        [{ who: 'nara', text: 'You chart, Mira. I keep the iron honest.' }, { who: 'mira', text: 'Good. I’ll need both.' }],
        [
          { id: 'naraBarometer', label: 'Ask about the storm' },
          { id: 'naraCrank', label: 'Ask about the crank' },
          { id: 'naraBrace', label: 'Ask her to brace the winch' },
          { id: 'naraLeave', label: 'Step away' },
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
      return say(state, 'The Keeper’s Echo',
        '“You have the cartographer’s hands — and the tide-wright at your shoulder. Ask, both of you, and the glass will answer once.” The Echo lifts one bright hand and points, unmistakably, at the three dawn dials.',
        [
          { id: 'askDials', label: 'Ask about the dials' },
          { id: 'askLens', label: 'Ask about the lens' },
          { id: 'askLeave', label: 'Step away' },
        ],
        { partner: NARA, bubbles: [{ who: 'echo', text: 'Ask, both of you.' }, { who: 'nara', text: 'She’s pointing at the dials, Mira!' }] });
    }
    if (id === 'nara') {
      f.naraJoined = true;
      if (f.armInstalled && !f.dialsSolved) {
        return duo(state, NARA, 'Mira',
          '“Arm’s home, dials are live. Dawn order, Mira — amber wakes, teal follows, violet sleeps last. I’ll call them while you turn.” “Call them, Nara.”',
          [{ who: 'nara', text: 'Amber, teal, violet — I’ll call them!' }, { who: 'mira', text: 'Call them, Nara.' }]);
      }
      if (f.dialsSolved && !f.gotLens) {
        return duo(state, NARA, 'Mira',
          '“Hatch is open and breathing sea-air. Down you go, Mira — I’ll keep the lamplight and the Echo company.”',
          [{ who: 'nara', text: 'Hatch is open. Down you go!' }, { who: 'mira', text: 'Keep the light, Nara.' }]);
      }
      if (f.gotLens && !f.lensInstalled) {
        return duo(state, NARA, 'Mira',
          '“That lens hums like a held note. Seat it in the orrery’s eye, Mira — gently, she’s a hundred years polished.”',
          [{ who: 'nara', text: 'Seat the lens gently, Mira.' }, { who: 'mira', text: 'Gently. A hundred years’ polish.' }]);
      }
      return duo(state, NARA, 'Mira',
        '“Chart table, orrery, one very patient ghost — I’ve kept this room swept for the day you’d chart it, Mira. What first?”',
        [{ who: 'nara', text: 'I kept this room for you, Mira.' }, { who: 'mira', text: 'Then let’s finish it together.' }],
        [
          { id: 'naraDials', label: 'Ask about the dials' },
          { id: 'naraEcho', label: 'Ask about the Echo' },
          { id: 'naraLeave', label: 'Step away' },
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
      f.naraCelebrated = true;
      const keepsake = held === 'feather'
        ? 'the warden’s feather tucked into the chart’s corner as witness'
        : held === 'ink' ? 'one last dip of squid-dark ink' : 'every tide accounted for';
      return ['finish', ...duo(state, 'Mira', NARA,
        `“There — the last star inked, ${keepsake}. Objective complete, Nara: the chart is finished.” “And the orrery turns with the real sky, Mira — look at her go! The stars are readable again. We did it!” Above them the warden caws its standing ovation.`,
        [{ who: 'mira', text: 'Objective complete, Nara!' }, { who: 'nara', text: 'We did it — the chart is finished!' }])];
    }
    if (id === 'naraEnd') {
      f.naraCelebrated = true;
      return duo(state, NARA, 'Mira',
        state.finished
          ? '“Chart finished, orrery turning, stars readable — objective complete, Mira. I kept the iron honest; you kept the sky.” “And the warden kept us both honest, Nara.” “Kraa!” agrees the warden.'
          : '“One board, one chart, one clear night, Mira. Ink the last star and we’ll ring the star bell together.”',
        state.finished
          ? [{ who: 'nara', text: 'Objective complete, Mira!' }, { who: 'mira', text: 'We kept the sky, Nara.' }]
          : [{ who: 'nara', text: 'Ink the last star, Mira!' }, { who: 'mira', text: 'Together, Nara.' }],
        state.finished ? [
          { id: 'naraCelebrate', label: 'Celebrate together' },
          { id: 'naraLeave', label: 'Step away' },
        ] : null);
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
    if (id === 'nightOrrery') {
      return duo(state, NARA, 'Mira',
        '“She turns in time with the real sky, Mira — arm, dials, lens, all true. Objective complete, and the machine agrees.” “Machine and heaven, agreeing at last.”',
        [{ who: 'nara', text: 'She turns with the real sky!' }, { who: 'mira', text: 'Machine and heaven agree.' }]);
    }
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
    // Bare hands slip on rusted iron. The crank only frees in Nara's
    // vice, with Nara turning it — a two-person job by design.
    return ['error', ...duo(state, 'Mira', NARA,
      '“Oil on rust, and still my hands slip —” “That’s vice work, Mira. Bring the crank to me; four hands beat two.”',
      [{ who: 'mira', text: 'My hands slip on the rust…' }, { who: 'nara', text: 'Vice work, Mira. Bring it here.' }])];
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
    return say(state, 'Warden Gull', '“Kraa.” (Translation: the warden approves the chart, the tide-wright, the cartographer, and the general state of the sky.)');
  }
  if (choiceId === 'gullLeave' || choiceId === 'gullBye') {
    return say(state, 'Mira', 'The warden resumes its watch. Some of us have charts to finish.');
  }
  if (choiceId === 'naraBarometer') {
    state.flags.readBarometer = true;
    return duo(state, NARA, 'Mira',
      '“Falling fast, Mira — storm by midnight. Finish before the glass turns and the sky shuts.” “Then no dawdling. Winch, dome, chart.”',
      [{ who: 'nara', text: 'Storm by midnight, Mira.' }, { who: 'mira', text: 'Winch, dome, chart. No dawdling.' }]);
  }
  if (choiceId === 'naraCrank') {
    return duo(state, NARA, 'Mira',
      state.flags.crankOiled
        ? '“Crank’s sweet already. Brace the frame with me, then turn.”'
        : '“Rusty square-socket crank, toolbox by the steps. Bring it to me with the bench oil flask — select the crank, click me, and my vice frees it.”',
      [{ who: 'nara', text: state.flags.crankOiled ? 'Crank’s sweet. Brace, then turn.' : 'Crank plus oil, to my vice.' }, { who: 'mira', text: 'Understood, Nara.' }]);
  }
  if (choiceId === 'naraBrace') {
    if (!state.flags.crankOiled) {
      return duo(state, NARA, 'Mira',
        '“I’ll brace her gladly — once the crank turns sweet. Oil first, Mira: crank and flask, to my vice.”',
        [{ who: 'nara', text: 'Oil first, Mira. Then I brace.' }, { who: 'mira', text: 'Oil first. Right.' }]);
    }
    state.flags.naraBraced = true;
    return ['click', ...duo(state, NARA, 'Mira',
      '“Shoulder set, frame braced. Fit the oiled crank and turn, Mira.” “Turning — together!”',
      [{ who: 'nara', text: 'Braced! Turn, Mira!' }, { who: 'mira', text: 'Turning — together!' }])];
  }
  if (choiceId === 'naraDials') {
    return duo(state, NARA, 'Mira',
      '“Dawn order off your own chart, Mira: amber wakes, teal follows, violet sleeps last. Fit the planet arm first, then I’ll call them as you turn.”',
      [{ who: 'nara', text: 'Amber, teal, violet. I’ll call them.' }, { who: 'mira', text: 'And I’ll turn them true.' }]);
  }
  if (choiceId === 'naraEcho') {
    return duo(state, NARA, 'Mira',
      '“The keeper’s echo. She stepped out of that mirror the winter the dome cracked, and she’s waited for a cartographer ever since. Ask her — she answers once, and she points true.”',
      [{ who: 'nara', text: 'She’s waited for a cartographer, Mira.' }, { who: 'mira', text: 'Then I’d best ask well.' }]);
  }
  if (choiceId === 'naraCelebrate') {
    state.flags.naraCelebrated = true;
    return duo(state, NARA, 'Mira',
      '“Objective complete! Chart finished, orrery turning, stars readable — and not one hinge squeaking. Ring the star bell with me, Mira?” “Together, Nara. One toll for the finished sky.” “Kraa!”',
      [{ who: 'nara', text: 'Objective complete! Ring it with me?' }, { who: 'mira', text: 'Together, Nara!' }]);
  }
  if (choiceId === 'naraLeave') {
    return duo(state, 'Mira', NARA,
      '“Back to work, then.” “I’ll be right here, Mira — tools warm, rope in hand.”',
      [{ who: 'mira', text: 'Back to work, then.' }, { who: 'nara', text: 'Right here, Mira.' }]);
  }
  if (choiceId === 'askLeave') {
    return say(state, 'Mira', 'The glass dims. Some answers are enough.');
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
  act('toolbox-again', applyHotspot(s, 'toolbox'));
  act('chartTube', applyHotspot(s, 'chartTube'));
  act('oilFlask', applyHotspot(s, 'oilFlask'));
  act('tidePool', applyHotspot(s, 'tidePool'));
  act('barometer', applyHotspot(s, 'barometer'));
  act('nara', applyHotspot(s, 'nara'));
  act('naraBarometer', applyChoice(s, 'naraBarometer'));
  act('naraCrank', applyChoice(s, 'naraCrank'));
  act('bellRope', applyHotspot(s, 'bellRope'));
  act('gull', applyHotspot(s, 'gull'));
  act('gullTrade', applyChoice(s, 'gullTrade'));
  act('rusty-winch', applyHotspot(s, 'winch'));
  const rustyFailed = !s.flags.doorOpen;
  applySelect(s, 'crank');
  act('rusty-use', applyHotspot(s, 'winch'));
  const rustyUseFailed = !s.flags.doorOpen;
  act('combine-alone', applyCombine(s, 'oil', 'crank'));
  const combineAloneFailed = !s.flags.crankOiled && s.inv.includes('crank');
  if (s.selected !== 'crank') applySelect(s, 'crank');
  act('nara-oils', applyHotspot(s, 'nara'));
  const naraOiledCheck = s.flags.naraOiled === true && s.inv.includes('crankOiled');
  act('unbraced-winch', applyHotspot(s, 'winch'));
  const unbracedWinchFailed = !s.flags.doorOpen;
  act('nara-brace', applyHotspot(s, 'nara'));
  const naraBracedCheck = s.flags.naraBraced === true;
  act('oiled-winch', applyHotspot(s, 'winch'));
  act('door', applyHotspot(s, 'domeDoor'));
  applySelect(s, 'chart');
  act('chartTable', applyHotspot(s, 'chartTable'));
  act('drawer', applyHotspot(s, 'drawer'));
  act('desk', applyHotspot(s, 'desk'));
  act('desk-ink', applyHotspot(s, 'desk'));
  act('globe', applyHotspot(s, 'globe'));
  act('nara-map', applyHotspot(s, 'nara'));
  act('naraDials', applyChoice(s, 'naraDials'));
  act('naraEcho', applyChoice(s, 'naraEcho'));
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
  act('naraEnd', applyHotspot(s, 'naraEnd'));
  act('starBell', applyHotspot(s, 'starBell'));
  act('gullEnd', applyHotspot(s, 'gullEnd'));
  act('gullBless', applyChoice(s, 'gullBless'));
  applySelect(s, 'feather');
  act('drawingBoard', applyHotspot(s, 'drawingBoard'));
  act('nara-celebrate', applyHotspot(s, 'naraEnd'));
  act('naraCelebrate', applyChoice(s, 'naraCelebrate'));
  act('nightOrrery', applyHotspot(s, 'nightOrrery'));
  const objectiveComplete = objectiveFor(s).startsWith('Objective complete:');
  return {
    finished: s.finished,
    scene: s.scene,
    steps: s.steps,
    inventory: [...s.inv],
    checks: {
      rustyFailed, rustyUseFailed, combineAloneFailed, naraOiledCheck,
      unbracedWinchFailed, naraBracedCheck, wrongDialReset, bareClamFailed,
      objectiveComplete,
    },
    objective: objectiveFor(s),
    trace,
  };
}
