// Tidebound Angler renderer: layered sky, water, dock, angler, fish, HUD, log & shop.
// Everything is drawn in code on one 1280x720 canvas; no images, no fonts, no network.
import { BAITS, RARITIES, RARITY_COLORS, UPGRADES, WATERS, WEATHERS, formatCoins, formatKg } from './data.js';
import { DOCK_X, PHASE, SURFACE_Y, bagValue, nextQuest, questProgress, stats } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = 'rgba(8,32,48,0.82)') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size = 16, color = '#fff', align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawFish(ctx, x, y, size, hue, dir = 1, wobble = 0, rarity = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * size, size);
  ctx.rotate(Math.sin(wobble) * 0.08);
  const body = `hsl(${hue} 78% ${rarity >= 3 ? 62 : 52}%)`;
  const fin = `hsl(${(hue + 40) % 360} 85% 62%)`;
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.lineTo(-46, -17 + Math.sin(wobble * 2) * 5); ctx.lineTo(-42, 0);
  ctx.lineTo(-46, 17 - Math.sin(wobble * 2) * 5); ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -20, 0, 20);
  grad.addColorStop(0, `hsl(${hue} 85% 72%)`); grad.addColorStop(0.55, body);
  grad.addColorStop(1, `hsl(${hue} 80% 34%)`);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 17, 0, 0, Math.PI * 2); ctx.fill();
  // stripes / scales
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (const sx of [-14, -2, 10]) {
    ctx.beginPath(); ctx.arc(sx, 0, 13, -1.1, 1.1); ctx.stroke();
  }
  // dorsal + pectoral fins
  ctx.fillStyle = fin;
  ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(8, -27); ctx.lineTo(16, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(6, 8); ctx.lineTo(-6, 24); ctx.lineTo(16, 14); ctx.closePath(); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(16, 0, 13, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(24, -5, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222e'; ctx.beginPath(); ctx.arc(25.5, -5, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.arc(31, 3, 4, 0.4, 2.2); ctx.stroke();
  if (rarity >= 3) {
    ctx.fillStyle = 'rgba(255,230,150,0.9)';
    for (const [sx, sy] of [[-18, -16], [2, -22], [20, -14]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawSky(ctx, world, water) {
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, water.sky[1]); grad.addColorStop(1, water.sky[0]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, SURFACE_Y);
  const night = world.waterIndex === 5 || world.dayTime > 0.82 || world.dayTime < 0.05;
  const sunX = 180 + world.dayTime * 920;
  const sunY = 250 - Math.sin(world.dayTime * Math.PI) * 185;
  ctx.fillStyle = night ? '#f4f6fb' : '#fff3b0';
  ctx.shadowColor = night ? '#caf0f8' : '#ffd166'; ctx.shadowBlur = 46;
  ctx.beginPath(); ctx.arc(night ? 1060 : sunX, night ? 92 : Math.max(64, sunY), night ? 34 : 40, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  if (night) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173) % VIEW_W, sy = (i * 67) % 260;
      ctx.globalAlpha = 0.35 + ((i * 13) % 10) / 16;
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  // clouds
  ctx.fillStyle = night ? 'rgba(200,215,240,0.20)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + world.t * (7 + i * 2)) % 1420) - 80;
    const cy = 52 + (i % 3) * 44;
    for (const [ox, oy, r] of [[0, 0, 34], [34, 6, 26], [-34, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // mountains + tree line
  ctx.fillStyle = water.hill; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(0, SURFACE_Y);
  for (const [x, y] of [[0, 250], [170, 150], [330, 245], [520, 120], [700, 240], [900, 145], [1080, 250], [1280, 175], [1280, SURFACE_Y]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = water.hill;
  ctx.beginPath(); ctx.moveTo(0, SURFACE_Y);
  for (const [x, y] of [[0, 300], [240, 255], [480, 305], [760, 262], [1020, 308], [1280, 272], [1280, SURFACE_Y]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const tx = 18 + i * 50 + ((i * 37) % 19);
    const th = 34 + ((i * 29) % 30);
    ctx.fillStyle = 'rgba(16,54,38,0.9)';
    ctx.beginPath(); ctx.moveTo(tx, SURFACE_Y - th); ctx.lineTo(tx - 13, SURFACE_Y); ctx.lineTo(tx + 13, SURFACE_Y); ctx.closePath(); ctx.fill();
  }
  // birds
  ctx.strokeStyle = 'rgba(20,40,60,0.75)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 311 + world.t * 26) % 1380) - 50;
    const by = 84 + (i % 3) * 34 + Math.sin(world.t * 2 + i) * 5;
    const flap = Math.sin(world.t * 7 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
}

function drawWater(ctx, world, water) {
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW_H);
  grad.addColorStop(0, water.water[0]); grad.addColorStop(1, water.water[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, SURFACE_Y, VIEW_W, VIEW_H - SURFACE_Y);
  // light rays
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 7; i++) {
    const rx = 360 + i * 135 + Math.sin(world.t * 0.5 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE_Y); ctx.lineTo(rx + 44, SURFACE_Y); ctx.lineTo(rx + 118, VIEW_H); ctx.lineTo(rx - 30, VIEW_H);
    ctx.closePath(); ctx.fill();
  }
  // surface waves
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.035 + world.t * 2.6) * 3.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // floor: sand, rocks, weed, coral
  ctx.fillStyle = 'rgba(238,214,160,0.92)';
  ctx.beginPath(); ctx.moveTo(0, VIEW_H);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 676 + Math.sin(x * 0.01 + 2) * 14);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 18; i++) {
    const rx = 330 + i * 54 + ((i * 41) % 26);
    ctx.fillStyle = i % 3 ? '#5b7a8c' : '#7a8b99';
    ctx.beginPath(); ctx.ellipse(rx, 688 - ((i * 17) % 12), 20 + ((i * 13) % 16), 11, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const wx = 320 + i * 44 + ((i * 31) % 18);
    const sway = Math.sin(world.t * 1.6 + i) * 9;
    ctx.strokeStyle = i % 4 === 0 ? '#ff8fab' : '#2a9d6f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx, 700);
    ctx.quadraticCurveTo(wx + sway, 648, wx + sway * 1.7, 606 - ((i * 23) % 44)); ctx.stroke();
  }
  // bubbles
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const bx = 330 + ((i * 127) % 920);
    const by = VIEW_H - ((world.t * (16 + (i % 5) * 7) + i * 61) % 350);
    ctx.beginPath(); ctx.arc(bx + Math.sin(world.t * 2 + i) * 4, by, 2 + (i % 4), 0, Math.PI * 2); ctx.stroke();
  }
  for (const r of world.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawAmbient(ctx, world) {
  for (const f of world.ambient) {
    drawFish(ctx, f.x, f.y, f.size, f.species.hue, f.dir, world.t * 3 + f.phase, f.species.rarity);
  }
}

function drawDockAndAngler(ctx, world) {
  // dock
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 318, 330, 16);
  ctx.fillStyle = '#a06a3b';
  for (let i = 0; i < 9; i++) ctx.fillRect(4 + i * 37, 318, 31, 16);
  ctx.fillStyle = '#6f4525';
  for (const px of [34, 150, 292]) ctx.fillRect(px, 330, 16, 150);
  // bucket + tackle box + lantern
  ctx.fillStyle = '#e63946'; rr(ctx, 52, 282, 42, 38, 5); ctx.fill();
  ctx.fillStyle = '#f1fa8c'; ctx.fillRect(52, 296, 42, 7);
  drawFish(ctx, 73, 284, 0.42, 42, 1, world.t * 4, 0);
  ctx.fillStyle = '#2a9d8f'; rr(ctx, 112, 292, 52, 28, 6); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(112, 302, 52, 5);
  ctx.fillStyle = '#264653'; ctx.fillRect(306, 252, 6, 68);
  ctx.fillStyle = '#ffe9a3'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 22;
  rr(ctx, 296, 232, 26, 28, 6); ctx.fill(); ctx.shadowBlur = 0;

  // angler
  const ax = DOCK_X, ay = 318;
  const lean = world.phase === PHASE.FIGHT ? -0.16 : world.phase === PHASE.CHARGE ? 0.1 + world.power * 0.14 : 0.03;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(lean);
  ctx.strokeStyle = '#22333f'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-15, 0); ctx.moveTo(2, -52); ctx.lineTo(19, 0); ctx.stroke();
  ctx.fillStyle = '#f4a259'; rr(ctx, -17, -108, 38, 62, 13); ctx.fill(); // jacket
  ctx.fillStyle = '#bc4b26'; ctx.fillRect(-17, -66, 38, 9);
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(4, -126, 17, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#1d7874'; // hat
  ctx.beginPath(); ctx.ellipse(4, -140, 27, 8, 0, 0, Math.PI * 2); ctx.fill();
  rr(ctx, -13, -162, 34, 24, 8); ctx.fill();
  ctx.fillStyle = '#10222e'; ctx.beginPath(); ctx.arc(13, -126, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(11, -117, 6, 0.2, 2.4); ctx.stroke();
  // arms to rod grip
  ctx.strokeStyle = '#e07a3f'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(12, -96); ctx.lineTo(48, -78); ctx.moveTo(8, -84); ctx.lineTo(38, -66); ctx.stroke();
  ctx.restore();

  // rod (bends under tension) + line
  const grip = { x: ax + 46, y: ay - 82 };
  const bend = world.phase === PHASE.FIGHT ? world.fight.tension * 0.55 : world.phase === PHASE.CHARGE ? world.power * 26 : 8;
  const tip = { x: grip.x + 168 - bend * 0.5, y: grip.y - 118 + bend };
  ctx.strokeStyle = '#3d2b1f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 14);
  ctx.quadraticCurveTo(grip.x + 96, grip.y - 86 + bend * 0.4, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#264653'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 4, 5.5, 0, Math.PI * 2); ctx.stroke();

  if (world.phase !== PHASE.AIM && world.phase !== PHASE.SHOP && world.phase !== PHASE.DAYEND) {
    const target = world.phase === PHASE.CAUGHT && world.lastCatch
      ? { x: 560, y: 250 } : world.bobber;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = world.phase === PHASE.FIGHT ? 6 : 42;
    ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
    ctx.stroke();
    if (world.phase === PHASE.WAIT || world.phase === PHASE.BITE || world.phase === PHASE.FLY) {
      ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(target.x, target.y - 5, 8, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(target.x, target.y - 5, 8, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#10222e'; ctx.fillRect(target.x - 1.5, target.y - 20, 3, 9);
    }
  }
  return tip;
}

function drawHookedFish(ctx, world) {
  if ((world.phase === PHASE.FIGHT || world.phase === PHASE.BITE) && world.hookFish) {
    const sp = world.hookFish.species;
    const scale = Math.min(2.9, 1.05 + Math.sqrt(world.hookFish.kg) * 0.38);
    drawFish(ctx, world.bobber.x, world.bobber.y, scale, sp.hue, -1, world.t * 9, sp.rarity);
    // name tag over the fish on the line
    const label = world.phase === PHASE.BITE ? "Something's biting!" : `${sp.name} · ${formatKg(world.hookFish.kg)}`;
    ctx.font = '800 17px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 26;
    panel(ctx, world.bobber.x - w / 2, world.bobber.y - 86, w, 34, 'rgba(8,32,48,0.88)');
    text(ctx, label, world.bobber.x, world.bobber.y - 68, 17, RARITY_COLORS[sp.rarity], 'center', 800);
  }
  if (world.phase === PHASE.BITE) {
    ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(world.bobber.x + 96, SURFACE_Y - 66, 24, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    text(ctx, '!', world.bobber.x + 96, SURFACE_Y - 65, 34, '#7a3b00', 'center', 900);
  }
  if (world.phase === PHASE.CAUGHT && world.lastCatch) {
    const c = world.lastCatch;
    const scale = Math.min(2.7, 0.95 + Math.sqrt(c.kg) * 0.36);
    drawFish(ctx, 560, 252, scale, c.species.hue, 1, world.t * 6, c.species.rarity);
  }
  for (const p of world.particles) {
    ctx.fillStyle = 'rgba(220,245,255,0.92)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWeather(ctx, world) {
  const weather = WEATHERS[world.weatherIndex];
  if (weather.id === 'rain' || weather.id === 'storm') {
    ctx.strokeStyle = 'rgba(200,230,255,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = (i * 97 + world.t * 420) % 1340 - 30;
      const y = (i * 61 + world.t * 760) % 720;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
    if (weather.id === 'storm' && Math.sin(world.t * 0.9) > 0.965) {
      ctx.fillStyle = 'rgba(255,255,220,0.28)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }
  if (weather.id === 'mist') {
    ctx.fillStyle = 'rgba(235,245,250,0.20)';
    for (let i = 0; i < 5; i++) {
      const y = 210 + i * 62;
      ctx.beginPath(); ctx.ellipse(640 + Math.sin(world.t * 0.3 + i) * 90, y, 720, 30, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHud(ctx, world) {
  const water = WATERS[world.waterIndex];
  const weather = WEATHERS[world.weatherIndex];
  panel(ctx, 14, 12, 1252, 58);
  text(ctx, '🎣 TIDEBOUND ANGLER', 30, 41, 25, '#ffd166', 'left', 900);
  text(ctx, '36 species · 6 waters · 5 weathers · 24 quests · 18 upgrades', 30, 62, 12.5, '#bfe6f2', 'left', 600);
  const items = [
    [`🪙 ${formatCoins(world.coins)}`, '#ffd166'],
    [`Day ${world.day}`, '#fff'],
    [`${weather.icon} ${weather.name}`, '#bfe6f2'],
    [`📍 ${water.name}`, '#8be09a'],
    [`🐟 Caught ${world.caught}`, '#fff'],
    [`🎒 Bag ${world.bag.length}/${stats(world).bagMax}`, '#ffb4a2'],
    [`★ ${world.discovered.size}/36 species`, '#c792ff'],
  ];
  let x = 438;
  ctx.font = '800 15.5px system-ui, sans-serif';
  for (const [label, color] of items) {
    text(ctx, label, x, 41, 15.5, color, 'left', 800);
    x += ctx.measureText(label).width + 18;
  }
  // right log / quest panel
  panel(ctx, 952, 84, 314, 300);
  text(ctx, '📓 CATCH LOG', 972, 108, 18, '#ffd166', 'left', 900);
  world.log.slice(0, 6).forEach((line, i) => {
    text(ctx, line, 972, 136 + i * 26, 14.5, i === 0 ? '#ffffff' : '#c9e4ee', 'left', 600);
  });
  const quest = nextQuest(world);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.moveTo(972, 302); ctx.lineTo(1246, 302); ctx.stroke();
  if (quest) {
    text(ctx, `★ QUEST: ${quest.label}`, 972, 324, 15.5, '#8be09a', 'left', 800);
    const prog = Math.min(quest.target, questProgress(world, quest));
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 972, 340, 274, 14, 7); ctx.fill();
    ctx.fillStyle = '#57cc7a'; rr(ctx, 972, 340, 274 * (prog / quest.target), 14, 7); ctx.fill();
    text(ctx, `${prog} / ${quest.target}   reward ${quest.reward}c`, 972, 368, 13.5, '#dff3fa', 'left', 700);
  }
  // message bar
  panel(ctx, 300, 660, 640, 46, 'rgba(8,32,48,0.88)');
  text(ctx, world.message, 620, 683, 18, '#ffffff', 'center', 800);
  if (world.phase !== PHASE.FIGHT && world.phase !== PHASE.CHARGE && world.phase !== PHASE.SHOP) text(ctx, 'SPACE hold/release cast · SPACE hook · hold reel · B bait · ←→ water · S shop/log · N next day', 620, 638, 13.5, 'rgba(255,255,255,0.92)', 'center', 700);
  if (world.toastT > 0 && world.toast) {
    ctx.font = '900 22px system-ui, sans-serif';
    const w = ctx.measureText(world.toast).width + 44;
    panel(ctx, 640 - w / 2, 88, w, 44, 'rgba(122,74,0,0.92)');
    text(ctx, world.toast, 640, 111, 22, '#ffe9a3', 'center', 900);
  }
  panel(ctx, 14, 84, 238, 62, 'rgba(8,32,48,0.78)');
  if (world.combo >= 2) text(ctx, `🔥 COMBO x${world.combo}`, 30, 104, 20, '#ffb703', 'left', 900);
  text(ctx, `Bait: ${BAITS[world.baitIndex].name} (${BAITS[world.baitIndex].cost}c)`, 30, 130, 15, '#dff3fa', 'left', 700);
}

function drawMeters(ctx, world) {
  if (world.phase === PHASE.CHARGE) {
    panel(ctx, 430, 548, 420, 72);
    text(ctx, 'CAST POWER', 640, 570, 16, '#ffd166', 'center', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 456, 586, 368, 20, 10); ctx.fill();
    const grad = ctx.createLinearGradient(456, 0, 824, 0);
    grad.addColorStop(0, '#5ec8ff'); grad.addColorStop(0.62, '#57cc7a'); grad.addColorStop(1, '#ffd166');
    ctx.fillStyle = grad; rr(ctx, 456, 586, 368 * world.power, 20, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(456 + 368 * 0.82 - 2, 582, 4, 28);
    text(ctx, 'DEEP!', 456 + 368 * 0.91, 570, 13, '#8be09a', 'center', 900);
  }
  if (world.phase === PHASE.FIGHT && world.fight) {
    const f = world.fight;
    panel(ctx, 330, 520, 620, 104);
    text(ctx, `⚔ FIGHTING ${world.hookFish.species.name.toUpperCase()} — ${formatKg(world.hookFish.kg)} · worth ${formatCoins(world.hookFish.value)}c`, 640, 543, 17, '#ffd166', 'center', 900);
    text(ctx, 'TENSION', 356, 574, 14, '#ffb4a2', 'left', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 452, 564, 452, 20, 10); ctx.fill();
    const tGrad = ctx.createLinearGradient(452, 0, 904, 0);
    tGrad.addColorStop(0, '#57cc7a'); tGrad.addColorStop(0.65, '#ffd166'); tGrad.addColorStop(1, '#e63946');
    ctx.fillStyle = tGrad; rr(ctx, 452, 564, 452 * Math.min(1, f.tension / 110), 20, 10); ctx.fill();
    text(ctx, 'STAMINA', 356, 602, 14, '#8be09a', 'left', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 452, 592, 452, 16, 8); ctx.fill();
    ctx.fillStyle = '#4cc9f0'; rr(ctx, 452, 592, 452 * Math.max(0, f.stamina / f.maxStamina), 16, 8); ctx.fill();
    text(ctx, f.fishDir > 0 ? '▶ FISH RUNNING — ease off!' : '◀ Fish tired — REEL NOW!', 640, 618, 14, f.fishDir > 0 ? '#ffb4a2' : '#8be09a', 'center', 800);
  }
  if (world.phase === PHASE.CAUGHT && world.lastCatch) {
    const c = world.lastCatch;
    panel(ctx, 390, 108, 500, 196, 'rgba(8,32,48,0.92)');
    text(ctx, '🎉 CAUGHT!', 640, 138, 30, '#ffd166', 'center', 900);
    text(ctx, c.species.name, 640, 176, 27, RARITY_COLORS[c.species.rarity], 'center', 900);
    text(ctx, `${RARITIES[c.species.rarity]} · ${formatKg(c.kg)} · ${c.value} coins`, 640, 208, 19, '#ffffff', 'center', 800);
    text(ctx, `Catch #${world.caught} counted · Species ${world.discovered.size}/36 · Bag ${world.bag.length} fish (${bagValue(world)}c)`, 640, 238, 15, '#bfe6f2', 'center', 700);
    text(ctx, 'SPACE cast again · S sell at the shop', 640, 272, 15, '#8be09a', 'center', 800);
  }
}

function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(4,18,28,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 190, 86, 900, 548, 'rgba(8,38,56,0.97)');
  text(ctx, '⚓ HARBOUR SHOP & DAY LOG', 640, 124, 30, '#ffd166', 'center', 900);
  text(ctx, `Coins ${formatCoins(world.coins)} · Caught ${world.caught} · Earned ${formatCoins(world.earned)}c · Best ${formatKg(world.bestKg)} · Species ${world.discovered.size}/36`, 640, 158, 17, '#dff3fa', 'center', 800);
  // left: today's catch table
  text(ctx, "TODAY'S CATCH — what the day was worth", 228, 196, 17, '#8be09a', 'left', 900);
  if (world.bag.length === 0) text(ctx, '(bag empty — go catch something!)', 228, 230, 15, '#bfe6f2', 'left', 600);
  world.bag.slice(0, 9).forEach((c, i) => {
    const y = 226 + i * 30;
    drawFish(ctx, 258, y, 0.52, c.species.hue, 1, i, c.species.rarity);
    text(ctx, c.species.name, 292, y, 15.5, RARITY_COLORS[c.species.rarity], 'left', 800);
    text(ctx, `${formatKg(c.kg)}`, 478, y, 15, '#fff', 'right', 700);
    text(ctx, `${c.value}c`, 548, y, 15, '#ffd166', 'right', 800);
  });
  text(ctx, `Bag total: ${formatCoins(bagValue(world))} coins   [ENTER] sell all`, 228, 512, 17, '#ffd166', 'left', 900);
  text(ctx, 'Waters: ' + WATERS.slice(0, 3).map((w, i) => `${i + 1} ${w.name.split(' ')[0]}${world.watersFished.has(i) ? '✓' : ` ${w.unlock}c`}`).join(' · '), 228, 544, 14, '#bfe6f2', 'left', 700);
  text(ctx, '          ' + WATERS.slice(3).map((w, j) => `${j + 4} ${w.name.split(' ')[0]}${world.watersFished.has(j + 3) ? '✓' : ` ${w.unlock}c`}`).join(' · '), 228, 570, 14, '#bfe6f2', 'left', 700);
  // right: upgrades grid
  text(ctx, 'UPGRADES (click / number keys in shop)', 610, 196, 17, '#8be09a', 'left', 900);
  UPGRADES.forEach((u, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 610 + col * 152, y = 220 + row * 62;
    const owned = world.owned.has(u.id);
    panel(ctx, x, y, 144, 54, owned ? 'rgba(38,92,52,0.92)' : 'rgba(255,255,255,0.10)');
    text(ctx, u.name, x + 72, y + 17, 12.5, owned ? '#8be09a' : '#ffffff', 'center', 800);
    text(ctx, owned ? 'OWNED ✓' : `${u.cost}c · ${u.note}`, x + 72, y + 38, 11.5, owned ? '#dff3fa' : '#ffd166', 'center', 700);
  });
  text(ctx, 'S / ESC back to fishing · 1-6 travel · ENTER sell', 640, 606, 15, '#bfe6f2', 'center', 700);
}

function drawDayEnd(ctx, world) {
  ctx.fillStyle = 'rgba(4,18,28,0.66)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 170, 600, 380, 'rgba(8,38,56,0.97)');
  text(ctx, `🌅 DAY ${world.day} COMPLETE`, 640, 226, 34, '#ffd166', 'center', 900);
  const rows = [
    ['Fish caught (total)', `${world.caught}`],
    ['Coins', `${formatCoins(world.coins)}`],
    ['Best fish', formatKg(world.bestKg)],
    ['Species discovered', `${world.discovered.size} / 36`],
    ['Quests done', `${world.questDone.size} / 24`],
    ['Perfect hooks', `${world.perfects}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 430, 286 + i * 38, 18, '#bfe6f2', 'left', 700);
    text(ctx, v, 850, 286 + i * 38, 18, '#ffffff', 'right', 900);
  });
  text(ctx, 'ENTER — start the next day', 640, 522, 19, '#8be09a', 'center', 900);
}

export function drawWorld(ctx, world) {
  const water = WATERS[world.waterIndex];
  drawSky(ctx, world, water);
  drawWater(ctx, world, water);
  drawAmbient(ctx, world);
  drawDockAndAngler(ctx, world);
  drawHookedFish(ctx, world);
  drawWeather(ctx, world);
  drawHud(ctx, world);
  drawMeters(ctx, world);
  if (world.phase === PHASE.SHOP) drawShop(ctx, world);
  if (world.phase === PHASE.DAYEND) drawDayEnd(ctx, world);
}
