import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

/**
 * Lays out a label, a control, a hint and an error. The label and the native control are
 * written by the consumer in the light DOM:
 * <mk-field><label for="a">Label</label><mk-input><input id="a"></mk-input><span slot="hint">Hint</span></mk-field>
 * Put an error message in slot="error" (and aria-invalid="true" on the control).
 */
export class MkField extends LitElement {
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

  render() {
    return html`<div part="field" class="field"><slot></slot><slot name="hint"></slot><slot name="error"></slot></div>`;
  }
}

customElements.define('mk-field', MkField);
