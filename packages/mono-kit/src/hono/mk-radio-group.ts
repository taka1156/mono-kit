import "../entries/mk-radio-group";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkRadioGroupProps = MkProps & {
  direction?: "column" | "row";
};

export const MkRadioGroup = domComponent<MkRadioGroupProps>({
  tagName: "mk-radio-group",
  attributes: {
    direction: "direction",
  },
  events: {},
  displayName: "MkRadioGroup",
});
