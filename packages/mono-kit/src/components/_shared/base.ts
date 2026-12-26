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
// fires on its class (`static events = ['mk-change'] as const`) and passes that class here,
// so only a declared name type-checks; the distribution build reads the same list.
export function emit<
  C extends { readonly events: ReadonlyArray<`mk-${string}`> },
  T,
>(el: HTMLElement, owner: C, name: C["events"][number], detail: T): void {
  el.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}
