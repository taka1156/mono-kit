import { createComponent } from "@lit/react";
import React from "react";
import { MkHeadingElement } from "../entries/mk-heading";

export const MkHeading = createComponent({
  tagName: "mk-heading",
  elementClass: MkHeadingElement,
  react: React,
  displayName: "MkHeading",
});
