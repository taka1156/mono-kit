import { createComponent } from "@lit/react";
import React from "react";
import { MkTabElement, MkTabsElement } from "../entries/mk-tabs";
import type { MkTabsEvents } from "../entries/mk-tabs";
import { mkEvent } from "./_event";

export const MkTabs = createComponent({
  tagName: "mk-tabs",
  elementClass: MkTabsElement,
  react: React,
  events: {
    onChange: mkEvent<MkTabsEvents["mk-change"]>("mk-change"),
  },
  displayName: "MkTabs",
});

export const MkTab = createComponent({
  tagName: "mk-tab",
  elementClass: MkTabElement,
  react: React,
  displayName: "MkTab",
});
