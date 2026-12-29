import { useState, type CSSProperties } from "react";

type StatePopulation = {
  code: string;
  name: string;
  population: number;
  column: number;
  row: number;
};

const STATES: StatePopulation[] = [
  { code: "WA", name: "Washington", population: 8_023_225, column: 0, row: 0 },
  { code: "OR", name: "Oregon", population: 4_266_309, column: 0, row: 1 },
  { code: "CA", name: "California", population: 39_190_157, column: 0, row: 2 },
  { code: "ID", name: "Idaho", population: 2_057_203, column: 1, row: 1 },
  { code: "NV", name: "Nevada", population: 3_291_983, column: 1, row: 2 },
  { code: "AZ", name: "Arizona", population: 7_641_705, column: 1, row: 3 },
  { code: "MT", name: "Montana", population: 1_149_584, column: 2, row: 0 },
  { code: "WY", name: "Wyoming", population: 589_138, column: 2, row: 1 },
  { code: "UT", name: "Utah", population: 3_565_806, column: 2, row: 2 },
  { code: "NM", name: "New Mexico", population: 2_113_038, column: 2, row: 3 },
  { code: "ND", name: "North Dakota", population: 801_444, column: 3, row: 0 },
  { code: "SD", name: "South Dakota", population: 941_493, column: 3, row: 1 },
  { code: "CO", name: "Colorado", population: 6_015_054, column: 3, row: 2 },
  { code: "TX", name: "Texas", population: 31_931_417, column: 3, row: 4 },
  { code: "MN", name: "Minnesota", population: 5_844_822, column: 4, row: 0 },
  { code: "NE", name: "Nebraska", population: 2_018_881, column: 4, row: 1 },
  { code: "KS", name: "Kansas", population: 2_979_590, column: 4, row: 2 },
  { code: "OK", name: "Oklahoma", population: 4_133_747, column: 4, row: 3 },
  { code: "WI", name: "Wisconsin", population: 5_977_333, column: 5, row: 0 },
  { code: "IA", name: "Iowa", population: 3_242_990, column: 5, row: 1 },
  { code: "MO", name: "Missouri", population: 6_278_680, column: 5, row: 2 },
  { code: "AR", name: "Arkansas", population: 3_124_088, column: 5, row: 3 },
  { code: "LA", name: "Louisiana", population: 4_606_282, column: 5, row: 4 },
  { code: "MI", name: "Michigan", population: 10_126_665, column: 6, row: 0 },
  { code: "IL", name: "Illinois", population: 12_662_091, column: 6, row: 1 },
  { code: "TN", name: "Tennessee", population: 7_357_735, column: 6, row: 3 },
  { code: "MS", name: "Mississippi", population: 2_948_251, column: 6, row: 4 },
  { code: "IN", name: "Indiana", population: 6_992_737, column: 7, row: 1 },
  { code: "KY", name: "Kentucky", population: 4_614_998, column: 7, row: 2 },
  { code: "AL", name: "Alabama", population: 5_214_862, column: 7, row: 4 },
  { code: "OH", name: "Ohio", population: 11_901_242, column: 8, row: 1 },
  { code: "WV", name: "West Virginia", population: 1_762_869, column: 8, row: 2 },
  { code: "GA", name: "Georgia", population: 11_355_196, column: 8, row: 4 },
  { code: "FL", name: "Florida", population: 23_663_798, column: 8, row: 5 },
  { code: "NY", name: "New York", population: 19_900_119, column: 9, row: 0 },
  { code: "PA", name: "Pennsylvania", population: 13_048_688, column: 9, row: 1 },
  { code: "VA", name: "Virginia", population: 8_889_959, column: 9, row: 2 },
  { code: "NC", name: "North Carolina", population: 11_290_301, column: 9, row: 3 },
  { code: "SC", name: "South Carolina", population: 5_636_904, column: 9, row: 4 },
  { code: "VT", name: "Vermont", population: 641_312, column: 10, row: 0 },
  { code: "NJ", name: "New Jersey", population: 9_543_179, column: 10, row: 1 },
  { code: "MD", name: "Maryland", population: 6_259_376, column: 10, row: 2 },
  { code: "DE", name: "Delaware", population: 1_069_295, column: 10, row: 3 },
  { code: "NH", name: "New Hampshire", population: 1_419_137, column: 11, row: 0 },
  { code: "MA", name: "Massachusetts", population: 7_140_516, column: 11, row: 1 },
  { code: "CT", name: "Connecticut", population: 3_686_500, column: 11, row: 2 },
  { code: "RI", name: "Rhode Island", population: 1_116_098, column: 12, row: 2 },
  { code: "ME", name: "Maine", population: 1_414_313, column: 13, row: 0 },
  { code: "AK", name: "Alaska", population: 734_384, column: 0, row: 6 },
  { code: "HI", name: "Hawaii", population: 1_429_505, column: 1, row: 7 },
];

