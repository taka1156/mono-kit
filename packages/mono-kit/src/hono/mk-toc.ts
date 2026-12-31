import "../entries/mk-toc";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTocProps = MkProps & {
  label?: string;
  offset?: number | `${number}`;
};

export const MkToc = domComponent<MkTocProps>({
  tagName: "mk-toc",
  attributes: {
    label: "label",
    offset: "offset",
  },
  displayName: "MkToc",
});
