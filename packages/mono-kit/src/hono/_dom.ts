// The Hono wrappers for hono/jsx/dom (mk-*.ts). Each module imports its per-component entry, so
// importing a wrapper registers its elements; the wrapper renders the tag (see _props.ts). The
// event handlers never go to the tag: after each render the wrapper adds the current ones to the
// element with addEventListener under their mk-* names, having removed the previous ones, and it
// removes them when the element goes.
import { createElement, useLayoutEffect, useRef } from "hono/jsx/dom";
import { tagProps } from "./_props";
import type { MkComponent, TagOptions } from "./_props";

type DomOptions = TagOptions & {
  /** Handler prop → event name (onChange → mk-change). */
  events: Record<string, string>;
};

const isListener = (value: unknown): value is EventListener =>
  typeof value === "function";

/** A wrapper for hono/jsx/dom: the tag with the element's attributes and event handlers. */
export const domComponent = <P extends object>({
  tagName,
  attributes,
  events,
  displayName,
}: DomOptions): MkComponent<P> => {
  const names = new Map(Object.entries(attributes));
  const handlers = Object.entries(events);
  const skip = new Set(Object.keys(events));
  const Component: MkComponent<P> = (props) => {
    const element = useRef<HTMLElement | null>(null);
    const values = new Map<string, unknown>(Object.entries(props));
    const listeners = handlers.map(([prop]) => values.get(prop));
    useLayoutEffect(() => {
      const node = element.current;
      if (!node) {
        return;
      }
      const added = handlers.flatMap(
        ([, type], i): Array<[string, EventListener]> => {
          const listener = listeners[i];
          return isListener(listener) ? [[type, listener]] : [];
        },
      );
      for (const [type, listener] of added) {
        node.addEventListener(type, listener);
      }
      return () => {
        for (const [type, listener] of added) {
          node.removeEventListener(type, listener);
        }
      };
    });
    return createElement(tagName, {
      ...tagProps(props, names, skip),
      ref: element,
    });
  };
  Component.displayName = displayName;
  return Component;
};
