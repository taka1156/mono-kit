import { createComponent } from "@lit/react";
import React from "react";
import { MkTableElement } from "../entries/mk-table";

export const MkTable = createComponent({
  tagName: "mk-table",
  elementClass: MkTableElement,
  react: React,
  displayName: "MkTable",
});
