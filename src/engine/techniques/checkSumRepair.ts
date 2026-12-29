import type { TechniqueFn } from "../types";
import { hash, wrap } from "../math";

const HEX = "0123456789ABCDEF";

export const checkSumRepair: TechniqueFn = ({ x, y, cols, rows, timeMs, seed }) => {
  const cycleMs = 4200;
  const cycle = Math.floor(timeMs / cycleMs);
  const localMs = wrap(timeMs, cycleMs);
  const repairRow = 1 + (hash(seed, cycle + 911) % Math.max(1, rows - 2));
  const repairX = hash(seed + cycle, repairRow + 131) % cols;
  const repairHead = Math.min(cols - 1, Math.floor((localMs / 2100) * cols));

  if (y === 0) {
    const header = "CRC / MEMORY REPAIR / PASS 01";
    return x < header.length ? { ch: header[x], color: 2 } : { ch: null };
  }
  if (y === rows - 1) {
    const checksum = hash(seed + cycle, repairRow + cols).toString(16).toUpperCase();
    const label = `Σ ${checksum.padStart(8, "0")}`;
    return x < label.length ? { ch: label[x], color: 1 } : { ch: null };
  }

  const value = HEX[hash(seed + y * 17, x + cycle * 31) % HEX.length];
  if (y === repairRow && x === repairX && repairHead < repairX) {
    return { ch: "×", color: 5 + (hash(seed, cycle + x) % 4), inverse: true };
  }
  if (y === repairRow && x === repairX && repairHead >= repairX) {
    return { ch: "✓", color: 1, inverse: true };
  }
  if (y === repairRow && x === repairHead) return { ch: "█", color: 3, inverse: true };
  if (x % 8 === 0) return { ch: "│", color: 3 };
  return {
    ch: value,
    color: y === repairRow && x < repairHead ? 1 : 2,
    inverse: y === repairRow && x < repairHead && (x + cycle) % 9 === 0,
  };
};
