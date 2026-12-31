import { serverComponent } from "../_server";
import type {
  MkDropdown as BrowserMkDropdown,
  MkMenuItem as BrowserMkMenuItem,
} from "../mk-dropdown";

export const MkDropdown: typeof BrowserMkDropdown = serverComponent({
  tagName: "mk-dropdown",
  attributes: {
    open: "open",
    placement: "placement",
  },
  properties: [],
  events: ["onToggle", "onSelect"],
  displayName: "MkDropdown",
});

export const MkMenuItem: typeof BrowserMkMenuItem = serverComponent({
  tagName: "mk-menu-item",
  attributes: {
    value: "value",
    disabled: "disabled",
    danger: "danger",
  },
  properties: [],
  events: [],
  displayName: "MkMenuItem",
});
