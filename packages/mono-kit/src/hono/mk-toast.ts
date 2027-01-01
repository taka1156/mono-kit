import "../entries/mk-toast";
import type {
  MkToastElement,
  MkToastEvents,
  MkToastRegionElement,
} from "../entries/mk-toast";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkToastRegionProps = MkProps<MkToastRegionElement, "placement"> & {
  placement?:
    | "bottom-end"
    | "bottom-start"
    | "bottom-center"
    | "top-end"
    | "top-start";
};

type MkToastProps = MkProps<
  MkToastElement,
  "tone" | "closeLabel" | "onClose"
> & {
  tone?: "info" | "ok" | "warn" | "danger";
  closeLabel?: string;
  onClose?: (event: CustomEvent<MkToastEvents["mk-close"]>) => void;
};

export const MkToastRegion = domComponent<MkToastRegionProps>({
  tagName: "mk-toast-region",
  attributes: {
    placement: "placement",
  },
  properties: [],
  events: {},
  displayName: "MkToastRegion",
});

export const MkToast = domComponent<MkToastProps>({
  tagName: "mk-toast",
  attributes: {
    tone: "tone",
    closeLabel: "close-label",
  },
  properties: [],
  events: {
    onClose: "mk-close",
  },
  displayName: "MkToast",
});
