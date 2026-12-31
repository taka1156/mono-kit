import { createComponent } from "@lit/react";
import React from "react";
import { MkButtonElement } from "../entries/mk-button";

export const MkButton = createComponent({
  tagName: "mk-button",
  elementClass: MkButtonElement,
  react: React,
  displayName: "MkButton",
});
