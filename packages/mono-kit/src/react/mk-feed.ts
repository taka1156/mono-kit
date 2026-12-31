import { createComponent } from "@lit/react";
import React from "react";
import { MkFeedElement, MkFeedItemElement } from "../entries/mk-feed";

export const MkFeed = createComponent({
  tagName: "mk-feed",
  elementClass: MkFeedElement,
  react: React,
  displayName: "MkFeed",
});

export const MkFeedItem = createComponent({
  tagName: "mk-feed-item",
  elementClass: MkFeedItemElement,
  react: React,
  displayName: "MkFeedItem",
});
