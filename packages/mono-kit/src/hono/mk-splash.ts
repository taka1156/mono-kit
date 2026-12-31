import "../entries/mk-splash";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSplashProps = MkProps & {
  open?: boolean;
};

export const MkSplash = domComponent<MkSplashProps>({
  tagName: "mk-splash",
  attributes: {
    open: "open",
  },
  displayName: "MkSplash",
});
