import "../entries/mk-callout";
import type { MkCalloutElement } from "../entries/mk-callout";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCalloutProps = MkProps<MkCalloutElement, "kind"> & {
  kind?: "point" | "info" | "warn" | "danger";
};

export const MkCallout = domComponent<MkCalloutProps>({
  tagName: "mk-callout",
  attributes: {
    kind: "kind",
  },
  properties: [],
  events: {},
  displayName: "MkCallout",
});
