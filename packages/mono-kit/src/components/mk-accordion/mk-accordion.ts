import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { adoptLightSheet } from "../_shared/light-sheet";

// Styles for the consumer's own <details> (see adoptLightSheet).
const detailsStyles = css`
  mk-accordion > details + details {
    border-top: 1px solid var(--line);
  }
  mk-accordion > details > summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    min-height: 44px;
    padding: 0 var(--space-4);
    font-weight: 700;
    list-style: none;
    cursor: pointer;
  }
  mk-accordion > details > summary::-webkit-details-marker {
    display: none;
  }
  mk-accordion > details > summary::after {
    content: '';
    flex: 0 0 8px;
    width: 8px;
    height: 8px;
    border-right: 2px solid var(--fg-2);
    border-bottom: 2px solid var(--fg-2);
    transform: translateY(-2px) rotate(45deg);
    transition: transform 0.15s;
  }
  mk-accordion > details[open] > summary::after {
    transform: translateY(2px) rotate(-135deg);
  }
  mk-accordion > details > summary:hover {
    color: var(--accent);
  }
  mk-accordion > details > summary:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  mk-accordion > details > :not(summary) {
    margin: 0;
    padding: 0 var(--space-4) var(--space-4);
  }
  @media (prefers-reduced-motion: reduce) {
    mk-accordion > details > summary::after {
      transition: none;
    }
  }
`;

/**
 * Styles native <details> written in the light DOM as one accordion. Opening and closing,
 * keyboard and ARIA are the browser's own. Give every details the same name for only one
 * open at a time. Put the content in one element after the summary.
 * <mk-accordion><details name="faq" open><summary>Question</summary><p>Answer</p></details>…</mk-accordion>
 */
export class MkAccordion extends LitElement {
  static styles = [
    base,
    css`
      .acc {
        width: min(100%, 560px);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--surface);
        overflow: hidden;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    adoptLightSheet(this, detailsStyles);
  }

  render() {
    return html`<div part="accordion" class="acc"><slot></slot></div>`;
  }
}

defineElement("mk-accordion", MkAccordion);

declare global {
  interface HTMLElementTagNameMap {
    "mk-accordion": MkAccordion;
  }
}
