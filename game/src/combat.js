// Ember Clash — combat.js
// One job: the fight itself. Starting attacks from buffered inputs,
// hitboxes and ranges, damage, blocking and chip damage, knockback,
// hitstop, combos, meter, projectiles, the round timer, and who wins
// a round. It reads config.js's move table and never draws anything.

import { ARENA, FIGHT, MOVES } from './config.js';

export function createMatch() {
  return {
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseT: 0,
    round: 1,
    timerFrames: FIGHT.roundTimeSec * 60,
    hitstop: 0, // global freeze frames: the hit-stop feel
    shake: 0, // screen shake strength, decays in render.js
    projectiles: [], // {x, y, vx, owner, def, color, name}
    banner: '', // big centre text, e.g. ROUND 1 / FIGHT! / K.O.!
    bannerSub: '',
    bannerT: 0,
    winner: null, // fighter object that won the round
    lastHit: null, // {move, damage, blocked} for the HUD feed
  };
}

export function startRound(match, p1, p2) {
  p1.x = ARENA.width * 0.32;
  p2.x = ARENA.width * 0.68;
  for (const f of [p1, p2]) {
    f.y = 0;
    f.vx = 0;
    f.vy = 0;
    f.hp = FIGHT.maxHealth;
    f.meter = Math.min(f.meter, FIGHT.maxMeter);
    f.state = 'idle';
    f.stateT = 0;
    f.move = null;
    f.hasHit = false;
    f.combo = 0;
    f.comboTimer = 0;
    f.blocking = false;
    f.flashT = 0;
  }
  p1.facing = 1;
  p2.facing = -1;
  match.phase = 'intro';
  match.phaseT = 0;
  match.timerFrames = FIGHT.roundTimeSec * 60;
  match.projectiles = [];
  match.hitstop = 0;
  match.winner = null;
  match.banner = `ROUND ${match.round}`;
  match.bannerSub = 'First to 2 round wins takes the match';
  match.bannerT = 90;
}

// Try to start an attack for fighter f. Returns true if one began.
export function tryAttack(match, f, moveKey, sfx) {
  const move = MOVES[moveKey];
  if (!move) return false;
  const onGround = f.y >= 0;
  if (f.state === 'attack' || f.state === 'hitstun' || f.state === 'blockstun' ||
      f.state === 'down' || f.state === 'ko' || f.state === 'win') return false;
  if (moveKey === 'airSlash' && onGround) return false;
  if (moveKey !== 'airSlash' && !onGround) return false;
  if (moveKey === 'special') {
    if (f.meter < FIGHT.specialCost) {
      if (sfx) sfx('deny');
      return false;
    }
    f.meter -= FIGHT.specialCost;
  }
  f.state = 'attack';
  f.stateT = 0;
  f.move = moveKey;
  f.hasHit = false;
  if (sfx) sfx(moveKey === 'special' ? 'special' : 'swing');
  return true;
}

// Advance one attack's timeline; called every frame for an attacking fighter.
export function stepAttack(match, f, other, addSpark, sfx) {
  const move = MOVES[f.move];
  const t = f.stateT;
  // Active frames: the hitbox is out. Range is measured from the
  // fighter's front edge to the opponent's body.
  if (t >= move.startup && t < move.startup + move.active && !f.hasHit) {
    const front = f.x + f.facing * (ARENA.fighterWidth / 2);
    const reach = front + f.facing * move.range;
    const oppFront = other.x - other.facing * (ARENA.fighterWidth / 2);
    const inRange = f.facing === 1 ? reach >= oppFront : reach <= oppFront;
    const sameHeight = Math.abs(f.y - other.y) < 110;
    if (inRange && sameHeight) {
      landHit(match, f, other, move, addSpark, sfx);
      f.hasHit = true;
    }
  }
  // Special: launch the projectile once, at the end of startup.
  if (f.move === 'special' && t === move.startup && !f.hasHit) {
    match.projectiles.push({
      x: f.x + f.facing * 70,
      y: ARENA.groundY - 118,
      vx: f.facing * move.projectileSpeed,
      owner: f,
      def: move,
      color: f.def.specialColor,
      name: f.def.specialName,
    });
    f.hasHit = true;
  }
  // End of the move: back to idle (or still airborne).
  if (t >= move.startup + move.active + move.recovery) {
    f.move = null;
    f.state = f.y < 0 ? 'jump' : 'idle';
    f.stateT = 0;
  }
}

