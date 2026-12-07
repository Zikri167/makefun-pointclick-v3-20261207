# makefun-pointclick-v3-20261207

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Zikri167/makefun-pointclick-v3-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Zikri167/makefun-pointclick-v3-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## The Cartographer of the Sunken Observatory

At low tide the glass observatory stands half-drowned, its great orrery stalled and its star charts unreadable. You are Mira, a young cartographer, and the tide gives you one evening to read the building again: free the rusted door crank with oil and a friend's help, learn the dial order from a chart fragment, ask the Keeper's Echo what the glass remembers, pry a crystal lens from the great clam in the underwater corridor, and set the orrery turning until the stars line up over the terrace.

Nara the tide-wright works beside you — she trades, hints, and argues, and the Warden Gull keeps its own counsel on the terrace post. Every puzzle is chained from things you can see: crank and oil, chart and dials, opener and clam, lens and orrery. There are no dead ends; a wrong dial simply resets, and the hint key always names the next thread.

The game is painted in layered canvas — a sunset terrace under a cracked dome, a brass map room, a caustic-lit glass corridor with fish drifting past, and a starry ending where the finished chart meets the sky. All sound is synthesized in WebAudio. No libraries, no network: it plays offline from plain static files.

Controls: click to walk and act, click a satchel item to hold it and click where to use it, Tab focuses hotspots, 1–9 pick items, arrow keys walk, Space advances dialogue, H hints, M toggles sound, R restarts.

## Run it

Serve the `game/` folder with any static file server and open it in a desktop browser:

```sh
cd game
python3 -m http.server 8000
```

To verify the entry the way the grader does, run the hand-in program from the repository root:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/`, writes `out/dossier.json`, and plays the full solution through the same puzzle code a player's clicks use.

---

<sub>Entered on [make.fun](https://make.fun/?ref=63s6rw9w&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)</sub>
