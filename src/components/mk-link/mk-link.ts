import { LitElement, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { base } from '../_shared/base';

/** A link in running text. <mk-link href="https://example.com/">Text</mk-link> */
export class MkLink extends LitElement {
  static properties = { href: {}, target: {}, rel: {} };
  static styles = [
    base,
    css`
      a {
        color: var(--accent);
        text-decoration: underline;
        text-underline-offset: 3px;
        text-decoration-thickness: 1px;
      }
      a:hover {
        text-decoration-thickness: 2px;
      }
    `,
  ];

  declare href?: string;
  declare target?: string;
  declare rel?: string;

  render() {
    return html`<a part="link" href=${ifDefined(this.href)} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)}><slot></slot></a>`;
  }
}

customElements.define('mk-link', MkLink);
