// main.mjs — the browser shell: canvas loop, mouse and keyboard input,
// the HUD (objective line, dialogue box, leather inventory strip), the
// procedural WebAudio score, and the deterministic ?shot= staging the
// screenshots are taken from. All rules live in logic.mjs; all paint in
// art.mjs. This file only connects them to the player.

import {
  createGame, applyHotspot, applyCombine, applyChoice, applySelect,
  visibleHotspots, objectiveFor, hintFor, ITEMS,
} from './logic.mjs';
import { paintScene, paintMira, paintPortrait, paintItemIcon, sparkle, rrect, SCENE_FLOOR } from './art.mjs';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280;
const H = 720;
const SERIF = 'Georgia, "Times New Roman", serif';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shotName = params.get('shot');

const state = createGame();
let miraX = 640;
let targetX = 640;
let facing = 1;
let pendingHotspot = null;
let hoverHotspot = null;
let focusIndex = -1;
let mouse = { x: -99, y: -99 };
let soundOn = true;
let winShown = false;
let forcedLabels = null;
let clock = 0;

// ------------------------------------------------------------ shot staging
// ?shot=cover|map|corridor|ending stages a real mid-game moment — the
// same state a player reaches — with the animation clock frozen, so the
// screenshots are honest renders and byte-repeatable.
function stageShot(name) {
  clock = 12.5;
  if (name === 'cover') {
    Object.assign(state.flags, {
      gotCrank: true, gotChart: true, gotOil: true, gotShell: true,
      readBarometer: true, bellRung: true,
    });
    state.inv = ['crank', 'chart', 'oil', 'shell'];
    miraX = targetX = 655;
    facing = 1;
    state.dialogue = {
      speaker: 'Mira',
      text: 'Low tide, and the observatory is mine to read — if the dome lets me in. First: a way through that door.',
      choices: null,
    };
    forcedLabels = ['barometer', 'gull', 'bellRope', 'winch', 'domeDoor'];
  } else if (name === 'map') {
    state.scene = 'map';
    Object.assign(state.flags, {
      gotCrank: true, gotChart: true, gotOil: true, crankOiled: true,
      doorOpen: true, chartPlaced: true, gotArm: true, gotOpener: true,
      gotShell: true, gotFeather: true, gotInk: true,
    });
    state.inv = ['arm', 'opener', 'ink', 'feather'];
    miraX = targetX = 470;
    facing = 1;
    state.dialogue = {
      speaker: 'The Keeper’s Echo',
      text: 'You have the cartographer’s hands. Ask, and the glass will answer once.',
      choices: [
        { id: 'askDials', label: 'Ask about the dials' },
        { id: 'askLens', label: 'Ask about the lens' },
        { id: 'askLeave', label: 'Step away' },
      ],
    };
    forcedLabels = ['chartTable', 'orrery', 'globe', 'echo', 'dialTeal'];
  } else if (name === 'corridor') {
    state.scene = 'corridor';
    Object.assign(state.flags, {
      gotCrank: true, gotChart: true, gotOil: true, crankOiled: true,
      doorOpen: true, chartPlaced: true, gotArm: true, armInstalled: true,
      dialsSolved: true, gotOpener: true, gotKelp: true, gotShell: true,
      gotFeather: true, gotInk: true, gotCompass: true, valveTurned: true,
    });
    state.inv = ['opener', 'kelp', 'ink', 'compass'];
    miraX = targetX = 470;
    facing = 1;
    state.dialogue = {
      speaker: 'Mira',
      text: 'The sea is on the other side of a finger’s width of glass. And there — the clam the keeper spoke of.',
      choices: null,
    };
    forcedLabels = ['clam', 'valve', 'chest', 'plaque', 'porthole'];
  } else if (name === 'ending') {
    state.scene = 'ending';
    Object.assign(state.flags, {
      gotCrank: true, gotChart: true, gotOil: true, crankOiled: true,
      doorOpen: true, chartPlaced: true, gotArm: true, armInstalled: true,
      dialsSolved: true, gotOpener: true, gotKelp: true, gotLens: true,
      lensInstalled: true, gotShell: true, gotFeather: true, gotInk: true,
      gotCompass: true, valveTurned: true, gullBlessed: true,
    });
    state.inv = ['kelp', 'ink', 'feather', 'compass'];
    state.finished = true;
    miraX = targetX = 700;
    facing = -1;
    state.dialogue = {
      speaker: 'Mira',
      text: 'There. Every star in its place, every tide accounted for. The observatory can be read again — and so can the sky.',
      choices: null,
    };
    forcedLabels = ['starBell', 'telescope', 'drawingBoard', 'nightOrrery', 'gullEnd'];
  }
}
if (shotName) stageShot(shotName);

