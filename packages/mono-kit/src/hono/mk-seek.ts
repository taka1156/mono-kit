import "../entries/mk-seek";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSeekProps = MkProps & {
  value?: number | `${number}`;
  min?: number | `${number}`;
  max?: number | `${number}`;
  label?: string;
};

export const MkSeek = domComponent<MkSeekProps>({
  tagName: "mk-seek",
  attributes: {
    value: "value",
    min: "min",
    max: "max",
    label: "label",
  },
  displayName: "MkSeek",
});
