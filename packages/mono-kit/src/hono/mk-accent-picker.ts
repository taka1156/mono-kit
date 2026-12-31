import "../entries/mk-accent-picker";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAccentPickerProps = MkProps & {
  label?: string;
  size?: "sm";
};

type MkAccentProps = MkProps & {
  value?: string;
  selected?: boolean;
};

export const MkAccentPicker = domComponent<MkAccentPickerProps>({
  tagName: "mk-accent-picker",
  attributes: {
    label: "label",
    size: "size",
  },
  displayName: "MkAccentPicker",
});

export const MkAccent = domComponent<MkAccentProps>({
  tagName: "mk-accent",
  attributes: {
    value: "value",
    selected: "selected",
  },
  displayName: "MkAccent",
});
