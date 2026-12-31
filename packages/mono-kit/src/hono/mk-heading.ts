import "../entries/mk-heading";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkHeadingProps = MkProps & {
  variant?: "plain" | "accent" | "bar" | "under";
};

export const MkHeading = domComponent<MkHeadingProps>({
  tagName: "mk-heading",
  attributes: {
    variant: "variant",
  },
  events: {},
  displayName: "MkHeading",
});
