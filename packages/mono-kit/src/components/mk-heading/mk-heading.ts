import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Styles a heading written in the light DOM: <mk-heading variant="bar"><h2>Title</h2></mk-heading>.
 * Variants: plain, accent (accent text), bar (accent line on the left), under (accent line below).
 */
export class MkHeading extends LitElement {
  static properties = { variant: { reflect: true } };

  static styles = [
    base,
    css`
      ::slotted(*) {
        margin: 0;
        line-height: 1.2;
        color: var(--fg);
      }
      :host([variant='accent']) ::slotted(*) {
        color: var(--accent);
        font-family: var(--mono);
        letter-spacing: 0.08em;
      }
      :host([variant='bar']) ::slotted(*) {
        padding-left: var(--space-4);
        border-left: 4px solid var(--accent);
      }
      :host([variant='under']) ::slotted(*) {
        padding-bottom: var(--space-2);
        border-bottom: 2px solid var(--accent);
      }
    `,
  ];

  declare variant: "plain" | "accent" | "bar" | "under";

  constructor() {
    super();
    this.variant = "plain";
  }

  render() {
    return html`<slot></slot>`;
  }
}

defineElement("mk-heading", MkHeading);

declare global {
  interface HTMLElementTagNameMap {
    "mk-heading": MkHeading;
  }
}
