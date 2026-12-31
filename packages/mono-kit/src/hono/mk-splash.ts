import "../entries/mk-splash";
import type { MkSplashEvents } from "../entries/mk-splash";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSplashProps = MkProps & {
  open?: boolean;
  onClose?: (event: CustomEvent<MkSplashEvents["mk-close"]>) => void;
};

export const MkSplash = domComponent<MkSplashProps>({
  tagName: "mk-splash",
  attributes: {
    open: "open",
  },
  events: {
    onClose: "mk-close",
  },
  displayName: "MkSplash",
});
