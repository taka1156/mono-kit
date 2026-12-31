import "../entries/mk-accent-picker";
import type { MkAccentPickerEvents } from "../entries/mk-accent-picker";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAccentPickerProps = MkProps & {
  label?: string;
  size?: "sm";
  onChange?: (event: CustomEvent<MkAccentPickerEvents["mk-change"]>) => void;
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
  events: {
    onChange: "mk-change",
  },
  displayName: "MkAccentPicker",
});

export const MkAccent = domComponent<MkAccentProps>({
  tagName: "mk-accent",
  attributes: {
    value: "value",
    selected: "selected",
  },
  events: {},
  displayName: "MkAccent",
});
