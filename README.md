# ASCII Field Systems

A retro terminal interface for procedural glyph art. The hero runs three effects at a time and shifts to the next set. The terminal menu jumps to each effect or to the population map.

## Run the demo

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. It is usually `http://localhost:5173`.

## Explore

- The hero cycles through three live previews. Move the pointer over a field to distort it.
- Use the `TTY_01 / EFFECT ROUTER` menu to jump to an effect.
- Each effect section has seed, speed, and pause controls. Click a canvas to send a pulse.
- Switch between dark and light themes in the header.
- Open **U.S. population map** in the terminal menu. Select any state to see its full population estimate. The map includes Alaska and Hawaii.

## Effects

1. Wave / harmonic interference
2. Angular lidar sweep
3. Multi octave turbulence
4. Dual rail telemetry
5. Variable cost stream
6. Morphing topology pulse
7. Checksum repair
8. Mosaic signal
9. Bar chart wars
10. Line chart wars
11. Signal histograms
12. Airport flip board
13. Arrow cleaners
14. Car wipers
15. Starlets
16. Firecrackers
17. Vintage dashboard

The chart wars effects mark each crossing with a red bleed trail. The population map uses five color bands. Glyphs inside each tile are decorative; tile color encodes the population range.

## Population data

State values are U.S. Census Bureau Vintage 2026 resident population estimates for July 1, 2026. The map shows each state's rounded value in the tile and its full estimate when selected.

Source: [Census Bureau state population estimates](https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html).

## Commands

```powershell
npm run dev       # start the local demo
npm run build     # type-check and create a production build
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

## Project layout

- `src/App.tsx` — page, effect list, rotating hero, and terminal navigation
- `src/components/GlyphCanvas.tsx` — animated canvas renderer and pointer interactions
- `src/components/SpatialGlyphStage.tsx` — effect section controls and scroll-linked phase
- `src/components/USPopulationMap.tsx` — selectable state tile map and legend
- `src/engine/techniques/` — individual procedural effect functions
- `src/styles/spatial.css` — terminal layout, themes, and responsive styles
