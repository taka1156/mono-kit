import { createComponent } from "@lit/react";
import React from "react";
import {
  MkAccentElement,
  MkAccentPickerElement,
} from "../entries/mk-accent-picker";
import type { MkAccentPickerEvents } from "../entries/mk-accent-picker";
import { mkEvent } from "./_event";

export const MkAccentPicker = createComponent({
  tagName: "mk-accent-picker",
  elementClass: MkAccentPickerElement,
  react: React,
  events: {
    onChange: mkEvent<MkAccentPickerEvents["mk-change"]>("mk-change"),
  },
  displayName: "MkAccentPicker",
});

export const MkAccent = createComponent({
  tagName: "mk-accent",
  elementClass: MkAccentElement,
  react: React,
  displayName: "MkAccent",
});
