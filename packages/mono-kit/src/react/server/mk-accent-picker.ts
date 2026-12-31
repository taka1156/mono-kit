import { serverComponent } from "../_server";
import type {
  MkAccent as BrowserMkAccent,
  MkAccentPicker as BrowserMkAccentPicker,
} from "../mk-accent-picker";

export const MkAccentPicker: typeof BrowserMkAccentPicker = serverComponent({
  tagName: "mk-accent-picker",
  attributes: {
    label: "label",
    size: "size",
  },
  events: ["onChange"],
  displayName: "MkAccentPicker",
});

export const MkAccent: typeof BrowserMkAccent = serverComponent({
  tagName: "mk-accent",
  attributes: {
    value: "value",
    selected: "selected",
  },
  events: [],
  displayName: "MkAccent",
});
