import { createComponent } from "@lit/react";
import React from "react";
import { MkSplashElement } from "../entries/mk-splash";
import type { MkSplashEvents } from "../entries/mk-splash";
import { mkEvent } from "./_event";

export const MkSplash = createComponent({
  tagName: "mk-splash",
  elementClass: MkSplashElement,
  react: React,
  events: {
    onClose: mkEvent<MkSplashEvents["mk-close"]>("mk-close"),
  },
  displayName: "MkSplash",
});
