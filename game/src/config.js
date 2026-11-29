// Ember Clash — config.js
// One job: every number the fight runs on. Arena size, physics, health,
// the timer, and the move table (reach, damage, startup, recovery).
// Nothing here draws or reads input; combat.js and physics.js read it.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 612, // top of the stage floor in canvas pixels
  leftWall: 56,
  rightWall: 1224,
  fighterWidth: 92,
  fighterHeight: 196,
};

export const FIGHT = {
  maxHealth: 100,
  maxMeter: 100,
  specialCost: 50, // meter needed for a special
  meterOnHit: 14, // meter gained by landing a hit
  meterOnBlock: 6, // meter gained by the defender on a block
  meterOnTakeHit: 8,
  roundTimeSec: 60,
  roundsToWin: 2, // first to 2 round wins takes the match
  walkSpeed: 4.4,
  jumpSpeed: -15.5,
  gravity: 0.85,
  hitstopLight: 4, // frozen frames on a light hit (the "hit stops the action" feel)
  hitstopHeavy: 8,
  hitstopBlock: 3,
  chipDamage: 1, // damage that leaks through a block
  pushbackLight: 5,
  pushbackHeavy: 11,
};

// Move table. range = reach in front of the fighter in pixels.
// startup/active/recovery are in frames at 60fps. damage is health points.
export const MOVES = {
  jab: {
    name: 'Jab',
    range: 78,
    damage: 4,
    startup: 5,
    active: 3,
    recovery: 9,
    hitstop: FIGHT.hitstopLight,
    knockback: FIGHT.pushbackLight,
    hitstun: 12,
    blockstun: 8,
    height: 'mid',
  },
  heavy: {
    name: 'Heavy Slash',
    range: 104,
    damage: 9,
    startup: 11,
    active: 4,
    recovery: 17,
    hitstop: FIGHT.hitstopHeavy,
    knockback: FIGHT.pushbackHeavy,
    hitstun: 19,
    blockstun: 12,
    height: 'mid',
  },
  sweep: {
    name: 'Low Sweep',
    range: 118,
    damage: 7,
    startup: 9,
    active: 4,
    recovery: 19,
    hitstop: FIGHT.hitstopHeavy,
    knockback: 8,
    hitstun: 22, // trips the opponent down
    blockstun: 11,
    height: 'low', // beats a standing block, loses to a jump
    knocksDown: true,
  },
  airSlash: {
    name: 'Air Slash',
    range: 88,
    damage: 7,
    startup: 4,
    active: 6,
    recovery: 10,
    hitstop: FIGHT.hitstopLight,
    knockback: 7,
    hitstun: 15,
    blockstun: 9,
    height: 'mid',
  },
  special: {
    name: 'Special',
    range: 0, // the projectile carries the range: full screen
    damage: 11,
    startup: 13,
    active: 2,
    recovery: 21,
    hitstop: FIGHT.hitstopHeavy,
    knockback: 9,
    hitstun: 20,
    blockstun: 13,
    height: 'mid',
    projectileSpeed: 9.5,
    projectileSize: 26,
  },
};

export const CONTROLS = {
  p1: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    jab: 'KeyF',
    heavy: 'KeyG',
    sweep: 'KeyH',
    special: 'KeyJ',
  },
  p2: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    jab: 'Comma',
    heavy: 'Period',
    sweep: 'Slash',
    special: 'ShiftRight',
  },
};
