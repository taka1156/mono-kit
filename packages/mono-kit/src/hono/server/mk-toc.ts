import { serverComponent } from "../_server";
import type { MkToc as BrowserMkToc } from "../mk-toc";

export const MkToc: typeof BrowserMkToc = serverComponent({
  tagName: "mk-toc",
  attributes: {
    label: "label",
    offset: "offset",
  },
  properties: [],
  events: ["onChange"],
  displayName: "MkToc",
});
