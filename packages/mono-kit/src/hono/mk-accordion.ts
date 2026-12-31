import "../entries/mk-accordion";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAccordionProps = MkProps;

export const MkAccordion = domComponent<MkAccordionProps>({
  tagName: "mk-accordion",
  attributes: {},
  events: {},
  displayName: "MkAccordion",
});
