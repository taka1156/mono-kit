import { createComponent } from "@lit/react";
import React from "react";
import { MkRadioGroupElement } from "../entries/mk-radio-group";

export const MkRadioGroup = createComponent({
  tagName: "mk-radio-group",
  elementClass: MkRadioGroupElement,
  react: React,
  displayName: "MkRadioGroup",
});
