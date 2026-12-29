import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const TWO_PI = Math.PI * 2;

export const radar: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  const dx = x - (cols - 1) / 2;
  const dy = y - (rows - 1) / 2;
  const angle = Math.atan2(dy, dx);
  const sweep = wrap(0.004 * timeMs + phase, TWO_PI);
  const delta = Math.min(
    wrap(angle - sweep, TWO_PI),
    wrap(sweep - angle, TWO_PI)
  );

  if (delta < 0.16) {
    return {
      ch: "█",
      color: 0,
      inverse: hash(x * 31 + y * 17 + Math.floor(timeMs / 90), seed) % 5 !== 0,
    };
  }
  if (delta < 0.42) return { ch: "│", color: 1 };
  if (delta < 0.78) return { ch: "·", color: 2 };
  if (hash(x * 7 + y * 13 + seed, 19) % 23 === 0) {
    return { ch: "·", color: 3, alpha: 0.45 };
  }
  return { ch: null };
};
