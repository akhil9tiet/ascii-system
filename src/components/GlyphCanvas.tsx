import { useCallback, useEffect, useRef } from "react";
import { techniques } from "../engine/techniques";
import {
  getBlockRects,
  hash,
  hashFloat,
  SUPABASE_BOLT,
  wrap,
} from "../engine/math";
import type { TechniqueId } from "../engine/types";
import { useAnimationFrame } from "../hooks/useAnimationFrame";
import { getCellMetrics, useGridSize } from "../hooks/useGridSize";

const DARK_PALETTE = {
  bg: "#0b0e0d",
  rows: [
    "#3ecf8e",
    "#00bd58",
    "#95e6b8",
    "#e1fcd7",
    "#ffffff",
    "#ff4258",
    "#e11d3e",
    "#b01230",
    "#ff8da0",
    "#ffc66d",
    "#f59d52",
    "#ffe4a3",
  ],
};

const LIGHT_PALETTE = {
  bg: "#f8f3ef",
  rows: [
    "#3ecf8e",
    "#00a154",
    "#509673",
    "#538162",
    "#001a10",
    "#d92343",
    "#b20f30",
    "#851029",
    "#eb667b",
    "#ad641f",
    "#d7802c",
    "#916422",
  ],
};

const GLITCH_CHARS = [
  "0",
  "1",
  "A",
  "I",
  "+",
  "×",
  ":",
  "/",
  "\\",
  "|",
  "─",
  "◆",
  "#",
  "%",
  SUPABASE_BOLT,
];

type Ripple = {
  x: number;
  y: number;
  birthMs: number;
};

type Props = {
  technique: TechniqueId;
  seed: number;
  phase?: number;
  speed?: number;
  words?: string;
  cellPx?: number;
  glitch?: number;
  active?: boolean;
};

function resolvePalette() {
  const theme = document.documentElement.dataset.theme;
  return theme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
}

