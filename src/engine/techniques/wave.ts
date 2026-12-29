import type { TechniqueFn } from "../types";
import { clamp, wrap } from "../math";

const RAMP = ["▁", "▂", "▃", "▄", "▅", "▆", "▇"];

export const wave: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  const nx = (x - (cols - 1) / 2) / Math.max(1, cols / 2);
  const ny = (y - (rows - 1) / 2) / Math.max(1, rows / 2);
  const radius = Math.hypot(nx, ny);
  const waveValue = Math.sin(9 * radius - 0.006 * timeMs + phase);
  const index = clamp(
    Math.round(((waveValue + 1) / 2) * (RAMP.length - 1)),
    0,
    RAMP.length - 1
  );
  const crest = index === RAMP.length - 1;
  const bandColor = wrap(Math.floor(radius * 3) + seed, 4);

  return {
    ch: RAMP[index],
    color: crest ? 0 : bandColor,
    inverse: crest && wrap(3 * x + 5 * y + Math.floor(timeMs / 120), 17) === 0,
  };
};
