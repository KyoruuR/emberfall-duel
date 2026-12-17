// Emberfall Duel — suits, card pool and tuning. Every card is an original design:
// a cost in Ember, a suit told apart by colour AND shape, and one readable keyword.
export const SUITS = {
  ember: { name: 'Ember', glyph: '◆', color: '#ff7a3c', deep: '#8a2f12', blurb: 'burns bright, hits hard' },
  tide:  { name: 'Tide',  glyph: '●', color: '#39b6e8', deep: '#14506e', blurb: 'draws, mends, endures' },
  thorn: { name: 'Thorn', glyph: '▲', color: '#7ed957', deep: '#2c5c1e', blurb: 'guards and bites back' },
  star:  { name: 'Star',  glyph: '✦', color: '#c792ff', deep: '#4d2a7a', blurb: 'swift omens, strange gifts' },
};

// kind: creature (atk/hp, holds a lane) or spell (resolves at once, needs a lane target unless lane:'any')
export const CARD_POOL = [
  { id:'cinder-imp',   name:'Cinder Imp',    suit:'ember', kind:'creature', cost:1, atk:2, hp:1, art:'imp',    text:'Swift — attacks the turn it lands.', kw:'swift' },
  { id:'ash-hound',    name:'Ash Hound',     suit:'ember', kind:'creature', cost:2, atk:3, hp:2, art:'hound',  text:'A loyal spark with teeth.' },
  { id:'forge-golem',  name:'Forge Golem',   suit:'ember', kind:'creature', cost:4, atk:4, hp:5, art:'golem',  text:'Guard — foes in its lane must face it.', kw:'guard' },
  { id:'pyre-drake',   name:'Pyre Drake',    suit:'ember', kind:'creature', cost:6, atk:7, hp:5, art:'drake',  text:'Swift. The sky remembers fire.', kw:'swift' },
  { id:'ember-volley', name:'Ember Volley',  suit:'ember', kind:'spell',    cost:2, art:'volley', text:'Deal 3 damage to a lane.', lane:'target', fx:'blast3' },
  { id:'kindle',       name:'Kindle',        suit:'ember', kind:'spell',    cost:1, art:'kindle', text:'+2 Ember this turn. Draw a card.', lane:'any', fx:'kindle' },
  { id:'mist-sprite',  name:'Mist Sprite',   suit:'tide',  kind:'creature', cost:1, atk:1, hp:2, art:'sprite', text:'On play: draw a card.', kw:'draw' },
  { id:'reef-warden',  name:'Reef Warden',   suit:'tide',  kind:'creature', cost:3, atk:2, hp:6, art:'warden', text:'Guard — foes in its lane must face it.', kw:'guard' },
  { id:'tide-serpent', name:'Tide Serpent',  suit:'tide',  kind:'creature', cost:5, atk:5, hp:6, art:'serpent',text:'Drain — its damage mends your hero.', kw:'drain' },
  { id:'second-wind',  name:'Second Wind',   suit:'tide',  kind:'spell',    cost:2, art:'wind',   text:'Mend 4. Draw a card.', lane:'any', fx:'mend' },
  { id:'undertow',     name:'Undertow',      suit:'tide',  kind:'spell',    cost:3, art:'wave',   text:'Deal 2 to a lane and draw a card.', lane:'target', fx:'undertow' },
  { id:'briar-cub',    name:'Briar Cub',     suit:'thorn', kind:'creature', cost:2, atk:2, hp:3, art:'cub',    text:'Thorns — attackers take 1 back.', kw:'thorns' },
  { id:'grove-elder',  name:'Grove Elder',   suit:'thorn', kind:'creature', cost:4, atk:3, hp:7, art:'elder',  text:'On play: mend 3. Guard.', kw:'mendguard' },
  { id:'thorn-wall',   name:'Thornwall',     suit:'thorn', kind:'creature', cost:3, atk:1, hp:8, art:'wall',   text:'Guard. Thorns — attackers take 1.', kw:'guardthorns' },
  { id:'overgrow',     name:'Overgrow',      suit:'thorn', kind:'spell',    cost:2, art:'sprout', text:'Your creatures gain +1/+1.', lane:'any', fx:'overgrow' },
  { id:'star-fox',     name:'Star Fox',      suit:'star',  kind:'creature', cost:2, atk:3, hp:2, art:'fox',    text:'Swift — attacks the turn it lands.', kw:'swift' },
  { id:'omen-owl',     name:'Omen Owl',      suit:'star',  kind:'creature', cost:3, atk:3, hp:4, art:'owl',    text:'On play: draw a card.', kw:'draw' },
  { id:'void-comet',   name:'Void Comet',    suit:'star',  kind:'spell',    cost:4, art:'comet',  text:'Deal 5 damage to a lane.', lane:'target', fx:'blast5' },
  { id:'fate-twist',   name:'Fate Twist',    suit:'star',  kind:'spell',    cost:2, art:'twist',  text:'Draw 2 cards.', lane:'any', fx:'draw2' },
  { id:'ashen-queen',  name:'The Ashen Queen',suit:'star', kind:'creature', cost:7, atk:6, hp:8, art:'queen',  text:'On play: draw 2. Drain.', kw:'queendrain' },
];

export const TUNING = {
  heroHp: 20, handStart: 5, handMax: 7, lanes: 3,
  energyStart: 3, energyMax: 8, deckCopies: 2, // 20 designs x2 = 40-card decks, trimmed per hero below
  deckSize: 30,
};
export const DIFFICULTIES = {
  story:   { label:'Story',   aiHp:16, aiBonus:0, smart:0.35, blurb:'A gentle first duel' },
  duelist: { label:'Duelist', aiHp:20, aiBonus:0, smart:0.75, blurb:'The Ashen Court plays fair' },
  ashlord: { label:'Ashlord', aiHp:24, aiBonus:1, smart:1.0,  blurb:'Extra Ember, no mercy' },
};
export const LANE_NAMES = ['Ember Lane', 'Tide Lane', 'Thorn Lane'];
