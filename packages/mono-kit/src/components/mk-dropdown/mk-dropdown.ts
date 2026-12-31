import { LitElement, css, html } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { activeElement } from "../_shared/focus";
import { isHTMLElement, isShadowRoot } from "../_shared/guards";
import { MkPopoverBase } from "../_shared/popover";
import type { MkPopoverEvents } from "../_shared/popover";

// An mk-menu-item (told by its tag name: instanceof is not used).
const isMenuItem = (n: unknown): n is MkMenuItem =>
  isHTMLElement(n) && n.localName === "mk-menu-item";

export type MkDropdownEvents = MkPopoverEvents & {
  "mk-select": { value: string | undefined; item: MkMenuItem };
};

/**
 * A menu opened from a trigger, built on the same popover as mk-popover. The trigger goes in
 * slot="trigger"; the items are mk-menu-item, with <hr> between groups.
 * <mk-dropdown><mk-button slot="trigger">Actions</mk-button>
 *   <mk-menu-item value="edit">Edit</mk-menu-item><hr><mk-menu-item value="delete" danger>Delete</mk-menu-item></mk-dropdown>
 * Opening moves focus to the first item (ArrowUp on the trigger: the last). ArrowUp / ArrowDown,
 * Home and End move between items that are not disabled; Enter or a click picks one, which
 * fires `mk-select` with { value, item } and closes the menu. Esc, Tab and a click outside
 * close it. What happens after a pick is the consumer's job.
 */
export class MkDropdown extends MkPopoverBase {
  static events = [...MkPopoverBase.events, "mk-select"] as const;
  declare static readonly eventTypes: MkDropdownEvents;

  static styles = [
    ...MkPopoverBase.styles,
    css`
      .pop {
        min-width: 180px;
        padding: var(--space-2);
      }
      .menu {
        display: grid;
        gap: var(--space-1);
      }
      ::slotted(hr) {
        width: 100%;
        margin: var(--space-2) 0;
        border: 0;
        border-top: 1px solid var(--line);
      }
    `,
  ];

  protected haspopup = "menu";

  private items(): Array<MkMenuItem> {
    return [
      ...this.querySelectorAll<MkMenuItem>(":scope > mk-menu-item"),
    ].filter((i) => !i.disabled);
  }

  protected openFromTrigger(which: "first" | "last"): void {
    this.show();
    void this.updateComplete.then(() => {
      const items = this.items();
      (which === "first" ? items[0] : items.at(-1))?.focus();
    });
  }

  protected onTriggerKey(e: KeyboardEvent): void {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") {
      return;
    }
    e.preventDefault();
    this.openFromTrigger(e.key === "ArrowDown" ? "first" : "last");
  }

  private current(): MkMenuItem | null {
    const root = activeElement()?.getRootNode();
    const host = isShadowRoot(root) ? root.host : null;
    return isMenuItem(host) && host.parentElement === this ? host : null;
  }

  private onMenuKey(e: KeyboardEvent): void {
    const items = this.items();
    if (!items.length) {
      return;
    }
    const current = this.current();
    const i = current ? items.indexOf(current) : -1;
    let next = -1;
    if (e.key === "ArrowDown") {
      next = (i + 1) % items.length;
    } else if (e.key === "ArrowUp") {
      next = (i - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = items.length - 1;
    } else if (e.key === "Tab") {
      // Close and let Tab move on from the trigger.
      this.trigger?.focus();
      this.hide();
      return;
    }
    if (next < 0) {
      return;
    }
    e.preventDefault();
    items[next].focus();
  }

  private onMenuClick(e: MouseEvent): void {
    const item = e.composedPath().find(isMenuItem);
    if (!item || item.parentElement !== this || item.disabled) {
      return;
    }
    emit(this, MkDropdown, "mk-select", { value: item.value, item });
    this.hide();
  }

  protected content() {
    return html`<div part="menu" class="menu" role="menu" @keydown=${this.onMenuKey} @click=${this.onMenuClick}
      ><slot></slot></div>`;
  }
}

/** One item of mk-dropdown. disabled greys it out and skips it; danger uses the ng color. */
export class MkMenuItem extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static properties = {
    value: {},
    disabled: { type: Boolean, reflect: true },
    danger: { type: Boolean, reflect: true },
  };

  static styles = [
    base,
    css`
      button {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        width: 100%;
        min-height: 36px;
        padding: 0 var(--space-4);
        border: 0;
        border-radius: var(--radius-sm);
        background: none;
        color: var(--mi-fg, var(--fg));
        text-align: left;
        cursor: pointer;
      }
      button:hover,
      button:focus-visible {
        background: var(--mi-bg-h, var(--accent-soft));
        color: var(--mi-fg-h, var(--accent));
      }
      button:focus-visible {
        outline: none;
      }
      button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        background: none;
        color: var(--mi-fg, var(--fg));
      }
      :host([danger]) {
        --mi-fg: var(--ng);
        --mi-fg-h: var(--ng);
        --mi-bg-h: color-mix(in srgb, var(--ng) 12%, transparent);
      }
    `,
  ];

  declare value?: string;
  declare disabled: boolean;
  declare danger: boolean;

  constructor() {
    super();
    this.disabled = false;
    this.danger = false;
  }

  render() {
    return html`<button part="item" type="button" role="menuitem" tabindex="-1" ?disabled=${this.disabled}><slot></slot></button>`;
  }
}

defineElement("mk-dropdown", MkDropdown);
defineElement("mk-menu-item", MkMenuItem);

declare global {
  interface HTMLElementTagNameMap {
    "mk-dropdown": MkDropdown;
    "mk-menu-item": MkMenuItem;
  }
}
