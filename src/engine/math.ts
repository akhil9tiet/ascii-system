import type { BlockRect } from "./types";

export const SUPABASE_BOLT = "↯";

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function wrap(value: number, length: number) {
  if (length <= 0) return 0;
  return ((value % length) + length) % length;
}

export function hash(seed: number, value: number) {
  let n = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(value ^ 0xc2b2ae35, 0x27d4eb2f);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}

export function hashFloat(seed: number, value: number) {
  return hash(seed, value) / 0xffffffff;
}

const BLOCKS: Record<string, BlockRect[]> = {
  "█": [{ x: 0, y: 0, width: 1, height: 1 }],
  "▀": [{ x: 0, y: 0, width: 1, height: 0.5 }],
  "▄": [{ x: 0, y: 0.5, width: 1, height: 0.5 }],
  "▁": [{ x: 0, y: 0.875, width: 1, height: 0.125 }],
  "▂": [{ x: 0, y: 0.75, width: 1, height: 0.25 }],
  "▃": [{ x: 0, y: 0.625, width: 1, height: 0.375 }],
  "▅": [{ x: 0, y: 0.375, width: 1, height: 0.625 }],
  "▆": [{ x: 0, y: 0.25, width: 1, height: 0.75 }],
  "▇": [{ x: 0, y: 0.125, width: 1, height: 0.875 }],
  "▔": [{ x: 0, y: 0, width: 1, height: 0.125 }],
  "▏": [{ x: 0, y: 0, width: 0.125, height: 1 }],
  "▎": [{ x: 0, y: 0, width: 0.25, height: 1 }],
  "▍": [{ x: 0, y: 0, width: 0.375, height: 1 }],
  "▌": [{ x: 0, y: 0, width: 0.5, height: 1 }],
  "▋": [{ x: 0, y: 0, width: 0.625, height: 1 }],
  "▊": [{ x: 0, y: 0, width: 0.75, height: 1 }],
  "▉": [{ x: 0, y: 0, width: 0.875, height: 1 }],
};

export function getBlockRects(ch: string) {
  return BLOCKS[ch] ?? null;
}
