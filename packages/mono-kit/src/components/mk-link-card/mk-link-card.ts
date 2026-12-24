import { LitElement, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { base } from '../_shared/base';

/**
 * A link card (OGP style). layout="vert" puts the image above the text.
 * <mk-link-card href="https://example.com/"><img slot="image" alt="">Title
 *   <span slot="description">Description</span><span slot="url">example.com</span></mk-link-card>
 */
export class MkLinkCard extends LitElement {
  static properties = { layout: { reflect: true }, href: {} };
  static styles = [
    base,
    css`
      a {
        display: flex;
        width: min(100%, 480px);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        overflow: hidden;
        background: var(--surface);
        color: inherit;
        text-decoration: none;
        transition: border-color 0.15s;
      }
      a:hover {
        border-color: var(--accent);
      }
      .tx {
        flex: 1;
        padding: var(--space-4) var(--space-4);
        display: grid;
        gap: var(--space-2);
      }
      .t {
        font-weight: 700;
        line-height: 1.4;
      }
      .d {
        font-size: var(--text-sm);
        color: var(--fg-2);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .u {
        font: 500 var(--text-xs) var(--mono);
        color: var(--accent);
      }
      .img {
        flex: 0 0 120px;
        background: linear-gradient(135deg, var(--accent-soft), var(--chip));
        display: grid;
        place-items: center;
        color: var(--accent);
        font: 700 var(--text-lg) var(--mono);
      }
      :host([layout='vert']) a {
        flex-direction: column;
      }
      :host([layout='vert']) .img {
        flex-basis: 140px;
      }
      @media (prefers-reduced-motion: reduce) {
        a {
          transition: none;
        }
      }
      @media (max-width: 600px) {
        a {
          flex-direction: column;
        }
        .img {
          flex-basis: 100px;
        }
      }
    `,
  ];

  declare href?: string;
  declare layout: 'row' | 'vert';

  constructor() {
    super();
    this.layout = 'row';
  }

  render() {
    return html`<a
      part="card"
      href=${ifDefined(this.href)}
      ><span part="image" class="img"><slot name="image"></slot></span
      ><span class="tx"
        ><span part="title" class="t"><slot></slot></span
        ><span part="description" class="d"><slot name="description"></slot></span
        ><span part="url" class="u"><slot name="url"></slot></span></span
    ></a>`;
  }
}

customElements.define('mk-link-card', MkLinkCard);
