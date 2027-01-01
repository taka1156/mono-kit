import "../entries/mk-nav";
import type { MkNavElement } from "../entries/mk-nav";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkNavProps = MkProps<MkNavElement, "direction" | "variant"> & {
  direction?: "row" | "vertical";
  variant?: "boxed" | "plain";
};

export const MkNav = domComponent<MkNavProps>({
  tagName: "mk-nav",
  attributes: {
    direction: "direction",
    variant: "variant",
  },
  properties: [],
  events: {},
  displayName: "MkNav",
});
