import { LitElement, css, html } from "lit";
import { base, emit } from "../_shared/base";
import { defineElement } from "../_shared/define";
import { activeElement } from "../_shared/focus";
import { slotNodes } from "../_shared/guards";
import { closeIcon } from "../_shared/icons";

type CloseReason = "escape" | "button" | "method";

export type MkDialogEvents = {
  "mk-close": { reason: CloseReason };
};

/**
 * A modal dialog on a native <dialog>. Esc and the close button close it; a click on the
 * backdrop does not. Focus goes back to where it was when the dialog opened.
 * <mk-dialog size="md" placement="center"><span slot="header">Title</span>Body
 *   <mk-button slot="footer">OK</mk-button></mk-dialog>
 * Open with the open attribute or show(), close with close(). Closing fires `mk-close` with
 * { reason: 'escape' | 'button' | 'method' }; what happens after that is the consumer's job.
 * size: sm, md (default) or lg. placement: center (default), start or end (a drawer on that
 * side) or bottom (a sheet). close-label is the close button's accessible name.
 */
export class MkDialog extends LitElement {
  static events = ["mk-close"] as const;
  declare static readonly eventTypes: MkDialogEvents;

  static properties = {
    open: { type: Boolean, reflect: true },
    size: { reflect: true },
    placement: { reflect: true },
    closeLabel: { attribute: "close-label" },
    _footer: { state: true },
  };

  static styles = [
    base,
    css`
      :host {
        --d-w: 560px;
      }
      :host([size='sm']) {
        --d-w: 400px;
      }
      :host([size='lg']) {
        --d-w: 720px;
      }
      dialog {
        width: min(100% - var(--space-6) * 2, var(--d-w));
        max-width: none;
        max-height: calc(100% - var(--space-6) * 2);
        margin: auto;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--surface);
        color: var(--fg);
        overflow: hidden;
      }
      dialog[open] {
        display: flex;
        flex-direction: column;
      }
      dialog::backdrop {
        background: color-mix(in srgb, var(--bg) 70%, transparent);
      }
      :host([placement='start']) dialog,
      :host([placement='end']) dialog {
        width: min(100% - var(--space-6) * 2, var(--d-w));
        height: 100%;
        max-height: none;
      }
      :host([placement='start']) dialog {
        margin: 0 auto 0 0;
        border-width: 0 1px 0 0;
        border-radius: 0 var(--radius-md) var(--radius-md) 0;
      }
      :host([placement='end']) dialog {
        margin: 0 0 0 auto;
        border-width: 0 0 0 1px;
        border-radius: var(--radius-md) 0 0 var(--radius-md);
      }
      :host([placement='bottom']) dialog {
        width: 100%;
        max-height: 80%;
        margin: auto 0 0;
        border-width: 1px 0 0;
        border-radius: var(--radius-md) var(--radius-md) 0 0;
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3);
        padding: var(--space-3) var(--space-3) var(--space-3) var(--space-5);
        border-bottom: 1px solid var(--line);
        font-weight: 700;
      }
      .close {
        flex: 0 0 36px;
        width: 36px;
        height: 36px;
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
      .body {
        flex: 1 1 auto;
        padding: var(--space-5);
        overflow: auto;
      }
      footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--space-3);
        padding: var(--space-4) var(--space-5);
        border-top: 1px solid var(--line);
      }
    `,
  ];

  declare open: boolean;
  declare size: "sm" | "md" | "lg";
  declare placement: "center" | "start" | "end" | "bottom";
  declare closeLabel: string;
  declare _footer: boolean;
  private returnTo: HTMLElement | null = null;
  private reason: CloseReason = "method";

  constructor() {
    super();
    this.open = false;
    this.size = "md";
    this.placement = "center";
    this.closeLabel = "Close";
    this._footer = false;
  }

  /** Opens the dialog. */
  show(): void {
    this.open = true;
  }

  /** Closes the dialog. */
  close(): void {
    this.reason = "method";
    this.open = false;
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector("dialog");
  }

  protected updated(): void {
    const dialog = this.dialog;
    if (!dialog) {
      return;
    }
    if (this.open && !dialog.open) {
      this.returnTo = activeElement();
      dialog.showModal();
    } else if (!this.open && dialog.open) {
      dialog.close();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.dialog?.close();
  }

  private onCancel(): void {
    this.reason = "escape";
  }

  private onButton(): void {
    this.reason = "button";
    this.open = false;
  }

  // The native dialog has closed (by Esc, the close button or close()).
  private onClose(): void {
    const reason = this.reason;
    this.reason = "method";
    this.open = false;
    const to = this.returnTo;
    this.returnTo = null;
    if (to?.isConnected) {
      to.focus();
    }
    emit(this, MkDialog, "mk-close", { reason });
  }

  private onFooter(e: Event): void {
    this._footer = slotNodes(e).length > 0;
  }

  render() {
    return html`<dialog part="dialog" aria-labelledby="title" @cancel=${this.onCancel} @close=${this.onClose}
      ><header part="header"
        ><span id="title" part="title"><slot name="header"></slot></span
        ><button part="close" class="close" type="button" aria-label=${this.closeLabel} @click=${this.onButton}>${closeIcon}</button></header
      ><div part="body" class="body"><slot></slot></div
      ><footer part="footer" ?hidden=${!this._footer}><slot name="footer" @slotchange=${this.onFooter}></slot></footer
    ></dialog>`;
  }
}

defineElement("mk-dialog", MkDialog);

declare global {
  interface HTMLElementTagNameMap {
    "mk-dialog": MkDialog;
  }
}
