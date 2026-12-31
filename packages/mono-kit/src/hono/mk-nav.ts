import "../entries/mk-nav";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkNavProps = MkProps & {
  direction?: "row" | "vertical";
  variant?: "boxed" | "plain";
};

export const MkNav = domComponent<MkNavProps>({
  tagName: "mk-nav",
  attributes: {
    direction: "direction",
    variant: "variant",
  },
  events: {},
  displayName: "MkNav",
});
