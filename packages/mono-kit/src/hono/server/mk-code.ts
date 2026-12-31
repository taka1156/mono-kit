import { serverComponent } from "../_server";
import type { MkCode as BrowserMkCode } from "../mk-code";

export const MkCode: typeof BrowserMkCode = serverComponent({
  tagName: "mk-code",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkCode",
});
