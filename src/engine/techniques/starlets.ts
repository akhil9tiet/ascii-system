import type { TechniqueFn } from "../types";
import { hash, hashFloat, wrap } from "../math";

const SPARKS = ["✦", "✧", "*", "+", "·"];

export const starlets: TechniqueFn = ({ x, y, timeMs, seed }) => {
  const id = x * 127 + y * 911;
  const point = hash(seed, id) % 31;
  if (point > 3) return point === 4 && wrap(x + y, 9) === 0 ? { ch: "·", color: 3 } : { ch: null };

  const twinkle = Math.sin(timeMs * (0.001 + hashFloat(seed, id + 1) * 0.003) + hashFloat(seed, id + 2) * 9);
  if (twinkle < -0.22) return { ch: null };
  const glyphIndex = wrap(point + Math.floor((twinkle + 1) * 2), SPARKS.length);
  return {
    ch: SPARKS[glyphIndex],
    color: twinkle > 0.75 ? 4 : point === 0 ? 0 : 2,
    inverse: twinkle > 0.92,
  };
};
