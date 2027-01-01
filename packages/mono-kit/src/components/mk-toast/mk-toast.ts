import { LitElement, css, html } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { slotNodes } from "../_shared/guards";
import { closeIcon } from "../_shared/icons";

/**
 * The place where toasts appear: a fixed stack in a corner of the viewport that screen readers
 * read out (aria-live="polite"). Put it on the page once, before any toast, and add or remove
 * mk-toast inside it. Which toasts to show, for how long and how many is the consumer's job.
 * placement: bottom-end (default), bottom-start, bottom-center, top-end or top-start.
 * <mk-toast-region placement="bottom-end"><mk-toast tone="ok">…</mk-toast></mk-toast-region>
 */
export class MkToastRegion extends LitElement {
  static properties = { placement: { reflect: true } };
  static styles = [
    base,
    css`
      .region {
        position: fixed;
        z-index: 1000;
        inset: auto var(--space-6) var(--space-6) auto;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: var(--space-3);
        width: min(100vw - var(--space-6) * 2, 360px);
        pointer-events: none;
      }
      :host([placement='bottom-start']) .region {
        inset: auto auto var(--space-6) var(--space-6);
        align-items: flex-start;
      }
      :host([placement='bottom-center']) .region {
        inset: auto 0 var(--space-6);
        margin-inline: auto;
        align-items: center;
      }
      :host([placement='top-end']) .region {
        inset: var(--space-6) var(--space-6) auto auto;
      }
      :host([placement='top-start']) .region {
        inset: var(--space-6) auto auto var(--space-6);
        align-items: flex-start;
      }
      ::slotted(*) {
        pointer-events: auto;
      }
    `,
  ];

  declare placement:
    | "bottom-end"
    | "bottom-start"
    | "bottom-center"
    | "top-end"
    | "top-start";

  constructor() {
    super();
    this.placement = "bottom-end";
  }

  render() {
    return html`<div part="region" class="region" aria-live="polite"><slot></slot></div>`;
  }
}

export type MkToastEvents = {
  "mk-close": Record<string, never>;
};

/**
 * One toast. tone: info (default), ok, warn or danger. The title goes in slot="title", the
 * text inside, a button in slot="action". The close button fires `mk-close`; remove the toast
 * then (the toast does not remove itself). close-label is that button's accessible name.
 * <mk-toast tone="ok"><span slot="title">Saved</span>Text<mk-button slot="action">Undo</mk-button></mk-toast>
 */
export class MkToast extends LitElement {
  static events = ["mk-close"] as const;
  declare static readonly eventTypes: MkToastEvents;

  static properties = {
    tone: { reflect: true },
    closeLabel: { attribute: "close-label" },
    _action: { state: true },
  };
  static styles = [
    base,
    css`
      :host {
        --tc: var(--fg-2);
      }
      :host([tone='ok']) {
        --tc: var(--ok);
      }
      :host([tone='warn']) {
        --tc: var(--warn);
      }
      :host([tone='danger']) {
        --tc: var(--ng);
      }
      .toast {
        display: flex;
        align-items: flex-start;
        gap: var(--space-3);
        width: 100%;
        padding: var(--space-4) var(--space-3) var(--space-4) var(--space-5);
        border: 1px solid color-mix(in srgb, var(--tc) 40%, transparent);
        border-radius: var(--radius-md);
        background: color-mix(in srgb, var(--tc) 8%, var(--surface));
        color: var(--fg);
        font-size: var(--text-sm);
      }
      .main {
        flex: 1 1 auto;
        display: grid;
        gap: var(--space-1);
      }
      .title {
        color: var(--tc);
        font-weight: 700;
      }
      .action {
        margin-top: var(--space-2);
      }
      .close {
        flex: 0 0 32px;
        width: 32px;
        height: 32px;
        display: grid;
        place-items: center;
        border: 0;
        border-radius: var(--radius-sm);
        background: none;
        color: var(--fg-2);
        cursor: pointer;
      }
      .close:hover {
        color: var(--accent);
        background: var(--accent-soft);
      }
    `,
  ];

  declare tone: "info" | "ok" | "warn" | "danger";
  declare closeLabel: string;
  declare _action: boolean;

  constructor() {
    super();
    this.tone = "info";
    this.closeLabel = "Close";
    this._action = false;
  }

  private onAction(e: Event): void {
    this._action = slotNodes(e).length > 0;
  }

  render() {
    return html`<div part="toast" class="toast"
      ><div class="main"
        ><span part="title" class="title"><slot name="title"></slot></span
        ><span part="body"><slot></slot></span
        ><span part="action" class="action" ?hidden=${!this._action}><slot name="action" @slotchange=${this.onAction}></slot></span></div
      ><button part="close" class="close" type="button" aria-label=${this.closeLabel} @click=${() => emit(this, MkToast, "mk-close", {})}>${closeIcon}</button
    ></div>`;
  }
}

defineElement("mk-toast-region", MkToastRegion);
defineElement("mk-toast", MkToast);

declare global {
  interface HTMLElementTagNameMap {
    "mk-toast-region": MkToastRegion;
    "mk-toast": MkToast;
  }
}
