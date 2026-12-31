// The event names the React wrappers pass to createComponent. @lit/react reads a handler's event
// type from an EventName brand; this gives the brand the detail type from the component's event
// map (MkTabsEvents and the rest) without a type assertion.
import type { EventName } from "@lit/react";

const isMkEvent = <T>(name: string): name is EventName<CustomEvent<T>> =>
  name.startsWith("mk-");

export const mkEvent = <T>(name: `mk-${string}`): EventName<CustomEvent<T>> => {
  if (isMkEvent<T>(name)) {
    return name;
  }
  throw new TypeError(`${name} is not an mk-* event`);
};
