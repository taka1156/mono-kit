import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";

/**
 * Shown where a list or a view has nothing yet. An icon (slot="icon"), a title (slot="title"),
 * a description inside and buttons (slot="action"), centered. Deciding that there is nothing
 * to show, and what the buttons do, is the consumer's job.
 * <mk-empty><svg slot="icon">…</svg><span slot="title">No items</span>Text<mk-button slot="action">Add</mk-button></mk-empty>
 */
export class MkEmpty extends LitElement {
  static properties = { _icon: { state: true }, _action: { state: true } };
  static styles = [
    base,
    css`
      .empty {
        display: grid;
        justify-items: center;
        gap: var(--space-3);
        width: min(100%, 420px);
        margin: 0 auto;
        padding: var(--space-6);
        text-align: center;
      }
      .icon {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        border-radius: var(--radius-full);
        background: var(--chip);
        color: var(--fg-2);
      }
      .title {
        font-weight: 700;
        color: var(--fg);
      }
      .text {
        font-size: var(--text-sm);
        color: var(--fg-2);
      }
      .action {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--space-3);
        margin-top: var(--space-2);
      }
    `,
  ];

  declare _icon: boolean;
  declare _action: boolean;

  constructor() {
    super();
    this._icon = false;
    this._action = false;
  }

  private filled(e: Event): boolean {
    return slotNodes(e).length > 0;
  }

  render() {
    return html`<div part="empty" class="empty"
      ><span part="icon" class="icon" ?hidden=${!this._icon}><slot name="icon" @slotchange=${(e: Event) => (this._icon = this.filled(e))}></slot></span
      ><span part="title" class="title"><slot name="title"></slot></span
      ><span part="text" class="text"><slot></slot></span
      ><span part="action" class="action" ?hidden=${!this._action}><slot name="action" @slotchange=${(e: Event) => (this._action = this.filled(e))}></slot></span
    ></div>`;
  }
}

defineElement("mk-empty", MkEmpty);

declare global {
  interface HTMLElementTagNameMap {
    "mk-empty": MkEmpty;
  }
}
