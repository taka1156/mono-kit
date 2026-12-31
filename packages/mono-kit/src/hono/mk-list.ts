import "../entries/mk-list";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkListProps = MkProps & {
  label?: string;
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
  displayName: "MkList",
});

export const MkListItem = domComponent<MkListItemProps>({
  tagName: "mk-list-item",
  attributes: {
    value: "value",
    selected: "selected",
    disabled: "disabled",
  },
  displayName: "MkListItem",
});