// ------------------------------------------------------------------ audio
let audio = null;
function ensureAudio() {
  if (audio || !soundOn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ac = new AC();
  const master = ac.createGain();
  master.gain.value = 0.5;
  master.connect(ac.destination);
  // a slow wash of filtered noise for the tide
  const len = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const wash = ac.createGain();
  wash.gain.value = 0.05;
  src.connect(filter).connect(wash).connect(master);
  src.start();
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(wash.gain);
  lfo.start();
  audio = { ac, master };
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!audio) return;
  const { ac, master } = audio;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(master);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

function playEvents(events) {
  if (!soundOn) return;
  ensureAudio();
  if (!audio) return;
  for (const e of events) {
    if (e === 'click') tone(660, 0, 0.08, 'triangle', 0.08);
    else if (e === 'take') { tone(523, 0, 0.14); tone(784, 0.09, 0.2); }
    else if (e === 'combine') { tone(392, 0, 0.12, 'triangle'); tone(587, 0.08, 0.18, 'triangle'); }
    else if (e === 'solve') { tone(523, 0, 0.2); tone(659, 0.1, 0.2); tone(784, 0.2, 0.24); tone(1047, 0.3, 0.34); }
    else if (e === 'door') { tone(196, 0, 0.4, 'sawtooth', 0.05); tone(294, 0.18, 0.4, 'sawtooth', 0.04); }
    else if (e === 'error') tone(147, 0, 0.22, 'square', 0.05);
    else if (e === 'finish') { tone(523, 0, 0.5); tone(659, 0.12, 0.5); tone(784, 0.24, 0.6); tone(1047, 0.36, 0.9); }
    else if (e === 'travel') tone(440, 0, 0.12, 'triangle', 0.07);
    else if (e === 'bell') { tone(659, 0, 0.7, 'triangle', 0.14); tone(988, 0.02, 0.5, 'sine', 0.07); tone(1319, 0.05, 0.34, 'sine', 0.04); }
  }
}

// ------------------------------------------------------------------ input
function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

const BUTTONS = [
  { id: 'hint', label: 'Hint', x: 1012, y: 8, w: 78, h: 30 },
  { id: 'sound', label: 'Sound', x: 1100, y: 8, w: 86, h: 30 },
  { id: 'restart', label: 'Restart', x: 1196, y: 8, w: 76, h: 30 },
];

function invSlot(i) {
  return { x: 18 + i * 72, y: 644, w: 62, h: 62 };
}

function choiceRects() {
  if (!state.dialogue?.choices) return [];
  return state.dialogue.choices.map((c, i) => ({
    id: c.id, label: c.label, x: 806, y: 552 + i * 27, w: 438, h: 23,
  }));
}

const SHORT_NAMES = {
  oil: 'Oil', crank: 'Crank', crankOiled: 'Crank', chart: 'Chart',
  arm: 'Arm', opener: 'Opener', lens: 'Lens', kelp: 'Kelp',
  shell: 'Shell', feather: 'Feather', ink: 'Ink', compass: 'Compass',
};

function hotspotAt(x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function announce() {
  const d = state.dialogue;
  statusEl.textContent = d ? `${d.speaker}: ${d.text}` : objectiveFor(state);
}

function fireHotspot(h) {
  const events = applyHotspot(state, h.id);
  playEvents(events);
  announce();
}

function restart() {
  const fresh = createGame();
  Object.assign(state, fresh);
  miraX = targetX = 640;
  facing = 1;
  pendingHotspot = null;
  winShown = false;
  state.dialogue = {
    speaker: 'Mira',
    text: 'Low tide. The observatory is mine to read — if the dome lets me in.',
    choices: null,
  };
  announce();
}

function onClick(x, y) {
  ensureAudio();
  if (audio?.ac.state === 'suspended') audio.ac.resume();
  // top buttons
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'hint') {
        state.dialogue = { speaker: 'Mira', text: hintFor(state), choices: null };
        playEvents(['click']);
      } else if (b.id === 'sound') {
        soundOn = !soundOn;
        if (soundOn) ensureAudio();
      } else if (b.id === 'restart') restart();
      announce();
      return;
    }
  }
  // win overlay restart
  if (winShown && x >= 540 && x <= 740 && y >= 430 && y <= 472) {
    restart();
    return;
  }
  // dialogue: choices first, otherwise click to continue
  if (state.dialogue) {
    for (const c of choiceRects()) {
      if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
        playEvents(applyChoice(state, c.id));
        announce();
        return;
      }
    }
    if (y >= 544 && y <= 632) {
      if (!state.dialogue.choices) {
        state.dialogue = null;
        if (state.finished) winShown = true;
        playEvents(['click']);
        announce();
      }
      return;
    }
  }
  // inventory strip
  if (y >= 636) {
    for (let i = 0; i < state.inv.length; i += 1) {
      const s = invSlot(i);
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
        const item = state.inv[i];
        if (state.selected && state.selected !== item) {
          playEvents(applyCombine(state, state.selected, item));
        } else {
          playEvents(applySelect(state, item));
        }
        announce();
        return;
      }
    }
    return;
  }
  // scene: hotspot or walk
  const h = hotspotAt(x, y);
  if (h) {
    if (Math.abs(miraX - h.walkX) < 26) {
      facing = h.x + h.w / 2 >= miraX ? 1 : -1;
      fireHotspot(h);
    } else {
      targetX = h.walkX;
      pendingHotspot = h;
    }
    return;
  }
  targetX = Math.max(70, Math.min(1210, x));
  pendingHotspot = null;
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toStage(event);
  hoverHotspot = hotspotAt(mouse.x, mouse.y);
  canvas.style.cursor = hoverHotspot || mouse.y >= 636 || mouse.y <= 46 ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => {
  const p = toStage(event);
  onClick(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (state.dialogue && !state.dialogue.choices) {
      state.dialogue = null;
      if (state.finished) winShown = true;
      announce();
    } else if (focusIndex >= 0) {
      const list = visibleHotspots(state);
      const h = list[focusIndex % list.length];
      if (h) {
        targetX = h.walkX;
        pendingHotspot = h;
      }
    }
  } else if (key === 'h') {
    state.dialogue = { speaker: 'Mira', text: hintFor(state), choices: null };
    announce();
  } else if (key === 'm') {
    soundOn = !soundOn;
    if (soundOn) ensureAudio();
  } else if (key === 'r') restart();
  else if (key === 'tab') {
    event.preventDefault();
    const list = visibleHotspots(state);
    focusIndex = (focusIndex + 1) % Math.max(1, list.length);
    hoverHotspot = list[focusIndex] ?? null;
  } else if (/^[1-9]$/.test(key)) {
    const item = state.inv[Number(key) - 1];
    if (item) playEvents(applySelect(state, item));
  } else if (key === 'arrowleft') { targetX = Math.max(70, miraX - 120); pendingHotspot = null; }
  else if (key === 'arrowright') { targetX = Math.min(1210, miraX + 120); pendingHotspot = null; }
  else if (key === 'escape') { state.selected = null; state.dialogue = null; }
});

