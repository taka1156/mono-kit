import { createComponent } from "@lit/react";
import React from "react";
import { MkListElement, MkListItemElement } from "../entries/mk-list";

export const MkList = createComponent({
  tagName: "mk-list",
  elementClass: MkListElement,
  react: React,
  displayName: "MkList",
});

export const MkListItem = createComponent({
  tagName: "mk-list-item",
  elementClass: MkListItemElement,
  react: React,
  displayName: "MkListItem",
});
