import "../entries/mk-app-bar";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAppBarProps = MkProps & {
  collapse?: number | `${number}`;
  sticky?: boolean;
};

export const MkAppBar = domComponent<MkAppBarProps>({
  tagName: "mk-app-bar",
  attributes: {
    collapse: "collapse",
    sticky: "sticky",
  },
  events: {},
  displayName: "MkAppBar",
});
