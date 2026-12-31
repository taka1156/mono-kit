import "../entries/mk-radio";
import type { MkRadioElement } from "../entries/mk-radio";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkRadioProps = MkProps<MkRadioElement>;

export const MkRadio = domComponent<MkRadioProps>({
  tagName: "mk-radio",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkRadio",
});
