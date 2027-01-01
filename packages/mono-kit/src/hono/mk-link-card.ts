import "../entries/mk-link-card";
import type { MkLinkCardElement } from "../entries/mk-link-card";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkLinkCardProps = MkProps<
  MkLinkCardElement,
  "layout" | "href" | "cardType" | "ogpOrigin"
> & {
  layout?: "row" | "vert" | "auto";
  href?: string;
  cardType?: string;
  ogpOrigin?: string;
};

export const MkLinkCard = domComponent<MkLinkCardProps>({
  tagName: "mk-link-card",
  attributes: {
    layout: "layout",
    href: "href",
    cardType: "card-type",
    ogpOrigin: "ogp-origin",
  },
  properties: [],
  events: {},
  displayName: "MkLinkCard",
});