// ---------------------------------------------------------------- drawing
function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function drawLabel(x, y, text) {
  ctx.font = `600 17px ${SERIF}`;
  const w = ctx.measureText(text).width + 26;
  const lx = Math.max(8, Math.min(W - w - 8, x - w / 2));
  const ly = Math.max(52, y);
  ctx.fillStyle = 'rgba(14,16,32,0.88)';
  rrect(ctx, lx, ly, w, 28, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 1.6;
  rrect(ctx, lx, ly, w, 28, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + w / 2, ly + 15);
}

function drawHud(t) {
  // objective bar
  const bar = ctx.createLinearGradient(0, 0, 0, 46);
  bar.addColorStop(0, 'rgba(10,12,26,0.92)');
  bar.addColorStop(1, 'rgba(10,12,26,0.78)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 46, W, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `italic 600 19px ${SERIF}`;
  ctx.fillStyle = '#f2e3bb';
  ctx.fillText(`✦ ${objectiveFor(state)}`, 16, 24);
  ctx.font = `15px ${SERIF}`;
  ctx.fillStyle = 'rgba(242,227,187,0.65)';
  ctx.textAlign = 'right';
  ctx.fillText('The Cartographer of the Sunken Observatory', 1000, 24);
  for (const b of BUTTONS) {
    const active = b.id === 'sound' && soundOn;
    ctx.fillStyle = active ? 'rgba(201,164,92,0.32)' : 'rgba(20,22,42,0.9)';
    rrect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 1.4;
    rrect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `600 15px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText(b.id === 'sound' ? (soundOn ? 'Sound ♪' : 'Muted') : b.label, b.x + b.w / 2, b.y + 16);
  }
  // inventory strip: tooled leather and brass
  const leather = ctx.createLinearGradient(0, 636, 0, H);
  leather.addColorStop(0, '#5d3a1e');
  leather.addColorStop(0.5, '#4a2c16');
  leather.addColorStop(1, '#33200f');
  ctx.fillStyle = leather;
  ctx.fillRect(0, 636, W, H - 636);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 636, W, 2.5);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 30; x < W; x += 90) ctx.fillRect(x, 640, 2, H - 644);
  ctx.fillStyle = '#e8c877';
  for (const rx of [12, W - 12]) {
    ctx.beginPath();
    ctx.arc(rx, 678, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = `600 14px ${SERIF}`;
  ctx.fillStyle = 'rgba(255,233,168,0.8)';
  ctx.textAlign = 'right';
  ctx.fillText('SATCHEL', W - 24, 660);
  ctx.font = `italic 13px ${SERIF}`;
  ctx.fillStyle = 'rgba(255,233,168,0.55)';
  ctx.fillText(state.selected ? `${ITEMS[state.selected].name} — click a hotspot, or another item` : 'click an item to hold it', W - 24, 682);
  for (let i = 0; i < 7; i += 1) {
    const s = invSlot(i);
    const item = state.inv[i];
    const selected = item && state.selected === item;
    ctx.fillStyle = selected ? 'rgba(255,220,150,0.28)' : 'rgba(16,10,4,0.55)';
    rrect(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(201,164,92,0.7)';
    ctx.lineWidth = selected ? 2.6 : 1.4;
    rrect(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.stroke();
    if (item) {
      paintItemIcon(ctx, item, s.x + s.w / 2, s.y + 26, 42);
      ctx.font = `600 11px ${SERIF}`;
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(SHORT_NAMES[item] ?? ITEMS[item].name, s.x + s.w / 2, s.y + 53);
    }
  }
  // dialogue panel
  const d = state.dialogue;
  if (d) {
    const panel = ctx.createLinearGradient(0, 544, 0, 632);
    panel.addColorStop(0, 'rgba(16,18,38,0.96)');
    panel.addColorStop(1, 'rgba(10,12,28,0.97)');
    ctx.fillStyle = panel;
    rrect(ctx, 14, 544, W - 28, 88, 14);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2;
    rrect(ctx, 14, 544, W - 28, 88, 14);
    ctx.stroke();
    paintPortrait(ctx, 76, 588, 37, t, d.speaker);
    ctx.textAlign = 'left';
    ctx.font = `700 18px ${SERIF}`;
    ctx.fillStyle = '#e8c877';
    ctx.fillText(d.speaker, 130, 564);
    ctx.font = `18px ${SERIF}`;
    ctx.fillStyle = '#f6ecd4';
    const lines = wrapText(d.text, d.choices ? 640 : 1090, `18px ${SERIF}`);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 130, 588 + i * 22));
    if (d.choices) {
      for (const c of choiceRects()) {
        const hot = mouse.x >= c.x && mouse.x <= c.x + c.w && mouse.y >= c.y && mouse.y <= c.y + c.h;
        ctx.fillStyle = hot ? 'rgba(201,164,92,0.4)' : 'rgba(201,164,92,0.16)';
        rrect(ctx, c.x, c.y, c.w, c.h, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(201,164,92,0.8)';
        ctx.lineWidth = 1.2;
        rrect(ctx, c.x, c.y, c.w, c.h, 8);
        ctx.stroke();
        ctx.font = `600 15px ${SERIF}`;
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(`› ${c.label}`, c.x + 12, c.y + 12);
      }
    } else {
      ctx.font = `italic 13px ${SERIF}`;
      ctx.fillStyle = 'rgba(246,236,212,0.55)';
      ctx.textAlign = 'right';
      ctx.fillText('click or press space to continue', W - 34, 618);
    }
  }
  // win overlay
  if (winShown) {
    ctx.fillStyle = 'rgba(6,8,20,0.62)';
    ctx.fillRect(0, 46, W, 590);
    ctx.fillStyle = 'rgba(16,18,38,0.97)';
    rrect(ctx, 340, 240, 600, 250, 18);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2.4;
    rrect(ctx, 340, 240, 600, 250, 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = `700 34px ${SERIF}`;
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('✦ The Chart Is Complete ✦', W / 2, 300);
    ctx.font = `18px ${SERIF}`;
    ctx.fillStyle = '#f6ecd4';
    const lines = wrapText(
      'The orrery turns in time with the sky, the lens drinks the starlight, and Mira’s chart holds every star the tide tried to take. The Sunken Observatory can be read again.',
      520, `18px ${SERIF}`,
    );
    lines.forEach((line, i) => ctx.fillText(line, W / 2, 344 + i * 25));
    ctx.font = `italic 15px ${SERIF}`;
    ctx.fillStyle = 'rgba(246,236,212,0.7)';
    ctx.fillText(`Finished in ${state.steps} actions. Thank you for playing.`, W / 2, 416);
    ctx.fillStyle = 'rgba(201,164,92,0.3)';
    rrect(ctx, 540, 430, 200, 42, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    rrect(ctx, 540, 430, 200, 42, 10);
    ctx.stroke();
    ctx.font = `700 18px ${SERIF}`;
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Play Again', W / 2, 452);
  }
}

function draw(t) {
  paintScene(ctx, state, t, seed + (state.scene === 'map' ? 101 : state.scene === 'corridor' ? 202 : state.scene === 'ending' ? 303 : 0));
  const walking = Math.abs(targetX - miraX) > 4;
  const groundY = SCENE_FLOOR[state.scene];
  if (state.inv.includes('kelp')) {
    const g = ctx.createRadialGradient(miraX, groundY - 130, 6, miraX, groundY - 130, 150);
    g.addColorStop(0, 'rgba(140,255,190,0.22)');
    g.addColorStop(1, 'rgba(140,255,190,0)');
    ctx.fillStyle = g;
    ctx.fillRect(miraX - 150, groundY - 280, 300, 300);
  }
  paintMira(ctx, miraX, groundY, t, walking, facing);
  // hotspot sparkles, then at most five labels, nearest first
  const list = visibleHotspots(state);
  list.forEach((h, i) => sparkle(ctx, h.x + h.w / 2, h.y + 10, t, i * 1.37));
  let labelled = [];
  if (forcedLabels) {
    labelled = list.filter((h) => forcedLabels.includes(h.id));
  } else {
    const byDistance = [...list].sort((a, b) => {
      const da = Math.abs(a.x + a.w / 2 - miraX);
      const db = Math.abs(b.x + b.w / 2 - miraX);
      return da - db;
    });
    if (hoverHotspot) labelled.push(hoverHotspot);
    for (const h of byDistance) {
      if (labelled.length >= 5) break;
      if (!labelled.includes(h) && Math.abs(h.x + h.w / 2 - miraX) < 340) labelled.push(h);
    }
  }
  for (const h of labelled.slice(0, 5)) {
    drawLabel(h.x + h.w / 2, h.y - 34, state.selected ? `${ITEMS[state.selected].name} → ${h.label}` : h.label);
  }
  drawHud(t);
}

// ------------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shotName) clock += dt;
  const t = clock;
  const dx = targetX - miraX;
  if (Math.abs(dx) > 4) {
    facing = dx > 0 ? 1 : -1;
    miraX += Math.sign(dx) * Math.min(Math.abs(dx), 280 * dt);
  } else if (pendingHotspot) {
    const h = pendingHotspot;
    pendingHotspot = null;
    facing = h.x + h.w / 2 >= miraX ? 1 : -1;
    fireHotspot(h);
  }
  draw(t);
  requestAnimationFrame(frame);
}

function fitStage() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitStage);
fitStage();

if (!shotName) {
  state.dialogue = {
    speaker: 'Mira',
    text: 'Low tide. The observatory is mine to read — if the dome lets me in. Click to walk; click things that glitter.',
    choices: null,
  };
}
announce();
requestAnimationFrame(frame);
