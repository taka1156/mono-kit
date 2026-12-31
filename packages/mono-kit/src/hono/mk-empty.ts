import "../entries/mk-empty";
import type { MkEmptyElement } from "../entries/mk-empty";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkEmptyProps = MkProps<MkEmptyElement>;

export const MkEmpty = domComponent<MkEmptyProps>({
  tagName: "mk-empty",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkEmpty",
});
