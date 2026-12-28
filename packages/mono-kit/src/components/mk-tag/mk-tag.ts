import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotElements, slotNodes } from "../_shared/guards";

/**
 * A tag for articles or feeds. The selected attribute marks it with the accent.
 * <mk-tag selected>#tag</mk-tag>
 * To make it a link, put an a inside: <mk-tag><a href="/tags/go/">go</a></mk-tag>. The tag
 * keeps its look, the hover and the keyboard focus show the accent, and aria-current on the
 * link marks it as the current one, like selected. The area that takes a click reaches
 * 36px high without changing the tag's size.
 * An icon goes in slot="icon", before the text: <mk-tag><img slot="icon" src="go.svg" alt="">go</mk-tag>.
 * With a link, put the icon beside the a, not inside it: <mk-tag><img slot="icon" src="go.svg" alt=""><a
 * href="/tags/go/">go</a></mk-tag>. The link then covers the icon too, so the whole tag stays one link.
 */
export class MkTag extends LitElement {
  static properties = {
    selected: { type: Boolean, reflect: true },
    _linked: { state: true },
    _icon: { state: true },
    _current: { state: true },
  };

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
      /* The icon: a 20px square before the text. It is centered on the text's line without
         changing the line, so the text keeps its baseline, and the tag grows a little
         taller to give the icon room. */
      span.icon {
        --tg-icon: calc(var(--space-5) + var(--space-2));
        --tg-icon-gap: calc(var(--space-2) + var(--space-1));

        padding-block: var(--space-2);
        padding-inline-start: var(--space-2);
      }
      ::slotted([slot='icon']) {
        display: inline-block;
        width: var(--tg-icon);
        height: var(--tg-icon);
        margin-block: calc((1lh - var(--tg-icon)) / 2);
        margin-inline-end: var(--tg-icon-gap);
        vertical-align: top;
        object-fit: contain;
      }
      /* With a link inside, the link draws the tag, so its whole area is the link. */
      span.linked {
        padding: 0;
        background: none;
      }
      /* With a link and an icon, the link reaches under the icon, and the icon lets the
         pointer through, so the icon is part of the link's area. */
      span.linked.icon {
        padding: 0;
      }
      span.linked.icon ::slotted([slot='icon']) {
        position: relative;
        z-index: 1;
        margin: calc(var(--space-2) + (1lh - var(--tg-icon)) / 2) 0 0 var(--space-2);
        pointer-events: none;
      }
      /* The icon takes the link's color: the accent on hover and for the current link. */
      :host(:hover) span.linked.icon ::slotted([slot='icon']),
      :host([selected]) span.linked.icon ::slotted([slot='icon']),
      span.linked.icon.current ::slotted([slot='icon']) {
        color: var(--accent);
      }
      span.linked.icon ::slotted(a) {
        margin-inline-start: calc(-1 * (var(--space-2) + var(--tg-icon)));
        padding-block: var(--space-2);
        padding-inline-start: calc(var(--space-2) + var(--tg-icon) + var(--tg-icon-gap));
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
  declare _icon: boolean;
  declare _current: boolean;
  private watch = new MutationObserver(() => this.readCurrent());

  constructor() {
    super();
    this.selected = false;
    this._linked = false;
    this._icon = false;
    this._current = false;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.watch.disconnect();
  }

  private readCurrent(): void {
    this._current = this.querySelector(":scope > a[aria-current]") !== null;
  }

  private onIcon(e: Event): void {
    this._icon = slotNodes(e).length > 0;
  }

  private onSlot(e: Event): void {
    const links = slotElements(e).filter((el) => el.localName === "a");
    this._linked = links.length > 0;
    this.watch.disconnect();
    for (const a of links) {
      this.watch.observe(a, {
        attributes: true,
        attributeFilter: ["aria-current"],
      });
    }
    this.readCurrent();
  }

  render() {
    const cls = [
      this._linked ? "linked" : "",
      this._icon ? "icon" : "",
      this._current ? "current" : "",
    ]
      .join(" ")
      .trim();
    return html`<span part="tag" class=${cls}
      ><slot name="icon" @slotchange=${this.onIcon}></slot><slot @slotchange=${this.onSlot}></slot
    ></span>`;
  }
}

defineElement("mk-tag", MkTag);

declare global {
  interface HTMLElementTagNameMap {
    "mk-tag": MkTag;
  }
}
