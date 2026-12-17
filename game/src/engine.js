// Duel engine: decks, Ember, lanes, Resonance combos, spells and the attack step.
// Pure state transitions — main.js renders, ai.js decides, neither reaches in here.
import { CARD_POOL, TUNING, DIFFICULTIES } from './config.js';
import { shuffle } from './random.js';

let uid = 1;
export function makeCard(def) {
  return { ...def, uid: uid++, atk: def.atk || 0, hp: def.hp || 0, maxHp: def.hp || 0,
           buffAtk: 0, buffHp: 0, exhausted: true, justPlayed: true };
}
export function buildDeck(rng) {
  const all = [];
  for (let c = 0; c < TUNING.deckCopies; c++) for (const d of CARD_POOL) all.push(d);
  return shuffle(rng, all).slice(0, TUNING.deckSize).map(makeCard);
}
function side(name, hp) {
  return { name, hp, maxHp: hp, deck: [], hand: [], lanes: [null, null, null],
           energy: 0, energyMax: 0, fatigue: 0, played: 0, kills: 0 };
}
export function newDuel(rng, difficulty = 'duelist') {
  const d = DIFFICULTIES[difficulty] || DIFFICULTIES.duelist;
  const g = {
    rng, difficulty, turn: 1, phase: 'play', // play | ai | over
    you: side('You — Ember Keeper', TUNING.heroHp),
    foe: side('The Ashen Court', d.aiHp),
    log: [], winner: null, damageDealt: 0, cardsPlayed: 0,
  };
  g.you.deck = buildDeck(rng); g.foe.deck = buildDeck(rng);
  for (let i = 0; i < TUNING.handStart; i++) { drawCard(g, g.you, true); drawCard(g, g.foe, true); }
  startTurn(g, g.you, 1);
  log(g, 'The duel begins. Spend Ember, claim lanes, then End Turn to attack.');
  return g;
}
export function log(g, msg) { g.log.unshift(msg); g.log = g.log.slice(0, 6); }

export function drawCard(g, who, silent = false) {
  if (who.deck.length === 0) {
    who.fatigue++; who.hp -= who.fatigue;
    if (!silent) log(g, `${who.name} is out of cards — fatigue ${who.fatigue}!`);
    checkEnd(g); return null;
  }
  const card = who.deck.pop();
  if (who.hand.length >= TUNING.handMax) { if (!silent) log(g, `${who.name}'s hand is full — a card burns away.`); return null; }
  who.hand.push(card);
  return card;
}
// Resonance: two or more of your creatures sharing a suit each gain +1 attack. Combos you can see and counter.
export function resonanceBonus(who, card) {
  if (!who || !card || card.kind !== 'creature') return 0;
  const kin = who.lanes.filter(c => c && c.suit === card.suit).length;
  return kin >= 2 ? 1 : 0;
}
export function effectiveAtk(who, card) { return card.atk + card.buffAtk + resonanceBonus(who, card); }
export function hasGuard(card) { return !!card && /guard/.test(card.kw || ''); }
export function hasThorns(card) { return !!card && /thorns/.test(card.kw || ''); }
export function isSwift(card) { return (card.kw || '') === 'swift'; }
export function canAfford(who, card) { return card.cost <= who.energy; }

