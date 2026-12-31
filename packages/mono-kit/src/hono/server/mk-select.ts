import { serverComponent } from "../_server";
import type { MkSelect as BrowserMkSelect } from "../mk-select";

export const MkSelect: typeof BrowserMkSelect = serverComponent({
  tagName: "mk-select",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkSelect",
});
