import "../entries/mk-feed";
import type { MkFeedElement, MkFeedItemElement } from "../entries/mk-feed";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkFeedProps = MkProps<MkFeedElement>;

type MkFeedItemProps = MkProps<MkFeedItemElement, "href"> & {
  href?: string;
};

export const MkFeed = domComponent<MkFeedProps>({
  tagName: "mk-feed",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkFeed",
});

export const MkFeedItem = domComponent<MkFeedItemProps>({
  tagName: "mk-feed-item",
  attributes: {
    href: "href",
  },
  properties: [],
  events: {},
  displayName: "MkFeedItem",
});
