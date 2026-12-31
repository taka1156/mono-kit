import "../entries/mk-theme-toggle";
import type { MkThemeToggleEvents } from "../entries/mk-theme-toggle";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkThemeToggleProps = MkProps & {
  theme?: "light" | "dark";
  label?: string;
  onChange?: (event: CustomEvent<MkThemeToggleEvents["mk-change"]>) => void;
};

export const MkThemeToggle = domComponent<MkThemeToggleProps>({
  tagName: "mk-theme-toggle",
  attributes: {
    theme: "theme",
    label: "label",
  },
  events: {
    onChange: "mk-change",
  },
  displayName: "MkThemeToggle",
});
