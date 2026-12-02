// The painter: one canvas, drawn fresh every frame. Background nebula,
// the ship, shards, voids, mines, bullets and particles, the HUD
// (score top centre, lives top left, wave top right) and the four screens.
import { COLORS, MINE_RADIUS, SHARD_RADIUS, SHIP_RADIUS, VIEW_H, VIEW_W, VOID_RADIUS } from './config.js';
import { waveQuota } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: Math.random() * VIEW_W,
      y: Math.random() * VIEW_H,
      size: Math.random() * 1.8 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.8 + 0.2,
    });
  }

  function drawBackground(time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    gradient.addColorStop(0, COLORS.skyTop);
    gradient.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (const star of stars) {
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * star.speed + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // A soft nebula glow low on the horizon.
    const nebula = ctx.createRadialGradient(VIEW_W * 0.78, VIEW_H * 0.94, 10, VIEW_W * 0.78, VIEW_H * 0.94, 320);
    nebula.addColorStop(0, 'rgba(182, 120, 255, 0.20)');
    nebula.addColorStop(1, 'rgba(182, 120, 255, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  function drawShard(shard) {
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(shard.angle);
    ctx.fillStyle = COLORS.shard;
    ctx.beginPath();
    ctx.moveTo(0, -SHARD_RADIUS);
    ctx.lineTo(SHARD_RADIUS * 0.75, 0);
    ctx.lineTo(0, SHARD_RADIUS);
    ctx.lineTo(-SHARD_RADIUS * 0.75, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.shardCore;
    ctx.beginPath();
    ctx.moveTo(0, -SHARD_RADIUS * 0.45);
    ctx.lineTo(SHARD_RADIUS * 0.35, 0);
    ctx.lineTo(0, SHARD_RADIUS * 0.45);
    ctx.lineTo(-SHARD_RADIUS * 0.35, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawVoid(v) {
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angle);
    ctx.fillStyle = COLORS.voidCore;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const outer = i % 2 === 0 ? VOID_RADIUS : VOID_RADIUS * 0.55;
      const x = Math.cos(angle) * outer;
      const y = Math.sin(angle) * outer;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.void;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = COLORS.void;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMine(mine, time) {
    const pulse = 1 + 0.12 * Math.sin(mine.pulse);
    ctx.save();
    ctx.translate(mine.x, mine.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#3d0f1e';
    ctx.beginPath();
    ctx.arc(0, 0, MINE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.mine;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = COLORS.mine;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * MINE_RADIUS, Math.sin(angle) * MINE_RADIUS, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    void time;
  }

  function drawShip(ship, invulnerable, time) {
    if (invulnerable > 0 && Math.floor(time * 14) % 2 === 0) return;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.tilt);
    // Engine glow.
    const flame = 10 + Math.sin(time * 22) * 4;
    ctx.fillStyle = 'rgba(255, 180, 80, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-6, SHIP_RADIUS - 2);
    ctx.lineTo(0, SHIP_RADIUS + flame);
    ctx.lineTo(6, SHIP_RADIUS - 2);
    ctx.closePath();
    ctx.fill();
    // Hull: a little crescent skiff with a gold sail.
    ctx.fillStyle = COLORS.ship;
    ctx.beginPath();
    ctx.moveTo(0, -SHIP_RADIUS);
    ctx.lineTo(SHIP_RADIUS * 0.9, SHIP_RADIUS * 0.7);
    ctx.lineTo(0, SHIP_RADIUS * 0.35);
    ctx.lineTo(-SHIP_RADIUS * 0.9, SHIP_RADIUS * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(0, -SHIP_RADIUS + 3);
    ctx.lineTo(5, 2);
    ctx.lineTo(-5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.shipTrim;
    ctx.beginPath();
    ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHearts(lives) {
    ctx.save();
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lives ? '#ff5a6e' : 'rgba(255, 90, 110, 0.25)';
      const x = 24 + i * 30;
      ctx.beginPath();
      ctx.moveTo(x, 26);
      ctx.bezierCurveTo(x - 9, 16, x - 20, 24, x, 36);
      ctx.bezierCurveTo(x + 20, 24, x + 9, 16, x, 26);
      ctx.fill();
    }
    ctx.fillStyle = COLORS.dimText;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('LIVES', 24, 52);
    ctx.restore();
  }

  function drawHud(state, best) {
    // Top bar: score dead centre, lives top left, wave top right.
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.dimText;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('S C O R E', VIEW_W / 2, 18);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(String(state.score).padStart(6, '0'), VIEW_W / 2, 44);
    ctx.fillStyle = COLORS.dimText;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`BEST ${best}`, VIEW_W - 24, 18);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`WAVE ${state.wave}`, VIEW_W - 24, 44);
    ctx.fillStyle = COLORS.dimText;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LIVES', 24, 52);
    ctx.restore();
    drawHearts(state.lives);

    // Wave progress: shards gathered toward the quota, under the score.
    const quota = waveQuota(state.wave);
    const barW = 150;
    const barX = VIEW_W / 2 - barW / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(244, 241, 255, 0.18)';
    ctx.fillRect(barX, 66, barW, 6);
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(barX, 66, barW * Math.min(1, state.collected / quota), 6);
    ctx.fillStyle = COLORS.dimText;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SHARDS ${state.collected}/${quota}`, VIEW_W / 2, 84);
    ctx.restore();

    // Combo meter, only while a combo is alive.
    if (state.combo >= 2) {
      ctx.save();
      ctx.textAlign = 'left';
      ctx.fillStyle = COLORS.gold;
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`COMBO x${state.combo}`, 24, 84);
      ctx.fillStyle = 'rgba(255, 211, 77, 0.35)';
      ctx.fillRect(24, 94, 110 * (state.comboTimer / 2.5), 5);
      ctx.restore();
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawTexts(state) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px sans-serif';
    for (const t of state.texts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life));
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function dimOverlay(alpha) {
    ctx.fillStyle = `rgba(5, 6, 24, ${alpha})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  function centreTitle(text, y, size, color) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, VIEW_W / 2, y);
  }

  function centreLine(text, y, size, color) {
    ctx.fillStyle = color;
    ctx.font = `${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, VIEW_W / 2, y);
  }

  function draw(state, screen, best) {
    const time = state.time;
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake * 18, (Math.random() - 0.5) * state.shake * 18);
    }
    drawBackground(time);
    for (const shard of state.shards) drawShard(shard);
    for (const v of state.voids) drawVoid(v);
    for (const mine of state.mines) drawMine(mine, time);
    for (const bullet of state.bullets) {
      ctx.fillStyle = COLORS.bullet;
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    drawParticles(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawShip(state.ship, state.invulnerable, time);
    drawTexts(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);

    if (screen === SCREEN_TITLE) {
      dimOverlay(0.45);
      centreTitle('NOVA HARVEST', 150, 64, COLORS.gold);
      centreLine('Catch the falling sunshards. Dodge the void. Pop the mines.', 210, 19, COLORS.text);
      centreLine('Arrows / WASD or mouse to fly  •  SPACE to shoot', 260, 17, COLORS.dimText);
      centreLine('Graze a void shard for bonus points  •  P to pause  •  M to mute', 288, 17, COLORS.dimText);
      centreLine('Fill the shard quota to clear each wave — the sky gets faster.', 316, 17, COLORS.dimText);
      const blink = 0.55 + 0.45 * Math.sin(time * 4);
      ctx.globalAlpha = blink;
      centreLine('PRESS SPACE OR CLICK TO PLAY', 400, 22, COLORS.ship);
      ctx.globalAlpha = 1;
      centreLine(`BEST  ${best}`, 450, 16, COLORS.dimText);
    } else if (screen === SCREEN_PAUSED) {
      dimOverlay(0.55);
      centreTitle('PAUSED', 260, 52, COLORS.text);
      centreLine('Press P or SPACE to keep flying', 320, 18, COLORS.dimText);
    } else if (screen === SCREEN_OVER) {
      dimOverlay(0.6);
      centreTitle('GAME OVER', 190, 56, COLORS.danger);
      centreLine('The void claims another harvest.', 240, 18, COLORS.dimText);
      centreLine('FINAL SCORE', 300, 15, COLORS.dimText);
      centreTitle(String(state.score), 350, 64, COLORS.gold);
      centreLine(`WAVE ${state.wave}  •  BEST ${best}`, 410, 18, COLORS.text);
      const blink = 0.55 + 0.45 * Math.sin(time * 4);
      ctx.globalAlpha = blink;
      centreLine('PRESS SPACE OR CLICK TO FLY AGAIN', 470, 20, COLORS.ship);
      ctx.globalAlpha = 1;
    }

    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 90, ${state.flash * 0.55})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    ctx.restore();
  }

  return { draw };
}
