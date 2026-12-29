import type { TechniqueFn } from "../types";
import { clamp, wrap } from "../math";

const RAMP = ["·", "─", "~", "≈", "▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"];

export const fluidField: TechniqueFn = ({
  x,
  y,
  cols,
  rows,
  timeMs,
  phase,
  seed,
}) => {
  const u = (x + 0.5) / Math.max(1, cols);
  const v = (y + 0.5) / Math.max(1, rows);
  const time = 0.001 * timeMs;
  const field =
    0.48 *
      Math.sin(
        u * Math.PI * 5.2 -
          1.28 * time +
          1.15 * Math.sin(v * Math.PI * 3.1 + 0.34 * time + phase)
      ) +
    0.34 *
      Math.sin(
        v * Math.PI * 4.1 +
          0.92 * time +
          0.88 * Math.sin(u * Math.PI * 2.7 - 0.27 * time)
      ) +
    0.18 *
      Math.sin(
        (u - v) * Math.PI * 3.3 +
          0.56 * time +
          Math.sin((u + v) * Math.PI * 2.2 - 0.18 * time)
      );
  const index = clamp(
    Math.round(((field + 1) / 2) * (RAMP.length - 1)),
    0,
    RAMP.length - 1
  );

  if (index === 0) {
    return { ch: wrap(3 * x + 5 * y + seed, 4) === 0 ? "·" : null, color: 3 };
  }
  return {
    ch: RAMP[index],
    color: index > 9 ? 0 : index > 6 ? 1 : index > 3 ? 2 : 3,
    inverse:
      index === RAMP.length - 1 &&
      wrap(x + y + Math.floor(timeMs / 110), 9) === 0,
  };
};
