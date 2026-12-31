import "../entries/mk-callout";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCalloutProps = MkProps & {
  kind?: "point" | "info" | "warn" | "danger";
};

export const MkCallout = domComponent<MkCalloutProps>({
  tagName: "mk-callout",
  attributes: {
    kind: "kind",
  },
  events: {},
  displayName: "MkCallout",
});