export function startTurn(g, who, turnNo) {
  who.energyMax = Math.min(TUNING.energyMax, TUNING.energyStart + turnNo - 1 +
    (who === g.foe ? (DIFFICULTIES[g.difficulty]?.aiBonus || 0) : 0));
  who.energy = who.energyMax;
  for (const c of who.lanes) if (c) { c.exhausted = false; c.justPlayed = false; }
}
export function playCard(g, who, foe, card, lane) {
  const i = who.hand.indexOf(card);
  if (i < 0 || !canAfford(who, card)) return { ok: false, why: 'Not enough Ember.' };
  if (card.kind === 'creature' && who.lanes[lane]) return { ok: false, why: 'That lane is held. Pick an empty lane.' };
  who.hand.splice(i, 1);
  who.energy -= card.cost; who.played++;
  if (who === g.you) g.cardsPlayed++;
  const events = [];
  if (card.kind === 'creature') {
    card.exhausted = !isSwift(card); card.justPlayed = true;
    who.lanes[lane] = card;
    events.push({ type: 'play', who, card, lane });
    log(g, `${who.name} plays ${card.name} (${card.cost}◆) in lane ${lane + 1}.`);
    if (/draw|queen/.test(card.kw || '')) { const n = card.kw === 'queendrain' ? 2 : 1;
      for (let k = 0; k < n; k++) drawCard(g, who); events.push({ type: 'draw', who }); }
    if (/mend/.test(card.kw || '')) { healHero(g, who, 3); events.push({ type: 'heal', who, n: 3 }); }
  } else {
    events.push({ type: 'spell', who, card, lane });
    log(g, `${who.name} casts ${card.name}.`);
    resolveSpell(g, who, foe, card, lane, events);
  }
  checkEnd(g);
  return { ok: true, events };
}
function resolveSpell(g, who, foe, card, lane, events) {
  const blast = (target, n) => damageLane(g, who, foe, lane, n, events, target);
  switch (card.fx) {
    case 'blast3': blast(foe, 3); break;
    case 'blast5': blast(foe, 5); break;
    case 'undertow': blast(foe, 2); drawCard(g, who); events.push({ type: 'draw', who }); break;
    case 'kindle': who.energy += 2; drawCard(g, who); events.push({ type: 'draw', who }); break;
    case 'mend': healHero(g, who, 4); drawCard(g, who); events.push({ type: 'heal', who, n: 4 }); break;
    case 'draw2': drawCard(g, who); drawCard(g, who); events.push({ type: 'draw', who }); break;
    case 'overgrow':
      for (const c of who.lanes) if (c) { c.buffAtk++; c.buffHp++; c.hp++; c.maxHp++; }
      events.push({ type: 'buff', who }); break;
  }
}
export function healHero(g, who, n) { who.hp = Math.min(who.maxHp, who.hp + n); }
export function damageLane(g, attacker, defender, lane, n, events, target = defender) {
  const c = target.lanes[lane];
  if (c) hurtCreature(g, attacker, target, lane, n, events);
  else hurtHero(g, attacker, target, n, events, lane);
}
export function hurtHero(g, attacker, who, n, events, lane = -1) {
  who.hp -= n;
  if (attacker === g.you) g.damageDealt += n;
  events.push({ type: 'heroHit', who, n, lane });
  log(g, `${who.name} takes ${n} — ${Math.max(0, who.hp)} life left.`);
  checkEnd(g);
}
export function hurtCreature(g, attacker, owner, lane, n, events) {
  const c = owner.lanes[lane]; if (!c) return;
  c.hp -= n;
  events.push({ type: 'hit', who: owner, card: c, lane, n });
  if (c.hp <= 0) {
    owner.lanes[lane] = null;
    if (attacker) attacker.kills++;
    events.push({ type: 'death', who: owner, card: c, lane });
    log(g, `${c.name} falls in lane ${lane + 1}.`);
  }
}
// The attack step: each ready creature strikes the foe across its lane, or the hero if the lane is open.
// A Guard anywhere pulls hero-bound attacks onto itself — readable, counterable.
export function attackStep(g, who, foe) {
  const events = [];
  for (let lane = 0; lane < 3; lane++) {
    if (g.winner) break;
    const c = who.lanes[lane];
    if (!c || c.exhausted) continue;
    c.exhausted = true;
    const atk = effectiveAtk(who, c);
    const guardLane = foe.lanes.findIndex(x => hasGuard(x));
    let targetLane = lane;
    if (!foe.lanes[lane] && guardLane >= 0) targetLane = guardLane;
    events.push({ type: 'attack', who, card: c, lane, targetLane, atk });
    if (foe.lanes[targetLane]) {
      const defender = foe.lanes[targetLane];
      hurtCreature(g, who, foe, targetLane, atk, events);
      if (/drain/.test(c.kw || '')) { healHero(g, who, atk); events.push({ type: 'heal', who, n: atk }); }
      if (hasThorns(defender) && who.lanes[lane] === c) hurtCreature(g, foe, who, lane, 1, events);
    } else {
      hurtHero(g, who, foe, atk, events, lane);
      if (/drain/.test(c.kw || '')) { healHero(g, who, atk); events.push({ type: 'heal', who, n: atk }); }
    }
  }
  return events;
}
export function checkEnd(g) {
  if (g.winner) return g.winner;
  if (g.foe.hp <= 0 && g.you.hp <= 0) g.winner = g.you.hp >= g.foe.hp ? 'you' : 'foe';
  else if (g.foe.hp <= 0) g.winner = 'you';
  else if (g.you.hp <= 0) g.winner = 'foe';
  if (g.winner) g.phase = 'over';
  return g.winner;
}
export function endPlayerTurn(g) {
  const events = attackStep(g, g.you, g.foe);
  if (!g.winner) g.phase = 'ai';
  return events;
}
export function beginPlayerTurn(g) {
  g.turn++;
  startTurn(g, g.you, g.turn);
  drawCard(g, g.you);
  g.phase = 'play';
  log(g, `Turn ${g.turn} — ${g.you.energy} Ember. Your move.`);
}
