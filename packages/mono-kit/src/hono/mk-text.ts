import "../entries/mk-text";
import type { MkTextElement } from "../entries/mk-text";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTextProps = MkProps<MkTextElement, "tone"> & {
  tone?: "default" | "muted";
};

export const MkText = domComponent<MkTextProps>({
  tagName: "mk-text",
  attributes: {
    tone: "tone",
  },
  properties: [],
  events: {},
  displayName: "MkText",
});
