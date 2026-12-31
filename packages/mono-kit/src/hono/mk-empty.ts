import "../entries/mk-empty";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkEmptyProps = MkProps;

export const MkEmpty = domComponent<MkEmptyProps>({
  tagName: "mk-empty",
  attributes: {},
  events: {},
  displayName: "MkEmpty",
});
