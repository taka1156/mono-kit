import "../entries/mk-meter";
import type { MkMeterElement } from "../entries/mk-meter";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkMeterProps = MkProps<
  MkMeterElement,
  "value" | "max" | "unit" | "tone"
> & {
  value?: number | `${number}`;
  max?: number | `${number}`;
  unit?: string;
  tone?: "auto" | "accent";
};

export const MkMeter = domComponent<MkMeterProps>({
  tagName: "mk-meter",
  attributes: {
    value: "value",
    max: "max",
    unit: "unit",
    tone: "tone",
  },
  properties: [],
  events: {},
  displayName: "MkMeter",
});
