// Aetherbound combat engine: pure game state and rules, no DOM.
// main.js drives it and render.js draws it. Events are returned as
// plain objects so the UI can animate and log what happened.
import { CARDS, STARTER_DECK, pickEnemy, rollRewardChoices } from './cards.js';

export const DIFFICULTY = {
  story:     { label: 'Story',     enemyHp: 0.8,  enemyDmg: 0.75, playerHp: 85, scoreMul: 0.8, healBonus: 4 },
  normal:    { label: 'Normal',    enemyHp: 1.0,  enemyDmg: 1.0,  playerHp: 75, scoreMul: 1.0, healBonus: 0 },
  nightmare: { label: 'Nightmare', enemyHp: 1.25, enemyDmg: 1.3,  playerHp: 70, scoreMul: 1.6, healBonus: 0 },
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function freshStatus() {
  return { block: 0, strength: 0, weak: 0, vuln: 0, burn: 0 };
}

export class Run {
  constructor(difficulty = 'normal', seed = (Math.random() * 1e9) | 0) {
    this.diffKey = DIFFICULTY[difficulty] ? difficulty : 'normal';
    this.diff = DIFFICULTY[this.diffKey];
    this.rng = mulberry32(seed);
    this.wave = 0;
    this.score = 0;
    this.kills = 0;
    this.cardsPlayed = 0;
    this.bestCombo = 0;
    this.deck = [...STARTER_DECK];
    this.player = {
      maxHp: this.diff.playerHp,
      hp: this.diff.playerHp,
      ...freshStatus(),
    };
    this.phase = 'menu'; // menu | battle | reward | over
    this.enemy = null;
    this.hand = [];
    this.drawPile = [];
    this.discardPile = [];
    this.energy = 3;
    this.maxEnergy = 3;
    this.combo = 0;
    this.turn = 1;
    this.rewardChoices = [];
    this.log = [];
  }

  say(text) {
    this.log.unshift(text);
    if (this.log.length > 4) this.log.length = 4;
  }

  startWave() {
    this.wave += 1;
    const base = pickEnemy(this.wave, this.rng);
    const scale = 1 + (this.wave - 1) * 0.07;
    const maxHp = Math.round(base.hp * scale * this.diff.enemyHp);
    this.enemy = {
      name: base.name, icon: base.icon, boss: base.boss, moves: base.moves,
      maxHp, hp: maxHp, moveIndex: 0, intent: null, ...freshStatus(),
    };
    this.player.block = 0;
    this.player.strength = 0;
    this.player.weak = 0;
    this.player.vuln = 0;
    this.player.burn = 0;
    this.drawPile = shuffle(this.deck, this.rng);
    this.discardPile = [];
    this.hand = [];
    this.turn = 1;
    this.phase = 'battle';
    this.planIntent();
    this.beginPlayerTurn(true);
    this.say(base.boss
      ? `Boss wave ${this.wave}: ${base.name} bars the way!`
      : `Wave ${this.wave}: a ${base.name} appears.`);
    return [{ type: 'wave', boss: base.boss, name: base.name }];
  }

  planIntent() {
    const e = this.enemy;
    const move = e.moves[e.moveIndex % e.moves.length];
    const waveDmg = 1 + (this.wave - 1) * 0.06;
    const base = { attack: 7, heavy: 14, drain: 6 }[move] || 0;
    const amount = Math.round(base * waveDmg * this.diff.enemyDmg) + e.strength;
    e.intent = { move, amount };
  }

  intentText() {
    const { move, amount } = this.enemy.intent;
    switch (move) {
      case 'attack': return `Intent: attack for ${amount}`;
      case 'heavy': return `Intent: HEAVY attack for ${amount}!`;
      case 'drain': return `Intent: drain ${amount} HP`;
      case 'guard': return 'Intent: gain Block';
      case 'buff': return 'Intent: gain Strength';
      case 'hex': return 'Intent: hex you (Weak + Vulnerable)';
      default: return 'Intent: ???';
    }
  }

  drawCards(n, events) {
    for (let i = 0; i < n; i++) {
      if (this.hand.length >= 10) break;
      if (!this.drawPile.length) {
        if (!this.discardPile.length) break;
        this.drawPile = shuffle(this.discardPile, this.rng);
        this.discardPile = [];
        events.push({ type: 'reshuffle' });
      }
      this.hand.push(this.drawPile.pop());
    }
  }

  beginPlayerTurn(first = false) {
    const events = [];
    this.player.block = 0;
    this.energy = this.maxEnergy;
    this.combo = 0;
    if (!first) this.turn += 1;
    this.drawCards(5, events);
    return events;
  }

  // Damage one combatant, honouring block, weak and vulnerable.
  dealDamage(target, raw, attacker, events, label) {
    let amount = raw;
    if (attacker && attacker.weak > 0) amount = Math.floor(amount * 0.75);
    if (target.vuln > 0) amount = Math.floor(amount * 1.5);
    const blocked = Math.min(target.block, amount);
    target.block -= blocked;
    const through = amount - blocked;
    target.hp = Math.max(0, target.hp - through);
    events.push({
      type: 'damage', who: target === this.enemy ? 'enemy' : 'player',
      amount: through, blocked, label,
    });
    return through;
  }

  canPlay(handIndex) {
    if (this.phase !== 'battle') return false;
    const id = this.hand[handIndex];
    return id !== undefined && CARDS[id].cost <= this.energy;
  }

  playCard(handIndex) {
    if (!this.canPlay(handIndex)) return null;
    const id = this.hand[handIndex];
    const card = CARDS[id];
    const fx = card.fx;
    const events = [{ type: 'play', id, combo: this.combo }];
    this.hand.splice(handIndex, 1);
    this.discardPile.push(id);
    this.energy -= card.cost;
    this.cardsPlayed += 1;
    const comboBonus = this.combo;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.score += Math.round((2 + comboBonus * 2) * this.diff.scoreMul);

    if (fx.block) {
      this.player.block += fx.block;
      events.push({ type: 'block', who: 'player', amount: fx.block });
    }
    if (fx.strength) {
      this.player.strength += fx.strength;
      events.push({ type: 'status', who: 'player', text: `+${fx.strength} Strength` });
    }
    if (fx.heal) {
      const healed = Math.min(fx.heal, this.player.maxHp - this.player.hp);
      this.player.hp += healed;
      events.push({ type: 'heal', who: 'player', amount: healed });
    }
    if (fx.energy) {
      this.energy += fx.energy;
      events.push({ type: 'status', who: 'player', text: `+${fx.energy} Energy` });
    }
    if (fx.vuln) { this.enemy.vuln += fx.vuln; events.push({ type: 'status', who: 'enemy', text: `${fx.vuln} Vulnerable` }); }
    if (fx.weak) { this.enemy.weak += fx.weak; events.push({ type: 'status', who: 'enemy', text: `${fx.weak} Weak` }); }
    if (fx.burn) { this.enemy.burn += fx.burn; events.push({ type: 'status', who: 'enemy', text: `${fx.burn} Burn` }); }

    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && this.enemy.hp > 0; h++) {
        let raw = fx.dmg + this.player.strength + (h === 0 ? comboBonus : 0);
        if (fx.executeBonus && this.enemy.hp <= this.enemy.maxHp / 2) raw += fx.executeBonus;
        this.dealDamage(this.enemy, raw, this.player, events, card.name);
      }
    }
    if (fx.draw) {
      this.drawCards(fx.draw, events);
      events.push({ type: 'draw', amount: fx.draw });
    }
    this.say(`${card.name}${comboBonus ? ` (combo x${this.combo})` : ''}.`);
    if (this.enemy.hp <= 0) events.push(...this.winBattle());
    return events;
  }

  winBattle() {
    this.kills += 1;
    const waveScore = Math.round((50 + this.wave * 15 + (this.enemy.boss ? 150 : 0)) * this.diff.scoreMul);
    this.score += waveScore;
    const heal = 4 + this.diff.healBonus;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    this.rewardChoices = rollRewardChoices(this.rng, 3);
    this.phase = 'reward';
    this.say(`${this.enemy.name} defeated! +${waveScore} score, healed ${heal}.`);
    return [{ type: 'victory', score: waveScore, heal }];
  }

  chooseReward(cardId) {
    if (this.phase !== 'reward') return null;
    if (cardId) {
      this.deck.push(cardId);
      this.say(`${CARDS[cardId].name} added to your deck (${this.deck.length} cards).`);
    } else {
      const healed = Math.min(6, this.player.maxHp - this.player.hp);
      this.player.hp += healed;
      this.say(`You rest and heal ${healed}.`);
    }
    return this.startWave();
  }

  endTurn() {
    if (this.phase !== 'battle') return null;
    const events = [{ type: 'endTurn' }];
    this.discardPile.push(...this.hand);
    this.hand = [];
    const e = this.enemy;
    const p = this.player;

    // Enemy burn ticks before it acts.
    if (e.burn > 0) {
      e.hp = Math.max(0, e.hp - e.burn);
      events.push({ type: 'burnTick', who: 'enemy', amount: e.burn });
      this.say(`${e.name} burns for ${e.burn}.`);
      e.burn = Math.max(0, e.burn - 1);
      if (e.hp <= 0) { events.push(...this.winBattle()); return events; }
    }

    const { move, amount } = e.intent;
    if (move === 'attack' || move === 'heavy') {
      this.dealDamage(p, amount, e, events, e.name);
      this.say(`${e.name} ${move === 'heavy' ? 'smashes' : 'hits'} you for ${amount}.`);
    } else if (move === 'drain') {
      const through = this.dealDamage(p, amount, e, events, e.name);
      e.hp = Math.min(e.maxHp, e.hp + through);
      events.push({ type: 'heal', who: 'enemy', amount: through });
      this.say(`${e.name} drains ${through} HP from you.`);
    } else if (move === 'guard') {
      e.block += 8 + this.wave;
      events.push({ type: 'block', who: 'enemy', amount: 8 + this.wave });
      this.say(`${e.name} raises a guard.`);
    } else if (move === 'buff') {
      e.strength += 2;
      events.push({ type: 'status', who: 'enemy', text: '+2 Strength' });
      this.say(`${e.name} grows stronger.`);
    } else if (move === 'hex') {
      p.weak += 1;
      p.vuln += 1;
      events.push({ type: 'status', who: 'player', text: 'Hexed!' });
      this.say(`${e.name} hexes you: Weak and Vulnerable.`);
    }

    if (p.hp <= 0) {
      this.phase = 'over';
      events.push({ type: 'defeat' });
      return events;
    }

    // Status durations tick down at the end of the round.
    for (const c of [p, e]) {
      c.weak = Math.max(0, c.weak - 1);
      c.vuln = Math.max(0, c.vuln - 1);
    }
    e.block = 0;
    e.moveIndex += 1;
    this.planIntent();
    events.push(...this.beginPlayerTurn());
    return events;
  }

  summary() {
    return {
      wave: this.wave, score: this.score, kills: this.kills,
      cardsPlayed: this.cardsPlayed, bestCombo: this.bestCombo,
      deckSize: this.deck.length, difficulty: this.diff.label,
    };
  }
}
