import "../entries/mk-textarea";
import type { MkTextareaElement } from "../entries/mk-textarea";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTextareaProps = MkProps<MkTextareaElement>;

export const MkTextarea = domComponent<MkTextareaProps>({
  tagName: "mk-textarea",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkTextarea",
});
