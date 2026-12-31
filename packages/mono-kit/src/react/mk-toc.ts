import { createComponent } from "@lit/react";
import React from "react";
import { MkTocElement } from "../entries/mk-toc";
import type { MkTocEvents } from "../entries/mk-toc";
import { mkEvent } from "./_event";

export const MkToc = createComponent({
  tagName: "mk-toc",
  elementClass: MkTocElement,
  react: React,
  events: {
    onChange: mkEvent<MkTocEvents["mk-change"]>("mk-change"),
  },
  displayName: "MkToc",
});
