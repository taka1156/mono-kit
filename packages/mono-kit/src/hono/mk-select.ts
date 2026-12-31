import "../entries/mk-select";
import type { MkSelectElement } from "../entries/mk-select";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSelectProps = MkProps<MkSelectElement>;

export const MkSelect = domComponent<MkSelectProps>({
  tagName: "mk-select",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkSelect",
});
