import { serverComponent } from "../_server";
import type {
  MkList as BrowserMkList,
  MkListItem as BrowserMkListItem,
} from "../mk-list";

export const MkList: typeof BrowserMkList = serverComponent({
  tagName: "mk-list",
  attributes: {
    label: "label",
  },
  events: ["onChange"],
  displayName: "MkList",
});

export const MkListItem: typeof BrowserMkListItem = serverComponent({
  tagName: "mk-list-item",
  attributes: {
    value: "value",
    selected: "selected",
    disabled: "disabled",
  },
  events: [],
  displayName: "MkListItem",
});
