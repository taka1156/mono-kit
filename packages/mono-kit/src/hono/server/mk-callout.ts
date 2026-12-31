import { serverComponent } from "../_server";
import type { MkCallout as BrowserMkCallout } from "../mk-callout";

export const MkCallout: typeof BrowserMkCallout = serverComponent({
  tagName: "mk-callout",
  attributes: {
    kind: "kind",
  },
  properties: [],
  events: [],
  displayName: "MkCallout",
});
