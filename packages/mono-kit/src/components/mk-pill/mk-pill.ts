import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/** A status pill. level: ok, warn, danger, muted (default) or accent. */
export class MkPill extends LitElement {
  static properties = { level: { reflect: true } };

  static styles = [
    base,
    css`
      :host {
        --pc: var(--fg-2);
      }
      :host([level='ok']) {
        --pc: var(--ok);
      }
      :host([level='warn']) {
        --pc: var(--warn);
      }
      :host([level='danger']) {
        --pc: var(--ng);
      }
      :host([level='accent']) {
        --pc: var(--accent);
      }
      .pill {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-1) var(--space-3);
        border-radius: var(--radius-full);
        font-size: var(--text-sm);
        font-weight: 700;
        background: color-mix(in srgb, var(--pc) 14%, transparent);
        color: var(--pc);
        border: 1px solid color-mix(in srgb, var(--pc) 35%, transparent);
      }
      .pill::before {
        content: '';
        width: 7px;
        height: 7px;
        border-radius: var(--radius-full);
        background: currentColor;
      }
    `,
  ];

  declare level: "muted" | "ok" | "warn" | "danger" | "accent";

  constructor() {
    super();
    this.level = "muted";
  }

  render() {
    return html`<span part="pill" class="pill"><slot></slot></span>`;
  }
}

defineElement("mk-pill", MkPill);

declare global {
  interface HTMLElementTagNameMap {
    "mk-pill": MkPill;
  }
}
