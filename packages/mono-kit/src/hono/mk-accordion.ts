import "../entries/mk-accordion";
import type { MkAccordionElement } from "../entries/mk-accordion";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAccordionProps = MkProps<MkAccordionElement>;

export const MkAccordion = domComponent<MkAccordionProps>({
  tagName: "mk-accordion",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkAccordion",
});
