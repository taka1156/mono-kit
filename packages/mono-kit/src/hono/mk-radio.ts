import "../entries/mk-radio";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkRadioProps = MkProps;

export const MkRadio = domComponent<MkRadioProps>({
  tagName: "mk-radio",
  attributes: {},
  events: {},
  displayName: "MkRadio",
});
