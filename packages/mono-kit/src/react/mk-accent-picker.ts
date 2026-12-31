import { createComponent } from "@lit/react";
import React from "react";
import {
  MkAccentElement,
  MkAccentPickerElement,
} from "../entries/mk-accent-picker";

export const MkAccentPicker = createComponent({
  tagName: "mk-accent-picker",
  elementClass: MkAccentPickerElement,
  react: React,
  displayName: "MkAccentPicker",
});

export const MkAccent = createComponent({
  tagName: "mk-accent",
  elementClass: MkAccentElement,
  react: React,
  displayName: "MkAccent",
});
