import { serverComponent } from "../_server";
import type { MkPill as BrowserMkPill } from "../mk-pill";

export const MkPill: typeof BrowserMkPill = serverComponent({
  tagName: "mk-pill",
  attributes: {
    level: "level",
  },
  properties: [],
  events: [],
  displayName: "MkPill",
});
