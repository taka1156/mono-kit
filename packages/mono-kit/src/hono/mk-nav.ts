import "../entries/mk-nav";
import type { MkNavElement } from "../entries/mk-nav";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkNavProps = MkProps<MkNavElement, "direction" | "variant" | "frame"> & {
  direction?: "row" | "vertical";
  variant?: "line" | "pill";
  frame?: "boxed" | "none";
};

export const MkNav = domComponent<MkNavProps>({
  tagName: "mk-nav",
  attributes: {
    direction: "direction",
    variant: "variant",
    frame: "frame",
  },
  properties: [],
  events: {},
  displayName: "MkNav",
});
