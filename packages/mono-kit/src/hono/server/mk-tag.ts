import { serverComponent } from "../_server";
import type { MkTag as BrowserMkTag } from "../mk-tag";

export const MkTag: typeof BrowserMkTag = serverComponent({
  tagName: "mk-tag",
  attributes: {
    selected: "selected",
  },
  properties: [],
  events: [],
  displayName: "MkTag",
});
