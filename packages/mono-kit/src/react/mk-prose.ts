import { createComponent } from "@lit/react";
import React from "react";
import { MkProseElement } from "../entries/mk-prose";

export const MkProse = createComponent({
  tagName: "mk-prose",
  elementClass: MkProseElement,
  react: React,
  displayName: "MkProse",
});
