import { createComponent } from "@lit/react";
import React from "react";
import { MkThemeToggleElement } from "../entries/mk-theme-toggle";
import type { MkThemeToggleEvents } from "../entries/mk-theme-toggle";
import { mkEvent } from "./_event";

export const MkThemeToggle = createComponent({
  tagName: "mk-theme-toggle",
  elementClass: MkThemeToggleElement,
  react: React,
  events: {
    onChange: mkEvent<MkThemeToggleEvents["mk-change"]>("mk-change"),
  },
  displayName: "MkThemeToggle",
});
