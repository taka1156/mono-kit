import { serverComponent } from "../_server";
import type { MkTextarea as BrowserMkTextarea } from "../mk-textarea";

export const MkTextarea: typeof BrowserMkTextarea = serverComponent({
  tagName: "mk-textarea",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkTextarea",
});
