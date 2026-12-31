import { serverComponent } from "../_server";
import type {
  MkToast as BrowserMkToast,
  MkToastRegion as BrowserMkToastRegion,
} from "../mk-toast";

export const MkToastRegion: typeof BrowserMkToastRegion = serverComponent({
  tagName: "mk-toast-region",
  attributes: {
    placement: "placement",
  },
  properties: [],
  events: [],
  displayName: "MkToastRegion",
});

export const MkToast: typeof BrowserMkToast = serverComponent({
  tagName: "mk-toast",
  attributes: {
    tone: "tone",
    closeLabel: "close-label",
  },
  properties: [],
  events: ["onClose"],
  displayName: "MkToast",
});
