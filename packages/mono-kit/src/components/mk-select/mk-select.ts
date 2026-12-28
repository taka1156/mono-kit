import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Styles a native select written in the light DOM: <mk-select><select id="a">…</select></mk-select>.
 * aria-invalid="true" on the select shows the error border. Use inside mk-field for a label.
 */
export class MkSelect extends LitElement {
  static styles = [
    base,
    css`
      ::slotted(select) {
        min-height: 44px;
        padding: 0 calc(var(--space-6) + var(--space-4)) 0 var(--space-4);
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background-color: var(--surface);
        background-image: linear-gradient(45deg, transparent 50%, var(--fg-2) 50%),
          linear-gradient(135deg, var(--fg-2) 50%, transparent 50%);
        background-position: calc(100% - 18px) 50%, calc(100% - 13px) 50%;
        background-size: 5px 5px;
        background-repeat: no-repeat;
        font: inherit;
        font-size: var(--text-md);
        color: var(--fg);
        appearance: none;
        cursor: pointer;
      }
      ::slotted(select:focus) {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-soft);
      }
      ::slotted(select[aria-invalid='true']) {
        border-color: var(--ng);
      }
      ::slotted(select:disabled) {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ];

  render() {
    return html`<slot></slot>`;
  }
}

defineElement("mk-select", MkSelect);

declare global {
  interface HTMLElementTagNameMap {
    "mk-select": MkSelect;
  }
}
