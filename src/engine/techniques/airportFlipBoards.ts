import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const BOARD = [
  "FLIGHT  DESTINATION       GATE  STATUS",
  "AX204   SAN FRANCISCO     12    ON TIME",
  "KM811   NEW YORK          06    BOARDING",
  "QF018   TOKYO             21    DELAY 08",
  "ZX449   REYKJAVIK         04    FINAL CALL",
  "LM512   AMSTERDAM         17    ON TIME",
];
const FLIP_GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+-*/";

export const airportFlipBoards: TechniqueFn = ({ x, y, cols, rows, timeMs, seed }) => {
  const slotHeight = Math.max(1, Math.floor((rows - 3) / BOARD.length));
  const rowIndex = Math.floor((y - 1) / slotHeight);
  if (rowIndex < 0 || rowIndex >= BOARD.length || (y - 1) % slotHeight !== 0) {
    return { ch: null };
  }

  const text = BOARD[rowIndex];
  const startX = Math.max(1, Math.floor((cols - text.length) / 2));
  const charIndex = x - startX;
  if (charIndex < 0 || charIndex >= text.length) return { ch: null };

  const cycle = Math.floor(timeMs / 2100);
  const flipPhase = wrap(timeMs + rowIndex * 227, 2100);
  const flipping = flipPhase < 380 && hash(seed + cycle * 13, x + rowIndex * 79) % 3 !== 0;
  const ch = flipping
    ? FLIP_GLYPHS[hash(seed + Math.floor(timeMs / 46), charIndex + rowIndex * 101) % FLIP_GLYPHS.length]
    : text[charIndex];
  const statusColor = text.includes("DELAY") ? 5 : text.includes("BOARDING") || text.includes("FINAL") ? 9 : 2;
  return {
    ch,
    color: flipping ? 4 : rowIndex === 0 ? 0 : statusColor,
    inverse: flipping && wrap(x + Math.floor(timeMs / 90), 5) === 0,
  };
};
