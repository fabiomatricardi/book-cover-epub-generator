/** Small deterministic PRNG so a seed always reproduces the same cover. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Rng = () => number

export const rand = (rng: Rng, min: number, max: number) => min + rng() * (max - min)
export const randInt = (rng: Rng, min: number, max: number) =>
  Math.floor(rand(rng, min, max + 1))
export const pick = <T,>(rng: Rng, items: T[]): T =>
  items[Math.floor(rng() * items.length)]
