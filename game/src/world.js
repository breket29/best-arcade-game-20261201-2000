// The simulation: one ship, falling sunshards to collect, void shards to
// dodge, drift mines to shoot, and waves that escalate. The world knows
// nothing about the screen; it only advances state and reports events.
import {
  BULLET_RADIUS,
  BULLET_SPEED,
  COMBO_MAX,
  COMBO_WINDOW,
  FALL_SPEED_BASE,
  FALL_SPEED_STEP,
  FIRE_COOLDOWN,
  GRAZE_DISTANCE,
  GRAZE_SCORE,
  MINE_RADIUS,
  MINE_SCORE,
  SHARD_RADIUS,
  SHARD_SCORE,
  SHIP_ACCEL,
  SHIP_RADIUS,
  SHIP_SPEED,
  START_LIVES,
  VIEW_H,
  VIEW_W,
  VOID_RADIUS,
  WAVE_CLEAR_BONUS,
  WAVE_QUOTA_BASE,
  WAVE_QUOTA_STEP,
} from './config.js';
import { pickInRange, pickInt } from './random.js';

export const EVENT_COLLECT = 1;
export const EVENT_HIT = 2;
export const EVENT_OVER = 4;
export const EVENT_WAVE = 8;
export const EVENT_GRAZE = 16;
export const EVENT_MINE = 32;
export const EVENT_SHOOT = 64;

export function waveQuota(wave) {
  return WAVE_QUOTA_BASE + (wave - 1) * WAVE_QUOTA_STEP;
}

