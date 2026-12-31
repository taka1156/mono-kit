import "../entries/mk-tabs";
import type { MkTabsEvents } from "../entries/mk-tabs";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTabsProps = MkProps & {
  variant?: "line" | "pill";
  label?: string;
  onChange?: (event: CustomEvent<MkTabsEvents["mk-change"]>) => void;
};

type MkTabProps = MkProps & {
  selected?: boolean;
  disabled?: boolean;
};

export const MkTabs = domComponent<MkTabsProps>({
  tagName: "mk-tabs",
  attributes: {
    variant: "variant",
    label: "label",
  },
  events: {
    onChange: "mk-change",
  },
  displayName: "MkTabs",
});

export const MkTab = domComponent<MkTabProps>({
  tagName: "mk-tab",
  attributes: {
    selected: "selected",
    disabled: "disabled",
  },
  events: {},
  displayName: "MkTab",
});
