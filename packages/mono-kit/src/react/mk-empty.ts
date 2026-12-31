import { createComponent } from "@lit/react";
import React from "react";
import { MkEmptyElement } from "../entries/mk-empty";

export const MkEmpty = createComponent({
  tagName: "mk-empty",
  elementClass: MkEmptyElement,
  react: React,
  displayName: "MkEmpty",
});
