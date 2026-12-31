import { createComponent } from "@lit/react";
import React from "react";
import { MkInputElement } from "../entries/mk-input";

export const MkInput = createComponent({
  tagName: "mk-input",
  elementClass: MkInputElement,
  react: React,
  displayName: "MkInput",
});
