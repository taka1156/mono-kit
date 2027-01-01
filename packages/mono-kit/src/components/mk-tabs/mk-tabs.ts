import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { isHTMLElement } from "../_shared/guards";

// mk-tabs and mk-tab are told by their tag names (instanceof is not used).
const isTabs = (n: unknown): n is MkTabs =>
  isHTMLElement(n) && n.localName === "mk-tabs";
const isTab = (n: unknown): n is MkTab =>
  isHTMLElement(n) && n.localName === "mk-tab";

export type MkTabsEvents = {
  "mk-change": { index: number; tab: MkTab };
};

/**
 * Tabs to switch between views. variant="pill" fills the selected tab with the accent.
 * frame="none" drops the frame (background, border and padding), for tabs that sit inside
 * another surface, so no card is nested in it.
 * <mk-tabs label="Views"><mk-tab selected>One</mk-tab><mk-tab>Two</mk-tab></mk-tabs>
 * Clicking a tab selects it and fires `mk-change` with { index, tab }. Only the selected tab
 * is in the Tab order; ArrowLeft / ArrowRight, Home and End move to and select another tab.
 * A disabled tab is greyed out and skipped.
 */
export class MkTabs extends LitElement {
  static events = ["mk-change"] as const;
  declare static readonly eventTypes: MkTabsEvents;

  static properties = {
    variant: { reflect: true },
    frame: { reflect: true },
    label: {},
  };
  static styles = [
    base,
    css`
      div {
        display: inline-flex;
        gap: var(--space-1);
        padding: var(--space-2);
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
      }
      :host([frame='none']) div {
        padding: 0;
        background: none;
        border: 0;
        border-radius: 0;
      }
      :host([variant='pill']) {
        --tab-on-bg: var(--accent);
        --tab-on-fg: var(--on-accent);
        --tab-on-shadow: none;
      }
    `,
  ];

  declare variant: "line" | "pill";
  declare frame: "boxed" | "none";
  declare label?: string;

  constructor() {
    super();
    this.variant = "line";
    this.frame = "boxed";
  }

  // Internal (called by mk-tab): recomputes which tab is in the Tab order after a change from outside.
  _requestRoving(): void {
    queueMicrotask(() => this.roving());
  }

  private tabs(): Array<MkTab> {
    return [...this.querySelectorAll<MkTab>(":scope > mk-tab")];
  }

  private select(tab: MkTab): void {
    const tabs = this.tabs();
    for (const t of tabs) {
      t.selected = t === tab;
    }
    this.roving();
    emit(this, MkTabs, "mk-change", { index: tabs.indexOf(tab), tab });
  }

  // The selected tab (or the first one that is not disabled) is the one in the Tab order.
  private roving(): void {
    const tabs = this.tabs();
    const stop =
      tabs.find((t) => t.selected && !t.disabled) ??
      tabs.find((t) => !t.disabled);
    for (const t of tabs) {
      t.focusable = t === stop;
    }
  }

  private onClick(e: MouseEvent): void {
    const tab = e.composedPath().find(isTab);
    if (!tab || tab.parentElement !== this || tab.selected || tab.disabled) {
      return;
    }
    this.select(tab);
  }

  private onKey(e: KeyboardEvent): void {
    const tab = e.composedPath().find(isTab);
    if (!tab || tab.parentElement !== this) {
      return;
    }
    const tabs = this.tabs().filter((t) => !t.disabled);
    const i = tabs.indexOf(tab);
    let next = -1;
    if (e.key === "ArrowRight") {
      next = (i + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      next = (i - 1 + tabs.length) % tabs.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = tabs.length - 1;
    }
    if (next < 0 || !tabs.length) {
      return;
    }
    e.preventDefault();
    const to = tabs[next];
    if (!to.selected) {
      this.select(to);
    }
    to.focus();
  }

  render() {
    return html`<div
      part="tablist"
      role="tablist"
      aria-label=${ifDefined(this.label)}
      @click=${this.onClick}
      @keydown=${this.onKey}
    ><slot @slotchange=${() => this.roving()}></slot></div>`;
  }
}

/** One tab inside mk-tabs. The selected attribute marks the current tab; disabled skips it. */
export class MkTab extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static properties = {
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    focusable: { state: true },
  };
  static styles = [
    base,
    css`
      button {
        min-height: 36px;
        padding: 0 var(--space-4);
        border: 0;
        border-radius: var(--radius-sm);
        background: none;
        cursor: pointer;
        color: var(--fg-2);
        font: 600 var(--text-sm) var(--mono);
      }
      button:hover {
        color: var(--accent);
      }
      button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        color: var(--fg-2);
      }
      button[aria-selected='true'] {
        background: var(--tab-on-bg, var(--chip));
        color: var(--tab-on-fg, var(--accent));
        box-shadow: var(--tab-on-shadow, inset 0 -2px 0 var(--accent));
      }
    `,
  ];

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
    // A selected or disabled tab set from outside moves the Tab stop.
    if (changed.has("selected") || changed.has("disabled")) {
      const tabs = this.parentElement;
      if (isTabs(tabs)) {
        tabs._requestRoving();
      }
    }
  }

  render() {
    return html`<button
      part="tab"
      type="button"
      role="tab"
      aria-selected=${this.selected ? "true" : "false"}
      tabindex=${this.focusable ? "0" : "-1"}
      ?disabled=${this.disabled}
    ><slot></slot></button>`;
  }
}

defineElement("mk-tabs", MkTabs);
defineElement("mk-tab", MkTab);

declare global {
  interface HTMLElementTagNameMap {
    "mk-tabs": MkTabs;
    "mk-tab": MkTab;
  }
}
