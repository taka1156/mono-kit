import { serverComponent } from "../_server";
import type { MkHeading as BrowserMkHeading } from "../mk-heading";

export const MkHeading: typeof BrowserMkHeading = serverComponent({
  tagName: "mk-heading",
  attributes: {
    variant: "variant",
  },
  properties: [],
  events: [],
  displayName: "MkHeading",
});
