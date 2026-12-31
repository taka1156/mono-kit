import { createComponent } from "@lit/react";
import React from "react";
import { MkAppBarElement } from "../entries/mk-app-bar";

export const MkAppBar = createComponent({
  tagName: "mk-app-bar",
  elementClass: MkAppBarElement,
  react: React,
  displayName: "MkAppBar",
});
