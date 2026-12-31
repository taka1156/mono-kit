import { createComponent } from "@lit/react";
import React from "react";
import { MkPillElement } from "../entries/mk-pill";

export const MkPill = createComponent({
  tagName: "mk-pill",
  elementClass: MkPillElement,
  react: React,
  displayName: "MkPill",
});
