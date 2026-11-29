// Ember Clash — physics.js
// One job: move the fighters. Walking, jumping, gravity, landing, facing
// each other, staying inside the arena, and not walking through each other.
// It never decides damage — combat.js does that.

import { ARENA } from './config.js';

export function stepFighterPhysics(f, other, controls, input, canMove) {
  f.stateT += 1;
  if (f.flashT > 0) f.flashT -= 1;
  if (f.tauntT > 0) f.tauntT -= 1;
  if (f.comboTimer > 0) {
    f.comboTimer -= 1;
    if (f.comboTimer === 0) f.combo = 0;
  }

  // Face the opponent whenever free to act.
  if (f.state === 'idle' || f.state === 'walk' || f.state === 'block') {
    f.facing = other.x >= f.x ? 1 : -1;
  }

  const onGround = f.y >= 0;
  const busy =
    f.state === 'attack' || f.state === 'hitstun' || f.state === 'blockstun' ||
    f.state === 'down' || f.state === 'ko' || f.state === 'win' || f.state === 'taunt';

  if (canMove && !busy && onGround) {
    const speed = f.def.walkSpeed;
    let move = 0;
    if (input.isHeld(controls.left)) move -= 1;
    if (input.isHeld(controls.right)) move += 1;
    if (move !== 0) {
      f.x += move * speed;
      if (f.state !== 'walk') {
        f.state = 'walk';
        f.stateT = 0;
      }
    } else if (f.state === 'walk') {
      f.state = 'idle';
      f.stateT = 0;
    }
    // Holding block raises a guard; walking backwards while holding
    // block is a guard walk.
    f.blocking = input.isHeld(controls.block);
    if (f.blocking && f.state !== 'block') {
      f.state = 'block';
      f.stateT = 0;
    } else if (!f.blocking && f.state === 'block') {
      f.state = 'idle';
      f.stateT = 0;
    }
    // Jump: only from the ground, only when free.
    if (input.wasPressed(controls.jump)) {
      f.vy = f.def.jumpSpeed;
      f.y -= 1;
      f.state = 'jump';
      f.stateT = 0;
      f.blocking = false;
    }
  }

  // Air control: a little drift while jumping.
  if (!onGround && (f.state === 'jump' || f.state === 'attack')) {
    if (input.isHeld(controls.left)) f.x -= f.def.walkSpeed * 0.55;
    if (input.isHeld(controls.right)) f.x += f.def.walkSpeed * 0.55;
  }

  // Gravity and landing.
  if (!onGround || f.vy < 0) {
    f.vy += 0.85;
    f.y += f.vy;
    if (f.y >= 0) {
      f.y = 0;
      f.vy = 0;
      if (f.state === 'jump' || f.state === 'attack') {
        f.state = 'idle';
        f.stateT = 0;
        f.move = null;
      }
    }
  }

  // Walls.
  f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));

  // Body push: fighters cannot pass through each other.
  const minGap = ARENA.fighterWidth * 0.62;
  const gap = other.x - f.x;
  if (Math.abs(gap) < minGap && f.y === 0 && other.y === 0) {
    const push = (minGap - Math.abs(gap)) / 2;
    if (gap >= 0) {
      f.x -= push;
      other.x += push;
    } else {
      f.x += push;
      other.x -= push;
    }
    f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));
    other.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, other.x));
  }
}
