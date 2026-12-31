// The Hono wrappers for hono/jsx/dom (mk-*.ts). Each module imports its per-component entry, so
// importing a wrapper registers its elements; the wrapper renders the tag (see _props.ts).
import { createElement } from "hono/jsx/dom";
import { tagProps } from "./_props";
import type { MkComponent, TagOptions } from "./_props";

/** A wrapper for hono/jsx/dom: the tag with the element's attributes. */
export const domComponent = <P extends object>({
  tagName,
  attributes,
  displayName,
}: TagOptions): MkComponent<P> => {
  const names = new Map(Object.entries(attributes));
  const skip = new Set<string>();
  const component: MkComponent<P> = (props) =>
    createElement(tagName, tagProps(props, names, skip));
  component.displayName = displayName;
  return component;
};
