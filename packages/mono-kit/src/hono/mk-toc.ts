import "../entries/mk-toc";
import type { MkTocElement, MkTocEvents } from "../entries/mk-toc";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkTocProps = MkProps<MkTocElement, "label" | "offset" | "onChange"> & {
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
  properties: [],
  events: {
    onChange: "mk-change",
  },
  displayName: "MkToc",
});
