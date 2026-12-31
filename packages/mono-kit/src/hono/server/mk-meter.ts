import { serverComponent } from "../_server";
import type { MkMeter as BrowserMkMeter } from "../mk-meter";

export const MkMeter: typeof BrowserMkMeter = serverComponent({
  tagName: "mk-meter",
  attributes: {
    value: "value",
    max: "max",
    unit: "unit",
    tone: "tone",
  },
  properties: [],
  events: [],
  displayName: "MkMeter",
});
