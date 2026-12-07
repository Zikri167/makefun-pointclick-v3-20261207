// main.ts — hand-in for The Cartographer of the Sunken Observatory.
//
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser; it plays offline with no network request). This program
// proves the adventure can be finished, then hands the entry in: it copies
// game/ and screenshots/ beside this file into the output directory and
// writes dossier.json there with the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The proof runs first: simulateSolve() plays the whole puzzle chain
// against the very state machine the browser uses (game/src/logic.mjs),
// including the failures a careless player would hit. If any check fails,
// this program refuses to write a dossier for a game that cannot be won.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';
import { simulateSolve } from './game/src/logic.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- selftest: the full solution, plus the guards around it -------------
const proof = simulateSolve();
const guardLines = Object.entries(proof.checks).map(
  ([name, ok]) => `selftest guard ${name}: ${ok ? 'held' : 'BROKEN'}`,
);
const summary = [
  'selftest: The Cartographer of the Sunken Observatory',
  `selftest finished: ${proof.finished}`,
  `selftest final scene: ${proof.scene}`,
  `selftest steps: ${proof.steps}`,
  `selftest inventory at end: ${proof.inventory.join(', ') || '(empty)'}`,
  ...guardLines,
  `selftest objective at end: ${proof.objective}`,
  `selftest trace: ${proof.trace.join(' | ')}`,
];
for (const line of summary) console.log(line);
const guardsHeld = Object.values(proof.checks).every(Boolean);
if (!proof.finished || !guardsHeld) {
  console.error('selftest: the adventure did not complete cleanly; no dossier written.');
  process.exit(1);
}

// --- hand-in: copy the game and its screenshots, write the dossier ------
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`dossier written to ${join(out, 'dossier.json')}`);
