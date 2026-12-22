import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

/** A paragraph of body text. tone="muted" for secondary text; <strong> inside uses the accent. */
export class MkText extends LitElement {
  static styles = [
    base,
    css`
      p {
        margin: 0;
        max-width: 60ch;
        color: var(--t-fg, inherit);
      }
      :host([tone='muted']) {
        --t-fg: var(--fg-2);
      }
      ::slotted(strong) {
        color: var(--accent);
      }
    `,
  ];

  render() {
    return html`<p part="text"><slot></slot></p>`;
  }
}

customElements.define('mk-text', MkText);
