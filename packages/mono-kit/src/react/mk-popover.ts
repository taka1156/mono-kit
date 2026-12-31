import { createComponent } from "@lit/react";
import React from "react";
import { MkPopoverElement } from "../entries/mk-popover";
import type { MkPopoverEvents } from "../entries/mk-popover";
import { mkEvent } from "./_event";

export const MkPopover = createComponent({
  tagName: "mk-popover",
  elementClass: MkPopoverElement,
  react: React,
  events: {
    onToggle: mkEvent<MkPopoverEvents["mk-toggle"]>("mk-toggle"),
  },
  displayName: "MkPopover",
});
