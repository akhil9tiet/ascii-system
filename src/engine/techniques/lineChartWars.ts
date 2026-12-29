import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

function curves(x: number, cols: number, rows: number, time: number, phase: number) {
  const u = x / Math.max(1, cols - 1);
  const center = rows * 0.52;
  const scale = rows * 0.2;
  return {
    a: center + scale * Math.sin(u * Math.PI * 2.1 + time * 0.00072),
    b: center + scale * Math.sin(u * Math.PI * 2.38 + time * 0.00061 + phase + 0.8),
  };
}

export const lineChartWars: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  if (y === 1) {
    const title = "A / B   SERIES CONFLICT";
    return x < title.length ? { ch: title[x], color: 2 } : { ch: null };
  }

  const point = curves(x, cols, rows, timeMs, phase);
  const aRow = Math.round(point.a);
  const bRow = Math.round(point.b);

  for (let behind = 0; behind <= 6; behind++) {
    const crossX = x - behind;
    if (crossX <= 0) continue;
    const left = curves(crossX - 0.5, cols, rows, timeMs, phase);
    const right = curves(crossX + 0.5, cols, rows, timeMs, phase);
    const leftGap = left.a - left.b;
    const rightGap = right.a - right.b;
    if (leftGap * rightGap <= 0) {
      const after = curves(crossX + 1, cols, rows, timeMs, phase);
      const loserY = Math.max(after.a, after.b);
      if (Math.abs(y - loserY) <= 1) {
        const shade = 5 + wrap(behind + Math.floor(timeMs / 150) + hash(seed, crossX), 4);
        return { ch: behind < 2 ? "█" : "·", color: shade, inverse: behind === 0 };
      }
    }
  }

  if (y === aRow) return { ch: "━", color: 0 };
  if (y === bRow) return { ch: "━", color: 2 };
  if (y === rows - 2 && x > 1 && x < cols - 1) {
    return { ch: wrap(x, 5) === 0 ? "┼" : "─", color: 3 };
  }
  return { ch: null };
};
