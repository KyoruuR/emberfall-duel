// The Ashen Court: a readable heuristic opponent. It values lanes, Resonance,
// Guard placement and lethal — and telegraphs its plan in the log so you can counter it.
import { DIFFICULTIES } from './config.js';
import { effectiveAtk, playCard, attackStep, startTurn, drawCard, log, canAfford } from './engine.js';

function laneScore(g, card, lane) {
  const foe = g.you, me = g.foe;
  let s = card.atk * 2 + card.hp;
  const across = foe.lanes[lane];
  if (card.kind === 'creature') {
    if (!across) s += 4;                                   // open lane = hero damage next step
    else if (card.atk >= across.hp) s += 5;                // trades up
    else if (across.atk >= card.hp) s -= 3;                // walks into a bad trade
    const kin = me.lanes.filter(c => c && c.suit === card.suit).length;
    if (kin === 1) s += 3;                                 // completes Resonance
    if (/guard/.test(card.kw || '') && foe.lanes.some(Boolean)) s += 3;
    if ((card.kw || '') === 'swift') s += 2;
  } else {
    if (card.fx === 'blast3' || card.fx === 'blast5' || card.fx === 'undertow') {
      const n = card.fx === 'blast5' ? 5 : card.fx === 'blast3' ? 3 : 2;
      if (!across) s = foe.hp <= n ? 100 : 2 + n;          // hold burn unless lethal
      else s = across.hp <= n ? 6 + effectiveAtk(foe, across) : 1;
    } else if (card.fx === 'mend') s = me.hp <= me.maxHp - 4 ? 7 : 1;
    else if (card.fx === 'overgrow') s = me.lanes.filter(Boolean).length * 3;
    else s = 4;                                            // draw / kindle keep the hand moving
  }
  return s - card.cost * 0.4;
}
export function planAiTurn(g) {
  const smart = DIFFICULTIES[g.difficulty]?.smart ?? 0.75;
  const moves = [];
  let guard = 0;
  while (guard++ < 8) {
    let best = null;
    for (const card of g.foe.hand) {
      if (!canAfford(g.foe, card)) continue;
      const lanes = card.kind === 'creature' || card.lane === 'target' ? [0, 1, 2] : [0];
      for (const lane of lanes) {
        if (card.kind === 'creature' && g.foe.lanes[lane]) continue;
        const score = laneScore(g, card, lane) + (smart < 1 ? g.rng() * (1 - smart) * 8 : 0);
        if (!best || score > best.score) best = { card, lane, score };
      }
    }
    if (!best || best.score < 0.5) break;
    const res = playCard(g, g.foe, g.you, best.card, best.lane);
    if (!res.ok) break;
    moves.push(...res.events);
    if (g.winner) break;
  }
  return moves;
}
export function runAiTurn(g) {
  startTurn(g, g.foe, g.turn);
  drawCard(g, g.foe);
  log(g, 'The Ashen Court considers its hand…');
  const events = planAiTurn(g);
  if (!g.winner) events.push(...attackStep(g, g.foe, g.you));
  return events;
}
