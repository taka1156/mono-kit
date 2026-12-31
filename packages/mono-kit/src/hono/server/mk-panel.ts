import { serverComponent } from "../_server";
import type { MkPanel as BrowserMkPanel } from "../mk-panel";

export const MkPanel: typeof BrowserMkPanel = serverComponent({
  tagName: "mk-panel",
  attributes: {
    variant: "variant",
  },
  properties: [],
  events: [],
  displayName: "MkPanel",
});
