import { createComponent } from "@lit/react";
import React from "react";
import { MkTextareaElement } from "../entries/mk-textarea";

export const MkTextarea = createComponent({
  tagName: "mk-textarea",
  elementClass: MkTextareaElement,
  react: React,
  displayName: "MkTextarea",
});
