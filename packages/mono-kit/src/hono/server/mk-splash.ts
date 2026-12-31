import { serverComponent } from "../_server";
import type { MkSplash as BrowserMkSplash } from "../mk-splash";

export const MkSplash: typeof BrowserMkSplash = serverComponent({
  tagName: "mk-splash",
  attributes: {
    open: "open",
  },
  properties: [],
  events: ["onClose"],
  displayName: "MkSplash",
});
