import { createComponent } from "@lit/react";
import React from "react";
import { MkDropdownElement, MkMenuItemElement } from "../entries/mk-dropdown";
import type { MkDropdownEvents } from "../entries/mk-dropdown";
import { mkEvent } from "./_event";

export const MkDropdown = createComponent({
  tagName: "mk-dropdown",
  elementClass: MkDropdownElement,
  react: React,
  events: {
    onToggle: mkEvent<MkDropdownEvents["mk-toggle"]>("mk-toggle"),
    onSelect: mkEvent<MkDropdownEvents["mk-select"]>("mk-select"),
  },
  displayName: "MkDropdown",
});

export const MkMenuItem = createComponent({
  tagName: "mk-menu-item",
  elementClass: MkMenuItemElement,
  react: React,
  displayName: "MkMenuItem",
});
