import { createComponent } from "@lit/react";
import React from "react";
import { MkDropdownElement, MkMenuItemElement } from "../entries/mk-dropdown";

export const MkDropdown = createComponent({
  tagName: "mk-dropdown",
  elementClass: MkDropdownElement,
  react: React,
  displayName: "MkDropdown",
});

export const MkMenuItem = createComponent({
  tagName: "mk-menu-item",
  elementClass: MkMenuItemElement,
  react: React,
  displayName: "MkMenuItem",
});