function landHit(match, attacker, defender, move, addSpark, sfx) {
  const damage = Math.round(move.damage * attacker.def.damageScale);
  const blocked = defender.blocking && defender.state === 'block' && move.height !== 'low' &&
    defender.y >= 0 && defender.facing === -attacker.facing;
  const sparkX = defender.x - defender.facing * 30;
  const sparkY = ARENA.groundY - 120;

  if (blocked) {
    defender.hp = Math.max(0, defender.hp - FIGHT.chipDamage);
    defender.state = 'blockstun';
    defender.stateT = 0;
    defender.stunFrames = move.blockstun;
    defender.meter = Math.min(FIGHT.maxMeter, defender.meter + FIGHT.meterOnBlock);
    attacker.meter = Math.min(FIGHT.maxMeter, attacker.meter + FIGHT.meterOnHit / 2);
    match.hitstop = move.hitstop - 1;
    match.lastHit = { move: move.name, damage: FIGHT.chipDamage, blocked: true };
    if (addSpark) addSpark(sparkX, sparkY, '#9fd8ff', 10, 'block');
    if (sfx) sfx('block');
  } else {
    defender.hp = Math.max(0, defender.hp - damage);
    defender.flashT = 6;
    defender.combo = 0;
    attacker.combo += 1;
    attacker.comboTimer = 150;
    attacker.meter = Math.min(FIGHT.maxMeter, attacker.meter + FIGHT.meterOnHit);
    defender.meter = Math.min(FIGHT.maxMeter, defender.meter + FIGHT.meterOnTakeHit);
    match.hitstop = move.hitstop;
    match.shake = move.knockback >= FIGHT.pushbackHeavy ? 7 : 4;
    match.lastHit = { move: move.name, damage, blocked: false };
    if (addSpark) addSpark(sparkX, sparkY, '#ffd23e', 16, 'hit');
    if (sfx) sfx(move.knockback >= FIGHT.pushbackHeavy ? 'heavyHit' : 'hit');
    if (move.knocksDown || defender.hp <= 0) {
      defender.state = defender.hp <= 0 ? 'ko' : 'down';
      defender.stateT = 0;
      defender.stunFrames = 0;
    } else {
      defender.state = 'hitstun';
      defender.stateT = 0;
      defender.stunFrames = move.hitstun;
      defender.x += attacker.facing * move.knockback;
      defender.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, defender.x));
    }
  }
  // A downed fighter gets up after a beat.
  if (defender.state === 'down') defender.getUpAt = defender.stateT + 45;
}

// Projectiles travel, spark on the far wall, and hit the opponent.
export function stepProjectiles(match, p1, p2, addSpark, sfx) {
  for (const pr of match.projectiles) {
    pr.x += pr.vx;
    if (Math.random() < 0.5 && addSpark) addSpark(pr.x, pr.y, pr.color, 1, 'ember');
  }
  match.projectiles = match.projectiles.filter((pr) => {
    const target = pr.owner === p1 ? p2 : p1;
    const hit = Math.abs(pr.x - target.x) < 58 && Math.abs(pr.y - (ARENA.groundY - 118 + target.y)) < 110;
    const out = pr.x < ARENA.leftWall - 40 || pr.x > ARENA.rightWall + 40;
    if (hit && target.state !== 'ko') {
      landHit(match, pr.owner, target, pr.def, addSpark, sfx);
      if (addSpark) addSpark(pr.x, pr.y, pr.color, 18, 'hit');
      return false;
    }
    if (out) {
      if (addSpark) addSpark(pr.x, pr.y, pr.color, 8, 'ember');
      return false;
    }
    return true;
  });
}

