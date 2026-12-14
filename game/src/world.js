// Tidebound Angler rules: cast, wait, hook, fight, land, sell, upgrade, quest.
// Pure state + step functions so screenshot scenes can stage real game states.
import { BAITS, QUESTS, SPECIES, UPGRADES, WATERS, WEATHERS, speciesInWater } from './data.js';

export const PHASE = { AIM: 'aim', CHARGE: 'charge', FLY: 'fly', WAIT: 'wait', BITE: 'bite', FIGHT: 'fight', CAUGHT: 'caught', SHOP: 'shop', DAYEND: 'dayend' };
export const SURFACE_Y = 330;
export const DOCK_X = 215;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed = 7) {
  const rand = mulberry32(seed);
  const world = {
    rand, seed, t: 0, phase: PHASE.AIM, message: 'Hold SPACE / mouse to charge your cast!',
    coins: 60, day: 1, dayTime: 0.32, casts: 0, caught: 0, earned: 0, perfects: 0,
    waterIndex: 0, weatherIndex: 1, baitIndex: 0, angle: -0.72, power: 0, chargeDir: 1,
    bobber: { x: 430, y: SURFACE_Y }, hookFish: null, fight: null, lastCatch: null,
    biteTimer: 0, biteWindow: 0, waitTimer: 0, combo: 0, bestKg: 0,
    bag: [], log: [], discovered: new Set(), watersFished: new Set([0]),
    owned: new Set(), questDone: new Set(), shopTab: 'sell', paused: false,
    ambient: [], particles: [], ripples: [], toast: '', toastT: 0,
  };
  spawnAmbient(world);
  addLog(world, 'Day 1 at Dawnmere Pond — good fishing!');
  return world;
}

export function stats(world) {
  const count = (stat) => UPGRADES.filter((u) => u.stat === stat && world.owned.has(u.id)).length;
  return {
    rod: 1 + count('rod') * 0.45,
    line: 1 + count('line') * 0.4,
    reel: 1 + count('reel') * 0.4,
    luck: count('luck') * 0.35,
    bagMax: 8 + count('box') * 6,
    boat: count('boat'),
  };
}

export function spawnAmbient(world) {
  world.ambient = [];
  const pool = speciesInWater(world.waterIndex);
  for (let i = 0; i < 13; i++) {
    const sp = pool[Math.floor(world.rand() * pool.length)];
    world.ambient.push({
      species: sp, x: 340 + (i % 7) * 128 + world.rand() * 70, y: 398 + (i % 4) * 66 + world.rand() * 34,
      dir: world.rand() < 0.5 ? -1 : 1, speed: 14 + world.rand() * 38,
      size: 0.42 + world.rand() * 0.55, phase: world.rand() * 6.28,
    });
  }
}

export function addLog(world, text) {
  world.log.unshift(text);
  world.log = world.log.slice(0, 7);
}
export function toast(world, text) { world.toast = text; world.toastT = 3.2; }

export function startCharge(world) {
  if (world.phase !== PHASE.AIM) return false;
  world.phase = PHASE.CHARGE; world.power = 0; world.chargeDir = 1;
  world.message = 'Release to cast — green zone = deep spot!';
  return true;
}

export function releaseCast(world) {
  if (world.phase !== PHASE.CHARGE) return false;
  const bait = BAITS[world.baitIndex];
  if (world.coins < bait.cost) { world.baitIndex = 0; }
  world.coins -= BAITS[world.baitIndex].cost;
  world.casts += 1;
  const dist = 190 + world.power * 640;
  world.bobber = { x: Math.min(1210, DOCK_X + 70 + dist), y: SURFACE_Y, fromX: DOCK_X + 70, fromY: 215, flyT: 0 };
  world.phase = PHASE.FLY;
  world.message = world.power > 0.82 ? 'Perfect deep cast!' : world.power > 0.5 ? 'Nice cast!' : 'Short cast…';
  if (world.power > 0.82) world.combo += 1;
  return true;
}

export function pickSpecies(world) {
  const weather = WEATHERS[world.weatherIndex];
  const luck = stats(world).luck + (world.power > 0.82 ? 0.25 : 0);
  const pool = speciesInWater(world.waterIndex).map((sp) => {
    let w = [100, 55, 24, 9, 3][sp.rarity];
    if (sp.rarity >= 2) w *= weather.rare * (1 + luck) * (0.7 + BAITS[world.baitIndex].power * 0.3);
    return { sp, w };
  });
  let total = pool.reduce((s, p) => s + p.w, 0);
  let roll = world.rand() * total;
  for (const p of pool) { roll -= p.w; if (roll <= 0) return p.sp; }
  return pool[0].sp;
}

export function rollCatch(world, species) {
  const skew = Math.pow(world.rand(), 1.6);
  const kg = species.minKg + skew * (species.maxKg - species.minKg);
  const value = Math.max(3, Math.round(kg * species.price * (1 + species.rarity * 0.22)));
  return { species, kg, value, day: world.day };
}

