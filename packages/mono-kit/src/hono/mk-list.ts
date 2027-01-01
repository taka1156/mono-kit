import "../entries/mk-list";
import type {
  MkListElement,
  MkListEvents,
  MkListItemElement,
} from "../entries/mk-list";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkListProps = MkProps<MkListElement, "label" | "onChange"> & {
  label?: string;
  onChange?: (event: CustomEvent<MkListEvents["mk-change"]>) => void;
};

type MkListItemProps = MkProps<
  MkListItemElement,
  "value" | "selected" | "disabled"
> & {
  value?: string;
  selected?: boolean;
  disabled?: boolean;
};

export const MkList = domComponent<MkListProps>({
  tagName: "mk-list",
  attributes: {
    label: "label",
  },
  properties: [],
  events: {
    onChange: "mk-change",
  },
  displayName: "MkList",
});

export const MkListItem = domComponent<MkListItemProps>({
  tagName: "mk-list-item",
  attributes: {
    value: "value",
    selected: "selected",
    disabled: "disabled",
  },
  properties: [],
  events: {},
  displayName: "MkListItem",
});
