// Screenshot scenes (?shot=cover|bite|shop|abyss): each stages a real world state
// through the game's own rules and data, frozen at its densest, most readable frame.
import { SPECIES } from './data.js';
import { PHASE, SURFACE_Y, addLog, createWorld, recordRarity, rollCatch, spawnAmbient } from './world.js';

function seedProgress(world, coins, caught, questsDone = [0, 3, 6, 9, 14, 17]) {
  world.questDone = new Set(questsDone);
  world.coins = coins;
  world.caught = caught;
  world.casts = caught + 4;
  world.earned = coins + 640;
  world.perfects = 4;
  world.combo = 3;
  for (let i = 0; i < 14; i++) world.discovered.add(i);
  world.log = [];
}

function fillBag(world, ids) {
  world.bag = ids.map((id) => {
    const c = rollCatch(world, SPECIES[id]);
    c.kg = SPECIES[id].minKg + (SPECIES[id].maxKg - SPECIES[id].minKg) * 0.62;
    c.value = Math.round(c.kg * SPECIES[id].price * 1.2);
    return c;
  });
  world.bestKg = Math.max(...world.bag.map((c) => c.kg));
}

export function stageShot(name, seed = 7) {
  const world = createWorld(seed);
  world.t = 12.4;
  if (name === 'bite') {
    seedProgress(world, 486, 9);
    world.waterIndex = 2; world.weatherIndex = 2; world.baitIndex = 2;
    world.watersFished = new Set([0, 1, 2]);
    spawnAmbient(world);
    fillBag(world, [12, 13, 14]);
    world.phase = PHASE.BITE;
    world.bobber = { x: 842, y: SURFACE_Y + 10 };
    world.hookFish = { species: SPECIES[14], kg: 5.4, value: 372 };
    world.power = 0.88;
    world.message = 'BITE! Press SPACE / click NOW to hook!';
    addLog(world, '🎣 Parrot Wrasse 2.6kg · 164c');
    addLog(world, '🎣 Bay Snapper 4.1kg · 285c');
    addLog(world, '⛵ Travelled to Coral Bay');
    addLog(world, '☂ Rain — fish are biting fast!');
    world.ripples = [{ x: 842, y: SURFACE_Y + 4, r: 30, a: 0.7 }, { x: 842, y: SURFACE_Y + 4, r: 16, a: 0.9 }];
    return world;
  }
  if (name === 'shop') {
    seedProgress(world, 1240, 17);
    world.waterIndex = 1; world.weatherIndex = 0;
    world.watersFished = new Set([0, 1, 2]);
    world.owned = new Set(['rod1', 'line1', 'reel1', 'luck1', 'box1']);
    spawnAmbient(world);
    fillBag(world, [6, 7, 8, 9, 10, 2, 3, 14]);
    world.phase = PHASE.SHOP;
    world.message = 'Sell the day, buy gear, travel further.';
    addLog(world, '🎣 Crystal Salmon 9.8kg · 1,410c');
    addLog(world, '★ Quest: Catch 15 fish +280c');
    return world;
  }
  if (name === 'abyss') {
    seedProgress(world, 5210, 31, [0, 1, 3, 4, 6, 7, 9, 11, 14, 15, 17, 19, 21]);
    world.day = 6;
    world.waterIndex = 5; world.weatherIndex = 4; world.baitIndex = 4; world.dayTime = 0.92;
    world.watersFished = new Set([0, 1, 2, 3, 4, 5]);
    world.owned = new Set(['rod1', 'rod2', 'line1', 'line2', 'reel1', 'reel2', 'luck1', 'box1', 'box2', 'boat1']);
    for (let i = 0; i < 29; i++) world.discovered.add(i);
    spawnAmbient(world);
    fillBag(world, [30, 32, 33]);
    world.phase = PHASE.FIGHT;
    world.power = 0.94;
    world.hookFish = { species: SPECIES[34], kg: 118.5, value: 68400 };
    world.fight = { stamina: 118, maxStamina: 230, tension: 71, distance: 58, fishDir: 1, surge: 1, perfect: true };
    world.bobber = { x: 823, y: 468 };
    world.message = 'Hooked a Void Leviathan! Hold to reel, ease off in the red!';
    world.toast = 'PERFECT HOOK! +combo'; world.toastT = 3;
    addLog(world, '🎣 Abyss Angler 14.2kg · 4,510c');
    addLog(world, '🎣 Starfall Squid 9.6kg · 2,880c');
    addLog(world, '⛵ Travelled to Moonlit Abyss');
    addLog(world, '☁ Mist — rare fish stir…');
    recordRarity(world, 3);
    return world;
  }
  // cover: mid-fight at Dawnmere, fish on the line, log + quest visible
  seedProgress(world, 842, 12);
  world.waterIndex = 0; world.weatherIndex = 1; world.baitIndex = 1;
  world.watersFished = new Set([0, 1]);
  world.owned = new Set(['rod1', 'line1']);
  spawnAmbient(world);
  fillBag(world, [0, 2, 3, 4]);
  world.phase = PHASE.FIGHT;
  world.power = 0.9;
  world.hookFish = { species: SPECIES[4], kg: 6.8, value: 776 };
  world.fight = { stamina: 64, maxStamina: 118, tension: 58, distance: 52, fishDir: -1, surge: 1, perfect: true };
  world.bobber = { x: 779, y: 452 };
  world.message = 'Hooked a Dawn Koi! Hold to reel, ease off in the red!';
  world.toast = 'PERFECT HOOK! +combo'; world.toastT = 3;
  addLog(world, '🎣 Mirror Carp 4.4kg · 118c');
  addLog(world, '🎣 Golden Rudd 1.5kg · 47c');
  addLog(world, '🎣 Sun Perch 0.9kg · 15c');
  addLog(world, '★ Quest: Catch 5 fish +40c');
  addLog(world, '≋ Breeze over Dawnmere Pond');
  return world;
}
export const SHOT_NAMES = ['cover', 'bite', 'shop', 'abyss'];
