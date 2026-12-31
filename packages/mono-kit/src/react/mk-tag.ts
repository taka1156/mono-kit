import { createComponent } from "@lit/react";
import React from "react";
import { MkTagElement } from "../entries/mk-tag";

export const MkTag = createComponent({
  tagName: "mk-tag",
  elementClass: MkTagElement,
  react: React,
  displayName: "MkTag",
});
