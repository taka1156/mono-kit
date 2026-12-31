import { serverComponent } from "../_server";
import type { MkThemeToggle as BrowserMkThemeToggle } from "../mk-theme-toggle";

export const MkThemeToggle: typeof BrowserMkThemeToggle = serverComponent({
  tagName: "mk-theme-toggle",
  attributes: {
    theme: "theme",
    label: "label",
  },
  properties: [],
  events: ["onChange"],
  displayName: "MkThemeToggle",
});
