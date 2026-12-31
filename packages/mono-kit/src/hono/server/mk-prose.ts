import { serverComponent } from "../_server";
import type { MkProse as BrowserMkProse } from "../mk-prose";

export const MkProse: typeof BrowserMkProse = serverComponent({
  tagName: "mk-prose",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkProse",
});
