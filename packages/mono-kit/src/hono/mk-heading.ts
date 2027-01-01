import "../entries/mk-heading";
import type { MkHeadingElement } from "../entries/mk-heading";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkHeadingProps = MkProps<MkHeadingElement, "variant"> & {
  variant?: "plain" | "accent" | "bar" | "under";
};

export const MkHeading = domComponent<MkHeadingProps>({
  tagName: "mk-heading",
  attributes: {
    variant: "variant",
  },
  properties: [],
  events: {},
  displayName: "MkHeading",
});
