import "../entries/mk-toast";
import type { MkToastEvents } from "../entries/mk-toast";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkToastRegionProps = MkProps & {
  placement?: "bottom-end" | "bottom-start" | "top-end" | "top-start";
};

type MkToastProps = MkProps & {
  tone?: "info" | "ok" | "warn" | "danger";
  closeLabel?: string;
  onClose?: (event: CustomEvent<MkToastEvents["mk-close"]>) => void;
};

export const MkToastRegion = domComponent<MkToastRegionProps>({
  tagName: "mk-toast-region",
  attributes: {
    placement: "placement",
  },
  events: {},
  displayName: "MkToastRegion",
});

export const MkToast = domComponent<MkToastProps>({
  tagName: "mk-toast",
  attributes: {
    tone: "tone",
    closeLabel: "close-label",
  },
  events: {
    onClose: "mk-close",
  },
  displayName: "MkToast",
});
