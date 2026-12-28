import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Styles a native textarea written in the light DOM: <mk-textarea><textarea id="a"></textarea></mk-textarea>.
 * aria-invalid="true" on the textarea shows the error border. Use inside mk-field for a label.
 */
export class MkTextarea extends LitElement {
  static styles = [
    base,
    css`
      ::slotted(textarea) {
        min-height: 96px;
        padding: var(--space-3) var(--space-4);
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background-color: var(--surface);
        font-size: var(--text-md);
        line-height: 1.6;
        color: var(--fg);
        resize: vertical;
      }
      ::slotted(textarea:focus) {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-soft);
      }
      ::slotted(textarea[aria-invalid='true']) {
        border-color: var(--ng);
      }
      ::slotted(textarea:disabled) {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ];

  render() {
    return html`<slot></slot>`;
  }
}

defineElement("mk-textarea", MkTextarea);

declare global {
  interface HTMLElementTagNameMap {
    "mk-textarea": MkTextarea;
  }
}
