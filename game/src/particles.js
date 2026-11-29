// Ember Clash — particles.js
// One job: the juice. Hit sparks, block flashes, dust, embers, floating
// damage numbers, and the little crowd-cheer burst on a taunt.
// The game loop pushes events in; render.js reads the lists out.

import { makeRng } from './random.js';

export function createParticles() {
  return {
    sparks: [], // {x, y, vx, vy, life, maxLife, color, size, kind}
    texts: [], // {x, y, text, life, color, size}
    embers: [], // ambient drifting embers over the stage
    rng: makeRng(20261129),
  };
}

export function addSpark(p, x, y, color, count, kind) {
  for (let i = 0; i < count; i++) {
    const angle = p.rng() * Math.PI * 2;
    const speed = 1 + p.rng() * (kind === 'hit' ? 7 : 3);
    p.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 0,
      maxLife: kind === 'hit' ? 14 + p.rng() * 10 : 22 + p.rng() * 14,
      color,
      size: kind === 'hit' ? 3 + p.rng() * 4 : 2 + p.rng() * 2,
      kind,
    });
  }
}

export function addDamageNumber(p, x, y, text, color) {
  p.texts.push({ x, y, text, life: 0, maxLife: 50, color: color || '#ffffff', size: 22 });
}

export function addCheer(p, x, y) {
  for (let i = 0; i < 26; i++) {
    const angle = -Math.PI / 2 + (p.rng() - 0.5) * 2.2;
    const speed = 3 + p.rng() * 6;
    p.sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 40 + p.rng() * 30,
      color: ['#ffd23e', '#ff7a1a', '#9fd8ff', '#ff5d8f'][Math.floor(p.rng() * 4)],
      size: 2 + p.rng() * 3,
      kind: 'cheer',
    });
  }
}

export function stepParticles(p, width, groundY) {
  for (const s of p.sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += s.kind === 'cheer' ? 0.22 : 0.12;
    s.life += 1;
  }
  p.sparks = p.sparks.filter((s) => s.life < s.maxLife);
  for (const t of p.texts) {
    t.y -= 0.9;
    t.life += 1;
  }
  p.texts = p.texts.filter((t) => t.life < t.maxLife);
  // Ambient embers: a slow drift so the stage never looks dead.
  if (p.embers.length < 26 && p.rng() < 0.35) {
    p.embers.push({
      x: p.rng() * width,
      y: groundY - p.rng() * 320,
      vy: -0.25 - p.rng() * 0.4,
      vx: (p.rng() - 0.5) * 0.3,
      life: 0,
      maxLife: 300 + p.rng() * 200,
      size: 1.5 + p.rng() * 2,
      color: p.rng() < 0.5 ? '#ff9a3d' : '#ffd23e',
    });
  }
  for (const e of p.embers) {
    e.x += e.vx;
    e.y += e.vy;
    e.life += 1;
  }
  p.embers = p.embers.filter((e) => e.life < e.maxLife && e.y > 40);
}
