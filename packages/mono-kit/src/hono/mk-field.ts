import "../entries/mk-field";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkFieldProps = MkProps & {
  required?: boolean;
};

export const MkField = domComponent<MkFieldProps>({
  tagName: "mk-field",
  attributes: {
    required: "required",
  },
  events: {},
  displayName: "MkField",
});
