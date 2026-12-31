import { serverComponent } from "../_server";
import type { MkInput as BrowserMkInput } from "../mk-input";

export const MkInput: typeof BrowserMkInput = serverComponent({
  tagName: "mk-input",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkInput",
});
