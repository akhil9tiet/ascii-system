import { useState } from "react";
import { GlyphCanvas } from "./GlyphCanvas";
import { useInView } from "../hooks/useInView";
import type { Variant } from "../engine/types";

export function GlyphSection({
  variant,
  index = 0,
  total = 1,
}: {
  variant: Variant;
  index?: number;
  total?: number;
}) {
  const { ref, inView } = useInView<HTMLElement>(0.2);
  const [seedOffset, setSeedOffset] = useState(0);
  const [speedMul, setSpeedMul] = useState(1);
  const [paused, setPaused] = useState(false);

  const indexCode =
    variant.code ?? `S${String(index + 1).padStart(2, "0")}`;

  return (
    <section
      ref={ref}
      id={variant.id}
      className="slide"
      data-bs2-paused={paused || !inView ? "" : undefined}
    >
      <header className="slide-meta">
        <div className="slide-title-group">
          <span className="slide-code">{indexCode}</span>
          <span className="kicker">{variant.technique}</span>
          <h2>{variant.title}</h2>
          {variant.description ? (
            <p className="slide-desc">{variant.description}</p>
          ) : null}
        </div>
        <div className="slide-controls">
          <button
            type="button"
            className="chip-btn"
            onClick={() => setSeedOffset((s) => s + 17)}
            title="Reroll seed"
          >
            SEED:{variant.seed + seedOffset}
          </button>
          <button
            type="button"
            className="chip-btn"
            onClick={() =>
              setSpeedMul((v) => (v === 1 ? 1.6 : v === 1.6 ? 0.5 : 1))
            }
            title="Cycle speed"
          >
            {speedMul}×
          </button>
          <button
            type="button"
            className="chip-btn"
            data-active={paused ? "true" : undefined}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "▶ PLAY" : "❚❚ PAUSE"}
          </button>
          <span className="slide-counter">
            {String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
          </span>
        </div>
      </header>
      <div className="canvas-frame">
        <GlyphCanvas
          technique={variant.technique}
          seed={variant.seed + seedOffset}
          phase={variant.phase}
          speed={(variant.speed ?? 1) * speedMul}
          words={variant.words}
          cellPx={variant.cellPx ?? 20}
          glitch={variant.glitch ?? 0.35}
          active={inView && !paused}
        />
      </div>
    </section>
  );
}
