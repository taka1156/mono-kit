import { serverComponent } from "../_server";
import type { MkDialog as BrowserMkDialog } from "../mk-dialog";

export const MkDialog: typeof BrowserMkDialog = serverComponent({
  tagName: "mk-dialog",
  attributes: {
    open: "open",
    size: "size",
    placement: "placement",
    closeLabel: "close-label",
  },
  properties: [],
  events: ["onClose"],
  displayName: "MkDialog",
});
