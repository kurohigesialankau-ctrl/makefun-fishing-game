// Tidebound Angler data: 36 species, 6 waters, 5 weathers, 6 baits, 18 upgrades, 24 quests.
// Every name, price and palette here is original to this game.

export const WATERS = [
  { id: 'pond', name: 'Dawnmere Pond', unlock: 0, sky: ['#ffd9a0', '#7ec8e3'], water: ['#2e9db8', '#0b4f6c'], hill: '#3f7d5a', accent: '#ffb703', blurb: 'Calm dawn water, eager perch' },
  { id: 'river', name: 'Willow River', unlock: 120, sky: ['#bfe8ff', '#5aa9d6'], water: ['#2a9d8f', '#14555a'], hill: '#2d6a4f', accent: '#90e0a8', blurb: 'Fast current, trout and pike' },
  { id: 'bay', name: 'Coral Bay', unlock: 350, sky: ['#ffe5b4', '#4cc9f0'], water: ['#00b4d8', '#023e8a'], hill: '#52796f', accent: '#ff8fab', blurb: 'Reef fish in warm shallows' },
  { id: 'lake', name: 'Mistfall Lake', unlock: 800, sky: ['#d8e2f0', '#8ea8c3'], water: ['#457b9d', '#1d3557'], hill: '#415a77', accent: '#e0fbfc', blurb: 'Fog, deep cats, old sturgeon' },
  { id: 'reef', name: 'Ember Reef', unlock: 1600, sky: ['#ffb4a2', '#6d6875'], water: ['#277da1', '#14213d'], hill: '#6d3b47', accent: '#f9c74f', blurb: 'Volcanic reef, fierce fighters' },
  { id: 'abyss', name: 'Moonlit Abyss', unlock: 3200, sky: ['#1b263b', '#415a77'], water: ['#1d3557', '#050814'], hill: '#14213d', accent: '#caf0f8', blurb: 'Bioluminescent giants at night' },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear', icon: '☀', bite: 1.0, rare: 1.0 },
  { id: 'breeze', name: 'Breeze', icon: '≋', bite: 1.15, rare: 1.1 },
  { id: 'rain', name: 'Rain', icon: '☂', bite: 1.35, rare: 1.25 },
  { id: 'storm', name: 'Storm', icon: 'ϟ', bite: 0.8, rare: 1.8 },
  { id: 'mist', name: 'Mist', icon: '☁', bite: 1.2, rare: 1.5 },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', cost: 0, power: 1.0, note: 'Reliable classic' },
  { id: 'shrimp', name: 'Shrimp', cost: 8, power: 1.25, note: '+25% bite speed' },
  { id: 'spinner', name: 'Spinner Lure', cost: 18, power: 1.45, note: 'Draws predators' },
  { id: 'glow', name: 'Glow Jig', cost: 32, power: 1.7, note: 'Deep & night bonus' },
  { id: 'golden', name: 'Golden Fly', cost: 60, power: 2.1, note: 'Rare fish magnet' },
  { id: 'royal', name: 'Royal Plume', cost: 120, power: 2.8, note: 'Legendary lure' },
];

// [name, waterIndex, rarity 0..4, minKg, maxKg, coinsPerKg, hue, fight]
const RAW_SPECIES = [
  ['Sun Perch',0,0,0.2,1.2,14,42,0.5],['Pond Dace',0,0,0.1,0.6,10,90,0.4],
  ['Golden Rudd',0,1,0.3,1.8,26,48,0.6],['Mirror Carp',0,1,1,6,22,32,0.9],
  ['Dawn Koi',0,3,2,9,95,18,1.0],['Old Mossback',0,4,8,22,210,120,1.7],
  ['River Trout',1,0,0.3,2.4,30,150,0.8],['Silver Grayling',1,1,0.4,2,38,200,0.9],
  ['Willow Pike',1,2,2,11,55,110,1.4],['Barbel King',1,2,1.5,8,48,36,1.2],
  ['Crystal Salmon',1,3,3,14,120,340,1.6],['Ghost Eel',1,4,2,10,240,260,1.9],
  ['Coral Damsel',2,0,0.1,0.8,34,195,0.5],['Parrot Wrasse',2,1,0.5,3.5,52,160,0.8],
  ['Bay Snapper',2,1,1,7,58,8,1.1],['Turquoise Tuna',2,2,5,32,74,190,1.8],
  ['Reef Marlin',2,3,12,70,150,220,2.2],['Pearl Manta Ray',2,4,20,90,260,280,2.0],
  ['Mist Catfish',3,1,2,16,46,250,1.3],['Lake Char',3,1,0.8,5,54,20,1.0],
  ['Fog Sturgeon',3,2,6,38,88,210,1.7],['Glass Perch',3,2,0.3,1.6,96,180,0.7],
  ['Aurora Trout',3,3,2,10,165,140,1.5],['Bellkeeper Carp',3,4,10,42,300,52,2.1],
  ['Ember Bass',4,1,1,6,72,14,1.2],['Lava Grouper',4,2,4,26,98,24,1.6],
  ['Ash Barracuda',4,2,3,18,104,200,1.9],['Magma Tuna',4,3,10,55,185,4,2.3],
  ['Obsidian Shark',4,3,18,110,220,230,2.6],['Phoenix Koi',4,4,4,20,420,28,2.4],
  ['Lantern Fish',5,2,0.4,3,140,190,0.9],['Moon Jellyfish',5,2,1,8,128,290,0.8],
  ['Abyss Angler',5,3,3,22,260,265,1.8],['Starfall Squid',5,3,2,16,240,320,1.7],
  ['Void Leviathan',5,4,40,220,520,250,3.0],['Eclipse Whale Shark',5,4,60,320,600,210,2.8],
];
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['#cfe8ef', '#8be09a', '#5ec8ff', '#c792ff', '#ffd166'];
export const SPECIES = RAW_SPECIES.map((r, i) => ({
  id: i, name: r[0], water: r[1], rarity: r[2], minKg: r[3], maxKg: r[4],
  price: r[5], hue: r[6], fight: r[7],
}));

