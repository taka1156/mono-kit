import "../entries/mk-splash";
import type { MkSplashElement, MkSplashEvents } from "../entries/mk-splash";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSplashProps = MkProps<MkSplashElement, "open" | "onClose"> & {
  open?: boolean;
  onClose?: (event: CustomEvent<MkSplashEvents["mk-close"]>) => void;
};

export const MkSplash = domComponent<MkSplashProps>({
  tagName: "mk-splash",
  attributes: {
    open: "open",
  },
  properties: [],
  events: {
    onClose: "mk-close",
  },
  displayName: "MkSplash",
});
