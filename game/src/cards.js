// Aetherbound card library: every card, enemy and reward pool.
// Card kinds: attack, skill, power. Rarities: common, uncommon, rare.
// Effects are plain data; engine.js interprets them.

export const RARITY_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', starter: 'Starter' };

export const CARDS = {
  // ---- starters ----
  strike:   { name: 'Ember Strike', cost: 1, kind: 'attack', rarity: 'starter', icon: '\u2694',
              text: 'Deal 6 damage.', fx: { dmg: 6 } },
  guard:    { name: 'Aegis Guard', cost: 1, kind: 'skill', rarity: 'starter', icon: '\u26E8',
              text: 'Gain 5 Block.', fx: { block: 5 } },
  spark:    { name: 'Spark Bolt', cost: 0, kind: 'attack', rarity: 'starter', icon: '\u26A1',
              text: 'Deal 3 damage. Draw 1 card.', fx: { dmg: 3, draw: 1 } },

  // ---- commons ----
  cleave:   { name: 'Rune Cleave', cost: 1, kind: 'attack', rarity: 'common', icon: '\u2694',
              text: 'Deal 8 damage.', fx: { dmg: 8 } },
  twin:     { name: 'Twin Fangs', cost: 1, kind: 'attack', rarity: 'common', icon: '\u2726',
              text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 } },
  ward:     { name: 'Stone Ward', cost: 1, kind: 'skill', rarity: 'common', icon: '\u26E8',
              text: 'Gain 8 Block.', fx: { block: 8 } },
  jab:      { name: 'Quick Jab', cost: 0, kind: 'attack', rarity: 'common', icon: '\u2726',
              text: 'Deal 4 damage.', fx: { dmg: 4 } },
  focus:    { name: 'Deep Focus', cost: 1, kind: 'skill', rarity: 'common', icon: '\u25CE',
              text: 'Draw 2 cards.', fx: { draw: 2 } },
  siphon:   { name: 'Siphon', cost: 1, kind: 'attack', rarity: 'common', icon: '\u2766',
              text: 'Deal 5 damage. Heal 3.', fx: { dmg: 5, heal: 3 } },
  trip:     { name: 'Low Sweep', cost: 1, kind: 'attack', rarity: 'common', icon: '\u2694',
              text: 'Deal 5 damage. Apply 1 Weak.', fx: { dmg: 5, weak: 1 } },
  expose:   { name: 'Expose', cost: 1, kind: 'skill', rarity: 'common', icon: '\u25C9',
              text: 'Apply 2 Vulnerable.', fx: { vuln: 2 } },
  kindle:   { name: 'Kindle', cost: 1, kind: 'skill', rarity: 'common', icon: '\u2668',
              text: 'Apply 3 Burn.', fx: { burn: 3 } },
  surge:    { name: 'Mana Surge', cost: 0, kind: 'skill', rarity: 'common', icon: '\u26A1',
              text: 'Gain 1 Energy.', fx: { energy: 1 } },

  // ---- uncommons ----
  barrage:  { name: 'Star Barrage', cost: 2, kind: 'attack', rarity: 'uncommon', icon: '\u2605',
              text: 'Deal 5 damage 3 times.', fx: { dmg: 5, hits: 3 } },
  bulwark:  { name: 'Bulwark', cost: 2, kind: 'skill', rarity: 'uncommon', icon: '\u26E8',
              text: 'Gain 14 Block. Draw 1 card.', fx: { block: 14, draw: 1 } },
  execute:  { name: 'Execute', cost: 2, kind: 'attack', rarity: 'uncommon', icon: '\u2620',
              text: 'Deal 12 damage. +10 if the foe is below half health.',
              fx: { dmg: 12, executeBonus: 10 } },
  frenzy:   { name: 'Battle Frenzy', cost: 1, kind: 'power', rarity: 'uncommon', icon: '\u2766',
              text: 'Gain 2 Strength.', fx: { strength: 2 } },
  ignite:   { name: 'Ignite', cost: 1, kind: 'attack', rarity: 'uncommon', icon: '\u2668',
              text: 'Deal 6 damage. Apply 4 Burn.', fx: { dmg: 6, burn: 4 } },
  riposte:  { name: 'Riposte', cost: 1, kind: 'skill', rarity: 'uncommon', icon: '\u2694',
              text: 'Gain 6 Block. Deal 6 damage.', fx: { block: 6, dmg: 6 } },
  clarity:  { name: 'Clarity', cost: 0, kind: 'skill', rarity: 'uncommon', icon: '\u25CE',
              text: 'Draw 2 cards. Gain 1 Energy.', fx: { draw: 2, energy: 1 } },
  hex:      { name: 'Withering Hex', cost: 1, kind: 'skill', rarity: 'uncommon', icon: '\u2620',
              text: 'Apply 2 Weak and 2 Vulnerable.', fx: { weak: 2, vuln: 2 } },
  mend:     { name: 'Mend', cost: 1, kind: 'skill', rarity: 'uncommon', icon: '\u2766',
              text: 'Heal 8. Gain 4 Block.', fx: { heal: 8, block: 4 } },

  // ---- rares ----
  comet:    { name: 'Cometfall', cost: 3, kind: 'attack', rarity: 'rare', icon: '\u2604',
              text: 'Deal 26 damage. Apply 3 Vulnerable.', fx: { dmg: 26, vuln: 3 } },
  aegis:    { name: 'Aegis of Dawn', cost: 2, kind: 'skill', rarity: 'rare', icon: '\u2600',
              text: 'Gain 20 Block. Heal 6.', fx: { block: 20, heal: 6 } },
  tempest:  { name: 'Tempest Dance', cost: 2, kind: 'attack', rarity: 'rare', icon: '\u2726',
              text: 'Deal 3 damage 5 times.', fx: { dmg: 3, hits: 5 } },
  ascendant:{ name: 'Ascendant Form', cost: 2, kind: 'power', rarity: 'rare', icon: '\u2605',
              text: 'Gain 4 Strength. Draw 2 cards.', fx: { strength: 4, draw: 2 } },
  phoenix:  { name: 'Phoenix Heart', cost: 2, kind: 'skill', rarity: 'rare', icon: '\u2668',
              text: 'Heal 14. Apply 6 Burn.', fx: { heal: 14, burn: 6 } },
  overcharge:{ name: 'Overcharge', cost: 1, kind: 'skill', rarity: 'rare', icon: '\u26A1',
              text: 'Gain 3 Energy. Draw 1 card.', fx: { energy: 3, draw: 1 } },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard',
  'spark', 'spark', 'cleave',
];

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}

