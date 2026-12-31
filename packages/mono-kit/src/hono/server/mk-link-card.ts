import { serverComponent } from "../_server";
import type { MkLinkCard as BrowserMkLinkCard } from "../mk-link-card";

export const MkLinkCard: typeof BrowserMkLinkCard = serverComponent({
  tagName: "mk-link-card",
  attributes: {
    layout: "layout",
    href: "href",
    cardType: "card-type",
    ogpOrigin: "ogp-origin",
  },
  properties: [],
  events: [],
  displayName: "MkLinkCard",
});
