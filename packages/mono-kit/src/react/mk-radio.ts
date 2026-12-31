import { createComponent } from "@lit/react";
import React from "react";
import { MkRadioElement } from "../entries/mk-radio";

export const MkRadio = createComponent({
  tagName: "mk-radio",
  elementClass: MkRadioElement,
  react: React,
  displayName: "MkRadio",
});
