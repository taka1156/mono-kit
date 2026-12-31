import "../entries/mk-panel";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkPanelProps = MkProps & {
  variant?: "plain" | "accent";
};

export const MkPanel = domComponent<MkPanelProps>({
  tagName: "mk-panel",
  attributes: {
    variant: "variant",
  },
  events: {},
  displayName: "MkPanel",
});
