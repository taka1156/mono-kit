import { createComponent } from "@lit/react";
import React from "react";
import { MkCalloutElement } from "../entries/mk-callout";

export const MkCallout = createComponent({
  tagName: "mk-callout",
  elementClass: MkCalloutElement,
  react: React,
  displayName: "MkCallout",
});
