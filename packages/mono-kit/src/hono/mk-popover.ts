import "../entries/mk-popover";
import type { MkPopoverEvents } from "../entries/mk-popover";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkPopoverProps = MkProps & {
  open?: boolean;
  placement?: "bottom" | "top" | "left" | "right";
  onToggle?: (event: CustomEvent<MkPopoverEvents["mk-toggle"]>) => void;
};

export const MkPopover = domComponent<MkPopoverProps>({
  tagName: "mk-popover",
  attributes: {
    open: "open",
    placement: "placement",
  },
  events: {
    onToggle: "mk-toggle",
  },
  displayName: "MkPopover",
});
