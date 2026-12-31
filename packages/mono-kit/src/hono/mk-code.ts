import "../entries/mk-code";
import type { MkCodeElement } from "../entries/mk-code";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCodeProps = MkProps<MkCodeElement>;

export const MkCode = domComponent<MkCodeProps>({
  tagName: "mk-code",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkCode",
});
