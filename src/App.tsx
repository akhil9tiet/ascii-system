import { useEffect, useState } from "react";
import { GlyphCanvas } from "./components/GlyphCanvas";
import { SpatialGlyphStage } from "./components/SpatialGlyphStage";
import { useInView } from "./hooks/useInView";

type Variant = {
  id: string;
  code: string;
  technique: "wave" | "radar" | "fluidField" | "tracks" | "marquee" | "signalRipple";
  title: string;
  description: string;
  seed: number;
  cellPx: number;
  phase?: number;
  speed?: number;
};

const VARIANTS: Variant[] = [
  {
    id: "wave",
    code: "S01",
    technique: "wave",
    title: "Harmonic interference",
    description: "A radial wave breaks into a stepped block field.",
    seed: 104,
    cellPx: 18,
  },
  {
    id: "radar",
    code: "S02",
    technique: "radar",
    title: "Angular lidar sweep",
    description: "A rotating scan leaves a short phosphor trail.",
    seed: 219,
    cellPx: 18,
  },
  {
    id: "fluid",
    code: "S03",
    technique: "fluidField",
    title: "Multi octave turbulence",
    description: "Layered sine fields bend into a moving contour map.",
    seed: 337,
    cellPx: 18,
  },
  {
    id: "tracks",
    code: "S04",
    technique: "tracks",
    title: "Dual rail telemetry",
    description: "Two packet heads travel across linked signal rails.",
    seed: 412,
    cellPx: 18,
  },
  {
    id: "marquee",
    code: "S05",
    technique: "marquee",
    title: "Variable cost stream",
    description: "Weighted cells change the speed of each passing wake.",
    seed: 589,
    cellPx: 18,
  },
  {
    id: "ripple",
    code: "S06",
    technique: "signalRipple",
    title: "Morphing topology pulse",
    description: "One pulse cycles through five geometric wavefronts.",
    seed: 701,
    cellPx: 18,
  },
];

function HeroField() {
  const { ref, inView } = useInView<HTMLDivElement>(0.05);
  const [firstIndex, setFirstIndex] = useState(0);
  const [wiggling, setWiggling] = useState(false);

  useEffect(() => {
    if (!inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let shiftTimeout = 0;
    const interval = window.setInterval(() => {
      setWiggling(true);
      shiftTimeout = window.setTimeout(() => {
        setFirstIndex((current) => (current + 1) % VARIANTS.length);
        setWiggling(false);
      }, 520);
    }, 4600);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(shiftTimeout);
    };
  }, [inView]);

  const visibleVariants = Array.from({ length: 3 }, (_, offset) =>
    VARIANTS[(firstIndex + offset) % VARIANTS.length]
  );

  return (
    <div className="hero-field" ref={ref}>
      <div className="hero-field-head">
        <span>FIELD ARRAY / LIVE OUTPUT</span>
        <span className="field-live"><i /> 03 / 06 ACTIVE</span>
      </div>
      <div className={`hero-preview-grid${wiggling ? " is-wiggling" : ""}`}>
        {visibleVariants.map((variant, index) => (
          <article className="hero-preview-card" key={variant.id}>
            <div className="hero-preview-meta">
              <span>{variant.code}</span>
              <span>STREAM / 0{index + 1}</span>
            </div>
            <div className="hero-preview-canvas">
              <GlyphCanvas
                technique={variant.technique}
                seed={variant.seed}
                phase={variant.phase}
                speed={variant.speed ?? 0.85}
                cellPx={15}
                glitch={0.45}
                active={inView}
              />
            </div>
            <div className="hero-preview-foot">
              <strong>{variant.title}</strong>
              <span>{variant.technique}</span>
            </div>
          </article>
        ))}
      </div>
      <div className="hero-field-foot">
        <span>ROTATING SET  /  {String(firstIndex + 1).padStart(2, "0")}—06</span>
        <span>POINTER INPUT ENABLED</span>
      </div>
    </div>
  );
}

