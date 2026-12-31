import "../entries/mk-select";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSelectProps = MkProps;

export const MkSelect = domComponent<MkSelectProps>({
  tagName: "mk-select",
  attributes: {},
  events: {},
  displayName: "MkSelect",
});
