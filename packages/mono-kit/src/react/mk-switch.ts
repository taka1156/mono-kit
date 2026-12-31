import { createComponent } from "@lit/react";
import React from "react";
import { MkSwitchElement } from "../entries/mk-switch";

export const MkSwitch = createComponent({
  tagName: "mk-switch",
  elementClass: MkSwitchElement,
  react: React,
  displayName: "MkSwitch",
});
