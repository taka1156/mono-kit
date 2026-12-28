import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * A menu button with a three-line (hamburger) icon, to open a menu or a side drawer.
 * <mk-menu-button label="Menu"></mk-menu-button>
 * A click is an ordinary click; opening the menu is the consumer's job. Set expanded while
 * the menu is open: the button reports it (aria-expanded) and the icon turns into an ×.
 * label is the accessible name (default "Menu").
 */
export class MkMenuButton extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static properties = {
    expanded: { type: Boolean, reflect: true },
    label: {},
  };

  static styles = [
    base,
    css`
      button {
        display: inline-grid;
        place-items: center;
        width: 40px;
        height: 40px;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--surface);
        color: var(--fg);
        cursor: pointer;
        transition: color 0.15s, border-color 0.15s;
      }
      button:hover {
        color: var(--accent);
        border-color: var(--accent);
      }
      .bars {
        position: relative;
        width: 18px;
        height: 14px;
      }
      .bars i {
        position: absolute;
        left: 0;
        width: 100%;
        height: 2px;
        border-radius: var(--radius-full);
        background: currentColor;
        transition: transform 0.2s, opacity 0.2s;
      }
      .bars i:nth-child(1) {
        top: 0;
      }
      .bars i:nth-child(2) {
        top: 6px;
      }
      .bars i:nth-child(3) {
        top: 12px;
      }
      :host([expanded]) .bars i:nth-child(1) {
        transform: translateY(6px) rotate(45deg);
      }
      :host([expanded]) .bars i:nth-child(2) {
        opacity: 0;
      }
      :host([expanded]) .bars i:nth-child(3) {
        transform: translateY(-6px) rotate(-45deg);
      }
      @media (prefers-reduced-motion: reduce) {
        button,
        .bars i {
          transition: none;
        }
      }
    `,
  ];

  declare expanded: boolean;
  declare label: string;

  constructor() {
    super();
    this.expanded = false;
    this.label = "Menu";
  }

  render() {
    return html`<button part="button" type="button" aria-label=${this.label} aria-expanded=${this.expanded ? "true" : "false"}
      ><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span
    ></button>`;
  }
}

defineElement("mk-menu-button", MkMenuButton);

declare global {
  interface HTMLElementTagNameMap {
    "mk-menu-button": MkMenuButton;
  }
}
