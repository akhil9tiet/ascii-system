import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

export const tracks: TechniqueFn = ({
  x,
  y,
  cols,
  rows,
  timeMs,
  phase,
  seed,
}) => {
  const railY = hash(seed, 2701) % Math.max(1, rows);
  const railY2 = hash(seed, 2749) % Math.max(1, rows);
  const postX = hash(seed, 2801) % Math.max(1, cols);
  const postX2 = hash(seed, 2857) % Math.max(1, cols);
  const head = wrap(Math.floor((timeMs + 180 * phase) / 72), cols);
  const head2 = wrap(cols - 1 - Math.floor((timeMs + 340 * phase) / 86), cols);

  if (y === railY) {
    if (x === head) return { ch: "◆", color: 0, inverse: true };
    const distance = wrap(head - x, cols);
    if (distance > 0 && distance < 6) return { ch: "═", color: 0 };
    return { ch: "─", color: 2 };
  }
  if (rows >= 6 && y === railY2 && railY2 !== railY) {
    if (x === head2) return { ch: "◆", color: 2, inverse: true };
    const distance = wrap(x - head2, cols);
    if (distance > 0 && distance < 5) return { ch: "═", color: 1 };
    return { ch: "─", color: 3 };
  }
  if (x === postX && Math.abs(y - railY) <= Math.max(2, Math.floor(0.42 * rows))) {
    return { ch: y === railY - 1 || y === railY + 1 ? "╪" : "│", color: 1 };
  }
  if (
    cols >= 18 &&
    x === postX2 &&
    Math.abs(y - railY2) <= Math.max(2, Math.floor(0.32 * rows))
  ) {
    return { ch: y === railY2 - 1 || y === railY2 + 1 ? "╪" : "│", color: 2 };
  }
  if (wrap(3 * x + y + seed, 11) === 0) return { ch: "·", color: 3 };
  return { ch: null };
};
