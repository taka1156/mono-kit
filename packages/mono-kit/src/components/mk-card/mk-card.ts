import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";

/**
 * A content card (not a link). An optional image on top (slot="image"), a title
 * (slot="title"), meta content such as tags (slot="meta"), body text inside and buttons at
 * the bottom (slot="actions"). It fills the width of its container, so it can sit in a grid;
 * cards in one grid row share the row's height and keep their actions at the bottom.
 * <mk-card><img slot="image" alt=""><h3 slot="title">Title</h3><mk-tag slot="meta">#tag</mk-tag>
 *   Text<mk-button slot="actions">Open</mk-button></mk-card>
 */
export class MkCard extends LitElement {
  static properties = {
    _image: { state: true },
    _meta: { state: true },
    _actions: { state: true },
  };
  static styles = [
    base,
    css`
      .card {
        display: flex;
        flex-direction: column;
        width: 100%;
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        overflow: hidden;
      }
      .img {
        display: grid;
        place-items: center;
        aspect-ratio: 16 / 9;
        background: linear-gradient(135deg, var(--accent-soft), var(--chip));
        color: var(--accent);
        font: 700 var(--text-lg) var(--mono);
        overflow: hidden;
      }
      .img ::slotted(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .body {
        flex: 1;
        display: grid;
        align-content: start;
        gap: var(--space-3);
        padding: var(--space-4);
      }
      .title {
        font-weight: 700;
        line-height: 1.4;
        color: var(--fg);
      }
      .title ::slotted(*) {
        margin: 0;
        font-size: inherit;
        font-weight: inherit;
        line-height: inherit;
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
      .text {
        font-size: var(--text-sm);
        color: var(--fg-2);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
        padding: 0 var(--space-4) var(--space-4);
      }
    `,
  ];

  declare _image: boolean;
  declare _meta: boolean;
  declare _actions: boolean;

  constructor() {
    super();
    this._image = false;
    this._meta = false;
    this._actions = false;
  }

  private filled(e: Event): boolean {
    return slotNodes(e).length > 0;
  }

  render() {
    return html`<article part="card" class="card"
      ><span part="image" class="img" ?hidden=${!this._image}><slot name="image" @slotchange=${(e: Event) => (this._image = this.filled(e))}></slot></span
      ><div class="body"
        ><span part="title" class="title"><slot name="title"></slot></span
        ><span part="meta" class="meta" ?hidden=${!this._meta}><slot name="meta" @slotchange=${(e: Event) => (this._meta = this.filled(e))}></slot></span
        ><span part="body" class="text"><slot></slot></span></div
      ><div part="actions" class="actions" ?hidden=${!this._actions}><slot name="actions" @slotchange=${(e: Event) => (this._actions = this.filled(e))}></slot></div
    ></article>`;
  }
}

defineElement("mk-card", MkCard);

declare global {
  interface HTMLElementTagNameMap {
    "mk-card": MkCard;
  }
}
