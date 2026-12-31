import "../entries/mk-checkbox";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCheckboxProps = MkProps;

export const MkCheckbox = domComponent<MkCheckboxProps>({
  tagName: "mk-checkbox",
  attributes: {},
  events: {},
  displayName: "MkCheckbox",
});
