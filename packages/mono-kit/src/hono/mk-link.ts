import "../entries/mk-link";
import type { MkLinkElement } from "../entries/mk-link";
import { domComponent } from "./_dom";
import type { MkProps } from "./_props";

type MkLinkProps = MkProps<
  MkLinkElement,
  "href" | "target" | "rel" | "label"
> & {
  href?: string;
  target?: string;
  rel?: string;
  label?: string;
};

export const MkLink = domComponent<MkLinkProps>({
  tagName: "mk-link",
  attributes: {
    href: "href",
    target: "target",
    rel: "rel",
    label: "label",
  },
  properties: [],
  events: {},
  displayName: "MkLink",
});
