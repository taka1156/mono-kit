import { createComponent } from "@lit/react";
import React from "react";
import { MkTextElement } from "../entries/mk-text";

export const MkText = createComponent({
  tagName: "mk-text",
  elementClass: MkTextElement,
  react: React,
  displayName: "MkText",
});
