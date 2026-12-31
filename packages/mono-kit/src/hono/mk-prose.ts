import "../entries/mk-prose";
import type { MkProseElement } from "../entries/mk-prose";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkProseProps = MkProps<MkProseElement>;

export const MkProse = domComponent<MkProseProps>({
  tagName: "mk-prose",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkProse",
});
