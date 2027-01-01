import { serverComponent } from "../_server";
import type { MkNav as BrowserMkNav } from "../mk-nav";

export const MkNav: typeof BrowserMkNav = serverComponent({
  tagName: "mk-nav",
  attributes: {
    direction: "direction",
    variant: "variant",
    frame: "frame",
  },
  properties: [],
  events: [],
  displayName: "MkNav",
});
