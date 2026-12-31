import { createComponent } from "@lit/react";
import React from "react";
import { MkThemeToggleElement } from "../entries/mk-theme-toggle";

export const MkThemeToggle = createComponent({
  tagName: "mk-theme-toggle",
  elementClass: MkThemeToggleElement,
  react: React,
  displayName: "MkThemeToggle",
});
