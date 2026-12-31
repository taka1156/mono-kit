import { serverComponent } from "../_server";
import type { MkSwitch as BrowserMkSwitch } from "../mk-switch";

export const MkSwitch: typeof BrowserMkSwitch = serverComponent({
  tagName: "mk-switch",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkSwitch",
});
