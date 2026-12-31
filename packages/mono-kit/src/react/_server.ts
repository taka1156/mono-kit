// The React wrappers for Node and Workers (server/*.ts). A wrapper only renders its tag: it never
// imports the element classes, so nothing on the server defines or evaluates a component. The
// element's attributes go out as HTML attributes (true as an empty attribute, false and
// non-primitive values left out), the event handlers are dropped, and everything else goes to the
// tag as React passes it, the same split createComponent makes in the browser. Each server/*.ts
// module types its wrappers as the browser ones.
import { createElement, forwardRef } from "react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";

type Options = {
  tagName: string;
  /** Element property → attribute name, from the extracted data. */
  attributes: Record<string, string>;
  /** The handler props (onChange and the rest), which only the browser wrapper listens to. */
  events: Array<string>;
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

/** The server counterpart of createComponent: the tag alone. */
export const serverComponent = ({
  tagName,
  attributes,
  events,
  displayName,
}: Options): ForwardRefExoticComponent<object & RefAttributes<HTMLElement>> => {
  const handlers = new Set(events);
  const names = new Map(Object.entries(attributes));
  // A prop as it goes on the tag: [name, value], or nothing.
  const onTag = ([key, value]: [string, unknown]): Array<[string, unknown]> => {
    if (handlers.has(key)) {
      return [];
    }
    const attribute = names.get(key);
    if (attribute === undefined) {
      return [[key === "className" ? "class" : key, value]];
    }
    const text = attributeValue(value);
    return text === undefined ? [] : [[attribute, text]];
  };
  const component = forwardRef<HTMLElement, object>((props, ref) =>
    createElement(tagName, {
      ...Object.fromEntries(Object.entries(props).flatMap(onTag)),
      ref,
    }),
  );
  component.displayName = displayName;
  return component;
};
