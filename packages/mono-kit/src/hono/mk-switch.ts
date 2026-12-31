import "../entries/mk-switch";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSwitchProps = MkProps;

export const MkSwitch = domComponent<MkSwitchProps>({
  tagName: "mk-switch",
  attributes: {},
  events: {},
  displayName: "MkSwitch",
});
