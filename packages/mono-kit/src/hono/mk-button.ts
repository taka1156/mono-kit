import "../entries/mk-button";
import type { MkButtonElement } from "../entries/mk-button";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkButtonProps = MkProps<
  MkButtonElement,
  | "variant"
  | "size"
  | "disabled"
  | "loading"
  | "label"
  | "expanded"
  | "haspopup"
> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  loading?: boolean;
  label?: string;
  expanded?: string;
  haspopup?: string;
};

export const MkButton = domComponent<MkButtonProps>({
  tagName: "mk-button",
  attributes: {
    variant: "variant",
    size: "size",
    disabled: "disabled",
    loading: "loading",
    label: "label",
    expanded: "aria-expanded",
    haspopup: "aria-haspopup",
  },
  properties: [],
  events: {},
  displayName: "MkButton",
});
