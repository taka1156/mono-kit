import "../entries/mk-textarea";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTextareaProps = MkProps;

export const MkTextarea = domComponent<MkTextareaProps>({
  tagName: "mk-textarea",
  attributes: {},
  events: {},
  displayName: "MkTextarea",
});
