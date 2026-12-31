import "../entries/mk-card";
import type { MkCardElement } from "../entries/mk-card";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCardProps = MkProps<MkCardElement>;

export const MkCard = domComponent<MkCardProps>({
  tagName: "mk-card",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkCard",
});
