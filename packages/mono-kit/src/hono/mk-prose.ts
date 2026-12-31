import "../entries/mk-prose";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkProseProps = MkProps;

export const MkProse = domComponent<MkProseProps>({
  tagName: "mk-prose",
  attributes: {},
  events: {},
  displayName: "MkProse",
});
