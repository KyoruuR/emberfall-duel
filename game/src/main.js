// Emberfall Duel — table rendering, mouse + keyboard play, animation of engine events.
// Click a card (or press 1-7), then click a glowing lane (or Q/W/E). Space ends the turn.
import { SUITS, CARD_POOL, DIFFICULTIES, LANE_NAMES } from './config.js';
import { newDuel, playCard, endPlayerTurn, beginPlayerTurn, effectiveAtk, resonanceBonus, canAfford, makeCard } from './engine.js';
import { runAiTurn } from './ai.js';
import { cardArt, cardBackArt } from './art.js';
import { sfx, toggleMute } from './audio.js';
import { makeRng, seedFromUrl } from './random.js';
import { shotScene, isShotMode, shotName } from './shots.js';

const app = document.getElementById('app');
let screen = 'title';           // title | duel | over
let g = null, difficulty = 'duelist', selected = -1, busy = false, toast = '';
let streak = 0;

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function cardHtml(card, who, opts = {}) {
  const suit = SUITS[card.suit];
  const res = who ? resonanceBonus(who, card) : 0;
  const stats = card.kind === 'creature'
    ? `<div class="stats"><span class="atk">⚔ ${effectiveAtk(who, card)}</span>
       <span class="hp${card.hp < card.maxHp ? ' hurt' : ''}">♥ ${card.hp}</span></div>` : '';
  return `<div class="card ${opts.cls || ''}" data-uid="${card.uid}" style="--suit:${suit.color}" title="${esc(card.name)} — ${esc(card.text)}">
    <div class="cost">${card.cost}</div><div class="suit-glyph" title="${suit.name}">${suit.glyph}</div>
    <div class="art">${cardArt(card, suit)}</div>
    <div class="cname">${esc(card.name)}</div>
    ${res ? `<div class="resonance">Resonance +1⚔</div>` : ''}
    <div class="ctext">${esc(card.text)}</div>
    ${card.kind === 'spell' ? `<div class="kind-tag">${suit.name} spell</div>` : ''}${stats}
    ${opts.key ? `<div class="key-hint">${opts.key}</div>` : ''}</div>`;
}
function heroBar(who, isFoe) {
  const pips = '◆'.repeat(who.energy) + `<span class="spent">${'◆'.repeat(Math.max(0, who.energyMax - who.energy))}</span>`;
  return `<div class="hero-bar">
    <div class="hero-name">${isFoe ? '♛' : '✦'} ${esc(who.name)}</div>
    <div class="life${who.hp <= 6 ? ' low' : ''}">♥ ${Math.max(0, who.hp)}</div>
    <div class="ember-pips" title="Ember">${pips}</div>
    <div class="deck-count">Deck ${who.deck.length} · Hand ${who.hand.length}</div>
    ${isFoe ? `<div class="turn-banner">Turn ${g.turn} · ${DIFFICULTIES[g.difficulty].label}${streak ? ` · Streak ${streak}` : ''}</div>` : ''}
  </div>`;
}
function laneHtml(lane) {
  const foeCard = g.foe.lanes[lane], yourCard = g.you.lanes[lane];
  const sel = selected >= 0 ? g.you.hand[selected] : null;
  const targetable = sel && screen === 'duel' && !busy &&
    (sel.kind === 'spell' ? sel.lane === 'target' || true : !yourCard);
  const slot = (card, who, empty) => card
    ? `<div class="slot filled">${cardHtml(card, who, { cls: card.exhausted && who === g.you ? 'exhausted' : '' })}</div>`
    : `<div class="slot">${empty}</div>`;
  return `<div class="lane${targetable ? ' targetable' : ''}" data-lane="${lane}">
    <div class="lane-name">${LANE_NAMES[lane]}</div>
    ${slot(foeCard, g.foe, '♛')}<div class="vs">⚔ VS ⚔</div>${slot(yourCard, g.you, '✦')}
  </div>`;
}
function renderDuel() {
  const foeHand = g.foe.hand.map(() =>
    `<div class="card back">${cardBackArt()}</div>`).join('');
  const yourHand = g.you.hand.map((card, i) => cardHtml(card, g.you, {
    key: i + 1,
    cls: `hand-card dealt${i === selected ? ' selected' : ''}${canAfford(g.you, card) ? '' : ' unaffordable'}`,
  })).join('');
  app.innerHTML = `
    ${toast ? `<div class="toast">${esc(toast)}</div>` : ''}
    ${heroBar(g.foe, true)}
    <div class="foe-hand">${foeHand}</div>
    <div class="board">
      ${[0, 1, 2].map(laneHtml).join('')}
      <div class="side-panel">
        <div class="log">${g.log.map(m => `<div>${esc(m)}</div>`).join('')}</div>
        <button class="end-turn" id="endTurn" ${busy || screen !== 'duel' ? 'disabled' : ''}>
          ${busy ? 'The Court moves…' : 'End Turn ⚔ Attack'}</button>
        <div class="hint">Click a card, then a lane — or keys 1-7 + Q/W/E.<br>
        Space = end turn · R = new duel · M = mute<br>
        Two kin of one suit: <b>Resonance +1 ⚔</b>. Guard pulls attacks.</div>
      </div>
    </div>
    ${heroBar(g.you, false)}
    <div class="your-hand">${yourHand || '<div class="hint">Your hand is empty — End Turn to draw.</div>'}</div>`;
  app.querySelectorAll('.hand-card').forEach((el, i) =>
    el.addEventListener('click', () => selectCard(i)));
  app.querySelectorAll('.lane').forEach(el =>
    el.addEventListener('click', () => playSelected(Number(el.dataset.lane))));
  document.getElementById('endTurn')?.addEventListener('click', endTurn);
}
function renderTitle() {
  const showcase = ['pyre-drake', 'tide-serpent', 'ashen-queen'].map((id, i) => {
    const card = makeCard(CARD_POOL.find(c => c.id === id));
    return cardHtml(card, null, { cls: '' }).replace('style="', `style="--tilt:${(i - 1) * 6}deg;`);
  }).join('');
  app.innerHTML = `<div class="title-screen">
    <div class="title-kicker">A card duel of the Ashen Court</div>
    <h1 class="game-title">EMBERFALL<br>DUEL</h1>
    <div class="title-sub">Claim three lanes, kindle Resonance between kin, and burn the Court's
      <b>♥ 20</b> to ash before yours falls. Every hand is a decision.</div>
    <div class="title-cards">${showcase}</div>
    <div class="diff-row">${Object.entries(DIFFICULTIES).map(([key, d]) =>
      `<button class="diff-btn${key === difficulty ? ' chosen' : ''}" data-diff="${key}">${d.label}
        <small>${d.blurb} · Court ♥ ${d.aiHp}</small></button>`).join('')}</div>
    <button class="big-btn" id="startBtn">⚔ &nbsp;Begin the Duel&nbsp; ⚔</button>
    <div class="howto">
      <span><b>1</b> Spend ◆ Ember on cards</span>
      <span><b>2</b> End Turn — your lanes attack</span>
      <span><b>3</b> Open lane = hero damage</span>
      <span><b>◆●▲✦</b> Two kin = Resonance +1 ⚔</span>
    </div>
  </div>`;
  app.querySelectorAll('[data-diff]').forEach(el =>
    el.addEventListener('click', () => { difficulty = el.dataset.diff; sfx.select(); renderTitle(); }));
  document.getElementById('startBtn').addEventListener('click', () => startDuel());
}
function renderOver() {
  renderDuel();
  const won = g.winner === 'you';
  const div = document.createElement('div');
  div.className = `end-screen${won ? '' : ' lost'}`;
  div.innerHTML = `
    <div class="title-kicker">${won ? 'The Court kneels in the ashes' : 'The Court keeps its throne'}</div>
    <h2>${won ? 'VICTORY' : 'DEFEAT'}</h2>
    <div class="title-sub">${won
      ? `You burned the Ashen Court down in ${g.turn} turns with ♥ ${Math.max(0, g.you.hp)} to spare.`
      : `Your ember guttered on turn ${g.turn}. Shuffle, rekindle, and duel again.`}</div>
    <div class="end-stats">
      <span><b>${g.turn}</b>Turns</span>
      <span><b>${g.damageDealt}</b>Damage dealt</span>
      <span><b>${g.you.kills}</b>Creatures felled</span>
      <span><b>${g.cardsPlayed}</b>Cards played</span>
      <span><b>♥ ${Math.max(0, g.you.hp)} — ${Math.max(0, g.foe.hp)}</b>Final life</span>
    </div>
    <button class="big-btn" id="againBtn">${won ? '⚔ Duel Again' : '↻ Rekindle & Retry'}</button>
    <button class="diff-btn" id="titleBtn">Back to Title</button>`;
  app.appendChild(div);
  document.getElementById('againBtn').addEventListener('click', () => startDuel());
  document.getElementById('titleBtn').addEventListener('click', () => { screen = 'title'; renderTitle(); });
}
function render() { screen === 'title' ? renderTitle() : screen === 'over' ? renderOver() : renderDuel(); }

