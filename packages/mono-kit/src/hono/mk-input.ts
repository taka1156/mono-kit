import "../entries/mk-input";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkInputProps = MkProps;

export const MkInput = domComponent<MkInputProps>({
  tagName: "mk-input",
  attributes: {},
  events: {},
  displayName: "MkInput",
});
