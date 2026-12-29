import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const DASH = "RPM 02.4k   VOLT 13.8   TEMP 084";

export const vintageDashboard: TechniqueFn = ({ x, y, cols, rows, timeMs, phase, seed }) => {
  if (y === 1 && x < DASH.length) return { ch: DASH[x], color: x < 3 ? 0 : 2 };

  const centerX = (cols - 1) / 2;
  const centerY = rows * 0.77;
  const radius = Math.min(cols * 0.25, rows * 0.43);
  const dx = x - centerX;
  const dy = centerY - y;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dx, Math.max(0.01, dy));
  const angleStart = -Math.PI * 0.82;
  const angleEnd = Math.PI * 0.82;
  const needleAngle = angleStart + wrap(timeMs * 0.00034 + phase, 1) * (angleEnd - angleStart);

  if (distance >= radius - 0.65 && distance <= radius + 0.65 && y <= centerY) {
    const tick = Math.round(((angle - angleStart) / (angleEnd - angleStart)) * 18);
    const major = wrap(tick, 3) === 0;
    return { ch: major ? "◆" : "·", color: major ? 9 : 2 };
  }

  const vx = Math.sin(needleAngle);
  const vy = Math.cos(needleAngle);
  const along = dx * vx + dy * vy;
  const across = Math.abs(dx * vy - dy * vx);
  if (along >= 0 && along < radius * 0.88 && across < 0.55) {
    return { ch: along > radius * 0.76 ? "▶" : "─", color: 5, inverse: along > radius * 0.76 };
  }
  if (distance < 1.5) return { ch: "●", color: 9, inverse: true };

  const barStart = Math.floor(cols * 0.08);
  const barWidth = Math.max(4, Math.floor(cols * 0.18));
  if (y >= rows - 5 && x >= barStart && x < barStart + barWidth) {
    const height = 1 + (hash(seed, Math.floor(timeMs / 210) + x) % 4);
    return y >= rows - 2 - height ? { ch: "█", color: 9 } : { ch: "·", color: 3 };
  }
  if (y === rows - 2 && x > 2 && x < cols - 3) return { ch: "═", color: 1 };
  if (y === 3 && wrap(x + Math.floor(timeMs / 400), 13) === 0) return { ch: "✦", color: 4 };
  return { ch: null };
};
