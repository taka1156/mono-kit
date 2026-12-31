import { serverComponent } from "../_server";
import type { MkText as BrowserMkText } from "../mk-text";

export const MkText: typeof BrowserMkText = serverComponent({
  tagName: "mk-text",
  attributes: {
    tone: "tone",
  },
  properties: [],
  events: [],
  displayName: "MkText",
});
