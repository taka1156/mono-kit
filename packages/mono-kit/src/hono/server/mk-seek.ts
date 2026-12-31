import { serverComponent } from "../_server";
import type { MkSeek as BrowserMkSeek } from "../mk-seek";

export const MkSeek: typeof BrowserMkSeek = serverComponent({
  tagName: "mk-seek",
  attributes: {
    value: "value",
    min: "min",
    max: "max",
    label: "label",
  },
  properties: [],
  events: ["onInput", "onChange"],
  displayName: "MkSeek",
});
