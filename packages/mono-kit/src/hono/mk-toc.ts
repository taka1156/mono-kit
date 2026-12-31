import "../entries/mk-toc";
import type { MkTocEvents } from "../entries/mk-toc";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTocProps = MkProps & {
  label?: string;
  offset?: number | `${number}`;
  onChange?: (event: CustomEvent<MkTocEvents["mk-change"]>) => void;
};

export const MkToc = domComponent<MkTocProps>({
  tagName: "mk-toc",
  attributes: {
    label: "label",
    offset: "offset",
  },
  events: {
    onChange: "mk-change",
  },
  displayName: "MkToc",
});
