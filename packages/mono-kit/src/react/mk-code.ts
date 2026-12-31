import { createComponent } from "@lit/react";
import React from "react";
import { MkCodeElement } from "../entries/mk-code";

export const MkCode = createComponent({
  tagName: "mk-code",
  elementClass: MkCodeElement,
  react: React,
  displayName: "MkCode",
});
