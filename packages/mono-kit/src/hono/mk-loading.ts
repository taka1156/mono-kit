import "../entries/mk-loading";
import type { MkLoadingElement } from "../entries/mk-loading";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkLoadingProps = MkProps<MkLoadingElement, "kind" | "size" | "label"> & {
  kind?: "spinner" | "dots" | "skeleton";
  size?: number | `${number}`;
  label?: string;
};

export const MkLoading = domComponent<MkLoadingProps>({
  tagName: "mk-loading",
  attributes: {
    kind: "kind",
    size: "size",
    label: "label",
  },
  properties: [],
  events: {},
  displayName: "MkLoading",
});
