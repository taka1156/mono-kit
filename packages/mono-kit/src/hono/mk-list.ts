import "../entries/mk-list";
import type { MkListEvents } from "../entries/mk-list";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkListProps = MkProps & {
  label?: string;
  onChange?: (event: CustomEvent<MkListEvents["mk-change"]>) => void;
};

type MkListItemProps = MkProps & {
  value?: string;
  selected?: boolean;
  disabled?: boolean;
};

export const MkList = domComponent<MkListProps>({
  tagName: "mk-list",
  attributes: {
    label: "label",
  },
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
  events: {},
  displayName: "MkListItem",
});
