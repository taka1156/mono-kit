import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Site navigation. Put the links inside; aria-current="page" marks the current page.
 * A link focused from the keyboard shows an accent outline.
 * variant="plain" drops the frame (background, border and padding), for a nav that sits inside
 * another surface such as mk-app-bar or a drawer (mk-dialog), so no card is nested in it.
 * <mk-nav direction="vertical"><a href="/" aria-current="page">Home</a><a href="/about">About</a></mk-nav>
 */
export class MkNav extends LitElement {
  static properties = {
    direction: { reflect: true },
    variant: { reflect: true },
  };

  static styles = [
    base,
    css`
      nav {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
        padding: var(--space-2);
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
      }
      :host([direction='vertical']) nav {
        flex-direction: column;
        width: 200px;
      }
      :host([variant='plain']) nav {
        padding: 0;
        background: none;
        border: 0;
        border-radius: 0;
      }
      :host([variant='plain'][direction='vertical']) nav {
        width: auto;
      }
      ::slotted(a) {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        min-height: 36px;
        padding: 0 var(--space-4);
        border-radius: var(--radius-sm);
        color: var(--fg-2);
        text-decoration: none;
        font: 600 var(--text-md) var(--mono);
      }
      ::slotted(a:hover) {
        color: var(--accent);
      }
      /* The links stay in the light DOM, where the base focus rule does not reach. */
      ::slotted(a:focus-visible) {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
      ::slotted(a[aria-current='page']) {
        background: var(--chip);
        color: var(--accent);
        box-shadow: inset 0 -2px 0 var(--accent);
      }
    `,
  ];

  declare direction: "row" | "vertical";
  declare variant: "boxed" | "plain";

  constructor() {
    super();
    this.direction = "row";
    this.variant = "boxed";
  }

  render() {
    return html`<nav part="nav"><slot></slot></nav>`;
  }
}

defineElement("mk-nav", MkNav);

declare global {
  interface HTMLElementTagNameMap {
    "mk-nav": MkNav;
  }
}
