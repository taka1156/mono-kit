import { LitElement, css, html } from 'lit';
import { base } from '../_shared/base';

/**
 * A tag for articles or feeds. The selected attribute marks it with the accent.
 * <mk-tag selected>#tag</mk-tag>
 * To make it a link, put an a inside: <mk-tag><a href="/tags/go/">go</a></mk-tag>. The tag
 * keeps its look, the hover and the keyboard focus show the accent, and aria-current on the
 * link marks it as the current one, like selected. The area that takes a click reaches
 * 36px high without changing the tag's size.
 */
export class MkTag extends LitElement {
  static properties = { selected: { type: Boolean, reflect: true }, _linked: { state: true } };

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
      /* With a link inside, the link draws the tag, so its whole area is the link. */
      span.linked {
        padding: 0;
        background: none;
      }
      ::slotted(a) {
        /* Transparent top and bottom borders take the click up to 36px high; the negative
           margins keep the tag's size and line, and the background stops at the padding. */
        --tg-hit: max(var(--space-3), calc((var(--space-6) + var(--space-4) - 1lh - 2 * var(--space-1)) / 2));

        display: inline-block;
        padding: var(--space-1) var(--space-3);
        margin-block: calc(-1 * var(--tg-hit));
        border-block: var(--tg-hit) solid transparent;
        border-radius: var(--radius-sm) / calc(var(--radius-sm) + var(--tg-hit));
        background: var(--chip);
        background-clip: padding-box;
        color: var(--fg-2);
        text-decoration: none;
      }
      ::slotted(a:hover) {
        color: var(--accent);
      }
      /* The link stays in the light DOM, where the base focus rule does not reach. */
      ::slotted(a:focus-visible) {
        outline: 2px solid var(--accent);
        outline-offset: calc(var(--space-1) - var(--tg-hit));
      }
      :host([selected]) ::slotted(a),
      ::slotted(a[aria-current]) {
        background-color: var(--accent-soft);
        color: var(--accent);
      }
    `,
  ];

  declare selected: boolean;
  declare _linked: boolean;

  constructor() {
    super();
    this.selected = false;
    this._linked = false;
  }

  private onSlot(e: Event): void {
    this._linked = (e.target as HTMLSlotElement).assignedElements().some((el) => el.localName === 'a');
  }

  render() {
    return html`<span part="tag" class=${this._linked ? 'linked' : ''}><slot @slotchange=${this.onSlot}></slot></span>`;
  }
}

customElements.define('mk-tag', MkTag);
