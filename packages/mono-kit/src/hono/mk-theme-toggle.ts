import "../entries/mk-theme-toggle";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkThemeToggleProps = MkProps & {
  theme?: "light" | "dark";
  label?: string;
};

export const MkThemeToggle = domComponent<MkThemeToggleProps>({
  tagName: "mk-theme-toggle",
  attributes: {
    theme: "theme",
    label: "label",
  },
  displayName: "MkThemeToggle",
});
