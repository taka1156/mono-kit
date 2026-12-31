import { serverComponent } from "../_server";
import type {
  MkFeed as BrowserMkFeed,
  MkFeedItem as BrowserMkFeedItem,
} from "../mk-feed";

export const MkFeed: typeof BrowserMkFeed = serverComponent({
  tagName: "mk-feed",
  attributes: {},
  events: [],
  displayName: "MkFeed",
});

export const MkFeedItem: typeof BrowserMkFeedItem = serverComponent({
  tagName: "mk-feed-item",
  attributes: {
    href: "href",
  },
  events: [],
  displayName: "MkFeedItem",
});
