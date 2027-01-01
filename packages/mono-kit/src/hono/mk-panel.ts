import "../entries/mk-panel";
import type { MkPanelElement } from "../entries/mk-panel";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkPanelProps = MkProps<MkPanelElement, "variant"> & {
  variant?: "plain" | "accent";
};

export const MkPanel = domComponent<MkPanelProps>({
  tagName: "mk-panel",
  attributes: {
    variant: "variant",
  },
  properties: [],
  events: {},
  displayName: "MkPanel",
});
