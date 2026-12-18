// Aetherbound main: wires the engine to the DOM, input and sound.
// Screenshot scenes: ?shot=menu|battle|reward|over&seed=N renders a
// deterministic mid-game state for the entry's screenshots.
import { Run } from './engine.js';
import { CARDS } from './cards.js';
import { sfx, setSoundEnabled, soundEnabled } from './audio.js';
import {
  renderBattle, renderReward, renderGameOver, renderDeckView,
  renderMenuFan, showScreen, floater, shake, banner,
} from './render.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number(params.get('seed')) || 20261218;

let difficulty = 'normal';
let run = null;
let busy = false;
let paused = false;

function bestScore() {
  try { return Number(localStorage.getItem('aetherbound-best')) || 0; }
  catch { return 0; }
}
function saveBest(score) {
  try {
    if (score > bestScore()) localStorage.setItem('aetherbound-best', String(score));
  } catch { /* private mode */ }
}

function refreshBest() {
  const best = bestScore();
  $('best-score').textContent = best > 0 ? `Best score so far: ${best}` : '';
}

function present(events) {
  for (const ev of events || []) {
    if (ev.type === 'damage') {
      const anchor = ev.who === 'enemy' ? 'enemy' : 'player';
      if (ev.amount > 0) floater(anchor, `-${ev.amount}`, 'dmg');
      if (ev.blocked > 0) floater(anchor, `blocked ${ev.blocked}`, 'blocked');
      if (ev.amount > 0) shake(anchor);
    } else if (ev.type === 'burnTick') {
      floater('enemy', `burn -${ev.amount}`, 'dmg');
      sfx.burn();
    } else if (ev.type === 'block') {
      floater(ev.who === 'enemy' ? 'enemy' : 'player', `+${ev.amount} Block`, 'blocked');
    } else if (ev.type === 'heal' && ev.amount > 0) {
      floater(ev.who === 'enemy' ? 'enemy' : 'player', `+${ev.amount} HP`, 'heal');
    } else if (ev.type === 'status') {
      floater(ev.who === 'enemy' ? 'enemy' : 'player', ev.text, 'status');
    } else if (ev.type === 'wave') {
      banner(ev.boss ? `BOSS — ${ev.name}` : `Wave ${run.wave}`);
    }
  }
}

function refresh() {
  if (!run) return;
  if (run.phase === 'battle') { showScreen('battle'); renderBattle(run, playCard); }
  else if (run.phase === 'reward') { showScreen('reward'); renderReward(run, chooseReward); }
  else if (run.phase === 'over') {
    showScreen('over'); renderGameOver(run); saveBest(run.score); refreshBest();
  }
}

function startRun() {
  run = new Run(difficulty, shot ? seedParam : (Math.random() * 1e9) | 0);
  paused = false;
  const events = run.startWave();
  refresh();
  present(events);
}

function playCard(index) {
  if (!run || busy || paused) return;
  const cardId = run.hand[index];
  if (cardId === undefined) return;
  if (!run.canPlay(index)) { sfx.denied(); return; }
  const card = CARDS[cardId];
  if (card.kind === 'attack') sfx.attack(run.combo);
  else if (card.kind === 'power') sfx.power();
  else if (card.fx.block) sfx.block();
  else if (card.fx.heal) sfx.heal();
  else sfx.playCard();
  const events = run.playCard(index);
  refresh();
  present(events);
  if (events && events.some((e) => e.type === 'victory')) {
    sfx.victory();
    banner('VICTORY!');
  }
}

function endTurn() {
  if (!run || busy || paused || run.phase !== 'battle') return;
  busy = true;
  sfx.endTurn();
  const events = run.endTurn();
  refresh();
  present(events);
  if (events && events.some((e) => e.type === 'damage' && e.who === 'player' && e.amount >= 12)) {
    sfx.heavyHit();
  } else if (events && events.some((e) => e.type === 'damage' && e.who === 'player' && e.amount > 0)) {
    sfx.hurt();
  }
  if (events && events.some((e) => e.type === 'victory')) { sfx.victory(); banner('VICTORY!'); }
  if (events && events.some((e) => e.type === 'defeat')) sfx.defeat();
  if (run.phase === 'battle') setTimeout(() => sfx.draw(), 180);
  setTimeout(() => { busy = false; }, 260);
}

function chooseReward(cardId) {
  if (!run || busy) return;
  sfx.reward();
  const events = run.chooseReward(cardId);
  refresh();
  present(events);
}

function toggleOverlay(id, show) {
  $(id).classList.toggle('hidden', !show);
}