function startDuel() {
  g = newDuel(makeRng(seedFromUrl()), difficulty);
  screen = 'duel'; selected = -1; busy = false; toast = '';
  sfx.turn(); render();
}
function selectCard(i) {
  if (busy || screen !== 'duel') return;
  const card = g.you.hand[i]; if (!card) return;
  if (!canAfford(g.you, card)) { showToast(`Not enough Ember — ${card.name} costs ${card.cost}◆.`); sfx.deny(); return; }
  selected = selected === i ? -1 : i;
  sfx.select(); render();
  if (selected >= 0 && card.kind === 'spell' && card.lane === 'any') playSelected(0);
}
function playSelected(lane) {
  if (busy || screen !== 'duel' || selected < 0) return;
  const card = g.you.hand[selected];
  const res = playCard(g, g.you, g.foe, card, lane);
  if (!res.ok) { showToast(res.why); sfx.deny(); return; }
  selected = -1;
  animateEvents(res.events);
  if (g.winner) return finish();
  render();
}
function showToast(msg) { toast = msg; render(); setTimeout(() => { toast = ''; if (screen === 'duel') render(); }, 2200); }

const wait = ms => new Promise(r => setTimeout(r, ms));
async function endTurn() {
  if (busy || screen !== 'duel') return;
  busy = true; selected = -1; render();
  const mine = endPlayerTurn(g);
  await animateEvents(mine, true);
  if (g.winner) return finish();
  render(); await wait(650);
  const theirs = runAiTurn(g);
  await animateEvents(theirs, false);
  if (g.winner) return finish();
  beginPlayerTurn(g);
  busy = false; sfx.turn(); render();
}
function finish() {
  busy = false; screen = 'over';
  if (g.winner === 'you') { streak++; sfx.win(); burstEmbers(90); } else { streak = 0; sfx.lose(); }
  render();
}
async function animateEvents(events, mine = true) {
  for (const e of events) {
    if (e.type === 'play') sfx.play();
    else if (e.type === 'spell') sfx.spell();
    else if (e.type === 'draw') sfx.draw();
    else if (e.type === 'heal') sfx.heal();
    else if (e.type === 'hit') sfx.hit();
    else if (e.type === 'heroHit') sfx.heroHit();
    else if (e.type === 'death') sfx.death();
    render();
    if (e.card) {
      const el = app.querySelector(`[data-uid="${e.card.uid}"]`);
      if (el && e.type === 'attack') el.classList.add(mine ? 'lunge-up' : 'lunge-down');
      if (el && (e.type === 'hit' || e.type === 'death')) { el.classList.add('shake'); floater(el, `-${e.n}`); }
    }
    if (e.type === 'heroHit') burstEmbers(14);
    if (events.length > 1) await wait(340);
  }
}
function floater(el, text) {
  const r = el.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'floater'; f.textContent = text;
  f.style.left = `${r.left + r.width / 2 - 14}px`; f.style.top = `${r.top + 30}px`;
  f.style.position = 'fixed';
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1050);
}

