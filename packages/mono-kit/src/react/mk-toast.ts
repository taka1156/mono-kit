import { createComponent } from "@lit/react";
import React from "react";
import { MkToastElement, MkToastRegionElement } from "../entries/mk-toast";

export const MkToastRegion = createComponent({
  tagName: "mk-toast-region",
  elementClass: MkToastRegionElement,
  react: React,
  displayName: "MkToastRegion",
});

export const MkToast = createComponent({
  tagName: "mk-toast",
  elementClass: MkToastElement,
  react: React,
  displayName: "MkToast",
});