function EffectTerminalMenu() {
  return (
    <div className="effect-terminal">
      <div className="effect-terminal-bar">
        <span className="terminal-lights" aria-hidden="true"><i /><i /><i /></span>
        <span>TTY_01 / EFFECT ROUTER</span>
        <span>SELECT PROCESS ↴</span>
      </div>
      <div className="effect-terminal-body">
        <div className="terminal-prompt" aria-hidden="true">
          <p><span>guest@select</span>:~$ ls --effects</p>
          <p className="terminal-hint">CHOOSE A PROCESS TO OPEN ITS FULL SIGNAL</p>
        </div>
        <nav className="terminal-menu" aria-label="Choose an effect">
          {VARIANTS.map((variant, index) => (
            <a href={`#${variant.id}`} key={variant.id} className="terminal-menu-item">
              <span className="terminal-menu-index">0{index + 1}</span>
              <span className="terminal-menu-name">{variant.title}</span>
              <span className="terminal-menu-arrow">↘</span>
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="terminal-app" id="top">
      <header className="site-header">
        <a className="brand-link" href="#top" aria-label="Select field systems home">
          <span className="brand-wordmark">SELECT <b>26</b></span>
          <span className="brand-caption">FIELD<br />SYSTEMS</span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="#library"><span>01</span> FIELD LIBRARY</a>
          <a href="#about"><span>02</span> ABOUT</a>
        </nav>

        <div className="header-right">
          <span className="header-status"><i /> SYSTEM ONLINE</span>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <span className="theme-toggle-icon">{theme === "dark" ? "◐" : "◑"}</span>
            {theme.toUpperCase()}
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span>SELECT / 26</span> — PROCEDURAL GLYPH STUDIES</p>
            <h1 id="hero-title">Signals<br /><em>in motion.</em></h1>
            <p className="hero-description">
              A living terminal of procedural fields. Six small systems turn
              math into a surface you can touch.
            </p>
            <div className="hero-actions">
              <a className="primary-link" href="#library">EXPLORE THE FIELDS <span>↘</span></a>
              <span className="hero-note">NO INPUT IS THE SAME<br />AS THE LAST</span>
            </div>
          </div>

          <HeroField />

          <div className="hero-index" aria-hidden="true">
            <span>GLYPH ENGINE</span>
            <span>BUILD 006</span>
            <span>37°46′49″N</span>
          </div>
          <EffectTerminalMenu />
        </section>

        <div className="signal-ribbon" aria-label="Signal, shape, field, phase">
          <div className="signal-ribbon-track">
            {[0, 1, 2, 3].map((copy) => (
              <span key={copy} aria-hidden={copy > 0}>
                SIGNAL <b>ϟ</b> SHAPE <b>ϟ</b> FIELD <b>ϟ</b> PHASE <b>ϟ</b> MOTION <b>ϟ</b>
              </span>
            ))}
          </div>
        </div>

        <section className="library-section" id="library" aria-labelledby="library-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span>INDEX / 06</span> — LIVE PROCESSES</p>
              <h2 id="library-title">Field library<span>.</span></h2>
            </div>
            <p className="section-intro">
              Six render methods. One grid. Move through a field or click to
              send a pulse across it.
            </p>
          </div>

          <div className="field-list">
            {VARIANTS.map((variant, index) => (
              <SpatialGlyphStage
                key={variant.id}
                variant={variant}
                index={index}
                total={VARIANTS.length}
              />
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-mark" aria-hidden="true">ϟ</div>
          <div className="about-copy">
            <p className="eyebrow"><span>ABOUT / THE ENGINE</span></p>
            <h2>Small rules.<br /><em>Strange worlds.</em></h2>
            <p>
              Every mark is drawn from a deterministic field. Change the seed,
              change the phase, and the whole system takes a new shape.
            </p>
          </div>
          <div className="about-specs" aria-label="Engine details">
            <div><span>RENDER</span><strong>CANVAS / GLYPH</strong></div>
            <div><span>INPUT</span><strong>POINTER / CLICK</strong></div>
            <div><span>PROCESS</span><strong>6 LIVE FIELDS</strong></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a href="#top" className="footer-top">BACK TO TOP <span>↑</span></a>
        <span>SELECT FIELD SYSTEMS</span>
        <span>BUILT FROM SIGNAL</span>
        <span>© 2026</span>
      </footer>
    </div>
  );
}
