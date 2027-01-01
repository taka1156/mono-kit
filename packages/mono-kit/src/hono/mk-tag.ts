import "../entries/mk-tag";
import type { MkTagElement } from "../entries/mk-tag";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTagProps = MkProps<MkTagElement, "selected"> & {
  selected?: boolean;
};

export const MkTag = domComponent<MkTagProps>({
  tagName: "mk-tag",
  attributes: {
    selected: "selected",
  },
  properties: [],
  events: {},
  displayName: "MkTag",
});
