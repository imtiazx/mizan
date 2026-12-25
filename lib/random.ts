// Chance you can repeat. Every "random" number in Mizan comes from a text key,
// so the same key gives the same number on every visit and every computer.

/** Turns any text into a number between 0 and 1. Same text, same number. */
export function chance(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** A stream of such numbers, for when many are needed in a row (mulberry32). */
export function stream(key: string): () => number {
  let a = Math.floor(chance(key) * 4294967296);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A bell-curve draw (Box-Muller). */
export function bell(next: () => number, mean: number, sd: number): number {
  const u = Math.max(1e-9, next());
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next());
}
