import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

/**
 * Site navigation. Put the links inside; aria-current="page" marks the current page.
 * <mk-nav direction="vertical"><a href="/" aria-current="page">Home</a><a href="/about">About</a></mk-nav>
 */
export class MkNav extends LitElement {
  static styles = [
    base,
    css`
      nav {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
        padding: var(--space-2);
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
      }
      :host([direction='vertical']) nav {
        flex-direction: column;
        width: 200px;
      }
      ::slotted(a) {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        min-height: 36px;
        padding: 0 var(--space-4);
        border-radius: var(--radius-sm);
        color: var(--fg-2);
        text-decoration: none;
        font: 600 var(--text-xs) var(--mono);
      }
      ::slotted(a:hover) {
        color: var(--accent);
      }
      ::slotted(a[aria-current='page']) {
        background: var(--chip);
        color: var(--accent);
        box-shadow: inset 0 -2px 0 var(--accent);
      }
    `,
  ];

  render() {
    return html`<nav part="nav"><slot></slot></nav>`;
  }
}

customElements.define('mk-nav', MkNav);
