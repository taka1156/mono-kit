import "../entries/mk-table";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTableProps = MkProps & {
  variant?: "plain" | "striped";
};

export const MkTable = domComponent<MkTableProps>({
  tagName: "mk-table",
  attributes: {
    variant: "variant",
  },
  events: {},
  displayName: "MkTable",
});