// Weighted rarity roll: mostly common, sometimes uncommon, rarely rare.
export function rollRarity(rng) {
  const r = rng();
  if (r < 0.08) return 'rare';
  if (r < 0.38) return 'uncommon';
  return 'common';
}

export function rollRewardChoices(rng, count = 3) {
  const pool = rewardPool();
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rollRarity(rng);
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    if (!ofRarity.length) continue;
    picks.push(ofRarity[Math.floor(rng() * ofRarity.length)]);
  }
  return picks;
}

// ---- enemies ----
// move kinds: attack, heavy, guard, buff, hex, drain
export const ENEMIES = [
  { name: 'Cinder Imp',   icon: '\u2668', hp: 34,  tier: 1, moves: ['attack', 'attack', 'hex'] },
  { name: 'Thorn Sprite', icon: '\u273F', hp: 40,  tier: 1, moves: ['attack', 'guard', 'attack'] },
  { name: 'Gloom Bat',    icon: '\u2726', hp: 38,  tier: 1, moves: ['drain', 'attack', 'attack'] },
  { name: 'Stone Revenant', icon: '\u26E8', hp: 58, tier: 2, moves: ['attack', 'guard', 'heavy'] },
  { name: 'Hex Weaver',   icon: '\u25C9', hp: 52,  tier: 2, moves: ['hex', 'attack', 'buff'] },
  { name: 'Ember Knight', icon: '\u2694', hp: 66,  tier: 2, moves: ['attack', 'heavy', 'guard'] },
  { name: 'Void Stalker', icon: '\u2620', hp: 74,  tier: 3, moves: ['attack', 'drain', 'heavy'] },
  { name: 'Storm Herald', icon: '\u26A1', hp: 80,  tier: 3, moves: ['buff', 'attack', 'heavy'] },
];

export const BOSSES = [
  { name: 'The Ashen Warden', icon: '\u2620', hp: 130, tier: 4, moves: ['heavy', 'guard', 'attack', 'buff'] },
  { name: 'Mother of Moths',  icon: '\u273F', hp: 150, tier: 4, moves: ['hex', 'drain', 'heavy', 'attack'] },
  { name: 'The Bound King',   icon: '\u2605', hp: 180, tier: 4, moves: ['attack', 'heavy', 'buff', 'heavy'] },
];

export function pickEnemy(wave, rng) {
  if (wave % 5 === 0) {
    const idx = Math.min(BOSSES.length - 1, Math.floor(wave / 5) - 1);
    return { ...BOSSES[idx], boss: true };
  }
  const maxTier = wave < 3 ? 1 : wave < 7 ? 2 : 3;
  const pool = ENEMIES.filter((e) => e.tier <= maxTier);
  return { ...pool[Math.floor(rng() * pool.length)], boss: false };
}