function beginWait(world) {
  world.phase = PHASE.WAIT;
  const bait = BAITS[world.baitIndex];
  const weather = WEATHERS[world.weatherIndex];
  world.waitTimer = (2.2 + world.rand() * 4.5) / (bait.power * weather.bite);
  world.message = 'Waiting for a bite… watch the bobber!';
  world.ripples.push({ x: world.bobber.x, y: SURFACE_Y + 4, r: 4, a: 0.8 });
}

export function hookAttempt(world) {
  if (world.phase === PHASE.BITE) {
    const perfect = world.biteWindow > 0.55;
    if (perfect) { world.perfects += 1; toast(world, 'PERFECT HOOK! +combo'); world.combo += 1; }
    const species = pickSpecies(world);
    world.hookFish = rollCatch(world, species);
    world.fight = {
      stamina: 55 + species.fight * 42 + world.hookFish.kg * 0.7,
      maxStamina: 55 + species.fight * 42 + world.hookFish.kg * 0.7,
      tension: 34, distance: 62 + world.power * 30, fishDir: 1, surge: 0, perfect,
    };
    world.phase = PHASE.FIGHT;
    world.message = `Hooked a ${species.name}! Hold to reel, ease off in the red!`;
    return 'hooked';
  }
  if (world.phase === PHASE.WAIT) {
    world.combo = 0; world.phase = PHASE.AIM;
    world.message = 'Too soon — you scared it off. Cast again!';
    return 'early';
  }
  return null;
}

export function landFish(world) {
  const c = world.hookFish;
  world.caught += 1;
  world.bestKg = Math.max(world.bestKg, c.kg);
  world.discovered.add(c.species.id);
  if (world.bag.length < stats(world).bagMax) world.bag.push(c);
  else { world.coins += c.value; world.earned += c.value; }
  world.lastCatch = c;
  world.phase = PHASE.CAUGHT;
  world.message = `Caught ${c.species.name} — ${c.kg.toFixed(2)} kg, worth ${c.value} coins!`;
  addLog(world, `🎣 ${c.species.name} ${c.kg.toFixed(1)}kg · ${c.value}c`);
  checkQuests(world);
  return c;
}

export function escapeFish(world, why) {
  world.combo = 0; world.phase = PHASE.AIM; world.hookFish = null; world.fight = null;
  world.message = why;
  addLog(world, '💨 A fish escaped…');
}

export function sellBag(world) {
  const total = world.bag.reduce((s, c) => s + c.value, 0);
  world.coins += total; world.earned += total; world.bag = [];
  if (total > 0) { addLog(world, `💰 Sold the catch for ${total} coins`); toast(world, `+${total} coins!`); }
  checkQuests(world);
  return total;
}

export function buyUpgrade(world, upgrade) {
  if (world.owned.has(upgrade.id) || world.coins < upgrade.cost) return false;
  world.coins -= upgrade.cost; world.owned.add(upgrade.id);
  addLog(world, `🛠 Bought ${upgrade.name}`);
  toast(world, `${upgrade.name} equipped!`);
  checkQuests(world);
  return true;
}

export function travelTo(world, index) {
  const water = WATERS[index];
  if (!water || world.coins < water.unlock && !world.watersFished.has(index)) return false;
  if (!world.watersFished.has(index)) world.coins -= water.unlock;
  world.waterIndex = index; world.watersFished.add(index);
  world.weatherIndex = Math.floor(world.rand() * WEATHERS.length);
  world.phase = PHASE.AIM; spawnAmbient(world);
  world.message = `${water.name} — ${water.blurb}`;
  addLog(world, `⛵ Travelled to ${water.name}`);
  checkQuests(world);
  return true;
}

export function questProgress(world, quest) {
  switch (quest.kind) {
    case 'catch': return world.caught;
    case 'earn': return world.earned;
    case 'weight': return Math.floor(world.bestKg);
    case 'rare': return world.logRare || 0;
    case 'epic': return world.logEpic || 0;
    case 'legendary': return world.logLegendary || 0;
    case 'species': return world.discovered.size;
    case 'perfect': return world.perfects;
    case 'waters': return world.watersFished.size;
    case 'upgrades': return world.owned.size;
    case 'day': return world.bestDayValue || 0;
    default: return 0;
  }
}

export function checkQuests(world) {
  if (world.lastCatch) {
    if (world.lastCatch.species.rarity >= 2) world.logRare = (world.logRare || 0);
  }
  for (const quest of QUESTS) {
    if (world.questDone.has(quest.id)) continue;
    if (questProgress(world, quest) >= quest.target) {
      world.questDone.add(quest.id);
      world.coins += quest.reward;
      toast(world, `Quest done: ${quest.label} (+${quest.reward}c)`);
      addLog(world, `★ Quest: ${quest.label} +${quest.reward}c`);
    }
  }
}

export function recordRarity(world, rarity) {
  if (rarity >= 2) world.logRare = (world.logRare || 0) + 1;
  if (rarity >= 3) world.logEpic = (world.logEpic || 0) + 1;
  if (rarity >= 4) world.logLegendary = (world.logLegendary || 0) + 1;
}

