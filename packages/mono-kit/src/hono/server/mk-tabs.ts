import { serverComponent } from "../_server";
import type {
  MkTab as BrowserMkTab,
  MkTabs as BrowserMkTabs,
} from "../mk-tabs";

export const MkTabs: typeof BrowserMkTabs = serverComponent({
  tagName: "mk-tabs",
  attributes: {
    variant: "variant",
    frame: "frame",
    label: "label",
  },
  properties: [],
  events: ["onChange"],
  displayName: "MkTabs",
});

export const MkTab: typeof BrowserMkTab = serverComponent({
  tagName: "mk-tab",
  attributes: {
    selected: "selected",
    disabled: "disabled",
  },
  properties: [],
  events: [],
  displayName: "MkTab",
});
