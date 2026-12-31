import { serverComponent } from "../_server";
import type { MkAvatar as BrowserMkAvatar } from "../mk-avatar";

export const MkAvatar: typeof BrowserMkAvatar = serverComponent({
  tagName: "mk-avatar",
  attributes: {
    size: "size",
  },
  properties: [],
  events: [],
  displayName: "MkAvatar",
});