export const UPGRADES = [
  { id: 'rod1', name: 'Bamboo Rod+', cost: 100, stat: 'rod', note: '+reel power' },
  { id: 'rod2', name: 'Carbon Rod', cost: 450, stat: 'rod', note: '+reel power' },
  { id: 'rod3', name: 'Titan Rod', cost: 1500, stat: 'rod', note: '++reel power' },
  { id: 'line1', name: 'Braided Line', cost: 90, stat: 'line', note: '+tension limit' },
  { id: 'line2', name: 'Steel Leader', cost: 400, stat: 'line', note: '+tension limit' },
  { id: 'line3', name: 'Dragon Line', cost: 1300, stat: 'line', note: '++tension limit' },
  { id: 'reel1', name: 'Smooth Reel', cost: 110, stat: 'reel', note: 'faster retrieve' },
  { id: 'reel2', name: 'Turbo Reel', cost: 500, stat: 'reel', note: 'faster retrieve' },
  { id: 'reel3', name: 'Storm Reel', cost: 1600, stat: 'reel', note: 'fastest retrieve' },
  { id: 'luck1', name: 'Lucky Hat', cost: 150, stat: 'luck', note: '+rare chance' },
  { id: 'luck2', name: 'Clover Charm', cost: 650, stat: 'luck', note: '+rare chance' },
  { id: 'luck3', name: 'Fortune Bell', cost: 2000, stat: 'luck', note: '++rare chance' },
  { id: 'box1', name: 'Big Tackle Box', cost: 80, stat: 'box', note: '+bag space' },
  { id: 'box2', name: 'Cooler Chest', cost: 350, stat: 'box', note: '+bag space' },
  { id: 'box3', name: 'Harbour Vault', cost: 1100, stat: 'box', note: '++bag space' },
  { id: 'boat1', name: 'Rowboat', cost: 300, stat: 'boat', note: 'reach deep spots' },
  { id: 'boat2', name: 'Sail Skiff', cost: 1000, stat: 'boat', note: 'reach deeper' },
  { id: 'boat3', name: 'Moon Schooner', cost: 2800, stat: 'boat', note: 'any water, any depth' },
];

const QUEST_TEMPLATES = [
  ['Catch {n} fish', 'catch', 5], ['Catch {n} fish', 'catch', 15], ['Catch {n} fish', 'catch', 40],
  ['Earn {n} coins from fish', 'earn', 200], ['Earn {n} coins from fish', 'earn', 1000],
  ['Earn {n} coins from fish', 'earn', 4000], ['Land a {n} kg fish', 'weight', 5],
  ['Land a {n} kg fish', 'weight', 20], ['Land a {n} kg fish', 'weight', 60],
  ['Catch {n} Rare+ fish', 'rare', 2], ['Catch {n} Rare+ fish', 'rare', 8],
  ['Catch {n} Epic+ fish', 'epic', 1], ['Catch {n} Epic+ fish', 'epic', 4],
  ['Catch a Legendary', 'legendary', 1], ['Discover {n} species', 'species', 6],
  ['Discover {n} species', 'species', 18], ['Discover {n} species', 'species', 36],
  ['Perfect hooks: {n}', 'perfect', 3], ['Perfect hooks: {n}', 'perfect', 10],
  ['Fish in {n} waters', 'waters', 3], ['Fish in all {n} waters', 'waters', 6],
  ['Buy {n} upgrades', 'upgrades', 3], ['Buy {n} upgrades', 'upgrades', 10],
  ['Finish a day worth {n} coins', 'day', 500],
];
export const QUESTS = QUEST_TEMPLATES.map((q, i) => ({
  id: i, label: q[0].replace('{n}', q[2]), kind: q[1], target: q[2],
  reward: 40 + i * 35,
}));

export function speciesInWater(waterIndex) {
  return SPECIES.filter((s) => s.water === waterIndex);
}
export function waterById(id) { return WATERS.find((w) => w.id === id) || WATERS[0]; }
export function formatCoins(n) { return Math.round(n).toLocaleString('en-US'); }
export function formatKg(kg) { return kg >= 10 ? kg.toFixed(1) + ' kg' : kg.toFixed(2) + ' kg'; }
