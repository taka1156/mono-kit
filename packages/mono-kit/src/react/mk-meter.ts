import { createComponent } from "@lit/react";
import React from "react";
import { MkMeterElement } from "../entries/mk-meter";

export const MkMeter = createComponent({
  tagName: "mk-meter",
  elementClass: MkMeterElement,
  react: React,
  displayName: "MkMeter",
});
