import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const BURST_MS = 2400;

export const firecrackers: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  const cycle = Math.floor(timeMs / BURST_MS);
  const age = wrap(timeMs, BURST_MS) / BURST_MS;
  const centerX = 3 + (hash(seed, cycle + 71) % Math.max(1, cols - 6));
  const centerY = Math.max(3, Math.floor(rows * (0.28 + 0.18 * Math.sin(phase + cycle))));
  const launch = age < 0.2;
  if (launch) {
    const launchY = rows - 2 - Math.floor((age / 0.2) * (rows - centerY - 2));
    if (x === centerX && y === launchY) return { ch: "│", color: 9 };
    if (x === centerX && y > launchY && y < rows - 2 && wrap(y + cycle, 3) === 0) {
      return { ch: "·", color: 10, alpha: 0.6 };
    }
    return { ch: null };
  }

  const burstAge = (age - 0.2) / 0.8;
  if (burstAge >= 1) return { ch: null };
  const radius = burstAge * Math.min(cols, rows * 2) * 0.35;
  const distance = Math.hypot(x - centerX, (y - centerY) * 1.8);
  const shell = Math.abs(distance - radius) < 0.9;
  const debris = hash(seed + cycle * 37, x * 29 + y * 83) % 17 === 0 && distance < radius;
  if (!shell && !debris) return { ch: null };
  const color = hash(seed + cycle, x * 17 + y * 31) % 4;
  return {
    ch: shell ? ["✦", "·", "+", "*", "✧"][wrap(color + Math.floor(burstAge * 5), 5)] : "·",
    color: burstAge < 0.24 ? 11 : color === 0 ? 5 : 9 + wrap(color, 3),
    alpha: 1 - burstAge * 0.45,
  };
};
