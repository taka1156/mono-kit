import { serverComponent } from "../_server";
import type { MkRadioGroup as BrowserMkRadioGroup } from "../mk-radio-group";

export const MkRadioGroup: typeof BrowserMkRadioGroup = serverComponent({
  tagName: "mk-radio-group",
  attributes: {
    direction: "direction",
  },
  properties: [],
  events: [],
  displayName: "MkRadioGroup",
});
