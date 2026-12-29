import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

function barValue(theta: number, team: "a" | "b") {
  return team === "a"
    ? 0.53 + 0.32 * Math.sin(theta)
    : 0.53 + 0.32 * Math.cos(theta);
}

export const barChartWars: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  const theta = timeMs * 0.00072 + phase;
  const a = barValue(theta, "a");
  const b = barValue(theta, "b");
  const startX = Math.max(6, Math.floor(cols * 0.16));
  const width = Math.max(1, cols - startX - 4);
  const centers = [Math.floor(rows * 0.38), Math.floor(rows * 0.7)];
  const lane = y < Math.floor(rows / 2) ? 0 : 1;
  const center = centers[lane];
  const value = lane === 0 ? a : b;
  const tipX = startX + Math.floor(value * width);

  const crossingIndex = Math.floor((theta - Math.PI / 4) / Math.PI);
  const crossingTheta = Math.PI / 4 + crossingIndex * Math.PI;
  const crossingAge = (theta - crossingTheta) / 0.00072;
  const afterDiff = Math.sin(crossingTheta + 0.001) - Math.cos(crossingTheta + 0.001);
  const bleedingLane = afterDiff > 0 ? 1 : 0;
  if (lane === bleedingLane && crossingAge >= 0 && crossingAge < 0.95) {
    const impactX = startX + Math.floor(barValue(theta, lane === 0 ? "a" : "b") * width);
    const fall = Math.floor(crossingAge * 3.2);
    const dripX = impactX + Math.floor(crossingAge * 5.5);
    const dripY = center + fall;
    if (x === dripX && (y === dripY || y === dripY + 1)) {
      return { ch: y === dripY ? "█" : "·", color: 5 + (hash(seed, crossingIndex + x) % 4) };
    }
    if (x === impactX && Math.abs(y - center) <= 1) {
      return { ch: "▓", color: 5 + (hash(seed + x, crossingIndex) % 4) };
    }
  }

  if (x < startX - 1) {
    if (y === center) return { ch: lane === 0 ? "A" : "B", color: lane === 0 ? 0 : 2 };
    return { ch: null };
  }
  if (y === center && x >= startX - 1 && x <= startX + width) {
    if (x === tipX) return { ch: "▰", color: lane === 0 ? 0 : 2, inverse: true };
    return { ch: x < tipX ? "█" : "·", color: x < tipX ? (lane === 0 ? 0 : 2) : 3 };
  }
  if (Math.abs(y - center) === 1 && x >= startX && x <= startX + width) {
    return { ch: x <= tipX ? "▄" : "─", color: lane === 0 ? 1 : 3, alpha: 0.72 };
  }
  if (y === rows - 2 && x >= startX && x < startX + width) {
    return { ch: wrap(x, 4) === 0 ? "┬" : "─", color: 4 };
  }
  return { ch: null };
};
