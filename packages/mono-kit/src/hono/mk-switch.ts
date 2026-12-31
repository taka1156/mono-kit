import "../entries/mk-switch";
import type { MkSwitchElement } from "../entries/mk-switch";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSwitchProps = MkProps<MkSwitchElement>;

export const MkSwitch = domComponent<MkSwitchProps>({
  tagName: "mk-switch",
  attributes: {},
  properties: [],
  events: {},
  displayName: "MkSwitch",
});
