import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const TWO_PI = Math.PI * 2;

export const carWipers: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  const pivotX = (cols - 1) / 2;
  const pivotY = rows - 1;
  const dx = x - pivotX;
  const dy = pivotY - y;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dx, Math.max(0.01, dy));
  const cycle = wrap(timeMs * 0.00048 + phase, TWO_PI);
  const sweep = (Math.PI / 3) * Math.sin(cycle);
  const previousSweep = (Math.PI / 3) * Math.sin(cycle - 0.045);
  const direction = sweep >= previousSweep ? 1 : -1;
  const inWipe = direction > 0 ? angle < sweep : angle > sweep;
  const blade = Math.abs(angle - sweep) < 0.035 && distance < rows * 0.92;

  if (y === 1 && x > 2 && x < cols - 3) {
    const title = "RAIN / WIPE / REPEAT";
    if (x - 3 < title.length) return { ch: title[x - 3], color: 2 };
  }
  if (blade) {
    return { ch: distance < 3 ? "●" : "━", color: 0, inverse: distance < 3 };
  }
  if (distance < 2.5 && y > rows - 4) return { ch: "●", color: 1 };
  if (distance > rows * 0.98 || dy < 0) return { ch: null };

  const drop = hash(seed + Math.floor(timeMs / 380), x * 31 + y * 47) % 7 === 0;
  if (!drop || inWipe) return { ch: null };
  const streak = hash(seed, x * 97 + y * 11) % 4 === 0;
  return { ch: streak ? "│" : "·", color: streak ? 2 : 3, alpha: 0.74 };
};
