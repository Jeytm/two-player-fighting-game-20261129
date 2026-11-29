// Ember Clash — main.js
// One job: run the game. The state machine (menu / fight / pause), the
// 60fps loop, wiring input to physics and combat, and the mouse buttons.
// It owns no fighting rules itself — those live in combat.js and
// physics.js — and no drawing — that is render.js.

import { ARENA, CONTROLS, MOVES } from './config.js';
import { FIGHTERS, makeFighter } from './fighters.js';
import { createInput, insideRect } from './input.js';
import { stepFighterPhysics } from './physics.js';
import {
  createMatch, startRound, tryAttack, stepAttack, stepProjectiles, stepMatch,
} from './combat.js';
import { createParticles, addSpark, addDamageNumber, addCheer, stepParticles } from './particles.js';
import { createAudio } from './audio.js';
import {
  drawStage, drawFighters, drawHUD, drawBanner, drawProjectiles, drawParticles,
  drawMenu, drawPause, drawMatchEnd,
} from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

const game = {
  screen: 'menu', // menu | fight
  paused: false,
  showHelp: false,
  p1: makeFighter(FIGHTERS.kira, ARENA.width * 0.32, 1),
  p2: makeFighter(FIGHTERS.bram, ARENA.width * 0.68, -1),
  match: createMatch(),
  particles: createParticles(),
  frozen: false, // a staged screenshot: render, do not simulate
  menuRects: null,
  matchEndRects: null,
  frame: 0,
};

const TAUNTS = {
  kira: ['Is that all?', 'My blade is star-forged!', 'Come on, Bram!'],
  bram: ['I arm-wrestled a storm!', 'You call that a hit?', 'Thunder says hello!'],
};

function sfx(name) {
  audio.play(name);
}

function sparkAt(x, y, color, count, kind) {
  addSpark(game.particles, x, y, color, count, kind);
  // Damage numbers float above the sparks on a real hit.
  if (kind === 'hit' && game.match.lastHit) {
    addDamageNumber(game.particles, x + 30, y - 60, `-${game.match.lastHit.damage}`, '#ffffff');
  }
}

function startFight() {
  game.p1.wins = 0;
  game.p2.wins = 0;
  game.match.round = 1;
  startRound(game.match, game.p1, game.p2);
  game.screen = 'fight';
  game.paused = false;
  sfx('bell');
}

function swapFighters() {
  const def = game.p1.def;
  game.p1.def = game.p2.def;
  game.p2.def = def;
  // Kira stays on the left, Bram on the right: only the defs swap,
  // so P1 keeps the left side with whichever fighter was picked.
  sfx('click');
}

function taunt(f) {
  if (f.state !== 'idle' && f.state !== 'walk' && f.state !== 'block') return;
  f.state = 'taunt';
  f.stateT = 0;
  f.tauntT = 100;
  f.tauntText = TAUNTS[f.def.id][Math.floor(Math.random() * TAUNTS[f.def.id].length)];
  addCheer(game.particles, f.x, ARENA.groundY - 220);
  sfx('taunt');
}

function handleFightInput() {
  const { p1, p2, match } = game;
  if (match.phase !== 'fight' || match.hitstop > 0) return;
  const tryFighterAttacks = (f, controls) => {
    if (f.state === 'attack' || f.state === 'hitstun' || f.state === 'blockstun' ||
        f.state === 'down' || f.state === 'ko' || f.state === 'win' || f.state === 'taunt') return;
    const airborne = f.y < 0;
    if (input.wasPressed(controls.jab)) {
      tryAttack(match, f, airborne ? 'airSlash' : 'jab', sfx);
    } else if (input.wasPressed(controls.heavy)) {
      if (!airborne) tryAttack(match, f, 'heavy', sfx);
    } else if (input.wasPressed(controls.sweep)) {
      if (!airborne) tryAttack(match, f, 'sweep', sfx);
    } else if (input.wasPressed(controls.special)) {
      if (!airborne) tryAttack(match, f, 'special', sfx);
    }
  };
  tryFighterAttacks(p1, CONTROLS.p1);
  tryFighterAttacks(p2, CONTROLS.p2);
}