// Ambient ember particles on a fixed canvas behind the table.
const cv = document.getElementById('embers'), cx = cv.getContext('2d');
let particles = [];
function sizeCanvas() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', sizeCanvas); sizeCanvas();
function burstEmbers(n) {
  for (let i = 0; i < n; i++) particles.push({
    x: innerWidth / 2 + (Math.random() - .5) * 420, y: innerHeight * .55,
    vx: (Math.random() - .5) * 2.4, vy: -1 - Math.random() * 2.6,
    r: 1.5 + Math.random() * 3, life: 1,
    hue: ['#ff7a3c', '#ffd9a0', '#c792ff'][i % 3],
  });
}
(function emberLoop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (Math.random() < .25) particles.push({ x: Math.random() * cv.width, y: cv.height + 6,
    vx: (Math.random() - .5) * .4, vy: -.4 - Math.random() * .8, r: 1 + Math.random() * 2.2, life: 1, hue: '#ff9a4c' });
  particles = particles.filter(p => p.life > 0 && p.y > -10);
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.life -= .006;
    cx.globalAlpha = Math.max(0, p.life) * .8; cx.fillStyle = p.hue;
    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
  }
  cx.globalAlpha = 1;
  requestAnimationFrame(emberLoop);
})();

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'm') { showToast(toggleMute() ? 'Sound off' : 'Sound on'); return; }
  if (screen === 'title' && (k === ' ' || k === 'enter')) { e.preventDefault(); startDuel(); return; }
  if (screen === 'over' && (k === ' ' || k === 'enter' || k === 'r')) { e.preventDefault(); startDuel(); return; }
  if (screen !== 'duel') return;
  if (k >= '1' && k <= '7') selectCard(Number(k) - 1);
  else if (k === 'q') playSelected(0);
  else if (k === 'w') playSelected(1);
  else if (k === 'e') playSelected(2);
  else if (k === ' ') { e.preventDefault(); endTurn(); }
  else if (k === 'r') startDuel();
  else if (k === 'escape') { selected = -1; render(); }
});

// Boot: screenshot scenes stage real state; otherwise the title screen.
if (isShotMode()) {
  const scene = shotScene(shotName());
  screen = scene.screen; g = scene.g; selected = scene.selected ?? -1;
  if (g) difficulty = g.difficulty;
  render();
  if (screen === 'over' && g.winner === 'you') burstEmbers(70);
} else renderTitle();
