import "../entries/mk-field";
import type { MkFieldElement } from "../entries/mk-field";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkFieldProps = MkProps<MkFieldElement, "required"> & {
  required?: boolean;
};

export const MkField = domComponent<MkFieldProps>({
  tagName: "mk-field",
  attributes: {
    required: "required",
  },
  properties: [],
  events: {},
  displayName: "MkField",
});
