import "../entries/mk-card";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCardProps = MkProps;

export const MkCard = domComponent<MkCardProps>({
  tagName: "mk-card",
  attributes: {},
  events: {},
  displayName: "MkCard",
});
