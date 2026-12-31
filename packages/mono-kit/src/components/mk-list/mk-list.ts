import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { isHTMLElement, isNode } from "../_shared/guards";

// mk-list and mk-list-item are told by their tag names (instanceof is not used).
const isList = (n: unknown): n is MkList =>
  isHTMLElement(n) && n.localName === "mk-list";
const isListItem = (n: unknown): n is MkListItem =>
  isHTMLElement(n) && n.localName === "mk-list-item";

export type MkListEvents = {
  "mk-change": { index: number; value: string | undefined; item: MkListItem };
};

/**
 * A vertical list to pick one item from, e.g. the views of a page in a side drawer.
 * <mk-list label="Views"><mk-list-item value="a" selected>A</mk-list-item><mk-list-item value="b">B</mk-list-item></mk-list>
 * Clicking an item, or Enter / Space on it, selects it and fires `mk-change` with
 * { index, value, item }. Only the selected item is in the Tab order; ArrowUp / ArrowDown,
 * Home and End move the focus without selecting. A disabled item is greyed out and skipped.
 */
export class MkList extends LitElement {
  static events = ["mk-change"] as const;
  declare static readonly eventTypes: MkListEvents;

  static properties = { label: {} };
  static styles = [
    base,
    css`
      div {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
      }
    `,
  ];

  declare label?: string;

  // Internal (called by mk-list-item): recomputes which item is in the Tab order after a change from outside.
  _requestRoving(): void {
    queueMicrotask(() => this.roving());
  }

  private items(): Array<MkListItem> {
    return [...this.querySelectorAll<MkListItem>(":scope > mk-list-item")];
  }

  private select(item: MkListItem): void {
    const items = this.items();
    for (const i of items) {
      i.selected = i === item;
    }
    this.roving();
    emit(this, MkList, "mk-change", {
      index: items.indexOf(item),
      value: item.value,
      item,
    });
  }

  // The selected item (or the first one that is not disabled) is the one in the Tab order.
  private roving(focused?: MkListItem): void {
    const items = this.items();
    const stop =
      focused ??
      items.find((i) => i.selected && !i.disabled) ??
      items.find((i) => !i.disabled);
    for (const i of items) {
      i.focusable = i === stop;
    }
  }

  private itemOf(e: Event): MkListItem | undefined {
    const item = e.composedPath().find(isListItem);
    return item && item.parentElement === this && !item.disabled
      ? item
      : undefined;
  }

  private onClick(e: MouseEvent): void {
    const item = this.itemOf(e);
    if (item && !item.selected) {
      this.select(item);
    }
  }

  private onKey(e: KeyboardEvent): void {
    const item = this.itemOf(e);
    if (!item) {
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!item.selected) {
        this.select(item);
      }
      return;
    }
    const items = this.items().filter((i) => !i.disabled);
    const i = items.indexOf(item);
    let next = -1;
    if (e.key === "ArrowDown") {
      next = Math.min(i + 1, items.length - 1);
    } else if (e.key === "ArrowUp") {
      next = Math.max(i - 1, 0);
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = items.length - 1;
    }
    if (next < 0) {
      return;
    }
    e.preventDefault();
    this.roving(items[next]);
    items[next].focus();
  }

  private onFocusOut(e: FocusEvent): void {
    // Leaving the list puts the Tab stop back on the selected item.
    if (!this.contains(isNode(e.relatedTarget) ? e.relatedTarget : null)) {
      this.roving();
    }
  }

  render() {
    return html`<div
      part="list"
      role="listbox"
      aria-label=${ifDefined(this.label)}
      @click=${this.onClick}
      @keydown=${this.onKey}
      @focusout=${this.onFocusOut}
    ><slot @slotchange=${() => this.roving()}></slot></div>`;
  }
}

/** One item inside mk-list. value identifies it; selected marks the current item; disabled skips it. */
export class MkListItem extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static properties = {
    value: {},
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    focusable: { state: true },
  };
  static styles = [
    base,
    css`
      div {
        display: flex;
        align-items: center;
        min-height: 40px;
        padding: var(--space-3) var(--space-4);
        border-radius: var(--radius-sm);
        color: var(--fg-2);
        cursor: pointer;
        user-select: none;
      }
      div:hover {
        color: var(--fg);
        background: var(--chip);
      }
      div[aria-selected='true'] {
        color: var(--accent);
        background: var(--accent-soft);
        font-weight: 700;
      }
      div[aria-disabled='true'] {
        opacity: 0.45;
        cursor: not-allowed;
        background: none;
        color: var(--fg-2);
      }
    `,
  ];

  declare value?: string;
  declare selected: boolean;
  declare disabled: boolean;
  declare focusable: boolean;

  constructor() {
    super();
    this.selected = false;
    this.disabled = false;
    this.focusable = true;
  }

  protected updated(changed: Map<string, unknown>): void {
    // A selected or disabled item set from outside moves the Tab stop.
    if (changed.has("selected") || changed.has("disabled")) {
      const list = this.parentElement;
      if (isList(list)) {
        list._requestRoving();
      }
    }
  }

  render() {
    return html`<div
      part="item"
      role="option"
      aria-selected=${this.selected ? "true" : "false"}
      aria-disabled=${this.disabled ? "true" : "false"}
      tabindex=${this.focusable && !this.disabled ? "0" : "-1"}
    ><slot></slot></div>`;
  }
}

defineElement("mk-list", MkList);
defineElement("mk-list-item", MkListItem);

declare global {
  interface HTMLElementTagNameMap {
    "mk-list": MkList;
    "mk-list-item": MkListItem;
  }
}
