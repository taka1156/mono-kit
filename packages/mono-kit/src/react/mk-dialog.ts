import { createComponent } from "@lit/react";
import React from "react";
import { MkDialogElement } from "../entries/mk-dialog";
import type { MkDialogEvents } from "../entries/mk-dialog";
import { mkEvent } from "./_event";

export const MkDialog = createComponent({
  tagName: "mk-dialog",
  elementClass: MkDialogElement,
  react: React,
  events: {
    onClose: mkEvent<MkDialogEvents["mk-close"]>("mk-close"),
  },
  displayName: "MkDialog",
});
