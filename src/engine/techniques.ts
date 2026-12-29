import { fluidField } from "./techniques/fluidField";
import { airportFlipBoards } from "./techniques/airportFlipBoards";
import { arrowCleaners } from "./techniques/arrowCleaners";
import { barChartWars } from "./techniques/barChartWars";
import { carWipers } from "./techniques/carWipers";
import { checkSumRepair } from "./techniques/checkSumRepair";
import { firecrackers } from "./techniques/firecrackers";
import { lineChartWars } from "./techniques/lineChartWars";
import { marquee } from "./techniques/marquee";
import { mosaic } from "./techniques/mosaic";
import { radar } from "./techniques/radar";
import { signalRipple } from "./techniques/signalRipple";
import { signalHistograms } from "./techniques/signalHistograms";
import { starlets } from "./techniques/starlets";
import { tracks } from "./techniques/tracks";
import { vintageDashboard } from "./techniques/vintageDashboard";
import { wave } from "./techniques/wave";
import type { TechniqueFn, TechniqueId } from "./types";

export const techniques: Record<TechniqueId, TechniqueFn> = {
  wave,
  radar,
  fluidField,
  tracks,
  marquee,
  signalRipple,
  checkSumRepair,
  mosaic,
  barChartWars,
  lineChartWars,
  signalHistograms,
  airportFlipBoards,
  arrowCleaners,
  carWipers,
  starlets,
  firecrackers,
  vintageDashboard,
};
