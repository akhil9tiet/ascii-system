import { fluidField } from "./techniques/fluidField";
import { marquee } from "./techniques/marquee";
import { radar } from "./techniques/radar";
import { signalRipple } from "./techniques/signalRipple";
import { tracks } from "./techniques/tracks";
import { wave } from "./techniques/wave";
import type { TechniqueFn, TechniqueId } from "./types";

export const techniques: Record<TechniqueId, TechniqueFn> = {
  wave,
  radar,
  fluidField,
  tracks,
  marquee,
  signalRipple,
};
