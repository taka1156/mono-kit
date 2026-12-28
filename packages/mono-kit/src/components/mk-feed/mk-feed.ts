import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotElements } from "../_shared/guards";

/**
 * A list of articles or notices.
 * <mk-feed><mk-feed-item href="https://example.com/">Title<span slot="source">Source</span>
 *   <time slot="date">2026-01-01</time><mk-tag slot="tags">#tag</mk-tag></mk-feed-item></mk-feed>
 * Content in slot="empty" (an mk-empty, for example) is shown only while the feed has no items.
 */
export class MkFeed extends LitElement {
  static properties = { _items: { state: true } };
  static styles = [
    base,
    css`
      ul {
        width: min(100%, 560px);
        list-style: none;
        margin: 0;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--surface);
      }
      li {
        list-style: none;
      }
    `,
  ];

  declare _items: boolean;

  constructor() {
    super();
    this._items = false;
  }

  // Whitespace between tags does not count as an item.
  private onItems(e: Event): void {
    this._items = slotElements(e).length > 0;
  }

  render() {
    return html`<ul part="list"
      ><slot @slotchange=${this.onItems}></slot
      ><li part="empty" ?hidden=${this._items}><slot name="empty"></slot></li
    ></ul>`;
  }
}

/** One entry of mk-feed. */
export class MkFeedItem extends LitElement {
  static properties = { href: {} };
  static styles = [
    base,
    css`
      li {
        display: grid;
        gap: var(--space-1);
        padding: var(--space-3) var(--space-4);
        border-top: 1px solid var(--line);
      }
      /* first-of-type, so an element in the feed's empty slot placed first does not count. */
      :host(:first-of-type) li {
        border-top: 0;
      }
      li:hover {
        background: var(--chip);
      }
      a {
        color: var(--fg);
        font-weight: 500;
        text-decoration: none;
      }
      a:hover {
        color: var(--accent);
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2) var(--space-3);
        align-items: center;
        font-size: var(--text-xs);
        color: var(--fg-2);
      }
      .src {
        color: var(--accent);
        font-family: var(--mono);
      }
    `,
  ];

  declare href?: string;

  render() {
    return html`<li part="item"
      ><a part="link" href=${ifDefined(this.href)}><slot></slot></a
      ><span part="meta" class="meta"
        ><span part="source" class="src"><slot name="source"></slot></span
        ><span><slot name="date"></slot></span
        ><slot name="tags"></slot></span
    ></li>`;
  }
}

defineElement("mk-feed", MkFeed);
defineElement("mk-feed-item", MkFeedItem);

declare global {
  interface HTMLElementTagNameMap {
    "mk-feed": MkFeed;
    "mk-feed-item": MkFeedItem;
  }
}
