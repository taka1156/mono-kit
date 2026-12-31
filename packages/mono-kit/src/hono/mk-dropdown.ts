import "../entries/mk-dropdown";
import type { MkDropdownEvents } from "../entries/mk-dropdown";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkDropdownProps = MkProps & {
  open?: boolean;
  placement?: "bottom" | "top" | "left" | "right";
  onToggle?: (event: CustomEvent<MkDropdownEvents["mk-toggle"]>) => void;
  onSelect?: (event: CustomEvent<MkDropdownEvents["mk-select"]>) => void;
};

type MkMenuItemProps = MkProps & {
  value?: string;
  disabled?: boolean;
  danger?: boolean;
};

export const MkDropdown = domComponent<MkDropdownProps>({
  tagName: "mk-dropdown",
  attributes: {
    open: "open",
    placement: "placement",
  },
  events: {
    onToggle: "mk-toggle",
    onSelect: "mk-select",
  },
  displayName: "MkDropdown",
});

export const MkMenuItem = domComponent<MkMenuItemProps>({
  tagName: "mk-menu-item",
  attributes: {
    value: "value",
    disabled: "disabled",
    danger: "danger",
  },
  events: {},
  displayName: "MkMenuItem",
});
