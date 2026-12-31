import { createComponent } from "@lit/react";
import React from "react";
import { MkPopoverElement } from "../entries/mk-popover";

export const MkPopover = createComponent({
  tagName: "mk-popover",
  elementClass: MkPopoverElement,
  react: React,
  displayName: "MkPopover",
});