export function endDay(world) {
  const dayValue = world.bag.reduce((s, c) => s + c.value, 0);
  world.bestDayValue = Math.max(world.bestDayValue || 0, dayValue);
  sellBag(world);
  world.phase = PHASE.DAYEND;
  world.message = `Day ${world.day} done — ${world.caught} fish caught in total.`;
  checkQuests(world);
}
export function nextDay(world) {
  world.day += 1; world.dayTime = 0.08;
  world.weatherIndex = Math.floor(world.rand() * WEATHERS.length);
  world.phase = PHASE.AIM; spawnAmbient(world);
  addLog(world, `🌅 Day ${world.day} — ${WEATHERS[world.weatherIndex].name} skies`);
}

export function step(world, dt, input = {}) {
  world.t += dt;
  world.dayTime = (world.dayTime + dt / 240) % 1;
  if (world.toastT > 0) world.toastT -= dt;
  for (const f of world.ambient) {
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(world.t * 1.4 + f.phase) * 7 * dt;
    if (f.x > 1260) f.dir = -1;
    if (f.x < 300) f.dir = 1;
  }
  world.ripples = world.ripples.filter((r) => (r.r += dt * 26) < 46 && (r.a -= dt * 0.55) > 0);
  world.particles = world.particles.filter((p) => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
    return p.life > 0;
  });

  if (world.phase === PHASE.CHARGE) {
    world.power += world.chargeDir * dt * 0.95;
    if (world.power >= 1) { world.power = 1; world.chargeDir = -1; }
    if (world.power <= 0) { world.power = 0; world.chargeDir = 1; }
  } else if (world.phase === PHASE.FLY) {
    world.bobber.flyT += dt * 1.5;
    const k = Math.min(1, world.bobber.flyT);
    world.bobber.x = DOCK_X + 70 + (190 + world.power * 640) * k;
    world.bobber.y = 215 + (SURFACE_Y - 215) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) { world.bobber.y = SURFACE_Y; splash(world, world.bobber.x); beginWait(world); }
  } else if (world.phase === PHASE.WAIT) {
    world.waitTimer -= dt;
    world.bobber.y = SURFACE_Y + Math.sin(world.t * 2.4) * 3;
    if (world.rand() < dt * 0.5) world.ripples.push({ x: world.bobber.x, y: SURFACE_Y + 4, r: 3, a: 0.6 });
    if (world.waitTimer <= 0) {
      world.phase = PHASE.BITE; world.biteWindow = 0.95;
      world.message = 'BITE! Press SPACE / click NOW to hook!';
    }
  } else if (world.phase === PHASE.BITE) {
    world.biteWindow -= dt;
    world.bobber.y = SURFACE_Y + 10 + Math.sin(world.t * 22) * 4;
    if (world.rand() < dt * 8) splash(world, world.bobber.x, 3);
    if (world.biteWindow <= 0) escapeFish(world, 'It got away… hook faster next bite!');
  } else if (world.phase === PHASE.FIGHT && world.fight) {
    stepFight(world, dt, input.reeling);
  }
  return world;
}

export function stepFight(world, dt, reeling) {
  const f = world.fight;
  const st = stats(world);
  f.surge -= dt;
  if (f.surge <= 0) { f.surge = 0.7 + world.rand() * 1.3; f.fishDir = world.rand() < 0.72 ? 1 : -1; }
  const fishPull = world.hookFish.species.fight * (f.fishDir > 0 ? 15 : 5);
  if (reeling) {
    f.tension += (38 + fishPull * 1.25) * dt / st.line;
    f.distance -= 17 * st.reel * st.rod * dt;
    f.stamina -= 11 * st.rod * dt;
  } else {
    f.tension -= 34 * dt;
    f.distance += fishPull * 0.55 * dt;
    f.stamina -= 2.2 * dt;
  }
  f.tension = Math.max(0, Math.min(112, f.tension));
  f.distance = Math.max(0, Math.min(118, f.distance));
  world.bobber.x = DOCK_X + 190 + f.distance * 7.2;
  world.bobber.y = 430 + Math.sin(world.t * 5) * 26 + (f.fishDir > 0 ? 34 : -12);
  if (world.rand() < dt * 6) splash(world, world.bobber.x, 2);
  if (f.tension >= 110) return escapeFish(world, 'SNAP! The line broke — ease off in the red zone.');
  if (f.distance >= 116) return escapeFish(world, 'It ran too far and shook the hook…');
  if (f.stamina <= 0 || f.distance <= 2) { recordRarity(world, world.hookFish.species.rarity); return landFish(world); }
  return null;
}

export function splash(world, x, n = 9) {
  for (let i = 0; i < n; i++) {
    world.particles.push({
      x, y: SURFACE_Y, vx: (world.rand() - 0.5) * 130, vy: -60 - world.rand() * 130,
      life: 0.45 + world.rand() * 0.4, r: 1.6 + world.rand() * 2.6,
    });
  }
}

export function bagValue(world) { return world.bag.reduce((s, c) => s + c.value, 0); }
export function nextQuest(world) { return QUESTS.find((q) => !world.questDone.has(q.id)) || null; }
export { SPECIES, UPGRADES, WATERS, WEATHERS, BAITS, QUESTS };
