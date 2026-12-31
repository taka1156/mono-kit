import { createComponent } from "@lit/react";
import React from "react";
import { MkAvatarElement } from "../entries/mk-avatar";

export const MkAvatar = createComponent({
  tagName: "mk-avatar",
  elementClass: MkAvatarElement,
  react: React,
  displayName: "MkAvatar",
});
