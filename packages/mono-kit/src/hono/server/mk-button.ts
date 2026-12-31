import { serverComponent } from "../_server";
import type { MkButton as BrowserMkButton } from "../mk-button";

export const MkButton: typeof BrowserMkButton = serverComponent({
  tagName: "mk-button",
  attributes: {
    variant: "variant",
    size: "size",
    disabled: "disabled",
    loading: "loading",
    label: "label",
    expanded: "aria-expanded",
    haspopup: "aria-haspopup",
  },
  properties: [],
  events: [],
  displayName: "MkButton",
});
