import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * A note set apart from the text. kind: point (accent, default), info, warn or danger.
 * <mk-callout kind="warn"><span slot="title">Title</span>Text</mk-callout>
 */
export class MkCallout extends LitElement {
  static properties = { kind: { reflect: true } };

  static styles = [
    base,
    css`
      :host {
        --cc: var(--accent);
      }
      :host([kind='info']) {
        --cc: var(--fg-2);
      }
      :host([kind='warn']) {
        --cc: var(--warn);
      }
      :host([kind='danger']) {
        --cc: var(--ng);
      }
      div {
        max-width: 560px;
        padding: var(--space-4) var(--space-5);
        border-radius: var(--radius-md);
        border: 1px solid color-mix(in srgb, var(--cc) 40%, transparent);
        background: color-mix(in srgb, var(--cc) 8%, var(--surface));
      }
      b {
        display: block;
        color: var(--cc);
        margin-bottom: var(--space-1);
      }
    `,
  ];

  declare kind: "point" | "info" | "warn" | "danger";

  constructor() {
    super();
    this.kind = "point";
  }

  render() {
    return html`<div part="callout"><b part="title"><slot name="title"></slot></b><slot></slot></div>`;
  }
}

defineElement("mk-callout", MkCallout);

declare global {
  interface HTMLElementTagNameMap {
    "mk-callout": MkCallout;
  }
}
