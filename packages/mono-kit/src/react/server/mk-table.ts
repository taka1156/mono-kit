import { serverComponent } from "../_server";
import type { MkTable as BrowserMkTable } from "../mk-table";

export const MkTable: typeof BrowserMkTable = serverComponent({
  tagName: "mk-table",
  attributes: {
    variant: "variant",
  },
  events: [],
  displayName: "MkTable",
});
