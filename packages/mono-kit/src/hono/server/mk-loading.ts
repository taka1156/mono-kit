import { serverComponent } from "../_server";
import type { MkLoading as BrowserMkLoading } from "../mk-loading";

export const MkLoading: typeof BrowserMkLoading = serverComponent({
  tagName: "mk-loading",
  attributes: {
    kind: "kind",
    size: "size",
    label: "label",
  },
  properties: [],
  events: [],
  displayName: "MkLoading",
});
