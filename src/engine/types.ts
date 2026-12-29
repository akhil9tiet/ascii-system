export type TechniqueId =
  | "wave"
  | "radar"
  | "fluidField"
  | "tracks"
  | "marquee"
  | "signalRipple"
  | "checkSumRepair"
  | "mosaic"
  | "barChartWars"
  | "lineChartWars"
  | "signalHistograms"
  | "airportFlipBoards"
  | "arrowCleaners"
  | "carWipers"
  | "starlets"
  | "firecrackers"
  | "vintageDashboard";

export type Cell = {
  ch: string | null;
  color?: number;
  inverse?: boolean;
  alpha?: number;
  spanCols?: number;
  spanRows?: number;
};

export type Sample = {
  x: number;
  y: number;
  cols: number;
  rows: number;
  timeMs: number;
  phase: number;
  seed: number;
  words: string;
};

export type TechniqueFn = (sample: Sample) => Cell;

export type Variant = {
  id: string;
  code?: string;
  technique: TechniqueId;
  title: string;
  description?: string;
  seed: number;
  phase?: number;
  speed?: number;
  words?: string;
  cellPx?: number;
  glitch?: number;
};

export type BlockRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
