import "../entries/mk-menu-button";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkMenuButtonProps = MkProps & {
  expanded?: boolean;
  label?: string;
};

export const MkMenuButton = domComponent<MkMenuButtonProps>({
  tagName: "mk-menu-button",
  attributes: {
    expanded: "expanded",
    label: "label",
  },
  events: {},
  displayName: "MkMenuButton",
});
