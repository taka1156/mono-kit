import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';
import { adoptLightSheet } from '../_shared/light-sheet';

// Styles for the consumer's own rich HTML (rendered Markdown). Shadow styles cannot reach
// nested elements such as a link inside a paragraph, so this sheet is added to the document
// (see adoptLightSheet).
const proseStyles = css`
  mk-prose > * {
    margin: 0;
  }
  mk-prose > * + * {
    margin-top: var(--space-5);
  }
  mk-prose > :is(h2, h3, h4) {
    line-height: 1.3;
    color: var(--fg);
  }
  mk-prose > * + :is(h2, h3, h4) {
    margin-top: var(--space-6);
  }
  mk-prose > h2 {
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--line);
    font-size: var(--text-lg);
  }
  mk-prose > h3 {
    font-size: var(--text-md);
  }
  mk-prose > h4 {
    font-size: var(--text-md);
    color: var(--fg-2);
  }
  mk-prose a {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 1px;
  }
  mk-prose a:hover {
    text-decoration-thickness: 2px;
  }
  mk-prose :is(ul, ol) {
    padding-inline-start: var(--space-6);
  }
  mk-prose li + li,
  mk-prose li > :is(ul, ol) {
    margin-top: var(--space-2);
  }
  mk-prose > blockquote {
    padding: var(--space-2) var(--space-5);
    border-left: 4px solid var(--line);
    color: var(--fg-2);
  }
  mk-prose > blockquote > * {
    margin: 0;
  }
  mk-prose > blockquote > * + * {
    margin-top: var(--space-3);
  }
  mk-prose :not(pre) > code {
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--chip);
    font-family: var(--mono);
    font-size: var(--text-sm);
  }
  mk-prose > pre {
    padding: var(--space-4);
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    background: var(--chip);
    font: var(--text-sm) / 1.6 var(--mono);
    overflow-x: auto;
  }
  mk-prose > pre > code {
    font: inherit;
  }
  mk-prose img {
    max-width: 100%;
    height: auto;
    border-radius: var(--radius-md);
  }
  /* A wide table scrolls on its own instead of widening the text. */
  mk-prose > table {
    display: block;
    width: max-content;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
    font-size: var(--text-sm);
  }
  mk-prose > table :is(th, td) {
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--line);
    text-align: left;
  }
  mk-prose > table th {
    background: var(--chip);
    color: var(--fg-2);
    font: 700 var(--text-xs) var(--mono);
  }
  mk-prose > hr {
    border: 0;
    border-top: 1px solid var(--line);
  }
`;

/**
 * Styles rich HTML written in the light DOM, such as rendered Markdown: h2–h4, p, a, ul / ol,
 * blockquote, code, pre, img, table and hr. Images never grow wider than the text, and a wide
 * table or code block scrolls on its own. Only the tokens set the look; the page's own CSS can
 * still apply to the elements.
 * <mk-prose><h2>Title</h2><p>Text with <a href="https://example.com/">a link</a>.</p>…</mk-prose>
 */
export class MkProse extends LitElement {
  static styles = [
    base,
    css`
      .prose {
        width: min(100%, 720px);
        line-height: 1.8;
        color: var(--fg);
        overflow-wrap: break-word;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    adoptLightSheet(this, proseStyles);
  }

  render() {
    return html`<div part="prose" class="prose"><slot></slot></div>`;
  }
}

customElements.define('mk-prose', MkProse);
