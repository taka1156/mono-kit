import "../entries/mk-avatar";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkAvatarProps = MkProps & {
  size?: "sm" | "md" | "lg";
};

export const MkAvatar = domComponent<MkAvatarProps>({
  tagName: "mk-avatar",
  attributes: {
    size: "size",
  },
  events: {},
  displayName: "MkAvatar",
});
