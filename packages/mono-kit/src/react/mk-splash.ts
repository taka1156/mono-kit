import { createComponent } from "@lit/react";
import React from "react";
import { MkSplashElement } from "../entries/mk-splash";

export const MkSplash = createComponent({
  tagName: "mk-splash",
  elementClass: MkSplashElement,
  react: React,
  displayName: "MkSplash",
});
