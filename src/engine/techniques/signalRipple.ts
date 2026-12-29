import type { TechniqueFn } from "../types";
import { clamp, hash, SUPABASE_BOLT, wrap } from "../math";

const HEX = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", SUPABASE_BOLT];
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", SUPABASE_BOLT];
const RULES = ["·", ":", "/", "│", "+", "─"];

export const signalRipple: TechniqueFn = ({ x, y, cols, rows, timeMs, seed }) => {
  const sx = (x - (cols - 1) / 2) / Math.max(1, cols / 2);
  const sy = (y - (rows - 1) / 2) / Math.max(1, rows / 2);
  const cycle = Math.floor(timeMs / 3360);
  const localMs = wrap(timeMs, 3360);
  const shapeKind = wrap(cycle + seed, 5);
  const distance =
    shapeKind === 0
      ? Math.hypot(sx, sy) / Math.SQRT2
      : shapeKind === 1
        ? Math.hypot(0.62 * sx, sy) / Math.hypot(0.62, 1)
        : shapeKind === 2
          ? (Math.abs(sx) + Math.abs(sy)) / 2
          : shapeKind === 3
            ? Math.max(Math.abs(sx), Math.abs(sy))
            : Math.min(Math.hypot(sx - 0.42, sy), Math.hypot(sx + 0.42, sy)) / 1.24;

  const inward = wrap(cycle + seed, 2) === 1;
  const filled = hash(seed + cycle, 4101) % 3 === 0;
  const progress = Math.floor(24 * clamp(localMs / 2800, 0, 1)) / 24;
  const front = inward ? 1.06 * (1 - progress) : 1.06 * progress;
  const delta = Math.abs(distance - front);
  const band = Math.floor(12 * distance - 14 * progress);
  const cellIndex = x + y * cols;
  const tick = Math.floor((timeMs + wrap(17 * x + 29 * y + 11 * seed, 96)) / 68);
  const phaseStep = wrap(tick, 8);
  const baseTick = tick - Math.max(0, phaseStep - 3);
  const setIndex = wrap(baseTick + band + x - y, 4);
  const dimensions = `${cols}x${rows}`;
  const ch =
    setIndex === 0
      ? dimensions[wrap(baseTick + band + cellIndex, dimensions.length)]
      : setIndex === 1
        ? HEX[wrap(x * rows + y * cols + baseTick, HEX.length)]
        : setIndex === 2
          ? DIGITS[wrap(x + y + cols + rows + baseTick, DIGITS.length)]
          : RULES[wrap(baseTick + x - y, RULES.length)];
  const color = wrap(Math.abs(band) + seed, 4);

  if (filled && (inward ? distance >= front : distance <= front)) {
    if (wrap(band + baseTick, 8) === 0 && phaseStep === 3 && wrap(cellIndex + cycle, 11) === 0) {
      return { ch: "█", color: 4, inverse: true };
    }
    if (delta < 0.08 && phaseStep >= 2 && phaseStep <= 3) {
      return { ch: "▄", color: 0, inverse: true };
    }
    return { ch, color, inverse: delta < 0.04 };
  }
  if (delta < 0.055) {
    if (phaseStep === 3 && wrap(cellIndex + baseTick + cols + rows, 13) === 0) {
      return { ch: "█", color: 4, inverse: true };
    }
    if (phaseStep === 3 || phaseStep === 4) return { ch: "▴", color: 0, inverse: true };
    return { ch, color: 0, inverse: true };
  }
  if (delta < 0.12) {
    return {
      ch: phaseStep % 3 === 0 ? DIGITS[wrap(baseTick + band + cellIndex, DIGITS.length)] : ch,
      color,
    };
  }
  if (delta < 0.21) return { ch, color };
  if (delta < 0.3 && wrap(baseTick + cellIndex, 3) === 0) return { ch: "·", color: 3 };
  return { ch: null };
};
