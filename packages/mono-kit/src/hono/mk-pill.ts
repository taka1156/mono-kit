import "../entries/mk-pill";
import type { MkPillElement } from "../entries/mk-pill";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkPillProps = MkProps<MkPillElement, "level"> & {
  level?: "muted" | "ok" | "warn" | "danger" | "accent";
};

export const MkPill = domComponent<MkPillProps>({
  tagName: "mk-pill",
  attributes: {
    level: "level",
  },
  properties: [],
  events: {},
  displayName: "MkPill",
});
