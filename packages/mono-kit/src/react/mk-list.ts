import { createComponent } from "@lit/react";
import React from "react";
import { MkListElement, MkListItemElement } from "../entries/mk-list";
import type { MkListEvents } from "../entries/mk-list";
import { mkEvent } from "./_event";

export const MkList = createComponent({
  tagName: "mk-list",
  elementClass: MkListElement,
  react: React,
  events: {
    onChange: mkEvent<MkListEvents["mk-change"]>("mk-change"),
  },
  displayName: "MkList",
});

export const MkListItem = createComponent({
  tagName: "mk-list-item",
  elementClass: MkListItemElement,
  react: React,
  displayName: "MkListItem",
});
