import "../entries/mk-code";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkCodeProps = MkProps;

export const MkCode = domComponent<MkCodeProps>({
  tagName: "mk-code",
  attributes: {},
  events: {},
  displayName: "MkCode",
});
