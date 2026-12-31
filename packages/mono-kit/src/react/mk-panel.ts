import { createComponent } from "@lit/react";
import React from "react";
import { MkPanelElement } from "../entries/mk-panel";

export const MkPanel = createComponent({
  tagName: "mk-panel",
  elementClass: MkPanelElement,
  react: React,
  displayName: "MkPanel",
});
