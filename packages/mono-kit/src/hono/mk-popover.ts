import "../entries/mk-popover";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkPopoverProps = MkProps & {
  open?: boolean;
  placement?: "bottom" | "top" | "left" | "right";
};

export const MkPopover = domComponent<MkPopoverProps>({
  tagName: "mk-popover",
  attributes: {
    open: "open",
    placement: "placement",
  },
  displayName: "MkPopover",
});
