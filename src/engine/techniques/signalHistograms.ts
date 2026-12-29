import type { TechniqueFn } from "../types";
import { hashFloat, wrap } from "../math";

const BARS = "▁▂▃▄▅▆▇█";

export const signalHistograms: TechniqueFn = ({ x, y, cols, rows, timeMs, seed }) => {
  const count = Math.max(8, Math.floor((cols - 4) / 2));
  const span = Math.max(1, (cols - 4) / count);
  const bar = Math.min(count - 1, Math.floor((x - 2) / span));
  const localX = (x - 2) - bar * span;
  const baseline = rows - 3;
  const maxHeight = Math.max(2, rows - 7);
  const signal =
    0.18 +
    0.48 * Math.abs(Math.sin(bar * 0.49 + timeMs * 0.00043)) +
    0.25 * hashFloat(seed, bar * 37 + Math.floor(timeMs / 950));
  const height = Math.max(1, Math.floor(signal * maxHeight));

  const header = "SIGNAL DISTRIBUTION / LIVE";
  if (y === 1 && x < header.length) {
    return { ch: header[x], color: 2 };
  }
  if (y === baseline && x >= 2 && x < cols - 2) {
    return { ch: localX < 1 ? "┬" : "─", color: 3 };
  }
  if (x >= 2 && x < cols - 2 && y < baseline && y >= baseline - height) {
    const cap = y === baseline - height;
    return {
      ch: cap ? "▀" : BARS[wrap(height + bar + Math.floor(timeMs / 400), BARS.length)],
      color: height > maxHeight * 0.76 ? 1 : height > maxHeight * 0.42 ? 0 : 2,
      inverse: cap && wrap(bar + Math.floor(timeMs / 220), 7) === 0,
    };
  }
  if (y === rows - 1 && localX < 1) return { ch: String(bar % 10), color: 3 };
  return { ch: null };
};
