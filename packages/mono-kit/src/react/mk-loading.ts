import { createComponent } from "@lit/react";
import React from "react";
import { MkLoadingElement } from "../entries/mk-loading";

export const MkLoading = createComponent({
  tagName: "mk-loading",
  elementClass: MkLoadingElement,
  react: React,
  displayName: "MkLoading",
});
