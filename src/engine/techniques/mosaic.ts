import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const TILES = ["█", "▄", "▀", "▌", "▐", "◆", "■"];

export const mosaic: TechniqueFn = ({ x, y, cols, timeMs, seed }) => {
  const tileX = Math.floor(x / 3);
  const tileY = Math.floor(y / 2);
  const tileId = tileX + tileY * Math.ceil(cols / 3);
  const cycle = Math.floor(timeMs / 620);
  const local = wrap(timeMs, 620) / 620;
  const value = hash(seed + cycle, tileId + 241);
  const distance = Math.abs(tileX / Math.max(1, cols / 3) - local);
  const lit = value % 11 < 7 || distance < 0.11;

  if (!lit) return { ch: (value % 7 === 0) ? "·" : null, color: 3 };
  return {
    ch: TILES[(value + cycle) % TILES.length],
    color: (value + Math.floor(timeMs / 950)) % 5,
    inverse: distance < 0.055 && (tileX + tileY) % 2 === 0,
  };
};
