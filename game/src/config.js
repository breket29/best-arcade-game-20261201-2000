// NOVA HARVEST — tuning constants. One place holds every number that
// shapes difficulty, scoring and feel, so a balance change is one edit.
export const VIEW_W = 960;
export const VIEW_H = 600;
export const STEP = 1 / 60;
export const START_LIVES = 3;
export const BEST_KEY = 'nova-harvest-best';

// The skiff the player flies.
export const SHIP_RADIUS = 16;
export const SHIP_SPEED = 340;
export const SHIP_ACCEL = 2600;

// What falls from the sky.
export const SHARD_RADIUS = 11;
export const SHARD_SCORE = 10;
export const VOID_RADIUS = 15;
export const MINE_RADIUS = 17;
export const MINE_SCORE = 50;
export const BULLET_SPEED = 560;
export const BULLET_RADIUS = 4;
export const FIRE_COOLDOWN = 0.22;

// Combo: collecting shards quickly raises the multiplier, up to x5.
export const COMBO_WINDOW = 2.5;
export const COMBO_MAX = 5;

// A near miss on a void shard pays for the risk.
export const GRAZE_DISTANCE = 46;
export const GRAZE_SCORE = 15;

// Each wave asks for more shards and falls faster than the last.
export const WAVE_QUOTA_BASE = 8;
export const WAVE_QUOTA_STEP = 3;
export const WAVE_CLEAR_BONUS = 100;
export const FALL_SPEED_BASE = 55;
export const FALL_SPEED_STEP = 12;

// Palette: deep indigo sky, gold sunshards, violet void shards, red mines.
export const COLORS = {
  skyTop: '#0b1030',
  skyBottom: '#1c0f3d',
  shard: '#ffd34d',
  shardCore: '#fff3b0',
  void: '#b678ff',
  voidCore: '#5b2a9e',
  mine: '#ff5a6e',
  ship: '#7fe7ff',
  shipTrim: '#ffffff',
  bullet: '#ffe98a',
  text: '#f4f1ff',
  dimText: '#a89fd6',
  danger: '#ff5a6e',
  gold: '#ffd34d',
};
