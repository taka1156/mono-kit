import { createComponent } from "@lit/react";
import React from "react";
import { MkCheckboxElement } from "../entries/mk-checkbox";

export const MkCheckbox = createComponent({
  tagName: "mk-checkbox",
  elementClass: MkCheckboxElement,
  react: React,
  displayName: "MkCheckbox",
});
