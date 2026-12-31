import "../entries/mk-dialog";
import type { MkDialogEvents } from "../entries/mk-dialog";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkDialogProps = MkProps & {
  open?: boolean;
  size?: "sm" | "md" | "lg";
  placement?: "center" | "start" | "end" | "bottom";
  closeLabel?: string;
  onClose?: (event: CustomEvent<MkDialogEvents["mk-close"]>) => void;
};

export const MkDialog = domComponent<MkDialogProps>({
  tagName: "mk-dialog",
  attributes: {
    open: "open",
    size: "size",
    placement: "placement",
    closeLabel: "close-label",
  },
  events: {
    onClose: "mk-close",
  },
  displayName: "MkDialog",
});
