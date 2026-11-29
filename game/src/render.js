// Ember Clash — render.js
// One job: everything on the canvas. The sunset arena, the two fighters
// (procedural vector sprites, distinct silhouettes), health and meter bars,
// the timer, banners, particles, and the menu screens with their buttons.
// It never changes game state; it only reads it.

import { ARENA, FIGHT, MOVES } from './config.js';

const FONT = "'Trebuchet MS', 'Segoe UI', sans-serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStage(ctx, t) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.groundY);
  sky.addColorStop(0, '#1b1035');
  sky.addColorStop(0.45, '#5b2350');
  sky.addColorStop(0.75, '#c65a2e');
  sky.addColorStop(1, '#f2a54a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.groundY + 2);
  // Low sun.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 470, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ctx.beginPath();
  ctx.arc(640, 470, 110, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops and banners.
  ctx.fillStyle = '#3a1c44';
  for (let i = 0; i < 9; i++) {
    const bx = i * 150 - 20;
    const bh = 90 + ((i * 37) % 70);
    ctx.fillRect(bx, ARENA.groundY - 150 - bh + 60, 130, bh);
    ctx.fillStyle = i % 2 ? '#e8392e' : '#2e6fe8';
    ctx.fillRect(bx + 55, ARENA.groundY - 150 - bh + 20, 18, 44);
    ctx.fillStyle = '#3a1c44';
  }
  // Crowd: a dark band of bobbing heads.
  ctx.fillStyle = '#241231';
  ctx.fillRect(0, ARENA.groundY - 96, ARENA.width, 96);
  ctx.fillStyle = '#160a20';
  for (let i = 0; i < 64; i++) {
    const hx = i * 20 + 6;
    const bob = Math.sin(t * 0.05 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.arc(hx, ARENA.groundY - 96 + 22 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Torches at the arena edges, flames flickering.
  for (const tx of [70, 1210]) {
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(tx - 4, ARENA.groundY - 150, 8, 60);
    const flick = Math.sin(t * 0.3 + tx) * 4;
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.ellipse(tx, ARENA.groundY - 158 + flick, 12, 20 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.ellipse(tx, ARENA.groundY - 152 + flick, 6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stone floor.
  const floor = ctx.createLinearGradient(0, ARENA.groundY, 0, ARENA.height);
  floor.addColorStop(0, '#6b5a49');
  floor.addColorStop(1, '#3d3227');
  ctx.fillStyle = floor;
  ctx.fillRect(0, ARENA.groundY, ARENA.width, ARENA.height - ARENA.groundY);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 170, ARENA.groundY);
    ctx.lineTo(i * 170 - 40, ARENA.height);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, ARENA.groundY + 42);
  ctx.lineTo(ARENA.width, ARENA.groundY + 42);
  ctx.stroke();
  // Centre emblem.
  ctx.strokeStyle = 'rgba(255, 210, 62, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, ARENA.groundY + 52, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 210, 62, 0.5)';
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('VS', 640, ARENA.groundY + 60);
}

// ---- fighters -----------------------------------------------------------

function drawFighter(ctx, f, t) {
  const def = f.def;
  const ground = ARENA.groundY + f.y;
  const dir = f.facing;
  ctx.save();
  ctx.translate(f.x, ground);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  const shadowW = f.y < 0 ? 46 : 62;
  ctx.beginPath();
  ctx.ellipse(0, 4, shadowW, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.state === 'down' || f.state === 'ko') {
    drawDowned(ctx, f);
    ctx.restore();
    return;
  }

  const bob = f.state === 'idle' ? Math.sin(t * 0.08 + f.x) * 2 : 0;
  const lean = f.state === 'hitstun' ? -0.22 : f.state === 'block' ? -0.08 : f.state === 'walk' ? 0.06 : 0;
  ctx.rotate(lean);
  ctx.translate(0, bob);

  const bulky = def.silhouette === 'bulky';
  const hipY = -96;
  const shoulderY = -148;
  const headY = -172;
  const legSwing = f.state === 'walk' ? Math.sin(t * 0.35) * 16 : 0;

  // Legs.
  ctx.strokeStyle = def.dark;
  ctx.lineWidth = bulky ? 20 : 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, hipY);
  ctx.lineTo(-16 + legSwing, -4);
  ctx.moveTo(8, hipY);
  ctx.lineTo(18 - legSwing, -4);
  ctx.stroke();

  // Torso.
  ctx.fillStyle = def.primary;
  ctx.beginPath();
  if (bulky) {
    ctx.moveTo(-34, shoulderY + 6);
    ctx.lineTo(34, shoulderY + 6);
    ctx.lineTo(26, hipY + 4);
    ctx.lineTo(-26, hipY + 4);
  } else {
    ctx.moveTo(-24, shoulderY + 4);
    ctx.lineTo(24, shoulderY + 4);
    ctx.lineTo(18, hipY + 4);
    ctx.lineTo(-18, hipY + 4);
  }
  ctx.closePath();
  ctx.fill();
  // Belt / sash.
  ctx.fillStyle = def.secondary;
  ctx.fillRect(-26, hipY - 6, 52, 9);
  // Cape for Kira, shoulder pads for Bram.
  if (!bulky) {
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.moveTo(-20, shoulderY + 8);
    ctx.lineTo(-44, -58);
    ctx.lineTo(-26, -56);
    ctx.lineTo(-12, shoulderY + 14);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = def.secondary;
    ctx.beginPath();
    ctx.arc(-30, shoulderY + 12, 13, 0, Math.PI * 2);
    ctx.arc(30, shoulderY + 12, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(4, headY, bulky ? 17 : 15, 0, Math.PI * 2);
  ctx.fill();
  // Hair: ponytail for Kira, mohawk for Bram.
  ctx.fillStyle = def.hair;
  if (bulky) {
    ctx.fillRect(-2, headY - 26, 12, 12);
    ctx.fillRect(2, headY - 20, 8, 8);
  } else {
    ctx.beginPath();
    ctx.arc(0, headY - 6, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, headY - 8);
    ctx.lineTo(-30, headY + 34);
    ctx.lineTo(-18, headY + 36);
    ctx.lineTo(-6, headY - 2);
    ctx.closePath();
    ctx.fill();
  }
  // Headband.
  ctx.fillStyle = def.secondary;
  ctx.fillRect(-11, headY - 12, 30, 5);
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(12, headY - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  drawArmsAndWeapon(ctx, f, shoulderY);

  // White hit flash: a soft rounded glow over the body, not a hard box.
  if (f.flashT > 0) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -38, -192, 84, 196, 22);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Block shimmer.
  if (f.state === 'block' || f.state === 'blockstun') {
    ctx.strokeStyle = 'rgba(159, 216, 255, 0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(34, -110, 46, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArmsAndWeapon(ctx, f, shoulderY) {
  const def = f.def;
  const move = f.move ? MOVES[f.move] : null;
  const t = f.stateT;
  const inStartup = move && t < move.startup;
  const inActive = move && t >= move.startup && t < move.startup + move.active;
  const attacking = f.state === 'attack' && move;

  // Rear arm (guard).
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = def.silhouette === 'bulky' ? 15 : 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, shoulderY + 10);
  ctx.lineTo(-30, -108);
  ctx.stroke();

  // Front arm + weapon, posed by the move.
  let handX = 26;
  let handY = -116;
  if (f.state === 'block' || f.state === 'blockstun') {
    handX = 34;
    handY = -128;
  } else if (f.state === 'hitstun') {
    handX = -6;
    handY = -168;
  } else if (f.state === 'win') {
    handX = 6;
    handY = -196;
  } else if (f.state === 'taunt') {
    handX = 30;
    handY = -168;
  } else if (attacking) {
    if (f.move === 'jab') {
      handX = inActive ? 74 : 44;
      handY = -122;
    } else if (f.move === 'heavy') {
      handX = inActive ? 82 : inStartup ? 10 : 52;
      handY = inActive ? -140 : inStartup ? -186 : -128;
    } else if (f.move === 'sweep') {
      handX = inActive ? 66 : 40;
      handY = inActive ? -62 : -108;
    } else if (f.move === 'airSlash') {
      handX = inActive ? 70 : 40;
      handY = inActive ? -158 : -120;
    } else if (f.move === 'special') {
      handX = inActive ? 62 : inStartup ? 18 : 46;
      handY = -122;
    }
  }
  ctx.strokeStyle = def.skin;
  ctx.beginPath();
  ctx.moveTo(16, shoulderY + 10);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Weapon in the front hand.
  if (def.weapon === 'blade') {
    const reach = f.move === 'heavy' && inActive ? 96 : f.move === 'jab' && inActive ? 62 : 56;
    const angle = f.move === 'heavy' && inStartup ? -0.9 : f.move === 'airSlash' ? 0.7 : 0.08;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(angle);
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(reach, -2);
    ctx.lineTo(reach + 10, 0);
    ctx.lineTo(reach, 2);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6b2f';
    ctx.fillRect(-8, -6, 10, 12);
    ctx.restore();
  } else {
    // Gauntlet: a big fist.
    ctx.fillStyle = def.secondary;
    ctx.beginPath();
    ctx.arc(handX + 6, handY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.arc(handX + 6, handY, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Special charge glow in the front hand.
  if (attacking && f.move === 'special' && inStartup) {
    ctx.fillStyle = def.specialColor;
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.8);
    ctx.beginPath();
    ctx.arc(handX + 10, handY, 18 + t, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawDowned(ctx, f) {
  // Lying flat on the floor, weapon dropped beside them.
  ctx.fillStyle = f.def.primary;
  ctx.save();
  ctx.translate(0, -16);
  ctx.rotate(f.facing * 0.06);
  roundRect(ctx, -78, -16, 150, 34, 14);
  ctx.fill();
  ctx.fillStyle = f.def.skin;
  ctx.beginPath();
  ctx.arc(82, -2, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = f.def.hair;
  ctx.fillRect(66, -20, 22, 10);
  ctx.restore();
  // Dizzy stars.
  for (let i = 0; i < 3; i++) {
    const a = 0.5 + i * 0.9;
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(78 + Math.cos(a) * 26, -52 + Math.sin(a) * 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- HUD ----------------------------------------------------------------

export function drawHUD(ctx, p1, p2, match, t) {
  // Health bars.
  drawHealthBar(ctx, 40, 28, 500, 26, p1, false);
  drawHealthBar(ctx, 740, 28, 500, 26, p2, true);
  // Names + titles.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(`${p1.def.name} — ${p1.def.title}`, 40, 84);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.def.title} — ${p2.def.name}`, 1240, 84);
  // Round pips.
  for (let i = 0; i < FIGHT.roundsToWin; i++) {
    ctx.fillStyle = i < p1.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(52 + i * 26, 102, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1228 - i * 26, 102, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Meter bars (special meter).
  drawMeterBar(ctx, 40, 108, 240, 10, p1, false);
  drawMeterBar(ctx, 1000, 108, 240, 10, p2, true);
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`METER ${Math.floor(p1.meter)} — ${p1.def.specialName} ready at 50`, 40, 138);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.def.specialName} ready at 50 — METER ${Math.floor(p2.meter)}`, 1240, 138);
  // Timer.
  ctx.fillStyle = '#1b1035';
  ctx.beginPath();
  ctx.arc(640, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 30px ${FONT}`;
  ctx.textAlign = 'center';
  const secs = Math.max(0, Math.ceil(match.timerFrames / 60));
  ctx.fillText(String(secs), 640, 73);
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`ROUND ${match.round}`, 640, 116);
  // Combo counters.
  if (p1.combo >= 2) drawCombo(ctx, 300, 210, p1.combo, '#ff7a1a');
  if (p2.combo >= 2) drawCombo(ctx, 980, 210, p2.combo, '#5fb4ff');
  // Last hit feed, tucked under the timer so it never covers the stage.
  if (match.lastHit) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, 480, 152, 320, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `15px ${FONT}`;
    ctx.textAlign = 'center';
    const lh = match.lastHit;
    ctx.fillText(lh.blocked ? `BLOCKED — ${lh.move} (chip ${lh.damage})` : `${lh.move} hits for ${lh.damage}`, 640, 175);
  }
  // Taunt bubbles.
  for (const f of [p1, p2]) {
    if (f.tauntT > 0 && f.tauntText) {
      const bx = f.x - 90;
      const by = ARENA.groundY + f.y - 260;
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      roundRect(ctx, bx, by, 190, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#1b1035';
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(f.tauntText, bx + 95, by + 28);
    }
  }
}

function drawHealthBar(ctx, x, y, w, h, f, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8);
  ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, h);
  const ratio = Math.max(0, f.hp / FIGHT.maxHealth);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#ffd23e');
  grad.addColorStop(1, '#e8392e');
  ctx.fillStyle = grad;
  if (flip) {
    ctx.fillRect(x + w * (1 - ratio), y, w * ratio, h);
  } else {
    ctx.fillRect(x, y, w * ratio, h);
  }
  // Low-health pulse.
  if (ratio <= 0.25 && Math.floor(Date.now() / 300) % 2 === 0) {
    ctx.strokeStyle = '#ff2e2e';
    ctx.lineWidth = 3;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8);
    ctx.stroke();
  }
}

function drawMeterBar(ctx, x, y, w, h, f, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#12233d';
  ctx.fillRect(x, y, w, h);
  const ratio = Math.max(0, f.meter / FIGHT.maxMeter);
  ctx.fillStyle = f.meter >= FIGHT.specialCost ? f.def.specialColor : '#5f7fa8';
  if (flip) ctx.fillRect(x + w * (1 - ratio), y, w * ratio, h);
  else ctx.fillRect(x, y, w * ratio, h);
}

function drawCombo(ctx, x, y, n, color) {
  ctx.fillStyle = color;
  ctx.font = `bold 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${n} HITS!`, x, y);
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('COMBO', x, y + 20);
}

// ---- banners, particles, projectiles -------------------------------------

export function drawBanner(ctx, match) {
  if (!match.banner || match.bannerT <= 0) return;
  const alpha = match.bannerT < 20 && match.phase !== 'matchEnd' ? match.bannerT / 20 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 250, ARENA.width, 130);
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 72px ${FONT}`;
  ctx.strokeStyle = '#1b1035';
  ctx.lineWidth = 8;
  ctx.strokeText(match.banner, 640, 320);
  ctx.fillText(match.banner, 640, 320);
  if (match.bannerSub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText(match.bannerSub, 640, 356);
  }
  ctx.restore();
}

export function drawProjectiles(ctx, projectiles) {
  for (const pr of projectiles) {
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pr.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pr.x - pr.vx * 2.4, pr.y);
    ctx.lineTo(pr.x - pr.vx * 0.6, pr.y);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(pr.name.toUpperCase(), pr.x, pr.y - 32);
  }
}

export function drawParticles(ctx, p) {
  for (const e of p.embers) {
    ctx.globalAlpha = Math.max(0, 1 - e.life / e.maxLife) * 0.7;
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const s of p.sparks) {
    ctx.globalAlpha = Math.max(0, 1 - s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
    if (s.kind === 'hit') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x - s.size * 2, s.y);
      ctx.lineTo(s.x + s.size * 2, s.y);
      ctx.moveTo(s.x, s.y - s.size * 2);
      ctx.lineTo(s.x, s.y + s.size * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  for (const t of p.texts) {
    ctx.globalAlpha = Math.max(0, 1 - t.life / t.maxLife);
    ctx.fillStyle = t.color;
    ctx.font = `bold ${t.size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#1b1035';
    ctx.lineWidth = 4;
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

export function drawFighters(ctx, p1, p2, t) {
  // Draw the fighter standing further back first (lower y = further).
  const order = p1.y <= p2.y ? [p1, p2] : [p2, p1];
  for (const f of order) drawFighter(ctx, f, t);
}

// ---- menus ----------------------------------------------------------------

export function button(ctx, rect, label, sub, hovered) {
  ctx.fillStyle = hovered ? '#ffd23e' : '#e8392e';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#1b1035';
  ctx.lineWidth = 3;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#1b1035';
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 36);
  if (sub) {
    ctx.font = `15px ${FONT}`;
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 58);
  }
}

export function drawMenu(ctx, p1, p2, mouse, showHelp) {
  ctx.fillStyle = 'rgba(12, 6, 24, 0.72)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 84px ${FONT}`;
  ctx.strokeStyle = '#1b1035';
  ctx.lineWidth = 10;
  ctx.strokeText('EMBER CLASH', 640, 130);
  ctx.fillText('EMBER CLASH', 640, 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('A two-player fighting game — one keyboard, one screen, no mercy', 640, 172);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Click a fighter card to swap sides. Click START FIGHT — or press Enter.', 640, 202);

  // Fighter cards.
  drawFighterCard(ctx, 150, 240, 380, 300, p1, mouse);
  drawFighterCard(ctx, 750, 240, 380, 300, p2, mouse);

  const startRect = { x: 490, y: 566, w: 300, h: 70 };
  const helpRect = { x: 490, y: 646, w: 300, h: 44 };
  button(ctx, startRect, 'START FIGHT', 'or press Enter', inside(mouse, startRect));
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, helpRect.x, helpRect.y, helpRect.w, helpRect.h, 10);
  ctx.fill();
  ctx.fillStyle = '#1b1035';
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText(showHelp ? 'HIDE HOW TO PLAY' : 'HOW TO PLAY', 640, helpRect.y + 29);

  if (showHelp) drawHelp(ctx);
  return { startRect, helpRect, card1: { x: 150, y: 240, w: 380, h: 300 }, card2: { x: 750, y: 240, w: 380, h: 300 } };
}

function inside(mouse, rect) {
  return mouse && mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
}

function drawFighterCard(ctx, x, y, w, h, f, mouse) {
  const hovered = inside(mouse, { x, y, w, h });
  ctx.fillStyle = hovered ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = f.def.primary;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  // Mini portrait: the same fighter drawing, feet planted in the middle
  // of the card, scaled down. drawFighter puts the feet at groundY + f.y,
  // so f.y is shifted to bring the feet to the local origin, then restored.
  ctx.save();
  ctx.translate(x + w / 2, y + 222);
  ctx.scale(0.7, 0.7);
  const saved = { x: f.x, y: f.y, facing: f.facing, state: f.state };
  f.x = 0;
  f.y = -ARENA.groundY;
  f.facing = 1;
  f.state = 'idle';
  drawFighter(ctx, f, 0);
  f.x = saved.x;
  f.y = saved.y;
  f.facing = saved.facing;
  f.state = saved.state;
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(f.def.name, x + w / 2, y + 52);
  ctx.fillStyle = f.def.secondary;
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText(f.def.title, x + w / 2, y + 80);
  ctx.fillStyle = '#e8e0d0';
  ctx.font = `15px ${FONT}`;
  wrapText(ctx, f.def.tagline, x + w / 2, y + 240, w - 40, 20);
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText(`Special: ${f.def.specialName} (costs 50 meter)`, x + w / 2, y + 288);
}

function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(test).width > maxW) lines.push(word);
    else lines[lines.length - 1] = test;
  }
  lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lineH));
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10, 5, 20, 0.94)';
  roundRect(ctx, 190, 120, 900, 480, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  roundRect(ctx, 190, 120, 900, 480, 16);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('HOW TO PLAY', 230, 168);
  ctx.fillStyle = '#ffffff';
  ctx.font = `17px ${FONT}`;
  const rows = [
    'Goal: drain the other fighter\'s health bar before the 60-second timer ends.',
    'First to win 2 rounds takes the match. A draw replays the round.',
    '',
    'PLAYER 1 — KIRA (left):  A / D move · W jump · S block',
    '   F jab (range 78) · G heavy slash (range 104) · H low sweep (range 118, trips)',
    '   J special — Ember Wave fireball, full-screen, costs 50 meter',
    '',
    'PLAYER 2 — BRAM (right):  Arrow keys move / jump / block',
    '   , jab · . heavy · / low sweep · Right Shift special — Storm Bolt',
    '',
    'Air attack: press jab while jumping. Blocking stops mid and high hits;',
    'a low sweep beats a standing block — jump it or block low by crouching.',
    'Hits build meter. Landing hits builds combos. Click a fighter to taunt.',
    'Mouse: menus, fighter cards, pause, rematch. M mutes sound. Esc pauses.',
  ];
  rows.forEach((row, i) => ctx.fillText(row, 230, 200 + i * 26));
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(10, 5, 20, 0.75)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = `bold 56px ${FONT}`;
  ctx.fillText('PAUSED', 640, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Esc to resume · R to restart the match · M to mute', 640, 380);
}

export function drawMatchEnd(ctx, match, mouse) {
  const rect = { x: 490, y: 560, w: 300, h: 70 };
  button(ctx, rect, 'REMATCH', 'or press Enter', inside(mouse, rect));
  return { rematchRect: rect };
}
