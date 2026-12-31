import { LitElement, css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { isHTMLElement } from "../_shared/guards";

// mk-accent-picker and mk-accent are told by their tag names (instanceof is not used).
const isPicker = (n: unknown): n is MkAccentPicker =>
  isHTMLElement(n) && n.localName === "mk-accent-picker";
const isAccent = (n: unknown): n is MkAccent =>
  isHTMLElement(n) && n.localName === "mk-accent";

export type MkAccentPickerEvents = {
  "mk-change": { index: number; value: string | undefined; item: MkAccent };
};

/**
 * A row of accent swatches to pick one accent preset from, e.g. on a settings page.
 * <mk-accent-picker label="Accent"><mk-accent value="teal" selected>Teal</mk-accent><mk-accent value="cyan">Cyan</mk-accent></mk-accent-picker>
 * Clicking a swatch selects it and fires `mk-change` with { index, value, item }. Only the
 * selected swatch is in the Tab order; ArrowLeft / ArrowRight, Home and End move to and select
 * another swatch. Switching the page (data-accent on <html>) and keeping the choice is the
 * consumer's job. size="sm" makes the swatches smaller (a 22px swatch in a 26px × 36px target) for a
 * narrow bar, such as a header on a phone; choosing when to set it is the consumer's job.
 */
export class MkAccentPicker extends LitElement {
  static events = ["mk-change"] as const;
  declare static readonly eventTypes: MkAccentPickerEvents;

  static properties = { label: {}, size: { reflect: true } };
  static styles = [
    base,
    css`
      :host {
        --ag: var(--space-3);
      }
      :host([size='sm']) {
        --ag: 0;
        --aw: 26px;
        --ad: 22px;
      }
      div {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ag);
      }
    `,
  ];

  declare label?: string;
  declare size?: "sm";

  // Internal (called by mk-accent): recomputes which swatch is in the Tab order after a change from outside.
  _requestRoving(): void {
    queueMicrotask(() => this.roving());
  }

  private items(): Array<MkAccent> {
    return [...this.querySelectorAll<MkAccent>(":scope > mk-accent")];
  }

  private select(item: MkAccent): void {
    const items = this.items();
    for (const i of items) {
      i.selected = i === item;
    }
    this.roving();
    emit(this, MkAccentPicker, "mk-change", {
      index: items.indexOf(item),
      value: item.value,
      item,
    });
  }

  // The selected swatch (or the first one) is the one in the Tab order.
  private roving(): void {
    const items = this.items();
    const stop = items.find((i) => i.selected) ?? items[0];
    for (const i of items) {
      i.focusable = i === stop;
    }
  }

  private onClick(e: MouseEvent): void {
    const item = e.composedPath().find(isAccent);
    if (!item || item.parentElement !== this || item.selected) {
      return;
    }
    this.select(item);
  }

  private onKey(e: KeyboardEvent): void {
    const item = e.composedPath().find(isAccent);
    if (!item || item.parentElement !== this) {
      return;
    }
    const items = this.items();
    const i = items.indexOf(item);
    let next = -1;
    if (e.key === "ArrowRight") {
      next = (i + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      next = (i - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = items.length - 1;
    }
    if (next < 0 || !items.length) {
      return;
    }
    e.preventDefault();
    const to = items[next];
    if (!to.selected) {
      this.select(to);
    }
    to.focus();
  }

  render() {
    return html`<div
      part="group"
      role="listbox"
      aria-orientation="horizontal"
      aria-label=${ifDefined(this.label)}
      @click=${this.onClick}
      @keydown=${this.onKey}
    ><slot @slotchange=${() => this.roving()}></slot></div>`;
  }
}

/**
 * One swatch inside mk-accent-picker. value is an accent preset name from tokens.css (teal, cyan,
 * sky, indigo, lavender, orchid, pink); the swatch puts it in its own data-accent, so tokens.css
 * colors it (left half the dark value, right half the light value). The text inside is its
 * accessible name. selected marks the current accent.
 */
export class MkAccent extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static properties = {
    value: {},
    selected: { type: Boolean, reflect: true },
    focusable: { state: true },
  };
  static styles = [
    base,
    css`
      button {
        display: grid;
        place-items: center;
        width: var(--aw, 36px);
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: var(--radius-full);
        background: none;
        cursor: pointer;
      }
      .dot {
        width: var(--ad, 30px);
        height: var(--ad, 30px);
        border: 2px solid var(--line);
        border-radius: var(--radius-full);
        background: linear-gradient(135deg, var(--ac-d) 50%, var(--ac-l) 50%);
      }
      button:hover .dot {
        border-color: var(--accent);
      }
      button[aria-selected='true'] .dot {
        border-color: var(--fg);
        box-shadow: 0 0 0 2px var(--bg) inset;
      }
      .name {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  declare value?: string;
  declare selected: boolean;
  declare focusable: boolean;

  constructor() {
    super();
    this.selected = false;
    this.focusable = true;
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    // The preset's colors come from tokens.css through this element's own data-accent.
    if (changed.has("value")) {
      if (this.value) {
        this.dataset.accent = this.value;
      } else {
        delete this.dataset.accent;
      }
    }
  }

  protected updated(changed: Map<string, unknown>): void {
    // A selected swatch set from outside moves the Tab stop.
    if (changed.has("selected")) {
      const picker = this.parentElement;
      if (isPicker(picker)) {
        picker._requestRoving();
      }
    }
  }

  render() {
    return html`<button
      part="swatch"
      type="button"
      role="option"
      aria-selected=${this.selected ? "true" : "false"}
      tabindex=${this.focusable ? "0" : "-1"}
    ><span class="dot" aria-hidden="true"></span><span class="name"><slot></slot></span></button>`;
  }
}

defineElement("mk-accent-picker", MkAccentPicker);
defineElement("mk-accent", MkAccent);

declare global {
  interface HTMLElementTagNameMap {
    "mk-accent-picker": MkAccentPicker;
    "mk-accent": MkAccent;
  }
}
