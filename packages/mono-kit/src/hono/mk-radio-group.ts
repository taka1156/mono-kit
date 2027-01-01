import "../entries/mk-radio-group";
import type { MkRadioGroupElement } from "../entries/mk-radio-group";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkRadioGroupProps = MkProps<MkRadioGroupElement, "direction"> & {
  direction?: "column" | "row";
};

export const MkRadioGroup = domComponent<MkRadioGroupProps>({
  tagName: "mk-radio-group",
  attributes: {
    direction: "direction",
  },
  properties: [],
  events: {},
  displayName: "MkRadioGroup",
});
