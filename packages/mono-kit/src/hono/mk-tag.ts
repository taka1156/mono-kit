import "../entries/mk-tag";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTagProps = MkProps & {
  selected?: boolean;
};

export const MkTag = domComponent<MkTagProps>({
  tagName: "mk-tag",
  attributes: {
    selected: "selected",
  },
  events: {},
  displayName: "MkTag",
});
