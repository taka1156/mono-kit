import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * Lays out a label, a control, a hint and an error. The label and the native control are
 * written by the consumer in the light DOM:
 * <mk-field><label for="a">Label</label><mk-input><input id="a"></mk-input><span slot="hint">Hint</span></mk-field>
 * Put an error message in slot="error" (and aria-invalid="true" on the control).
 * required marks the label as required; also put `required` on the control itself, which is
 * what forms and screen readers read (the mark is drawn only).
 */
export class MkField extends LitElement {
  static properties = { required: { type: Boolean, reflect: true } };

  static styles = [
    base,
    css`
      .field {
        display: grid;
        gap: var(--space-2);
        width: min(100%, 320px);
      }
      ::slotted(label) {
        font-size: var(--text-sm);
        color: var(--fg-2);
      }
      :host([required]) ::slotted(label)::after {
        content: '*' / '';
        margin-left: var(--space-2);
        color: var(--ng);
      }
      ::slotted([slot='hint']) {
        font-size: var(--text-xs);
        color: var(--fg-2);
      }
      ::slotted([slot='error']) {
        font-size: var(--text-xs);
        color: var(--ng);
      }
    `,
  ];

  declare required: boolean;

  constructor() {
    super();
    this.required = false;
  }

  render() {
    return html`<div part="field" class="field"><slot></slot><slot name="hint"></slot><slot name="error"></slot></div>`;
  }
}

defineElement("mk-field", MkField);

declare global {
  interface HTMLElementTagNameMap {
    "mk-field": MkField;
  }
}
