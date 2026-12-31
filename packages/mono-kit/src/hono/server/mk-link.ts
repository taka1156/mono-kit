import { serverComponent } from "../_server";
import type { MkLink as BrowserMkLink } from "../mk-link";

export const MkLink: typeof BrowserMkLink = serverComponent({
  tagName: "mk-link",
  attributes: {
    href: "href",
    target: "target",
    rel: "rel",
    label: "label",
  },
  properties: [],
  events: [],
  displayName: "MkLink",
});
