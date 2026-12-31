import { serverComponent } from "../_server";
import type { MkRadio as BrowserMkRadio } from "../mk-radio";

export const MkRadio: typeof BrowserMkRadio = serverComponent({
  tagName: "mk-radio",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkRadio",
});
