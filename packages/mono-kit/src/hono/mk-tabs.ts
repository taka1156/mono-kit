import "../entries/mk-tabs";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTabsProps = MkProps & {
  variant?: "line" | "pill";
  label?: string;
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
  displayName: "MkTabs",
});

export const MkTab = domComponent<MkTabProps>({
  tagName: "mk-tab",
  attributes: {
    selected: "selected",
    disabled: "disabled",
  },
  displayName: "MkTab",
});
