import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { GlyphCanvas } from "./GlyphCanvas.tsx";
import { useInView } from "../hooks/useInView.ts";
import type { Variant } from "../engine/types.ts";
// @ts-expect-error CSS imports are resolved by the bundler.
import "../styles/spatial.css";

gsap.registerPlugin(ScrollTrigger);

export function SpatialGlyphStage({
  variant,
  index = 0,
  total = 1,
}: {
  variant: Variant;
  index?: number;
  total?: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { ref: inViewRef, inView } = useInView<HTMLDivElement>(0.15);

  const [seedOffset, setSeedOffset] = useState(0);
  const [speedMul, setSpeedMul] = useState(1);
  const [paused, setPaused] = useState(false);
  const [scrollPhase, setScrollPhase] = useState(variant.phase ?? 0);

  // Interactive 3D Pointer Tilt via Framer Motion Springs
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 180,
    damping: 24,
  });
  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 180,
    damping: 24,
  });

  // GSAP 3D Scroll Entrance, Depth Parallax & Phase Scrubbing
  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;

    const ctx = gsap.context(() => {
      // 3D Entry -> Flat Focus -> 3D Recede
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
          onUpdate: (self) => {
            // Feed scroll progress directly into the math engine's phase
            setScrollPhase((variant.phase ?? 0) + self.progress * Math.PI * 4);
          },
        },
      });

      tl.fromTo(
        frame,
        {
          rotateX: 24,
          z: -220,
          scale: 0.88,
          opacity: 0.35,
        },
        {
          rotateX: 0,
          z: 0,
          scale: 1,
          opacity: 1,
          ease: "power2.out",
          duration: 0.45,
        }
      ).to(frame, {
        rotateX: -18,
        z: -160,
        scale: 0.92,
        opacity: 0.4,
        ease: "power2.in",
        duration: 0.55,
      });
    }, section);

    return () => ctx.revert();
  }, [variant.phase]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const indexCode = variant.code ?? `S${String(index + 1).padStart(2, "0")}`;

  return (
    <section
      ref={sectionRef}
      id={variant.id}
      className="spatial-slide"
      data-bs2-paused={paused || !inView ? "" : undefined}
    >
      <div ref={inViewRef} className="spatial-perspective-wrapper">
        {/* Framer Motion 3D Interactive Card */}
        <motion.div
          ref={frameRef}
          className="spatial-card-3d"
          style={{
            rotateX: smoothRotateX,
            rotateY: smoothRotateY,
            transformStyle: "preserve-3d",
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {/* Floating Z-Layer Header (pops forward in 3D space) */}
          <header
            className="slide-meta spatial-meta-layer"
            style={{ transform: "translateZ(42px)" }}
          >
            <div className="slide-title-group">
              <div className="badge-row">
                <span className="slide-code">{indexCode}</span>
                <span className="kicker">{variant.technique}</span>
              </div>
              <h2>{variant.title}</h2>
              {variant.description && (
                <p className="slide-desc">{variant.description}</p>
              )}
            </div>

            <div className="slide-controls">
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                className="chip-btn"
                onClick={() => setSeedOffset((s) => s + 17)}
              >
                SEED:{variant.seed + seedOffset}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                className="chip-btn"
                onClick={() =>
                  setSpeedMul((v) => (v === 1 ? 1.6 : v === 1.6 ? 0.5 : 1))
                }
              >
                {speedMul}×
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                className="chip-btn"
                data-active={paused ? "true" : undefined}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? "▶ PLAY" : "❚❚ PAUSE"}
              </motion.button>
              <span className="slide-counter">
                {String(index + 1).padStart(2, "0")}/
                {String(total).padStart(2, "0")}
              </span>
            </div>
          </header>

          {/* Base 3D Canvas Plane */}
          <div className="canvas-frame spatial-canvas-plane">
            <GlyphCanvas
              technique={variant.technique}
              seed={variant.seed + seedOffset}
              phase={scrollPhase}
              speed={(variant.speed ?? 1) * speedMul}
              words={variant.words}
              cellPx={variant.cellPx ?? 18}
              glitch={variant.glitch ?? 0.35}
              active={inView && !paused}
            />
          </div>

          {/* Floating Z-Layer Corner Reticles for Depth */}
          <div
            className="spatial-reticle top-left"
            style={{ transform: "translateZ(64px)" }}
          >
            + PHASE: {scrollPhase.toFixed(2)}rad
          </div>
          <div
            className="spatial-reticle bottom-right"
            style={{ transform: "translateZ(64px)" }}
          >
            CLICK MATRIX FOR SHOCKWAVE ↗
          </div>
        </motion.div>
      </div>
    </section>
  );
}
