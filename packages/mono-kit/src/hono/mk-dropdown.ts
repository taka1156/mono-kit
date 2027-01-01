import "../entries/mk-dropdown";
import type {
  MkDropdownElement,
  MkDropdownEvents,
  MkMenuItemElement,
} from "../entries/mk-dropdown";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkDropdownProps = MkProps<
  MkDropdownElement,
  "open" | "placement" | "onToggle" | "onSelect"
> & {
  open?: boolean;
  placement?: "bottom" | "bottom-end" | "top" | "top-end" | "left" | "right";
  onToggle?: (event: CustomEvent<MkDropdownEvents["mk-toggle"]>) => void;
  onSelect?: (event: CustomEvent<MkDropdownEvents["mk-select"]>) => void;
};

type MkMenuItemProps = MkProps<
  MkMenuItemElement,
  "value" | "disabled" | "danger"
> & {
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
  properties: [],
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
  properties: [],
  events: {},
  displayName: "MkMenuItem",
});
