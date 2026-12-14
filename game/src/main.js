// Tidebound Angler boot: canvas, keyboard + mouse, one fixed-step loop.
// Controls: hold/release SPACE or mouse to cast, SPACE to hook, hold to reel,
// B cycle bait, Left/Right travel waters, S shop & log, N end day, R new run.
import { BAITS, UPGRADES, WATERS } from './data.js';
import { PHASE, buyUpgrade, createWorld, endDay, hookAttempt, nextDay, releaseCast, sellBag, startCharge, step, travelTo } from './world.js';
import { VIEW_H, VIEW_W, drawWorld } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, playBite, playCast, playCatch, playCoin, playHook, playReel, playSnap, playSplash } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shot = params.get('shot');
let world = shot ? stageShot(shot, seed) : createWorld(seed);
const input = { held: false, reeling: false };
let lastPhase = world.phase;
let reelClickT = 0;

function press() {
  ensureAudio();
  if (world.phase === PHASE.AIM) startCharge(world);
  else if (world.phase === PHASE.BITE || world.phase === PHASE.WAIT) {
    const result = hookAttempt(world);
    if (result === 'hooked') playHook();
  } else if (world.phase === PHASE.CAUGHT) {
    world.phase = PHASE.AIM;
    world.message = 'Hold SPACE / mouse to charge your cast!';
  }
  input.held = true;
  input.reeling = world.phase === PHASE.FIGHT;
}
function release() {
  if (world.phase === PHASE.CHARGE) { releaseCast(world); playCast(); }
  input.held = false;
  input.reeling = false;
}

function toggleShop() {
  if (world.phase === PHASE.SHOP) {
    world.phase = PHASE.AIM;
    world.message = 'Hold SPACE / mouse to charge your cast!';
  } else if (world.phase === PHASE.AIM || world.phase === PHASE.CAUGHT) {
    world.phase = PHASE.SHOP;
  }
}

addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (world.phase === PHASE.SHOP && key === 'enter') { if (sellBag(world) > 0) playCoin(); return; }
    if (world.phase === PHASE.DAYEND) { nextDay(world); return; }
    press();
  } else if (key === 's' || key === 'escape') toggleShop();
  else if (key === 'b' && world.phase === PHASE.AIM) {
    world.baitIndex = (world.baitIndex + 1) % BAITS.length;
    world.message = `Bait: ${BAITS[world.baitIndex].name} — ${BAITS[world.baitIndex].note} (${BAITS[world.baitIndex].cost}c/cast)`;
  } else if (key === 'arrowright' || key === 'arrowleft') {
    const next = (world.waterIndex + (key === 'arrowright' ? 1 : WATERS.length - 1)) % WATERS.length;
    if (!travelTo(world, next)) {
      world.message = `${WATERS[next].name} unlocks for ${WATERS[next].unlock} coins — sell fish first!`;
    }
  } else if (key >= '1' && key <= '6' && world.phase === PHASE.SHOP) {
    travelTo(world, Number(key) - 1);
    if (world.phase !== PHASE.SHOP) world.phase = PHASE.AIM;
  } else if (key === 'n' && (world.phase === PHASE.AIM || world.phase === PHASE.CAUGHT)) endDay(world);
  else if (key === 'r') { world = createWorld((Math.random() * 1e9) | 0); }
});
addEventListener('keyup', (event) => {
  if (event.key === ' ') { event.preventDefault(); release(); }
});
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (event.clientY - rect.top) * (VIEW_H / rect.height);
  if (world.phase === PHASE.SHOP) {
    // upgrade grid hit-test mirrors render.js drawShop
    UPGRADES.forEach((upgrade, i) => {
      const gx = 610 + (i % 3) * 152;
      const gy = 220 + Math.floor(i / 3) * 62;
      if (x >= gx && x <= gx + 144 && y >= gy && y <= gy + 54 && buyUpgrade(world, upgrade)) playCoin();
    });
    return;
  }
  press();
});
addEventListener('pointerup', release);

function onPhaseChange() {
  if (world.phase === lastPhase) return;
  if (world.phase === PHASE.BITE) playBite();
  if (world.phase === PHASE.WAIT) playSplash();
  if (world.phase === PHASE.CAUGHT && world.lastCatch) playCatch(world.lastCatch.species.rarity);
  if (world.phase === PHASE.AIM && lastPhase === PHASE.FIGHT) playSnap();
  lastPhase = world.phase;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    input.reeling = input.held && world.phase === PHASE.FIGHT;
    step(world, dt, input);
    onPhaseChange();
    if (input.reeling && (reelClickT -= dt) <= 0) { playReel(); reelClickT = 0.09; }
    const status = document.getElementById('status');
    if (status && status.textContent !== world.message) status.textContent = world.message;
  }
  drawWorld(ctx, world);
  requestAnimationFrame(frame);
}
drawWorld(ctx, world);
requestAnimationFrame(frame);
