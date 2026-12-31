import { createComponent } from "@lit/react";
import React from "react";
import { MkNavElement } from "../entries/mk-nav";

export const MkNav = createComponent({
  tagName: "mk-nav",
  elementClass: MkNavElement,
  react: React,
  displayName: "MkNav",
});
