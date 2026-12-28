import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Styles a native text input written in the light DOM: <mk-input><input id="a"></mk-input>.
 * aria-invalid="true" on the input shows the error border. Use inside mk-field for a label.
 */
export class MkInput extends LitElement {
  static styles = [
    base,
    css`
      ::slotted(input) {
        min-height: 44px;
        padding: 0 var(--space-4);
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--surface);
        font: inherit;
        font-size: var(--text-md);
        color: inherit;
      }
      ::slotted(input:focus) {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-soft);
      }
      ::slotted(input[aria-invalid='true']) {
        border-color: var(--ng);
      }
      ::slotted(input:disabled) {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ];

  render() {
    return html`<slot></slot>`;
  }
}

defineElement("mk-input", MkInput);

declare global {
  interface HTMLElementTagNameMap {
    "mk-input": MkInput;
  }
}
