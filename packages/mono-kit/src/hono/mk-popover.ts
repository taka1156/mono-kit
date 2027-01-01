import "../entries/mk-popover";
import type { MkPopoverElement, MkPopoverEvents } from "../entries/mk-popover";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkPopoverProps = MkProps<
  MkPopoverElement,
  "open" | "placement" | "onToggle"
> & {
  open?: boolean;
  placement?: "bottom" | "bottom-end" | "top" | "top-end" | "left" | "right";
  onToggle?: (event: CustomEvent<MkPopoverEvents["mk-toggle"]>) => void;
};

export const MkPopover = domComponent<MkPopoverProps>({
  tagName: "mk-popover",
  attributes: {
    open: "open",
    placement: "placement",
  },
  properties: [],
  events: {
    onToggle: "mk-toggle",
  },
  displayName: "MkPopover",
});
