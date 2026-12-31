import "../entries/mk-input";
import type { MkInputElement } from "../entries/mk-input";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkInputProps = MkProps<MkInputElement>;

export const MkInput = domComponent<MkInputProps>({
  tagName: "mk-input",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkInput",
});
