import { css } from "lit";

// Resets that a page usually sets globally. Global styles do not reach into a shadow root,
// so every component includes these. The host itself takes no box (display: contents), so
// the element inside the shadow root lays out as if it stood in the page.
export const base = css`
  :host {
    display: contents;
  }
  * {
    box-sizing: border-box;
    min-width: 0;
  }
  button,
  select,
  input {
    font: inherit;
    color: inherit;
  }
  [hidden] {
    display: none !important;
  }
  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
`;

// One event naming pattern for every component: `mk-<what happened>`, bubbling and
// crossing shadow roots, with the details in `detail`. A component declares the events it
// fires on its class (`static events = ['mk-change'] as const`) and the detail of each in
// an exported map (`declare static readonly eventTypes: MkTabsEvents`), and passes that
// class here, so only a declared name with the detail its map gives type-checks; the
// distribution build reads the same list.
export function emit<
  C extends {
    readonly events: ReadonlyArray<`mk-${string}`>;
    readonly eventTypes: object;
  },
  N extends C["events"][number],
>(
  el: HTMLElement,
  owner: C,
  name: N,
  detail: N extends keyof C["eventTypes"] ? C["eventTypes"][N] : never,
): void {
  el.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}
