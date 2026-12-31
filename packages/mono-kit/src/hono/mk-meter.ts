import "../entries/mk-meter";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkMeterProps = MkProps & {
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
  events: {},
  displayName: "MkMeter",
});
