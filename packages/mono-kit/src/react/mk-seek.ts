import { createComponent } from "@lit/react";
import React from "react";
import { MkSeekElement } from "../entries/mk-seek";

export const MkSeek = createComponent({
  tagName: "mk-seek",
  elementClass: MkSeekElement,
  react: React,
  displayName: "MkSeek",
});
