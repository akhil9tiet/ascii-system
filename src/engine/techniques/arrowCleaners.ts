import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const DIRTY = ["↗", "↘", "↙", "↖", "↑", "↓", "←", "→", "↔"];
const CLEAN = ["→", "→", "→", "↓", "↓", "↑", "→", "←"];

export const arrowCleaners: TechniqueFn = ({ x, y, cols, timeMs, seed }) => {
  const period = (cols + 12) * 44;
  const head = Math.floor(wrap(timeMs, period) / 44) - 6;
  const row = y % CLEAN.length;
  const cleaned = x <= head;

  if (Math.abs(x - head) <= 1) {
    return { ch: "█", color: 4, inverse: true };
  }
  if (x % 11 === 0 && y % 3 === 0) return { ch: "·", color: 3 };
  return {
    ch: cleaned ? CLEAN[row] : DIRTY[hash(seed + y * 17, x + Math.floor(timeMs / 120)) % DIRTY.length],
    color: cleaned ? 0 : 2 + (hash(seed, x * 19 + y) % 2),
  };
};
