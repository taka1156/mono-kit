import { createComponent } from "@lit/react";
import React from "react";
import { MkLinkCardElement } from "../entries/mk-link-card";

export const MkLinkCard = createComponent({
  tagName: "mk-link-card",
  elementClass: MkLinkCardElement,
  react: React,
  displayName: "MkLinkCard",
});
