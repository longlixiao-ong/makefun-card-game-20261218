// Aetherbound rendering: turns Run state into DOM. No game rules here.
import { CARDS, RARITY_LABEL } from './cards.js';

const $ = (id) => document.getElementById(id);

export function cardElement(cardId, { keyHint = null, playable = true, dealDelay = null } = {}) {
  const card = CARDS[cardId];
  const el = document.createElement('div');
  el.className = `card kind-${card.kind} rarity-${card.rarity}` + (playable ? '' : ' unplayable');
  el.dataset.cardId = cardId;
  if (dealDelay !== null) {
    el.classList.add('deal-in');
    el.style.animationDelay = `${dealDelay}ms`;
  }
  el.innerHTML = `
    <div class="cost">${card.cost}</div>
    ${keyHint !== null ? `<div class="key-hint">${keyHint}</div>` : ''}
    <div class="cicon">${card.icon}</div>
    <div class="cname-card">${card.name}</div>
    <div class="ckind">${card.kind}</div>
    <div class="ctext">${card.text}</div>
    <div class="crarity">${RARITY_LABEL[card.rarity]}</div>`;
  el.title = `${card.name} (${card.cost} energy) — ${card.text}`;
  return el;
}

function statusChips(c) {
  const chips = [];
  if (c.block > 0) chips.push(`<span class="chip block">\u26E8 Block ${c.block}</span>`);
  if (c.strength > 0) chips.push(`<span class="chip strength">Strength ${c.strength}</span>`);
  if (c.weak > 0) chips.push(`<span class="chip weak">Weak ${c.weak}</span>`);
  if (c.vuln > 0) chips.push(`<span class="chip vuln">Vulnerable ${c.vuln}</span>`);
  if (c.burn > 0) chips.push(`<span class="chip burn">Burn ${c.burn}</span>`);
  return chips.join('');
}

function setHp(prefix, c) {
  const pct = Math.max(0, Math.min(100, (c.hp / c.maxHp) * 100));
  $(`${prefix}-hpfill`).style.width = `${pct}%`;
  $(`${prefix}-hptext`).textContent = `${c.hp} / ${c.maxHp} HP`;
  $(`${prefix}-status`).innerHTML = statusChips(c);
}

export function renderBattle(run, onPlayCard) {
  $('hud-wave').textContent = run.enemy && run.enemy.boss
    ? `Wave ${run.wave} — BOSS` : `Wave ${run.wave}`;
  $('hud-score').textContent = `Score ${run.score}`;
  $('deck-count').textContent = run.deck.length;

  $('enemy-art').textContent = run.enemy.icon;
  $('enemy-name').textContent = run.enemy.name;
  $('intent').textContent = `\u26A0 ${run.intentText()}`;
  setHp('enemy', run.enemy);
  setHp('player', run.player);

  $('energy-num').textContent = run.energy;
  $('draw-count').textContent = run.drawPile.length;
  $('discard-count').textContent = run.discardPile.length;
  $('combo-meter').textContent = run.combo > 0 ? `Combo x${run.combo}` : '';
  $('log').textContent = run.log[0] || '';

  const hand = $('hand');
  hand.innerHTML = '';
  run.hand.forEach((cardId, i) => {
    const playable = run.canPlay(i);
    const el = cardElement(cardId, { keyHint: i + 1, playable, dealDelay: i * 55 });
    el.addEventListener('click', () => onPlayCard(i));
    hand.appendChild(el);
  });
  if (!run.hand.length) {
    hand.innerHTML = '<p style="color:var(--ink-dim);font-size:17px;padding:26px">No cards in hand — end your turn.</p>';
  }
}

function renderHud(run) {
  $('hud-wave').textContent = run.enemy && run.enemy.boss && run.phase === 'battle'
    ? `Wave ${run.wave} — BOSS` : `Wave ${run.wave}`;
  $('hud-score').textContent = `Score ${run.score}`;
  $('deck-count').textContent = run.deck.length;
}

export function renderReward(run, onChoose) {
  renderHud(run);
  $('reward-title').textContent = run.enemy && run.enemy.boss
    ? 'Boss defeated!' : `Wave ${run.wave} cleared!`;
  $('reward-sub').textContent =
    `Score ${run.score} · HP ${run.player.hp}/${run.player.maxHp} — choose one card to add to your deck.`;
  const box = $('reward-cards');
  box.innerHTML = '';
  run.rewardChoices.forEach((cardId, i) => {
    const el = cardElement(cardId, { dealDelay: i * 90 });
    el.addEventListener('click', () => onChoose(cardId));
    box.appendChild(el);
  });
}

export function renderGameOver(run) {
  renderHud(run);
  const s = run.summary();
  $('over-title').textContent = s.wave >= 10
    ? 'A legend falls' : 'The spire claims you';
  $('over-stats').innerHTML =
    `You reached <b>wave ${s.wave}</b> on ${s.difficulty}.<br>` +
    `Final score <b>${s.score}</b> · foes defeated <b>${s.kills}</b><br>` +
    `Cards played <b>${s.cardsPlayed}</b> · best combo <b>x${s.bestCombo}</b> · deck of <b>${s.deckSize}</b>`;
}

export function renderDeckView(run) {
  $('deck-view-count').textContent = `(${run.deck.length} cards)`;
  const counts = new Map();
  for (const id of run.deck) counts.set(id, (counts.get(id) || 0) + 1);
  const sorted = [...counts.entries()].sort(
    (a, b) => CARDS[a[0]].cost - CARDS[b[0]].cost || CARDS[a[0]].name.localeCompare(CARDS[b[0]].name));
  const box = $('deck-view');
  box.innerHTML = '';
  for (const [id, n] of sorted) {
    const el = cardElement(id);
    if (n > 1) {
      const badge = document.createElement('div');
      badge.className = 'key-hint';
      badge.textContent = `x${n}`;
      el.appendChild(badge);
    }
    box.appendChild(el);
  }
}

export function renderMenuFan() {
  const fan = $('menu-fan');
  fan.innerHTML = '';
  for (const id of ['comet', 'tempest', 'ascendant', 'aegis', 'phoenix']) {
    fan.appendChild(cardElement(id));
  }
}

export function showScreen(name) {
  for (const s of ['menu', 'battle', 'reward', 'over']) {
    $(`screen-${s}`).classList.toggle('hidden', s !== name);
  }
  $('hud').classList.toggle('hidden', name === 'menu');
}

export function floater(anchorId, text, cls) {
  const anchor = $(anchorId);
  if (!anchor) return;
  const rect = anchor.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${rect.left + rect.width / 2 + (Math.random() * 70 - 35)}px`;
  el.style.top = `${rect.top + rect.height * 0.32}px`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function shake(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove('shake', 'flash-red');
  void el.offsetWidth;
  el.classList.add('shake', 'flash-red');
}

export function banner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.remove('hidden', 'banner-pop');
  void el.offsetWidth;
  el.classList.add('banner-pop');
  setTimeout(() => el.classList.add('hidden'), 1650);
}
