import { createComponent } from "@lit/react";
import React from "react";
import { MkDialogElement } from "../entries/mk-dialog";

export const MkDialog = createComponent({
  tagName: "mk-dialog",
  elementClass: MkDialogElement,
  react: React,
  displayName: "MkDialog",
});