export function waveFallSpeed(wave) {
  return FALL_SPEED_BASE + (wave - 1) * FALL_SPEED_STEP;
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      score: 0,
      lives: START_LIVES,
      wave: 1,
      combo: 0,
      comboTimer: 0,
      collected: 0,
      quota: waveQuota(1),
      ship: { x: VIEW_W / 2, y: VIEW_H - 90, vx: 0, vy: 0, tilt: 0 },
      shards: [],
      voids: [],
      mines: [],
      bullets: [],
      particles: [],
      texts: [],
      fireTimer: 0,
      spawnTimer: 0.4,
      mineTimer: 6,
      invulnerable: 0,
      flash: 0,
      shake: 0,
      time: 0,
      grazed: new Set(),
    };
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const v = pickInRange(random, speed * 0.4, speed);
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: pickInRange(random, 0.3, 0.7),
        maxLife: 0.7,
        size: pickInRange(random, 2, 5),
        color,
      });
    }
  }

  function floatText(x, y, text, color) {
    state.texts.push({ x, y, text, color, life: 1 });
  }

  function spawnShard() {
    state.shards.push({
      x: pickInRange(random, 30, VIEW_W - 30),
      y: -20,
      vy: pickInRange(random, 0.8, 1.3) * waveFallSpeed(state.wave),
      sway: pickInRange(random, 0, Math.PI * 2),
      swaySpeed: pickInRange(random, 1, 2.4),
      spin: pickInRange(random, 0.5, 1.5),
      angle: 0,
    });
  }

  function spawnVoid() {
    state.voids.push({
      x: pickInRange(random, 30, VIEW_W - 30),
      y: -24,
      vy: pickInRange(random, 0.9, 1.4) * waveFallSpeed(state.wave),
      sway: pickInRange(random, 0, Math.PI * 2),
      swaySpeed: pickInRange(random, 1.5, 3),
      spin: pickInRange(random, 1, 2.4),
      angle: 0,
      id: Math.floor(random() * 1e9),
    });
  }

  function spawnMine() {
    state.mines.push({
      x: pickInRange(random, 60, VIEW_W - 60),
      y: -24,
      vy: waveFallSpeed(state.wave) * 0.55,
      pulse: pickInRange(random, 0, Math.PI * 2),
      hp: 1,
    });
  }

  function reset() {
    const kept = state;
    Object.assign(kept, freshState());
    kept.grazed = new Set();
  }

  function moveShip(dt, input) {
    const ship = state.ship;
    const dir = input.direction();
    if (dir) {
      ship.vx += dir.x * SHIP_ACCEL * dt;
      ship.vy += dir.y * SHIP_ACCEL * dt;
    } else {
      const target = input.mouseTarget(dt);
      if (target) {
        const dx = target.x - ship.x;
        const dy = target.y - ship.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const pull = Math.min(1, dist / 90);
          ship.vx += (dx / dist) * SHIP_ACCEL * 0.7 * pull * dt;
          ship.vy += (dy / dist) * SHIP_ACCEL * 0.7 * pull * dt;
        }
      }
    }
    ship.vx *= Math.pow(0.0015, dt);
    ship.vy *= Math.pow(0.0015, dt);
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > SHIP_SPEED) {
      ship.vx = (ship.vx / speed) * SHIP_SPEED;
      ship.vy = (ship.vy / speed) * SHIP_SPEED;
    }
    ship.x = Math.max(SHIP_RADIUS, Math.min(VIEW_W - SHIP_RADIUS, ship.x + ship.vx * dt));
    ship.y = Math.max(SHIP_RADIUS + 70, Math.min(VIEW_H - SHIP_RADIUS, ship.y + ship.vy * dt));
    ship.tilt = Math.max(-0.35, Math.min(0.35, ship.vx / SHIP_SPEED * 0.4));
  }

  function fireBullet() {
    const ship = state.ship;
    state.bullets.push({ x: ship.x, y: ship.y - SHIP_RADIUS - 4, vy: -BULLET_SPEED });
    state.fireTimer = FIRE_COOLDOWN;
    return EVENT_SHOOT;
  }

  function collectShard(shard, index) {
    state.shards.splice(index, 1);
    state.combo = Math.min(COMBO_MAX, state.combo + 1);
    state.comboTimer = COMBO_WINDOW;
    const gained = SHARD_SCORE * state.combo;
    state.score += gained;
    state.collected += 1;
    burst(shard.x, shard.y, '#ffd34d', 10, 140);
    floatText(shard.x, shard.y - 14, `+${gained}`, '#ffd34d');
    if (state.collected >= state.quota) {
      state.score += WAVE_CLEAR_BONUS;
      state.wave += 1;
      state.collected = 0;
      state.quota = waveQuota(state.wave);
      state.voids.length = 0;
      state.mines.length = 0;
      floatText(VIEW_W / 2, VIEW_H / 2 - 40, `WAVE ${state.wave}`, '#7fe7ff');
      floatText(VIEW_W / 2, VIEW_H / 2 - 12, `CLEAR BONUS +${WAVE_CLEAR_BONUS}`, '#ffd34d');
      burst(state.ship.x, state.ship.y - 30, '#7fe7ff', 24, 220);
      return EVENT_COLLECT | EVENT_WAVE;
    }
    return EVENT_COLLECT;
  }

  function hitVoid(voidShard, index) {
    state.voids.splice(index, 1);
    state.lives -= 1;
    state.combo = 0;
    state.comboTimer = 0;
    state.invulnerable = 2;
    state.flash = 0.45;
    state.shake = 0.4;
    burst(state.ship.x, state.ship.y, '#b678ff', 26, 260);
    floatText(state.ship.x, state.ship.y - 30, 'VOID HIT!', '#ff5a6e');
    if (state.lives <= 0) return EVENT_HIT | EVENT_OVER;
    return EVENT_HIT;
  }

  function step(dt, input, demo) {
    state.time += dt;
    state.flash = Math.max(0, state.flash - dt);
    state.shake = Math.max(0, state.shake - dt);
    state.invulnerable = Math.max(0, state.invulnerable - dt);
    state.fireTimer = Math.max(0, state.fireTimer - dt);
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    let events = 0;

    if (demo) {
      // Title-screen drift: shards float down and loop, nothing can hurt.
      for (const shard of state.shards) {
        shard.y += shard.vy * dt;
        shard.angle += shard.spin * dt;
        if (shard.y > VIEW_H + 20) {
          shard.y = -20;
          shard.x = pickInRange(random, 30, VIEW_W - 30);
        }
      }
      updateParticles(dt);
      return 0;
    }

    moveShip(dt, input);
    if (input.firing() && state.fireTimer <= 0) events |= fireBullet();

    // Spawning: shards rain steadily, voids join from wave 1, mines from wave 2.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      state.spawnTimer = Math.max(0.22, 0.62 - state.wave * 0.04);
      spawnShard();
      if (random() < Math.min(0.55, 0.25 + state.wave * 0.05)) spawnVoid();
    }
    state.mineTimer -= dt;
    if (state.mineTimer <= 0 && state.wave >= 2) {
      state.mineTimer = pickInRange(random, 5, 8);
      spawnMine();
    }

    const ship = state.ship;
    for (let i = state.shards.length - 1; i >= 0; i--) {
      const shard = state.shards[i];
      shard.y += shard.vy * dt;
      shard.sway += shard.swaySpeed * dt;
      shard.x += Math.sin(shard.sway) * 22 * dt;
      shard.angle += shard.spin * dt;
      if (shard.y > VIEW_H + 24) {
        state.shards.splice(i, 1);
        continue;
      }
      if (Math.hypot(shard.x - ship.x, shard.y - ship.y) < SHARD_RADIUS + SHIP_RADIUS) {
        events |= collectShard(shard, i);
        if (events & EVENT_WAVE) return events;
      }
    }

    for (let i = state.voids.length - 1; i >= 0; i--) {
      const v = state.voids[i];
      v.y += v.vy * dt;
      v.sway += v.swaySpeed * dt;
      v.x += Math.sin(v.sway) * 34 * dt;
      v.angle += v.spin * dt;
      const dist = Math.hypot(v.x - ship.x, v.y - ship.y);
      if (v.y > VIEW_H + 30) {
        state.voids.splice(i, 1);
        state.grazed.delete(v.id);
        continue;
      }
      if (dist < GRAZE_DISTANCE + VOID_RADIUS && dist >= VOID_RADIUS + SHIP_RADIUS && !state.grazed.has(v.id)) {
        state.grazed.add(v.id);
        state.score += GRAZE_SCORE;
        floatText(ship.x, ship.y - 34, `GRAZE +${GRAZE_SCORE}`, '#b678ff');
        events |= EVENT_GRAZE;
      }
      if (state.invulnerable <= 0 && dist < VOID_RADIUS + SHIP_RADIUS - 4) {
        events |= hitVoid(v, i);
        if (events & EVENT_OVER) return events;
      }
    }

    for (let i = state.mines.length - 1; i >= 0; i--) {
      const mine = state.mines[i];
      mine.y += mine.vy * dt;
      mine.pulse += dt * 5;
      if (mine.y > VIEW_H + 30) {
        state.mines.splice(i, 1);
        continue;
      }
      if (state.invulnerable <= 0 && Math.hypot(mine.x - ship.x, mine.y - ship.y) < MINE_RADIUS + SHIP_RADIUS - 4) {
        state.mines.splice(i, 1);
        state.lives -= 1;
        state.combo = 0;
        state.invulnerable = 2;
        state.flash = 0.45;
        state.shake = 0.4;
        burst(mine.x, mine.y, '#ff5a6e', 26, 260);
        floatText(ship.x, ship.y - 30, 'MINE HIT!', '#ff5a6e');
        events |= EVENT_HIT;
        if (state.lives <= 0) return events | EVENT_OVER;
      }
    }

    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const bullet = state.bullets[i];
      bullet.y += bullet.vy * dt;
      if (bullet.y < -12) {
        state.bullets.splice(i, 1);
        continue;
      }
      let spent = false;
      for (let j = state.mines.length - 1; j >= 0; j--) {
        const mine = state.mines[j];
        if (Math.hypot(bullet.x - mine.x, bullet.y - mine.y) < MINE_RADIUS + BULLET_RADIUS + 2) {
          state.mines.splice(j, 1);
          state.bullets.splice(i, 1);
          state.score += MINE_SCORE;
          burst(mine.x, mine.y, '#ff5a6e', 18, 200);
          floatText(mine.x, mine.y - 16, `+${MINE_SCORE}`, '#ff5a6e');
          if (random() < 0.5) spawnShard();
          events |= EVENT_MINE;
          spent = true;
          break;
        }
      }
      if (spent) continue;
      for (let j = state.voids.length - 1; j >= 0; j--) {
        const v = state.voids[j];
        if (Math.hypot(bullet.x - v.x, bullet.y - v.y) < VOID_RADIUS + BULLET_RADIUS) {
          state.voids.splice(j, 1);
          state.bullets.splice(i, 1);
          state.score += 5;
          burst(v.x, v.y, '#b678ff', 10, 150);
          break;
        }
      }
    }

    updateParticles(dt);
    return events;
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.texts.length - 1; i >= 0; i--) {
      const t = state.texts[i];
      t.y -= 34 * dt;
      t.life -= dt * 0.9;
      if (t.life <= 0) state.texts.splice(i, 1);
    }
  }

  // Seed the title screen with drifting shards.
  for (let i = 0; i < 14; i++) {
    state.shards.push({
      x: pickInRange(random, 30, VIEW_W - 30),
      y: pickInRange(random, 0, VIEW_H),
      vy: pickInRange(random, 30, 70),
      sway: pickInRange(random, 0, Math.PI * 2),
      swaySpeed: pickInRange(random, 1, 2),
      spin: pickInRange(random, 0.5, 1.5),
      angle: 0,
    });
  }

  return { state, reset, step };
}
