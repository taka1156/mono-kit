import { createComponent } from "@lit/react";
import React from "react";
import { MkLinkElement } from "../entries/mk-link";

export const MkLink = createComponent({
  tagName: "mk-link",
  elementClass: MkLinkElement,
  react: React,
  displayName: "MkLink",
});
