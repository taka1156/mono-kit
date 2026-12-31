import { serverComponent } from "../_server";
import type { MkMenuButton as BrowserMkMenuButton } from "../mk-menu-button";

export const MkMenuButton: typeof BrowserMkMenuButton = serverComponent({
  tagName: "mk-menu-button",
  attributes: {
    expanded: "expanded",
    label: "label",
  },
  properties: [],
  events: [],
  displayName: "MkMenuButton",
});
