import "../entries/mk-feed";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkFeedProps = MkProps;

type MkFeedItemProps = MkProps & {
  href?: string;
};

export const MkFeed = domComponent<MkFeedProps>({
  tagName: "mk-feed",
  attributes: {},
  events: {},
  displayName: "MkFeed",
});

export const MkFeedItem = domComponent<MkFeedItemProps>({
  tagName: "mk-feed-item",
  attributes: {
    href: "href",
  },
  events: {},
  displayName: "MkFeedItem",
});
