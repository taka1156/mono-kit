import { createComponent } from "@lit/react";
import React from "react";
import { MkTabElement, MkTabsElement } from "../entries/mk-tabs";

export const MkTabs = createComponent({
  tagName: "mk-tabs",
  elementClass: MkTabsElement,
  react: React,
  displayName: "MkTabs",
});

export const MkTab = createComponent({
  tagName: "mk-tab",
  elementClass: MkTabElement,
  react: React,
  displayName: "MkTab",
});