// Per-frame match bookkeeping: timer, hitstun expiry, round end.
export function stepMatch(match, p1, p2, sfx) {
  if (match.hitstop > 0) {
    match.hitstop -= 1;
    return; // the whole fight freezes for a few frames: hit-stop
  }
  match.phaseT += 1;
  if (match.bannerT > 0) match.bannerT -= 1;
  if (match.shake > 0) match.shake *= 0.82;

  if (match.phase === 'intro' && match.phaseT >= 95) {
    match.phase = 'fight';
    match.phaseT = 0;
    match.banner = 'FIGHT!';
    match.bannerSub = '';
    match.bannerT = 45;
    if (sfx) sfx('bell');
  }

  if (match.phase === 'fight') {
    match.timerFrames -= 1;
    // Hitstun / blockstun / down expiry.
    for (const f of [p1, p2]) {
      if (f.state === 'hitstun' && f.stateT >= (f.stunFrames || 12)) {
        f.state = 'idle';
        f.stateT = 0;
      }
      if (f.state === 'blockstun' && f.stateT >= (f.stunFrames || 10)) {
        f.state = 'idle';
        f.stateT = 0;
      }
      if (f.state === 'down' && f.getUpAt !== undefined && f.stateT >= f.getUpAt) {
        f.state = 'idle';
        f.stateT = 0;
        f.getUpAt = undefined;
      }
    }
    const ko = p1.hp <= 0 || p2.hp <= 0;
    const timeUp = match.timerFrames <= 0;
    if (ko || timeUp) endRound(match, p1, p2, timeUp, sfx);
  }

  if (match.phase === 'roundEnd' && match.phaseT >= 170) {
    const matchOver = p1.wins >= FIGHT.roundsToWin || p2.wins >= FIGHT.roundsToWin;
    if (matchOver) {
      match.phase = 'matchEnd';
      match.phaseT = 0;
      const champ = p1.wins > p2.wins ? p1 : p2;
      champ.state = 'win';
      champ.stateT = 0;
      match.banner = `${champ.def.name} WINS THE MATCH!`;
      match.bannerSub = 'Click REMATCH or press Enter to fight again';
      match.bannerT = 9999;
    } else {
      match.round += 1;
      startRound(match, p1, p2);
    }
  }
}

function endRound(match, p1, p2, timeUp, sfx) {
  let winner = null;
  let reason = 'K.O.!';
  if (p1.hp <= 0 && p2.hp <= 0) {
    winner = p1.hp === p2.hp ? null : p1.hp > p2.hp ? p1 : p2;
    if (!winner) {
      // Double K.O.: the round goes to whoever won more rounds so far,
      // else it is replayed with both fighters at full health.
      match.banner = 'DOUBLE K.O.!';
      match.bannerSub = 'The round is replayed';
      match.bannerT = 120;
      match.phase = 'roundEnd';
      match.phaseT = 0;
      if (sfx) sfx('ko');
      return;
    }
  } else if (p1.hp <= 0) {
    winner = p2;
  } else if (p2.hp <= 0) {
    winner = p1;
  } else if (timeUp) {
    winner = p1.hp === p2.hp ? null : p1.hp > p2.hp ? p1 : p2;
    reason = 'TIME!';
    if (!winner) {
      match.banner = 'DRAW!';
      match.bannerSub = 'Even on health — the round is replayed';
      match.bannerT = 120;
      match.phase = 'roundEnd';
      match.phaseT = 0;
      if (sfx) sfx('bell');
      return;
    }
  }
  winner.wins += 1;
  winner.state = 'win';
  winner.stateT = 0;
  const loser = winner === p1 ? p2 : p1;
  if (loser.hp > 0) {
    loser.state = 'ko';
    loser.stateT = 0;
  }
  match.winner = winner;
  match.phase = 'roundEnd';
  match.phaseT = 0;
  match.banner = reason;
  match.bannerSub = `${winner.def.name} takes Round ${match.round} — ${winner.wins} : ${loser.wins}`;
  match.bannerT = 9999;
  match.shake = 9;
  if (sfx) sfx('ko');
}

export function secondsLeft(match) {
  return Math.max(0, Math.ceil(match.timerFrames / 60));
}
