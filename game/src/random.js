// Seeded random numbers (mulberry32). A fixed seed replays the exact same
// falling pattern, which is what the screenshot scenes use.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickInRange(random, min, max) {
  return min + random() * (max - min);
}

export function pickInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
