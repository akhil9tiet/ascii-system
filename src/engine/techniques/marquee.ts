import type { TechniqueFn } from "../types";
import { hash, SUPABASE_BOLT, wrap } from "../math";

const WAKE_GLYPHS = [
  ["·", ":", "·", "│"],
  ["0", "1", "A", "I", SUPABASE_BOLT],
  ["‹", "(", "[", "{"],
  ["─", "┄", "═", "┈"],
];
const HEAD_GLYPHS = ["›", "»", "▓", "▒", "█", "◆"];
const HEX_GLYPHS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", SUPABASE_BOLT];
const DIGIT_GLYPHS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", SUPABASE_BOLT];

function cellCost(seed: number, x: number, y: number) {
  const value = hash(seed + 131 * y, x + 1901) % 29;
  return value === 0 ? 9 : value < 4 ? 4 : value < 11 ? 2 : 1;
}

export const marquee: TechniqueFn = ({ x, y, cols, rows, timeMs, seed }) => {
  void rows;
  const wakeSet = WAKE_GLYPHS[hash(seed, y + 1911) % WAKE_GLYPHS.length];
  const mode = hash(seed, y + 1931) % 5;
  const color = wrap(hash(seed, y + 1941), 4);
  const stepMs = 30 + (hash(seed, y + 1951) % 6) * 10;

  let totalCost = 0;
  for (let col = 0; col < cols; col++) totalCost += cellCost(seed, col, y);
  const cycleSteps = Math.max(1, totalCost + 3 + (hash(seed, y + 1961) % 7));
  const offset = (hash(seed, y + 1971) % cycleSteps) * stepMs;
  const cycle = Math.floor((timeMs + offset) / (cycleSteps * stepMs));
  const progress = wrap(timeMs + offset, cycleSteps * stepMs) / stepMs;
  const baseDir = hash(seed, y + 1981) % 2 === 0 ? 1 : -1;
  const direction = cycle % 3 === 2 ? -baseDir : baseDir;

  let accumulated = 0;
  let headPos = cols;
  let headCost = 1;
  let localProgress = 0;
  for (let col = 0; col < cols; col++) {
    const cost = cellCost(seed, direction > 0 ? col : cols - 1 - col, y);
    if (progress < accumulated + cost) {
      headPos = col;
      headCost = cost;
      localProgress = progress - accumulated;
      break;
    }
    accumulated += cost;
  }

  const position = direction > 0 ? x : cols - 1 - x;
  const wakeChar = wakeSet[wrap(x + 2 * y + cycle, wakeSet.length)];
  if (position > headPos || headPos >= cols) {
    return { ch: position > headPos ? wakeChar : mode === 4 ? "·" : null, color };
  }
  if (position === headPos) {
    const index = Math.floor(
      (localProgress / Math.max(1, headCost)) * (HEAD_GLYPHS.length + headCost)
    );
    return {
      ch: HEAD_GLYPHS[wrap(index + headCost + cycle, HEAD_GLYPHS.length)],
      inverse: headCost >= 4 && index % 2 === 0,
      color: 4,
    };
  }

  const distance = headPos - position;
  const hexIndex = wrap(3 * x + 5 * y + 2 * cycle + seed, HEX_GLYPHS.length);
  if (distance <= Math.min(4, headCost) && (distance + cycle) % 2 === 0) {
    return { ch: distance === 1 ? "×" : "·", color: 4 };
  }
  if (mode === 0) return { ch: HEX_GLYPHS[hexIndex], color };
  if (mode === 1) return { ch: DIGIT_GLYPHS[hexIndex % DIGIT_GLYPHS.length], inverse: true, color };
  if (mode === 2) return { ch: wrap(x + cycle, 5) === 0 ? HEX_GLYPHS[hexIndex] : "█", color };
  if (mode === 3) {
    return {
      ch: wrap(x + y + cycle, 4) === 0 ? "█" : "─",
      inverse: wrap(x + cycle, 7) === 0,
      color,
    };
  }
  return { ch: wrap(3 * x + y + cycle, 5) === 0 ? "◆" : null, color };
};
