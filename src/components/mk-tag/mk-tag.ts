import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

/** A tag for articles or feeds. The selected attribute marks it with the accent. */
export class MkTag extends LitElement {
  static properties = { selected: { type: Boolean, reflect: true } };

  static styles = [
    base,
    css`
      span {
        display: inline-block;
        padding: var(--space-1) var(--space-3);
        border-radius: var(--radius-sm);
        background: var(--chip);
        color: var(--fg-2);
        font: 500 var(--text-xs) var(--mono);
      }
      :host([selected]) span {
        background: var(--accent-soft);
        color: var(--accent);
      }
    `,
  ];

  declare selected: boolean;

  constructor() {
    super();
    this.selected = false;
  }

  render() {
    return html`<span part="tag"><slot></slot></span>`;
  }
}

customElements.define('mk-tag', MkTag);
