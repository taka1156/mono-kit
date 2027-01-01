// What every Hono wrapper takes besides its element's own attributes, and how a wrapper's props
// go on its tag. The element's attributes go out under their attribute names as HTML attributes
// (true as an empty attribute; false and non-primitive values left out), the element's
// properties without an attribute never go on the tag, and everything else (class, id, style,
// slot, aria-*, data-*, children…) goes to the tag as hono/jsx takes it.
import type { Child, CSSProperties, JSX, JSXNode, RefObject } from "hono/jsx";

/** A ref to the element: an object, or a callback that may return its cleanup. */
export type MkRef<E> =
  | RefObject<E | null>
  | ((element: E | null) => void | (() => void));

/** The DOM event handlers hono/jsx takes on a tag (onClick and the rest). */
type DomEvents = {
  [
    K in keyof JSX.HTMLAttributes as K extends `on${string}` ? K : never
  ]?: JSX.HTMLAttributes[K];
};

/**
 * The standard attributes, the DOM event handlers, children and the ref every wrapper takes.
 * `Own` names the wrapper's own handler props (onChange for mk-change…), which replace the DOM
 * handlers of the same name.
 */
export type MkProps<E extends HTMLElement, Own extends string = never> = Omit<
  DomEvents,
  Own
> & {
  class?: string;
  className?: string;
  id?: string;
  style?: string | CSSProperties;
  slot?: string;
  part?: string;
  role?: string;
  title?: string;
  children?: Child;
  ref?: MkRef<E>;
  [aria: `aria-${string}`]: string | number | boolean | undefined;
  [data: `data-${string}`]: string | number | boolean | undefined;
};

/** A wrapper: a function component that renders its tag, in hono/jsx/dom and in hono/jsx. */
export type MkComponent<P> = {
  (props: P): JSXNode;
  displayName?: string;
};

export type TagOptions = {
  tagName: string;
  /** Element property → attribute name, from the extracted data. */
  attributes: Record<string, string>;
  /** The element's properties without an attribute (objects, arrays, functions). */
  properties: Array<string>;
  displayName: string;
};

const attributeValue = (value: unknown): string | undefined => {
  if (value === true) {
    return "";
  }
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  return undefined;
};

/** The props of a wrapper as they go on its tag, leaving out the keys in `skip`. */
export const tagProps = (
  props: object,
  attributes: ReadonlyMap<string, string>,
  skip: ReadonlySet<string>,
) =>
  Object.fromEntries(
    Object.entries(props).flatMap(([key, value]: [string, unknown]) => {
      if (skip.has(key)) {
        return [];
      }
      const attribute = attributes.get(key);
      if (attribute === undefined) {
        return [[key, value]];
      }
      const text = attributeValue(value);
      return text === undefined ? [] : [[attribute, text]];
    }),
  );
