// The Hono wrappers for hono/jsx/dom (mk-*.ts). Each module imports its per-component entry, so
// importing a wrapper registers its elements; the wrapper renders the tag (see _props.ts). The
// event handlers never go to the tag: after each render the wrapper adds the current ones to the
// element with addEventListener under their mk-* names, having removed the previous ones, and it
// removes them when the element goes. The element's properties without an attribute (objects,
// arrays, functions) are set on the element after each render, and a ref passed to the wrapper
// gets the element as well as the wrapper's own.
import {
  createElement,
  useCallback,
  useLayoutEffect,
  useRef,
} from "hono/jsx/dom";
import { tagProps } from "./_props";
import type { MkComponent, TagOptions } from "./_props";

type DomOptions = TagOptions & {
  /** Handler prop → event name (onChange → mk-change). */
  events: Record<string, string>;
};

const isListener = (value: unknown): value is EventListener =>
  typeof value === "function";

const isRefCallback = (
  value: unknown,
): value is (element: HTMLElement | null) => void | (() => void) =>
  typeof value === "function";

const isRefObject = (
  value: unknown,
): value is { current: HTMLElement | null } =>
  typeof value === "object" && value !== null && "current" in value;

// Gives the element to the ref passed to the wrapper; returns how to take it back.
const forward = (ref: unknown, node: HTMLElement): (() => void) => {
  if (isRefCallback(ref)) {
    const cleanup = ref(node);
    return typeof cleanup === "function"
      ? cleanup
      : () => {
          ref(null);
        };
  }
  if (isRefObject(ref)) {
    ref.current = node;
    return () => {
      ref.current = null;
    };
  }
  return () => undefined;
};

/** A wrapper for hono/jsx/dom: the tag with the element's attributes, properties and handlers. */
export const domComponent = <P extends object>({
  tagName,
  attributes,
  properties,
  events,
  displayName,
}: DomOptions): MkComponent<P> => {
  const names = new Map(Object.entries(attributes));
  const handlers = Object.entries(events);
  const skip = new Set(["ref", ...properties, ...Object.keys(events)]);
  const Component: MkComponent<P> = (props) => {
    const element = useRef<HTMLElement | null>(null);
    const values = new Map<string, unknown>(Object.entries(props));
    const listeners = handlers.map(([prop]) => values.get(prop));
    const ref = values.get("ref");
    const setElement = useCallback(
      (node: HTMLElement | null) => {
        element.current = node;
        if (!node) {
          return;
        }
        const release = forward(ref, node);
        return () => {
          element.current = null;
          release();
        };
      },
      [ref],
    );
    useLayoutEffect(() => {
      const node = element.current;
      if (!node) {
        return;
      }
      for (const name of properties) {
        if (values.has(name)) {
          Reflect.set(node, name, values.get(name));
        }
      }
    });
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
      ref: setElement,
    });
  };
  Component.displayName = displayName;
  return Component;
};
