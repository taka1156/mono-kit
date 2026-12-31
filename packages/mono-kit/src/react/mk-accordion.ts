import { createComponent } from "@lit/react";
import React from "react";
import { MkAccordionElement } from "../entries/mk-accordion";

export const MkAccordion = createComponent({
  tagName: "mk-accordion",
  elementClass: MkAccordionElement,
  react: React,
  displayName: "MkAccordion",
});
