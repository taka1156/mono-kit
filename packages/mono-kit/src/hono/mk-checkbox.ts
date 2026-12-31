import "../entries/mk-checkbox";
import type { MkCheckboxElement } from "../entries/mk-checkbox";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCheckboxProps = MkProps<MkCheckboxElement>;

export const MkCheckbox = domComponent<MkCheckboxProps>({
  tagName: "mk-checkbox",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkCheckbox",
});