function setPaused(on) {
  if (!run || run.phase === 'menu') return;
  paused = on;
  toggleOverlay('overlay-pause', on);
}

// ---- menu wiring ----
document.querySelectorAll('.diff').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff').forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');
    difficulty = btn.dataset.diff;
    sfx.click();
  });
});
$('btn-start').addEventListener('click', () => { sfx.power(); startRun(); });
$('btn-how').addEventListener('click', () => { sfx.click(); toggleOverlay('overlay-how', true); });
$('btn-end').addEventListener('click', endTurn);
$('btn-skip').addEventListener('click', () => chooseReward(null));
$('btn-again').addEventListener('click', () => { sfx.click(); startRun(); });
$('btn-menu2').addEventListener('click', () => { sfx.click(); run = null; showScreen('menu'); refreshBest(); });
$('btn-pause').addEventListener('click', () => setPaused(true));
$('btn-resume').addEventListener('click', () => setPaused(false));
$('btn-restart').addEventListener('click', () => { setPaused(false); startRun(); });
$('btn-quit').addEventListener('click', () => {
  setPaused(false); run = null; showScreen('menu'); refreshBest();
});
$('btn-deck').addEventListener('click', () => {
  if (!run) return;
  renderDeckView(run);
  toggleOverlay('overlay-deck', true);
});
$('btn-sound').addEventListener('click', () => {
  setSoundEnabled(!soundEnabled());
  $('btn-sound').textContent = soundEnabled() ? 'Sound On' : 'Sound Off';
  if (soundEnabled()) sfx.click();
});
document.querySelectorAll('.close-overlay').forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.closest('.overlay').classList.add('hidden');
    sfx.click();
  });
});
document.querySelectorAll('.overlay').forEach((ov) => {
  ov.addEventListener('click', (e) => {
    if (e.target === ov) { ov.classList.add('hidden'); if (ov.id === 'overlay-pause') paused = false; }
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('overlay-how').classList.contains('hidden')) toggleOverlay('overlay-how', false);
    else if (!$('overlay-deck').classList.contains('hidden')) toggleOverlay('overlay-deck', false);
    else if (run && (run.phase === 'battle' || run.phase === 'reward')) setPaused(!paused);
    return;
  }
  if (!run || paused) return;
  if (run.phase === 'battle') {
    if (e.key >= '1' && e.key <= '9') playCard(Number(e.key) - 1);
    else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') endTurn();
  } else if (run.phase === 'reward' && e.key >= '1' && e.key <= '3') {
    chooseReward(run.rewardChoices[Number(e.key) - 1]);
  }
});

// ---- boot, including deterministic screenshot scenes ----
function bootShotScene(name) {
  difficulty = 'normal';
  run = new Run('normal', seedParam);
  if (name === 'menu') {
    run = null;
    showScreen('menu');
    return;
  }
  run.startWave();
  if (name === 'battle') {
    // A lively mid-fight: some cards played, statuses up, combo chained.
    run.deck.push('barrage', 'ignite', 'bulwark', 'frenzy');
    run.wave = 4;
    run.score = 640;
    run.enemy.name = 'Ember Knight';
    run.enemy.icon = '\u2694';
    run.enemy.maxHp = 84;
    run.enemy.hp = 47;
    run.enemy.burn = 4;
    run.enemy.vuln = 2;
    run.enemy.intent = { move: 'heavy', amount: 16 };
    run.player.hp = 52;
    run.player.block = 11;
    run.player.strength = 2;
    run.energy = 2;
    run.combo = 2;
    run.hand = ['barrage', 'ignite', 'bulwark', 'spark', 'execute'];
    run.drawPile = run.deck.slice(0, 7);
    run.discardPile = ['strike', 'guard', 'cleave'];
    run.say('Star Barrage chains the combo to x2. The knight readies a heavy blow!');
    refresh();
  } else if (name === 'reward') {
    run.wave = 5;
    run.score = 1180;
    run.player.hp = 44;
    run.enemy.name = 'The Ashen Warden';
    run.enemy.boss = true;
    run.enemy.hp = 0;
    run.rewardChoices = ['comet', 'ascendant', 'aegis'];
    run.phase = 'reward';
    refresh();
  } else if (name === 'over') {
    run.wave = 9;
    run.score = 2340;
    run.kills = 8;
    run.cardsPlayed = 87;
    run.bestCombo = 6;
    run.deck.push('comet', 'barrage', 'ignite', 'bulwark', 'frenzy', 'clarity');
    run.phase = 'over';
    refresh();
  } else {
    refresh();
  }
}

renderMenuFan();
refreshBest();
if (shot) bootShotScene(shot);
else showScreen('menu');