function handleClicks() {
  const clicks = input.takeClicks();
  if (clicks.length === 0) return;
  audio.ensure();
  for (const click of clicks) {
    if (game.screen === 'menu') {
      const r = game.menuRects;
      if (r) {
        if (insideRect(click.x, click.y, r.startRect)) {
          startFight();
          return;
        }
        if (insideRect(click.x, click.y, r.helpRect)) {
          game.showHelp = !game.showHelp;
          sfx('click');
          return;
        }
        if (insideRect(click.x, click.y, r.card1) || insideRect(click.x, click.y, r.card2)) {
          swapFighters();
          return;
        }
      }
    } else if (game.screen === 'fight') {
      if (game.match.phase === 'matchEnd' && game.matchEndRects) {
        if (insideRect(click.x, click.y, game.matchEndRects.rematchRect)) {
          startFight();
          return;
        }
      }
      if (game.paused) return;
      // Clicking a fighter makes them taunt (and the crowd cheers).
      for (const f of [game.p1, game.p2]) {
        const top = ARENA.groundY + f.y - 210;
        if (click.x >= f.x - 70 && click.x <= f.x + 70 && click.y >= top && click.y <= ARENA.groundY + 10) {
          taunt(f);
          return;
        }
      }
    }
  }
}

function handleKeys() {
  if (input.wasPressed('KeyM')) {
    const muted = audio.toggleMute();
    document.getElementById('mute').textContent = muted ? 'Sound: OFF (M)' : 'Sound: ON (M)';
  }
  if (game.screen === 'menu') {
    if (input.wasPressed('Enter') || input.wasPressed('NumpadEnter')) startFight();
    return;
  }
  if (input.wasPressed('Escape') || input.wasPressed('KeyP')) {
    if (game.match.phase !== 'matchEnd') {
      game.paused = !game.paused;
      sfx('click');
    }
  }
  if (game.paused) {
    if (input.wasPressed('KeyR')) startFight();
    return;
  }
  if (game.match.phase === 'matchEnd' && (input.wasPressed('Enter') || input.wasPressed('NumpadEnter'))) {
    startFight();
  }
}

function step() {
  game.frame += 1;
  handleKeys();
  handleClicks();
  if (game.frozen) {
    input.endFrame();
    return;
  }
  if (game.screen === 'fight' && !game.paused) {
    const { p1, p2, match } = game;
    stepMatch(match, p1, p2, sfx);
    if (match.hitstop <= 0) {
      const canMove = match.phase === 'fight';
      stepFighterPhysics(p1, p2, CONTROLS.p1, input, canMove);
      stepFighterPhysics(p2, p1, CONTROLS.p2, input, canMove);
      handleFightInput();
      if (p1.state === 'attack') stepAttack(match, p1, p2, sparkAt, sfx);
      if (p2.state === 'attack') stepAttack(match, p2, p1, sparkAt, sfx);
      stepProjectiles(match, p1, p2, sparkAt, sfx);
      for (const f of [p1, p2]) {
        if (f.state === 'taunt' && f.stateT > 70) {
          f.state = 'idle';
          f.stateT = 0;
        }
      }
    }
  }
  stepParticles(game.particles, ARENA.width, ARENA.groundY);
  input.endFrame();
}

function render() {
  const { p1, p2, match } = game;
  ctx.save();
  // Screen shake: translate the whole scene by a decaying random offset.
  if (match.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  }
  drawStage(ctx, game.frame);
  // Ambient embers drift behind the fighters; sparks and damage numbers
  // draw in front of them, after the fighters and projectiles.
  drawParticles(ctx, { sparks: [], texts: [], embers: game.particles.embers });
  drawFighters(ctx, p1, p2, game.frame);
  drawProjectiles(ctx, match.projectiles);
  drawParticles(ctx, { sparks: game.particles.sparks, texts: game.particles.texts, embers: [] });
  if (game.screen === 'fight') {
    drawHUD(ctx, p1, p2, match, game.frame);
    drawBanner(ctx, match);
    if (match.phase === 'matchEnd') {
      game.matchEndRects = drawMatchEnd(ctx, match, input.mousePos());
    }
  }
  ctx.restore();
  if (game.screen === 'menu') {
    game.menuRects = drawMenu(ctx, p1, p2, input.mousePos(), game.showHelp);
  }
  if (game.paused && game.screen === 'fight') {
    drawPause(ctx);
  }
  if (game.frame === 1) window.__shotReady = true;
}

function loop() {
  step();
  render();
  requestAnimationFrame(loop);
}

// Stage a deterministic screenshot scene when the URL asks for one.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  if (stageShot(game, shot, params.get('seed') || '1')) {
    game.frozen = true;
  }
}

document.getElementById('mute').addEventListener('click', () => {
  const muted = audio.toggleMute();
  document.getElementById('mute').textContent = muted ? 'Sound: OFF (M)' : 'Sound: ON (M)';
});

window.__emberClash = game;
requestAnimationFrame(loop);
