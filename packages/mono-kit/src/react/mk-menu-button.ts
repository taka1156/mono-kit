import { createComponent } from "@lit/react";
import React from "react";
import { MkMenuButtonElement } from "../entries/mk-menu-button";

export const MkMenuButton = createComponent({
  tagName: "mk-menu-button",
  elementClass: MkMenuButtonElement,
  react: React,
  displayName: "MkMenuButton",
});
