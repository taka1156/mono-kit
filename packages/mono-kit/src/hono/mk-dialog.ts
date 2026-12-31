import "../entries/mk-dialog";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkDialogProps = MkProps & {
  open?: boolean;
  size?: "sm" | "md" | "lg";
  placement?: "center" | "start" | "end" | "bottom";
  closeLabel?: string;
};

export const MkDialog = domComponent<MkDialogProps>({
  tagName: "mk-dialog",
  attributes: {
    open: "open",
    size: "size",
    placement: "placement",
    closeLabel: "close-label",
  },
  displayName: "MkDialog",
});
