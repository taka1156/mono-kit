import { createComponent } from "@lit/react";
import React from "react";
import { MkFieldElement } from "../entries/mk-field";

export const MkField = createComponent({
  tagName: "mk-field",
  elementClass: MkFieldElement,
  react: React,
  displayName: "MkField",
});
