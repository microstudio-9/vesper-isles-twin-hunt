# Vesper Isles: The Twin Hunt — make.fun best spot the difference game entry

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/microstudio-9/vesper-isles-twin-hunt/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/microstudio-9/vesper-isles-twin-hunt/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Every island in the Vesper Isles has a twin — same harbor, same market
lane, same glass dome, same snowy observatory. The mischief sprites
swapped a few details between the twins overnight: a lighthouse lamp
went dark, a roof cat turned ginger, a crescent moon hid. Ring every
swap before the lanterns dim. A spot-the-difference hunt for the
desktop browser, played offline from static files — entry for the
[make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

![Vesper Harbor hunt](screenshots/1-cover-harbor-hunt.jpg)

## The eight hunts

Four painted islands, each visited twice — once in its own light,
once at dusk when the sprites swap more, and bolder:

1. **Vesper Harbor** — 5 swaps at dawn among the fishing boats
2. **Lantern Market** — 6 swaps in the night lane of paper moons
3. **The Glass Conservatory** — 7 swaps under a teal dome
4. **Starfall Observatory** — 8 swaps frozen into village snow
5. **Vesper Harbor at Dusk** — 7 bolder swaps under dusk lanterns
6. **Lantern Market, Deep Night** — 8 swaps, every stall hides one
7. **The Conservatory at Dusk** — 9 swaps as the dome cools to violet
8. **Starfall, Last Light** — the final 10 swaps

Each find rings both twins in gold, bursts into lantern sparks, names
the swap ("The stone owl woke up"), and lights one paper lantern on
the dock below. Combos climb the score, wrong marks cost 5 seconds,
and three hints per hunt pulse toward a hidden swap. Hovering raises
the **twin loupe**: the same spot magnified 2.3x on both panels at
once, so a swap can be compared without eye travel (key L or the
TWIN LOUPE button toggles it). Finish fast and
clean for three stars; progress and stars are saved between visits.

## Play

Open `game/index.html` in a desktop browser — no build step, no
network. Click either twin where they differ; hover to raise the twin loupe.
Keyboard: arrows move
the crosshair, Tab switches twin, Enter marks, H spends a hint,
R restarts, Esc returns to the island map, M mutes the synthesized
chimes and ambient pad.

## How it is built

- `game/src/levels.js` — the eight hunts; every difference has a name,
  a centre and a find radius
- `game/src/hunt.js` — the rules: timer, combo, hints, wrong marks
- `game/src/render.js` — twin panels, gold find-rings, lantern dock,
  island map, star payoff
- `game/src/audio.js` — WebAudio chimes that climb with the combo
- `game/assets/` — the painted twin panels (WebP); differences are
  baked into the twin so clicks land exactly where the art changed
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes the dossier with the kit's vendored library

MIT licensed. Original world, art direction, names and code — the
sprites, however, accept no responsibility for the swaps.
