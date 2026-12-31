import { createComponent } from "@lit/react";
import React from "react";
import { MkTocElement } from "../entries/mk-toc";

export const MkToc = createComponent({
  tagName: "mk-toc",
  elementClass: MkTocElement,
  react: React,
  displayName: "MkToc",
});
