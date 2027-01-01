import "../entries/mk-avatar";
import type { MkAvatarElement } from "../entries/mk-avatar";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAvatarProps = MkProps<MkAvatarElement, "size"> & {
  size?: "sm" | "md" | "lg";
};

export const MkAvatar = domComponent<MkAvatarProps>({
  tagName: "mk-avatar",
  attributes: {
    size: "size",
  },
  properties: [],
  events: {},
  displayName: "MkAvatar",
});
