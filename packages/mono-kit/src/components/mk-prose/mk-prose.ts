import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { codeColors } from "../_shared/code-colors";
import { defineElement } from "../_shared/define";
import { adoptLightSheet } from "../_shared/light-sheet";

// Styles for the consumer's own rich HTML (rendered Markdown). Shadow styles cannot reach
// nested elements such as a link inside a paragraph, so this sheet is added to the document
// (see adoptLightSheet). Besides plain HTML it covers the shapes that GFM Markdown takes
// through marked, marked-alert and Shiki: task lists, strikethrough, alerts, details and
// highlighted code blocks.
const proseStyles = css`
  mk-prose {
    ${codeColors}
  }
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
  /* GFM task list: marked writes <li><input type="checkbox" disabled> text</li> (inside a <p>
     in a loose list). The box takes the bullet's place. */
  mk-prose li:has(> input[type='checkbox']:first-child, > p:first-child > input[type='checkbox']:first-child) {
    list-style: none;
  }
  mk-prose li > input[type='checkbox']:first-child,
  mk-prose li > p:first-child > input[type='checkbox']:first-child {
    appearance: none;
    display: inline-grid;
    place-items: center;
    width: 16px;
    height: 16px;
    margin: 0 var(--space-3) 0 calc(var(--space-6) * -1);
    vertical-align: -0.15em;
    border: 1px solid var(--line);
    border-radius: calc(var(--radius-sm) / 2);
    background: var(--surface);
  }
  mk-prose li > input[type='checkbox']:first-child:checked,
  mk-prose li > p:first-child > input[type='checkbox']:first-child:checked {
    border-color: var(--accent);
    background: var(--accent);
  }
  mk-prose li > input[type='checkbox']:first-child:checked::after,
  mk-prose li > p:first-child > input[type='checkbox']:first-child:checked::after {
    content: '';
    width: 8px;
    height: 5px;
    border-left: 2px solid var(--on-accent);
    border-bottom: 2px solid var(--on-accent);
    transform: translateY(-1px) rotate(-45deg);
  }
  mk-prose del {
    color: var(--fg-2);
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
  /* Shiki's <pre class="shiki"> sets its own background and color to --code-background and
     --code-foreground, and each token's color to a --code-token-* variable. A code block in a
     <details> body looks the same. */
  mk-prose > pre,
  mk-prose > details > pre {
    padding: var(--space-4);
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    background: var(--code-background);
    color: var(--code-foreground);
    font: var(--text-sm) / 1.6 var(--mono);
    overflow-x: auto;
  }
  mk-prose > pre > code,
  mk-prose > details > pre > code {
    font: inherit;
  }
  mk-prose > pre:focus-visible,
  mk-prose > details > pre:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  /* GFM alerts as marked-alert writes them: <div class="markdown-alert markdown-alert-note">
     with <p class="markdown-alert-title">. Same look as mk-callout: note is info, tip and
     important are point, warning is warn and caution is danger. */
  mk-prose > .markdown-alert {
    --cc: var(--fg-2);
    padding: var(--space-4) var(--space-5);
    border-radius: var(--radius-md);
    border: 1px solid color-mix(in srgb, var(--cc) 40%, transparent);
    background: color-mix(in srgb, var(--cc) 8%, var(--surface));
  }
  mk-prose > :is(.markdown-alert-tip, .markdown-alert-important) {
    --cc: var(--accent);
  }
  mk-prose > .markdown-alert-warning {
    --cc: var(--warn);
  }
  mk-prose > .markdown-alert-caution {
    --cc: var(--ng);
  }
  mk-prose > .markdown-alert > * {
    margin: 0;
  }
  mk-prose > .markdown-alert > * + * {
    margin-top: var(--space-3);
  }
  mk-prose > .markdown-alert > .markdown-alert-title {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    color: var(--cc);
    font-weight: 700;
  }
  mk-prose > .markdown-alert > .markdown-alert-title + * {
    margin-top: var(--space-1);
  }
  mk-prose .markdown-alert-title svg {
    flex: none;
    margin: 0;
    fill: currentColor;
  }
  /* <details> written in the Markdown, with the look of one mk-accordion item. */
  mk-prose > details {
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    background: var(--surface);
  }
  /* A block, not a flex row: the title may hold inline code or links, which a flex row
     would pull apart into separate items. align-content centers the text in the 44px row,
     and the arrow sits at the right end on its own. */
  mk-prose > details > summary {
    /* The arrow's box: 8px plus its 2px border. */
    --arrow-w: 10px;
    position: relative;
    display: block;
    align-content: center;
    min-height: 44px;
    padding: 0 calc(var(--space-4) + var(--arrow-w) + var(--space-3)) 0 var(--space-4);
    font-weight: 700;
    list-style: none;
    cursor: pointer;
  }
  mk-prose > details > summary::-webkit-details-marker {
    display: none;
  }
  mk-prose > details > summary::after {
    content: '';
    position: absolute;
    top: calc(50% - var(--arrow-w) / 2);
    right: var(--space-4);
    width: 8px;
    height: 8px;
    border-right: 2px solid var(--fg-2);
    border-bottom: 2px solid var(--fg-2);
    transform: translateY(-2px) rotate(45deg);
    transition: transform 0.15s;
  }
  mk-prose > details[open] > summary::after {
    transform: translateY(2px) rotate(-135deg);
  }
  mk-prose > details > summary:hover {
    color: var(--accent);
  }
  mk-prose > details > summary:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  /* The body is inset with margins, so each element keeps its own padding: a list keeps
     the room for its markers, a code block its inner space. */
  mk-prose > details > :not(summary) {
    margin: 0 var(--space-4);
  }
  mk-prose > details > :not(summary) + :not(summary) {
    margin-top: var(--space-3);
  }
  mk-prose > details > :not(summary):last-child {
    margin-bottom: var(--space-4);
  }
  @media (prefers-reduced-motion: reduce) {
    mk-prose > details > summary::after {
      transition: none;
    }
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
 * blockquote, code, pre, img, table and hr, plus what GFM adds through marked, marked-alert and
 * Shiki: task-list checkboxes, del, alerts (div.markdown-alert), details and highlighted code
 * (Shiki's createCssVariablesTheme with variablePrefix: '--code-'). Images never grow wider than
 * the text, and a wide table or code block scrolls on its own. Only the tokens set the look; the
 * page's own CSS can still apply to the elements.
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

defineElement("mk-prose", MkProse);

declare global {
  interface HTMLElementTagNameMap {
    "mk-prose": MkProse;
  }
}
