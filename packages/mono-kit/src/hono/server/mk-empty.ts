import { serverComponent } from "../_server";
import type { MkEmpty as BrowserMkEmpty } from "../mk-empty";

export const MkEmpty: typeof BrowserMkEmpty = serverComponent({
  tagName: "mk-empty",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkEmpty",
});
