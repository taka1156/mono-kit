import { serverComponent } from "../_server";
import type { MkCheckbox as BrowserMkCheckbox } from "../mk-checkbox";

export const MkCheckbox: typeof BrowserMkCheckbox = serverComponent({
  tagName: "mk-checkbox",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkCheckbox",
});
