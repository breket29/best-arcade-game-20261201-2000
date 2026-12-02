// Screenshot staging: ?shot=start|play|action|end paints one fixed scene
// instead of running the loop, so the screenshots are real renders of the
// game's own code in a known state. Each scene is deterministic.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { waveQuota } from './world.js';

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'start') {
    return { screen: SCREEN_TITLE, best: 2840 };
  }
  if (name === 'play') {
    world.reset();
    state.score = 1250;
    state.wave = 3;
    state.lives = 2;
    state.combo = 3;
    state.comboTimer = 1.8;
    state.collected = 6;
    state.quota = waveQuota(3);
    state.ship.x = 470;
    state.ship.y = 430;
    state.shards = [
      { x: 300, y: 150, vy: 90, sway: 0.5, swaySpeed: 1.6, spin: 1, angle: 0.4 },
      { x: 520, y: 90, vy: 100, sway: 2.1, swaySpeed: 2, spin: 1.2, angle: 1.1 },
      { x: 660, y: 210, vy: 85, sway: 1.2, swaySpeed: 1.4, spin: 0.8, angle: 2.0 },
      { x: 180, y: 260, vy: 95, sway: 3.0, swaySpeed: 1.8, spin: 1.4, angle: 0.9 },
      { x: 780, y: 120, vy: 88, sway: 0.2, swaySpeed: 1.5, spin: 1, angle: 0.2 },
    ];
    state.voids = [
      { x: 380, y: 120, vy: 110, sway: 0.8, swaySpeed: 2.2, spin: 1.6, angle: 0.6, id: 11 },
      { x: 620, y: 260, vy: 120, sway: 1.9, swaySpeed: 2.6, spin: 2, angle: 1.4, id: 12 },
      { x: 240, y: 80, vy: 105, sway: 2.6, swaySpeed: 2, spin: 1.3, angle: 2.2, id: 13 },
    ];
    state.mines = [{ x: 700, y: 180, vy: 50, pulse: 1.2, hp: 1 }];
    state.bullets = [{ x: 470, y: 330, vy: -560 }];
    state.texts = [{ x: 300, y: 130, text: '+30', color: '#ffd34d', life: 1 }];
    state.particles = [];
    return { screen: SCREEN_PLAY, best: 2840 };
  }
  if (name === 'action') {
    world.reset();
    state.score = 2310;
    state.wave = 4;
    state.lives = 3;
    state.combo = 5;
    state.comboTimer = 2.2;
    state.collected = 9;
    state.quota = waveQuota(4);
    state.ship.x = 430;
    state.ship.y = 460;
    state.shards = [
      { x: 430, y: 380, vy: 100, sway: 0.4, swaySpeed: 1.6, spin: 1, angle: 0.3 },
      { x: 560, y: 140, vy: 110, sway: 1.1, swaySpeed: 2, spin: 1.2, angle: 1.0 },
      { x: 300, y: 200, vy: 95, sway: 2.2, swaySpeed: 1.5, spin: 0.9, angle: 1.8 },
    ];
    state.voids = [
      { x: 480, y: 400, vy: 130, sway: 0.7, swaySpeed: 2.4, spin: 1.8, angle: 0.5, id: 21 },
      { x: 700, y: 90, vy: 125, sway: 1.5, swaySpeed: 2.8, spin: 2.1, angle: 1.2, id: 22 },
    ];
    state.mines = [{ x: 560, y: 300, vy: 55, pulse: 0.6, hp: 1 }];
    state.bullets = [
      { x: 470, y: 350, vy: -560 },
      { x: 560, y: 320, vy: -560 },
    ];
    state.texts = [
      { x: 480, y: 420, text: 'GRAZE +15', color: '#b678ff', life: 1 },
      { x: 560, y: 280, text: '+50', color: '#ff5a6e', life: 1 },
    ];
    state.particles = [
      { x: 560, y: 300, vx: 60, vy: -40, life: 0.6, maxLife: 0.7, size: 4, color: '#ff5a6e' },
      { x: 560, y: 300, vx: -50, vy: 30, life: 0.5, maxLife: 0.7, size: 3, color: '#ffd34d' },
      { x: 560, y: 300, vx: 20, vy: 70, life: 0.6, maxLife: 0.7, size: 4, color: '#ff5a6e' },
    ];
    return { screen: SCREEN_PLAY, best: 2840 };
  }
  if (name === 'end') {
    world.reset();
    state.score = 2840;
    state.wave = 5;
    state.lives = 0;
    state.combo = 0;
    state.shards = [
      { x: 200, y: 120, vy: 90, sway: 0.5, swaySpeed: 1.6, spin: 1, angle: 0.4 },
      { x: 760, y: 100, vy: 100, sway: 2.1, swaySpeed: 2, spin: 1.2, angle: 1.1 },
    ];
    state.voids = [{ x: 480, y: 140, vy: 110, sway: 0.8, swaySpeed: 2.2, spin: 1.6, angle: 0.6, id: 31 }];
    return { screen: SCREEN_OVER, best: 2840 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
