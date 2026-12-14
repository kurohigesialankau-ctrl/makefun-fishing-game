# Tidebound Angler — 36 Species, 6 Waters, 5 Weathers, 24 Quests, 18 Upgrades

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kurohigesialankau-ctrl/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kurohigesialankau-ctrl/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original desktop-browser fishing game built for the
[make.fun bounty](https://make.fun/bounty/best-fishing-game-20261213-1200):
cast from the dock, watch the bobber, hook on the bite, then fight the fish
on a tension line — every catch is counted, logged, weighed and sold at the
harbour shop so the day's worth is always on screen.

## The game

- **36 species** in 5 rarities (Common → Legendary), from a 0.1 kg Pond Dace
  to a 320 kg Eclipse Whale Shark, each with its own colours, weight range,
  price per kilo and fight strength.
- **6 waters** to unlock and travel between: Dawnmere Pond, Willow River,
  Coral Bay, Mistfall Lake, Ember Reef and the bioluminescent Moonlit Abyss —
  each with its own sky, hills, water and fish.
- **5 weathers** (clear, breeze, rain, storm, mist) that change bite speed
  and rare-fish odds, plus a day cycle with sun, moon and stars.
- **Real fishing loop**: charge-cast power meter with a deep-spot zone,
  bobber waiting, a split-second bite window with PERFECT HOOK bonuses, and
  a fight where holding reels in but builds tension — red zone snaps the line.
- **Catch log + harbour shop**: every fish is counted in the log with weight
  and value; sell the bag, then spend coins on **18 upgrades** (rods, lines,
  reels, luck, tackle boxes, boats) and 6 baits.
- **24 quests** with coin rewards and an on-screen progress bar, combos,
  species collection (x/36), day-end summary, and synthesized WebAudio sounds
  (cast, splash, bite, reel clicks, catch jingle) — no audio files.

## Play

Serve `game/` with any static server and open it in desktop Chrome — no
network, no build step:

```sh
node serve.ts
# open http://localhost:8080
```

Hold/release `Space` or mouse to cast · `Space`/click to hook on the bite ·
hold to reel, ease off when the fish runs · `B` bait · `←`/`→` travel waters ·
`S` shop & log · `N` end day · `R` new run.

## Layout

- `game/src/data.js` — 36 species, 6 waters, 5 weathers, 6 baits, 18 upgrades, 24 quests
- `game/src/world.js` — cast/wait/hook/fight rules, shop, travel, quests
- `game/src/render.js` — layered sky/water/dock/angler/fish rendering, HUD, log, shop
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/shots.js` — the four staged screenshot scenes, real game states
- `game/src/main.js` — keyboard/mouse input and the game loop
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

`shots.json` lists the four scenes; each is a real render of this game's own
code in a browser (`?shot=cover|bite|shop|abyss&seed=7`):

1. `1-cover.jpg` — fighting a Dawn Koi on the line, catch log and quest visible
2. `2-bite.jpg` — the bite moment in rainy Coral Bay, bobber down, "!" up
3. `3-shop.jpg` — harbour shop: today's catch table and 18 upgrades
4. `4-abyss.jpg` — night fight with a 118 kg Void Leviathan in the Moonlit Abyss

## Credits

All art, names and sounds are original, drawn and synthesized in code.
No external assets, no libraries. Built as an entry for make.fun.
