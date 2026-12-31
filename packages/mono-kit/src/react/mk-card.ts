import { createComponent } from "@lit/react";
import React from "react";
import { MkCardElement } from "../entries/mk-card";

export const MkCard = createComponent({
  tagName: "mk-card",
  elementClass: MkCardElement,
  react: React,
  displayName: "MkCard",
});
