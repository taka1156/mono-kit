import "../entries/mk-table";
import type { MkTableElement } from "../entries/mk-table";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTableProps = MkProps<MkTableElement, "variant"> & {
  variant?: "plain" | "striped";
};

export const MkTable = domComponent<MkTableProps>({
  tagName: "mk-table",
  attributes: {
    variant: "variant",
  },
  properties: [],
  events: {},
  displayName: "MkTable",
});
