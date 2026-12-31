// The Hono wrappers for hono/jsx on the server, in Workers and Node (server/*.ts). A wrapper only
// renders its tag with hono/jsx (see _props.ts): it never imports the element classes, so nothing
// on the server defines or evaluates a component. The event handlers, the ref and the element's
// properties without an attribute are left out. Each server/*.ts module types its wrappers as the
// hono/jsx/dom ones.
import { jsx } from "hono/jsx";
import type { Child } from "hono/jsx";
import { tagProps } from "./_props";
import type { MkComponent, TagOptions } from "./_props";

type ServerOptions = TagOptions & {
  /** The handler props (onChange and the rest), which only the hono/jsx/dom wrapper listens to. */
  events: Array<string>;
};

/** The server counterpart of domComponent: the tag alone. */
export const serverComponent = ({
  tagName,
  attributes,
  properties,
  events,
  displayName,
}: ServerOptions): MkComponent<{ children?: Child }> => {
  const names = new Map(Object.entries(attributes));
  const skip = new Set(["ref", ...properties, ...events]);
  // hono/jsx renders the children given as arguments, not those among the props.
  const Component: MkComponent<{ children?: Child }> = ({
    children,
    ...props
  }) => jsx(tagName, tagProps(props, names, skip), children);
  Component.displayName = displayName;
  return Component;
};
