// Ember Clash — fighters.js
// One job: who the two fighters are — original characters, their look
// (palette + silhouette notes the renderer uses) and their stats.
// Kira is fast and light; Bram is slow, heavy, and hits harder up close.

export const FIGHTERS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'the Ember Blade',
    tagline: 'A travelling swordsmith who fights with a blade she forged from a fallen star.',
    primary: '#e8392e', // ember red
    secondary: '#ffb347', // flame gold
    dark: '#7a130c',
    skin: '#f2c79b',
    hair: '#2b1a12',
    weapon: 'blade',
    walkSpeed: 4.8,
    jumpSpeed: -16,
    damageScale: 1.0,
    healthScale: 1.0,
    specialName: 'Ember Wave',
    specialColor: '#ff7a1a',
    specialVerb: 'hurls a rolling wave of embers',
    silhouette: 'slim', // slim frame, long blade, ponytail, trailing cape
  },
  bram: {
    id: 'bram',
    name: 'BRAM',
    title: 'the Storm Brawler',
    tagline: 'A dockworker who arm-wrestled a thunderstorm once — and won the rematch.',
    primary: '#2e6fe8', // storm blue
    secondary: '#9fd8ff', // lightning pale blue
    dark: '#0d2a6b',
    skin: '#c98d5f',
    hair: '#101418',
    weapon: 'gauntlets',
    walkSpeed: 4.0,
    jumpSpeed: -15,
    damageScale: 1.12, // hits harder, moves slower: the match-up to learn
    healthScale: 1.0,
    specialName: 'Storm Bolt',
    specialColor: '#5fb4ff',
    specialVerb: 'throws a crackling storm bolt',
    silhouette: 'bulky', // broad shoulders, big gauntlets, mohawk
  },
};

// A live fighter in a match: position, velocity, health, meter, state.
export function makeFighter(def, x, facing) {
  return {
    def,
    x,
    y: 0, // 0 = standing on the ground; negative = airborne (physics.js adds groundY)
    vx: 0,
    vy: 0,
    facing, // 1 = faces right, -1 = faces left
    hp: 100,
    meter: 0,
    state: 'idle', // idle | walk | jump | block | attack | hitstun | blockstun | down | ko | win | taunt
    stateT: 0, // frames spent in the current state
    move: null, // the MOVES key of the attack in progress, if any
    hasHit: false, // this swing already landed, so it cannot hit twice
    combo: 0, // consecutive hits landed by this fighter
    comboTimer: 0,
    wins: 0, // rounds won this match
    blocking: false,
    crouching: false,
    flashT: 0, // white flash frames after taking a hit
    tauntText: '',
    tauntT: 0,
  };
}
