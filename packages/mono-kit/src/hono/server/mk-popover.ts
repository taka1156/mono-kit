import { serverComponent } from "../_server";
import type { MkPopover as BrowserMkPopover } from "../mk-popover";

export const MkPopover: typeof BrowserMkPopover = serverComponent({
  tagName: "mk-popover",
  attributes: {
    open: "open",
    placement: "placement",
  },
  properties: [],
  events: ["onToggle"],
  displayName: "MkPopover",
});
