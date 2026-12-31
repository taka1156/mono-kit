import { serverComponent } from "../_server";
import type { MkAppBar as BrowserMkAppBar } from "../mk-app-bar";

export const MkAppBar: typeof BrowserMkAppBar = serverComponent({
  tagName: "mk-app-bar",
  attributes: {
    collapse: "collapse",
    sticky: "sticky",
  },
  properties: [],
  events: [],
  displayName: "MkAppBar",
});
