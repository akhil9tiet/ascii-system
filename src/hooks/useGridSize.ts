import { useEffect, useState, type RefObject } from "react";

export function getCellMetrics(cellPx: number) {
  const fontPx = Math.max(10, Math.round(cellPx));
  const cellW = Math.max(7, Math.round(fontPx * (22 / 34)));
  const cellH = Math.max(10, Math.round(fontPx * (40 / 34)));
  return { cellW, cellH, fontPx };
}

export function useGridSize(el: RefObject<HTMLElement | null>, cellPx: number) {
  const [grid, setGrid] = useState({ cols: 56, rows: 22 });

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const { cellW, cellH } = getCellMetrics(cellPx);
    const update = (width: number, height: number) => {
      setGrid({
        cols: Math.max(12, Math.floor(width / cellW)),
        rows: Math.max(6, Math.floor(height / cellH)),
      });
    };
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) update(rect.width, rect.height);

    const observer = new ResizeObserver(([entry]) => {
      update(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [el, cellPx]);

  return grid;
}
