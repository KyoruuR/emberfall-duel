// Deterministic screenshot scenes (?shot=title|table|win|loss&seed=1): real renders of real
// game state, staged mid-duel so every screenshot shows a complete card game at a glance.
import { CARD_POOL } from './config.js';
import { makeCard, newDuel, log } from './engine.js';
import { makeRng } from './random.js';

const byId = id => makeCard(CARD_POOL.find(c => c.id === id));
function stagedDuel() {
  const g = newDuel(makeRng(7), 'duelist');
  g.turn = 5;
  g.you.hp = 14; g.foe.hp = 11;
  g.you.energy = 4; g.you.energyMax = 6;
  g.foe.energy = 0; g.foe.energyMax = 6;
  // Your board: two Ember kin (Resonance +1) and a Tide guard — combos visible at thumbnail size.
  g.you.lanes = [byId('ash-hound'), byId('forge-golem'), byId('reef-warden')];
  g.you.lanes[1].hp = 3;
  g.you.lanes.forEach(c => { c.exhausted = false; c.justPlayed = false; });
  // The Court: a swift fox, an omen owl, and an open Thorn lane to threaten.
  g.foe.lanes = [byId('star-fox'), byId('omen-owl'), null];
  g.foe.lanes[0].hp = 1;
  g.foe.lanes.forEach(c => { if (c) { c.exhausted = false; c.justPlayed = false; } });
  g.you.hand = [byId('pyre-drake'), byId('ember-volley'), byId('briar-cub'), byId('fate-twist'), byId('mist-sprite')];
  g.foe.hand = [byId('kindle'), byId('tide-serpent'), byId('overgrow'), byId('cinder-imp')];
  g.log = [];
  log(g, 'Resonance: your Ember kin each gain +1 attack.');
  log(g, 'The Ashen Court plays Star Fox — Swift, it strikes tonight.');
  log(g, 'Forge Golem guards the Tide Lane.');
  log(g, 'Turn 5 — 4 Ember left. Your move.');
  return g;
}
export function shotScene(name) {
  if (name === 'table') return { screen: 'duel', g: stagedDuel(), selected: 1 };
  if (name === 'win' || name === 'loss') {
    const g = stagedDuel();
    g.winner = name === 'win' ? 'you' : 'foe';
    g.phase = 'over';
    if (name === 'win') { g.foe.hp = 0; g.you.hp = 9; } else { g.you.hp = 0; g.foe.hp = 6; }
    g.turn = 9; g.damageDealt = name === 'win' ? 23 : 14; g.cardsPlayed = 13;
    g.you.kills = name === 'win' ? 6 : 3;
    return { screen: 'over', g };
  }
  return { screen: 'title', g: null };
}
export function isShotMode() { return new URLSearchParams(location.search).has('shot'); }
export function shotName() { return new URLSearchParams(location.search).get('shot') || 'title'; }
