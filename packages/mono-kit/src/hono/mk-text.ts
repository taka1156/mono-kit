import "../entries/mk-text";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTextProps = MkProps & {
  tone?: "default" | "muted";
};

export const MkText = domComponent<MkTextProps>({
  tagName: "mk-text",
  attributes: {
    tone: "tone",
  },
  events: {},
  displayName: "MkText",
});
