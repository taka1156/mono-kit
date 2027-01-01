import "../entries/mk-tabs";
import type {
  MkTabElement,
  MkTabsElement,
  MkTabsEvents,
} from "../entries/mk-tabs";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTabsProps = MkProps<
  MkTabsElement,
  "variant" | "frame" | "label" | "onChange"
> & {
  variant?: "line" | "pill";
  frame?: "boxed" | "none";
  label?: string;
  onChange?: (event: CustomEvent<MkTabsEvents["mk-change"]>) => void;
};

type MkTabProps = MkProps<MkTabElement, "selected" | "disabled"> & {
  selected?: boolean;
  disabled?: boolean;
};

export const MkTabs = domComponent<MkTabsProps>({
  tagName: "mk-tabs",
  attributes: {
    variant: "variant",
    frame: "frame",
    label: "label",
  },
  properties: [],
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
  properties: [],
  events: {},
  displayName: "MkTab",
});
