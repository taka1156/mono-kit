import { LitElement, css, html } from "lit";
import { base } from "../_shared/base";
import { defineElement } from "../_shared/define";

/**
 * The header bar of a site: the site name, the navigation and actions in one row.
 * <mk-app-bar><a slot="brand" href="/">Site</a><mk-nav>…</mk-nav>
 *   <mk-theme-toggle slot="actions"></mk-theme-toggle><mk-menu-button slot="menu"></mk-menu-button></mk-app-bar>
 * While the bar is narrower than collapse (px, default 720), the default slot (the navigation)
 * is hidden and slot="menu" (an mk-menu-button) is shown; opening a drawer with it is the
 * consumer's job. sticky keeps the bar at the top of the viewport.
 */
export class MkAppBar extends LitElement {
  static properties = {
    collapse: { type: Number },
    sticky: { type: Boolean, reflect: true },
    _narrow: { state: true },
  };

  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      :host([sticky]) {
        position: sticky;
        top: 0;
        z-index: 2;
      }
      header {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3) var(--space-5);
        align-items: center;
        padding: var(--space-3) var(--space-5);
        background: var(--surface);
        border-bottom: 1px solid var(--line);
        color: var(--fg);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        margin-right: auto;
        font: 700 var(--text-md) var(--mono);
      }
      ::slotted([slot='brand']) {
        color: inherit;
        text-decoration: none;
      }
      ::slotted(a[slot='brand']:hover) {
        color: var(--accent);
      }
      ::slotted(a[slot='brand']:focus-visible) {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
      .nav,
      .actions,
      .menu {
        display: flex;
        align-items: center;
        gap: var(--space-3);
      }
      .menu,
      .narrow .nav {
        display: none;
      }
      .narrow .menu {
        display: flex;
      }
    `,
  ];

  declare collapse: number;
  declare sticky: boolean;
  declare _narrow: boolean;

  private observer?: ResizeObserver;

  constructor() {
    super();
    this.collapse = 720;
    this.sticky = false;
    this._narrow = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.observer = new ResizeObserver(([entry]) => {
      this._narrow = entry.contentRect.width < (this.collapse || 0);
    });
    this.observer.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }

  render() {
    return html`<header part="bar" class=${this._narrow ? "narrow" : ""}
      ><span part="brand" class="brand"><slot name="brand"></slot></span
      ><span part="nav" class="nav"><slot></slot></span
      ><span part="actions" class="actions"><slot name="actions"></slot></span
      ><span part="menu" class="menu"><slot name="menu"></slot></span
    ></header>`;
  }
}

defineElement("mk-app-bar", MkAppBar);

declare global {
  interface HTMLElementTagNameMap {
    "mk-app-bar": MkAppBar;
  }
}
