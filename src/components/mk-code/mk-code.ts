import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

/**
 * A code block. The code goes inside as text; wrap tokens in <span class="k"> (keyword,
 * accent), <span class="s"> (string, ok color) or <span class="m"> (comment, muted).
 * Anything with slot="header" (a file name, a copy button) goes in a header row.
 */
export class MkCode extends LitElement {
  static properties = { _header: { state: true } };
  static styles = [
    base,
    css`
      .code {
        width: min(100%, 560px);
        border-radius: var(--radius-md);
        overflow: hidden;
        border: 1px solid var(--line);
        background: var(--chip);
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--space-2) var(--space-4);
        border-bottom: 1px solid var(--line);
        font: 500 var(--text-xs) var(--mono);
        color: var(--fg-2);
      }
      pre {
        margin: 0;
        padding: var(--space-4) var(--space-4);
        font: var(--text-sm) / 1.6 var(--mono);
        overflow-x: auto;
      }
      ::slotted(.k) {
        color: var(--accent);
      }
      ::slotted(.s) {
        color: var(--ok);
      }
      ::slotted(.m) {
        color: var(--fg-2);
      }
    `,
  ];

  declare _header: boolean;

  constructor() {
    super();
    this._header = false;
  }

  render() {
    return html`<div part="code" class="code"
      ><header part="header" ?hidden=${!this._header}
        ><slot name="header" @slotchange=${this.onHeader}></slot></header
      ><pre part="pre"><slot></slot></pre
    ></div>`;
  }

  private onHeader(e: Event): void {
    this._header = (e.target as HTMLSlotElement).assignedNodes().length > 0;
  }
}

customElements.define('mk-code', MkCode);