export function GlyphCanvas({
  technique,
  seed,
  phase = 0,
  speed = 1,
  words = "SELECT,PUSH,PULL,MERGE",
  cellPx = 18,
  glitch = 0.35,
  active = true,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { cols, rows } = useGridSize(wrapRef, cellPx);
  const fn = techniques[technique];
  const t0 = useRef<number | null>(null);
  const spriteCache = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const pointerRef = useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    const cache = spriteCache.current;
    document.fonts?.ready.then(() => {
      cache.clear();
    });
  }, []);

  const getGlyphSprite = useCallback(
    (
      ch: string,
      fill: string,
      cw: number,
      chHeight: number,
      fontPx: number,
      dpr: number,
      spanCols: number,
      spanRows: number
    ) => {
      const w = cw * spanCols;
      const h = chHeight * spanRows;
      const key = `${ch}|${fill}|${w.toFixed(1)}|${h.toFixed(1)}|${fontPx}|${dpr}`;
      let sprite = spriteCache.current.get(key);
      if (sprite) return sprite;

      if (spriteCache.current.size > 6000) {
        spriteCache.current.clear();
      }

      sprite = document.createElement("canvas");
      sprite.width = Math.max(1, Math.ceil(w * dpr));
      sprite.height = Math.max(1, Math.ceil(h * dpr));
      const sctx = sprite.getContext("2d");
      if (!sctx) return sprite;

      sctx.scale(dpr * spanCols, dpr * spanRows);
      sctx.imageSmoothingEnabled = false;

      const blockRects = getBlockRects(ch);
      if (blockRects) {
        sctx.fillStyle = fill;
        for (const r of blockRects) {
          sctx.fillRect(
            r.x * cw,
            r.y * chHeight,
            r.width * cw + 0.35,
            r.height * chHeight + 0.35
          );
        }
      } else {
        sctx.font = `400 ${fontPx}px "DepartureMono", ui-monospace, monospace`;
        sctx.textAlign = "center";
        sctx.textBaseline = "alphabetic";
        sctx.fillStyle = fill;
        sctx.save();
        sctx.translate(cw / 2, chHeight / 2);
        sctx.scale(0.92, 0.92);
        sctx.fillText(ch, 0, 0.35 * fontPx);
        sctx.restore();
      }

      spriteCache.current.set(key, sprite);
      return sprite;
    },
    []
  );

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      const wrapEl = wrapRef.current;
      if (!canvas || !wrapEl) return;
      if (t0.current == null) t0.current = now;
      const elapsedMs = now - t0.current;
      const timeMs = elapsedMs * speed;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = wrapEl.clientWidth;
      const h = wrapEl.clientHeight;
      if (w <= 0 || h <= 0) return;

      if (
        canvas.width !== Math.floor(w * dpr) ||
        canvas.height !== Math.floor(h * dpr)
      ) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      const palette = resolvePalette();
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, w, h);

      const { fontPx } = getCellMetrics(cellPx);
      const cw = w / cols;
      const ch = h / rows;

      // Clean expired click ripples
      ripplesRef.current = ripplesRef.current.filter(
        (r) => elapsedMs - r.birthMs < 1100
      );

      // Periodic row glitch burst (stutter + blackout wake like select.supabase.com)
      const glitchTick = Math.floor(elapsedMs / 72);
      const burstEpoch = Math.floor(elapsedMs / 2400);
      const burstPhase = (elapsedMs % 2400) / 2400;
      const burstActive =
        glitch > 0 &&
        burstPhase > 0.14 &&
        burstPhase < 0.32 &&
        hash(seed, burstEpoch + 901) % 3 !== 0;
      const burstRow = hash(seed + burstEpoch * 31, 919) % rows;
      const burstStart = hash(seed + burstEpoch * 17, 929) % Math.max(1, cols - 6);
      const burstLen = Math.min(
        cols - burstStart,
        4 + (hash(seed + burstEpoch * 23, 937) % 10)
      );

      const mx = pointerRef.current.x;
      const my = pointerRef.current.y;

      for (let y = 0; y < rows; y++) {
        // Subtle horizontal scanline tear during active glitch micro-frames
        const rowTear =
          glitch > 0 &&
          burstActive &&
          Math.abs(y - burstRow) <= 1 &&
          glitchTick % 2 === 0
            ? (hash(seed + glitchTick, y + 701) % 3) - 1
            : 0;

        for (let x = 0; x < cols; x++) {
          const sampleX = wrap(x + rowTear, cols);
          const cell = fn({
            x: sampleX,
            y,
            cols,
            rows,
            timeMs,
            phase,
            seed,
            words,
          });

          const px = x * cw;
          const py = y * ch;
          const centerX = px + cw / 2;
          const centerY = py + ch / 2;

          let chGlyph = cell.ch;
          let colorIdx = cell.color ?? 0;
          let inverse = Boolean(cell.inverse);
          let alpha = cell.alpha ?? 1;
          const spanCols = cell.spanCols ?? 1;
          const spanRows = cell.spanRows ?? 1;

          // Blackout glitch bar overlay
          if (
            burstActive &&
            spanCols === 1 &&
            y === burstRow &&
            x >= burstStart &&
            x < burstStart + burstLen
          ) {
            const gIdx =
              hash(seed + glitchTick * 19, x * 37 + y * 13) %
              GLITCH_CHARS.length;
            const showText =
              hashFloat(seed + glitchTick * 29, x * 11 + y * 7) < 0.62;
            chGlyph = showText ? GLITCH_CHARS[gIdx] : " ";
            colorIdx = hash(seed, burstEpoch + 947) % palette.rows.length;
            inverse = true;
            alpha = 0.96;
          }

          // Pointer hover & click shockwave glitch field
          if (spanCols === 1) {
            const pointerDist = Math.hypot(centerX - mx, centerY - my);
            let rippleBoost = 0;
            for (const rip of ripplesRef.current) {
              const rProgress = (elapsedMs - rip.birthMs) / 1100;
              const rRadius = rProgress * Math.max(w, h) * 0.45;
              const d = Math.abs(
                Math.hypot(centerX - rip.x, centerY - rip.y) - rRadius
              );
              if (d < 28) {
                rippleBoost = Math.max(
                  rippleBoost,
                  (1 - d / 28) * (1 - rProgress)
                );
              }
            }

            if (pointerDist < 84 || rippleBoost > 0.15) {
              const strength = Math.max(
                rippleBoost,
                pointerDist < 84 ? (1 - pointerDist / 84) * 0.85 : 0
              );
              if (
                hashFloat(seed + glitchTick * 43, x * 73 + y * 41) <
                strength * 0.72
              ) {
                const gIdx =
                  hash(seed + glitchTick * 53, x * 19 + y * 89) %
                  GLITCH_CHARS.length;
                chGlyph = GLITCH_CHARS[gIdx];
                inverse = strength > 0.48 ? !inverse : inverse;
                colorIdx = wrap(colorIdx + Math.floor(strength * 3), 5);
                alpha = Math.max(alpha, 0.92);
              }
            }
          }

          if (!chGlyph) continue;

          const fillHex =
            palette.rows[wrap(colorIdx, palette.rows.length)] ??
            palette.rows[0];
          const rw = cw * spanCols;
          const rh = ch * spanRows;

          ctx.globalAlpha = alpha;
          if (inverse) {
            ctx.fillStyle = fillHex;
            ctx.fillRect(px, py, rw + 0.4, rh + 0.4);
            if (chGlyph !== " ") {
              const sprite = getGlyphSprite(
                chGlyph,
                palette.bg,
                cw,
                ch,
                fontPx,
                dpr,
                spanCols,
                spanRows
              );
              ctx.drawImage(sprite, px, py, rw, rh);
            }
          } else {
            const sprite = getGlyphSprite(
              chGlyph,
              fillHex,
              cw,
              ch,
              fontPx,
              dpr,
              spanCols,
              spanRows
            );
            ctx.drawImage(sprite, px, py, rw, rh);
          }
        }
      }
      ctx.globalAlpha = 1;
    },
    [
      fn,
      cols,
      rows,
      cellPx,
      phase,
      seed,
      speed,
      words,
      glitch,
      technique,
      getGlyphSprite,
    ]
  );

  useAnimationFrame(active, draw);

  return (
    <div
      ref={wrapRef}
      className="glyph-canvas loop-glyph-canvas"
      role="img"
      aria-label={`${technique} glyph field. Move the pointer to distort it. Click to send a pulse.`}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
      }}
      onPointerLeave={() => {
        pointerRef.current.x = -9999;
        pointerRef.current.y = -9999;
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const now = performance.now() - (t0.current ?? performance.now());
        ripplesRef.current.push(
          {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            birthMs: now,
          },
          {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            birthMs: now + 90,
          }
        );
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
