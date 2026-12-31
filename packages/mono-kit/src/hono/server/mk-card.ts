import { serverComponent } from "../_server";
import type { MkCard as BrowserMkCard } from "../mk-card";

export const MkCard: typeof BrowserMkCard = serverComponent({
  tagName: "mk-card",
  attributes: {},
  properties: [],
  events: [],
  displayName: "MkCard",
});
