import { serverComponent } from "../_server";
import type { MkAccordion as BrowserMkAccordion } from "../mk-accordion";

export const MkAccordion: typeof BrowserMkAccordion = serverComponent({
  tagName: "mk-accordion",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkAccordion",
});
