import { createComponent } from "@lit/react";
import React from "react";
import { MkSeekElement } from "../entries/mk-seek";
import type { MkSeekEvents } from "../entries/mk-seek";
import { mkEvent } from "./_event";

export const MkSeek = createComponent({
  tagName: "mk-seek",
  elementClass: MkSeekElement,
  react: React,
  events: {
    onInput: mkEvent<MkSeekEvents["mk-input"]>("mk-input"),
    onChange: mkEvent<MkSeekEvents["mk-change"]>("mk-change"),
  },
  displayName: "MkSeek",
});
