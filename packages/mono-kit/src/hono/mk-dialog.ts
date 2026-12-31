import "../entries/mk-dialog";
import type { MkDialogElement, MkDialogEvents } from "../entries/mk-dialog";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkDialogProps = MkProps<MkDialogElement, "onClose"> & {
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
  properties: [],
  events: {
    onClose: "mk-close",
  },
  displayName: "MkDialog",
});
