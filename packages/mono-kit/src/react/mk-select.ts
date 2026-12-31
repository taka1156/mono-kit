import { createComponent } from "@lit/react";
import React from "react";
import { MkSelectElement } from "../entries/mk-select";

export const MkSelect = createComponent({
  tagName: "mk-select",
  elementClass: MkSelectElement,
  react: React,
  displayName: "MkSelect",
});
