import "../entries/mk-seek";
import type { MkSeekElement, MkSeekEvents } from "../entries/mk-seek";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkSeekProps = MkProps<
  MkSeekElement,
  "value" | "min" | "max" | "label" | "onInput" | "onChange"
> & {
  value?: number | `${number}`;
  min?: number | `${number}`;
  max?: number | `${number}`;
  label?: string;
  onInput?: (event: CustomEvent<MkSeekEvents["mk-input"]>) => void;
  onChange?: (event: CustomEvent<MkSeekEvents["mk-change"]>) => void;
};

export const MkSeek = domComponent<MkSeekProps>({
  tagName: "mk-seek",
  attributes: {
    value: "value",
    min: "min",
    max: "max",
    label: "label",
  },
  properties: [],
  events: {
    onInput: "mk-input",
    onChange: "mk-change",
  },
  displayName: "MkSeek",
});