const BANDS = [
  { label: "< 1M", ceiling: 1_000_000, color: "var(--pop-1)" },
  { label: "1–3M", ceiling: 3_000_000, color: "var(--pop-2)" },
  { label: "3–7M", ceiling: 7_000_000, color: "var(--pop-3)" },
  { label: "7–12M", ceiling: 12_000_000, color: "var(--pop-4)" },
  { label: "12M+", ceiling: Infinity, color: "var(--pop-5)" },
];

const GLYPHS = ["✦", "+", ":", "·", "/", "*", "0", "1", "#", "=" ];
const numberFormat = new Intl.NumberFormat("en-US");

function getBand(population: number) {
  return BANDS.findIndex((band) => population < band.ceiling);
}

function glyphPattern(code: string) {
  const seed = code.charCodeAt(0) * 31 + code.charCodeAt(1) * 17;
  return Array.from({ length: 13 }, (_, index) =>
    GLYPHS[(seed + index * 19 + index * index * 7) % GLYPHS.length]
  );
}

function compactPopulation(population: number) {
  return `${(population / 1_000_000).toFixed(1)}M`;
}

export function USPopulationMap() {
  const [selectedCode, setSelectedCode] = useState("CA");
  const selected = STATES.find((state) => state.code === selectedCode) ?? STATES[0];

  return (
    <section className="population-section" id="population-map" aria-labelledby="population-title">
      <div className="population-heading">
        <div>
          <p className="eyebrow"><span>DATA FIELD / 50 STATES</span> — JULY 2026 ESTIMATES</p>
          <h2 id="population-title">The people<br /><em>inside the grid.</em></h2>
        </div>
        <p className="population-intro">
          One tile per state. Tile color shows population. Glyphs are signal noise.
          Select a state to read the full estimate.
        </p>
      </div>

      <div className="population-instrument">
        <div className="population-instrument-bar">
          <span>USA / POPULATION TILE MAP</span>
          <span>PEP VINTAGE 2026 / 50 NODES</span>
        </div>
        <div className="population-map-scroll">
          <div className="population-map-grid" aria-label="Tiled map of the United States by state population">
            {STATES.map((state) => {
              const bandIndex = getBand(state.population);
              const tileStyle = {
                gridColumn: state.column + 1,
                gridRow: state.row + 1,
                "--population-tone": BANDS[bandIndex].color,
              } as CSSProperties;

              return (
                <button
                  type="button"
                  key={state.code}
                  className={`population-state${selectedCode === state.code ? " is-selected" : ""}`}
                  style={tileStyle}
                  onClick={() => setSelectedCode(state.code)}
                  aria-label={`${state.name}: ${numberFormat.format(state.population)} residents`}
                  aria-pressed={selectedCode === state.code}
                  title={`${state.name}: ${numberFormat.format(state.population)}`}
                >
                  <span className="population-state-glyphs" aria-hidden="true">
                    {glyphPattern(state.code).map((glyph, index) => <i key={index}>{glyph}</i>)}
                  </span>
                  <span className="population-state-code">{state.code}</span>
                  <span className="population-state-value">{compactPopulation(state.population)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="population-data-row">
          <div className="population-selected" aria-live="polite">
            <span className="population-selected-label">SELECTED STATE</span>
            <strong>{selected.name}</strong>
            <span>{numberFormat.format(selected.population)} residents</span>
          </div>
          <div className="population-legend" aria-label="Population color legend">
            <span className="population-selected-label">POPULATION / COLOR KEY</span>
            <div className="population-legend-items">
              {BANDS.map((item) => (
                <span className="population-legend-item" key={item.label}>
                  <i style={{ "--population-tone": item.color } as CSSProperties} />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="population-source">
          <span>STATE ESTIMATES / JUL 01 2026</span>
          <a href="https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html" target="_blank" rel="noreferrer">
            SOURCE: U.S. CENSUS BUREAU ↗
          </a>
        </div>
      </div>
    </section>
  );
}
