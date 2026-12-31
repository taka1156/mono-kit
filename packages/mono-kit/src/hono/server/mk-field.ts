import { serverComponent } from "../_server";
import type { MkField as BrowserMkField } from "../mk-field";

export const MkField: typeof BrowserMkField = serverComponent({
  tagName: "mk-field",
  attributes: {
    required: "required",
  },
  properties: [],
  events: [],
  displayName: "MkField",
});
