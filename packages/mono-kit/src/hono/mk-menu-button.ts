import "../entries/mk-menu-button";
import type { MkMenuButtonElement } from "../entries/mk-menu-button";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkMenuButtonProps = MkProps<MkMenuButtonElement, "expanded" | "label"> & {
  expanded?: boolean;
  label?: string;
};

export const MkMenuButton = domComponent<MkMenuButtonProps>({
  tagName: "mk-menu-button",
  attributes: {
    expanded: "expanded",
    label: "label",
  },
  properties: [],
  events: {},
  displayName: "MkMenuButton",
});
