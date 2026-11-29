// Ember Clash — shots.js
// One job: stage deterministic scenes for the screenshots. The URL query
// ?shot=start|play|clash|end&seed=N puts the game into a fixed, readable
// moment — title screen, mid-fight, special-vs-special clash, and the
// K.O. finish — using only the game's own state and rendering. These are
// real renders of the game's code in a browser, never edited images.

import { ARENA, FIGHT, MOVES } from './config.js';
import { addSpark, addDamageNumber } from './particles.js';

export function stageShot(game, name, seed) {
  const { p1, p2, match, particles } = game;
  const rngSeed = Number(seed) || 1;
  void rngSeed;

  if (name === 'start') {
    // Title screen: both fighters posed on the stage behind the menu.
    game.screen = 'menu';
    game.showHelp = false;
    p1.x = ARENA.width * 0.3;
    p2.x = ARENA.width * 0.7;
    p1.facing = 1;
    p2.facing = -1;
    p1.state = 'idle';
    p2.state = 'idle';
    p1.y = 0;
    p2.y = 0;
    return true;
  }

  if (name === 'play') {
    // Mid-fight: Kira's heavy slash is landing on Bram, sparks flying,
    // health bars showing a real exchange, combo building, timer running.
    game.screen = 'fight';
    match.phase = 'fight';
    match.phaseT = 30;
    match.round = 1;
    match.timerFrames = 41 * 60;
    match.banner = '';
    match.bannerT = 0;
    p1.x = 560;
    p2.x = 690;
    p1.y = 0;
    p2.y = 0;
    p1.facing = 1;
    p2.facing = -1;
    p1.hp = 78;
    p2.hp = 64;
    p1.meter = 62;
    p2.meter = 35;
    p1.state = 'attack';
    p1.stateT = 12; // inside the heavy slash's active frames
    p1.move = 'heavy';
    p1.combo = 2;
    p1.comboTimer = 120;
    p2.state = 'hitstun';
    p2.stateT = 3;
    p2.flashT = 5;
    match.lastHit = { move: 'Heavy Slash', damage: 9, blocked: false };
    addSpark(particles, 660, ARENA.groundY - 120, '#ffd23e', 16, 'hit');
    addSpark(particles, 660, ARENA.groundY - 120, '#ff7a1a', 8, 'hit');
    addDamageNumber(particles, 700, ARENA.groundY - 190, '-9', '#ffd23e');
    return true;
  }

  if (name === 'clash') {
    // Both specials in the air at once, about to collide mid-stage.
    game.screen = 'fight';
    match.phase = 'fight';
    match.phaseT = 60;
    match.round = 2;
    match.timerFrames = 33 * 60;
    match.banner = '';
    match.bannerT = 0;
    p1.x = 380;
    p2.x = 900;
    p1.y = 0;
    p2.y = 0;
    p1.facing = 1;
    p2.facing = -1;
    p1.hp = 52;
    p2.hp = 47;
    p1.meter = 18;
    p2.meter = 12;
    p1.wins = 1;
    p2.wins = 0;
    p1.state = 'attack';
    p1.stateT = 20;
    p1.move = 'special';
    p1.hasHit = true;
    p2.state = 'attack';
    p2.stateT = 20;
    p2.move = 'special';
    p2.hasHit = true;
    match.projectiles = [
      { x: 560, y: ARENA.groundY - 118, vx: 9.5, owner: p1, def: MOVES.special, color: p1.def.specialColor, name: p1.def.specialName },
      { x: 720, y: ARENA.groundY - 118, vx: -9.5, owner: p2, def: MOVES.special, color: p2.def.specialColor, name: p2.def.specialName },
    ];
    addSpark(particles, 640, ARENA.groundY - 118, '#ffffff', 10, 'hit');
    return true;
  }

  if (name === 'end') {
    // The round is over: Bram is down, Kira stands victorious, the K.O.
    // banner is up, and the health bars tell the whole story.
    game.screen = 'fight';
    match.phase = 'roundEnd';
    match.phaseT = 40;
    match.round = 1;
    match.timerFrames = 12 * 60;
    match.banner = 'K.O.!';
    match.bannerSub = 'KIRA takes Round 1 — 1 : 0';
    match.bannerT = 9999;
    p1.x = 560;
    p2.x = 780;
    p1.y = 0;
    p2.y = 0;
    p1.facing = 1;
    p2.facing = -1;
    p1.hp = 34;
    p2.hp = 0;
    p1.meter = 80;
    p2.meter = 55;
    p1.wins = 1;
    p2.wins = 0;
    p1.state = 'win';
    p1.stateT = 30;
    p2.state = 'ko';
    p2.stateT = 30;
    match.winner = p1;
    match.lastHit = { move: 'Ember Wave', damage: 11, blocked: false };
    addSpark(particles, 780, ARENA.groundY - 40, '#ffd23e', 20, 'hit');
    addDamageNumber(particles, 780, ARENA.groundY - 200, 'K.O.!', '#ff5d5d');
    return true;
  }

  return false;
}
