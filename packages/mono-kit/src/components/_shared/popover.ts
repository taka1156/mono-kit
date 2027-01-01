import { LitElement, css, html } from "lit";
import type { TemplateResult } from "lit";
import { base, emit } from "./base";
import { activeElement, containsDeep } from "./focus";
import { isHTMLElement, slotElements } from "./guards";

const anchorSupported =
  typeof CSS !== "undefined" && CSS.supports("anchor-name: --a");
let count = 0;

export type MkPopoverEvents = {
  "mk-toggle": { open: boolean };
};

// Shared by mk-popover and mk-dropdown. A trigger written by the consumer (slot="trigger")
// opens a native popover (popover="auto": Esc and a click outside close it) placed next to
// the trigger with CSS anchor positioning. placement: bottom (default), bottom-end (below,
// aligned to the trigger's right edge), top, top-end (above, aligned to its right edge), left
// or right. Where anchor positioning is not supported, the popover opens just below the
// trigger (aligned to its right edge for bottom-end and top-end).
// Collisions with the viewport edge are not handled.
export abstract class MkPopoverBase extends LitElement {
  // Widened so a subclass can add its own (mk-dropdown adds mk-select).
  static events: ReadonlyArray<`mk-${string}`> = ["mk-toggle"];
  declare static readonly eventTypes: MkPopoverEvents;

  static properties = {
    open: { type: Boolean, reflect: true },
    placement: { reflect: true },
  };

  static styles = [
    base,
    css`
      .anchor {
        display: inline-flex;
      }
      .pop {
        position: fixed;
        inset: auto;
        margin: 0;
        width: max-content;
        max-width: min(100vw - var(--space-6) * 2, 320px);
        padding: var(--space-4);
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--surface);
        color: var(--fg);
      }
      @supports (anchor-name: --a) {
        .pop {
          position-area: bottom span-right;
          margin-top: var(--space-2);
        }
        :host([placement='bottom-end']) .pop {
          position-area: bottom span-left;
        }
        :host([placement='top']) .pop {
          position-area: top span-right;
          margin: 0 0 var(--space-2);
        }
        :host([placement='top-end']) .pop {
          position-area: top span-left;
          margin: 0 0 var(--space-2);
        }
        :host([placement='left']) .pop {
          position-area: left span-bottom;
          margin: 0 var(--space-2) 0 0;
        }
        :host([placement='right']) .pop {
          position-area: right span-bottom;
          margin: 0 0 0 var(--space-2);
        }
      }
    `,
  ];

  declare open: boolean;
  declare placement:
    | "bottom"
    | "bottom-end"
    | "top"
    | "top-end"
    | "left"
    | "right";
  protected trigger: HTMLElement | null = null;
  private name = `--mk-anchor-${++count}`;
  private downOpen = false;
  private focusInside = false;

  constructor() {
    super();
    this.open = false;
    this.placement = "bottom";
  }

  /** The value of the trigger's aria-haspopup, if any. */
  protected haspopup: string | null = null;

  /** The popover's content. */
  protected abstract content(): TemplateResult;

  protected get pop(): HTMLElement | null {
    return this.renderRoot.querySelector(".pop");
  }

  /** Opens the popover. */
  show(): void {
    this.open = true;
  }

  /** Closes the popover. */
  hide(): void {
    this.open = false;
  }

  protected updated(): void {
    const pop = this.pop;
    if (!pop) {
      return;
    }
    const shown = pop.matches(":popover-open");
    if (this.open && !shown) {
      this.showPop(pop);
    } else if (!this.open && shown) {
      pop.hidePopover();
    }
  }

  private showPop(pop: HTMLElement): void {
    if (!pop.isConnected) {
      return;
    }
    try {
      // With the trigger as its source, a click on the trigger does not light-dismiss it.
      pop.showPopover({
        source: this.trigger ?? undefined,
      });
    } catch {
      pop.showPopover();
    }
    if (!anchorSupported) {
      const r = this.renderRoot
        .querySelector<HTMLElement>(".anchor")
        ?.getBoundingClientRect();
      if (r) {
        pop.style.top = `${r.bottom + 4}px`;
        pop.style.left =
          this.placement === "bottom-end" || this.placement === "top-end"
            ? `${r.right - pop.getBoundingClientRect().width}px`
            : `${r.left}px`;
      }
    }
  }

  private attachTrigger(e: Event): void {
    const el = slotElements(e)[0];
    this.trigger = isHTMLElement(el) ? el : null;
    this.syncTrigger();
  }

  private syncTrigger(): void {
    const t = this.trigger;
    if (!t) {
      return;
    }
    t.setAttribute("aria-expanded", String(this.open));
    if (this.haspopup) {
      t.setAttribute("aria-haspopup", this.haspopup);
    }
  }

  private onDown(): void {
    this.downOpen = this.open;
  }

  // A click on the trigger. If the pointerdown found it open and it is now closed, the click
  // outside already closed it, so it stays closed.
  private onTriggerClick(): void {
    const justClosed = this.downOpen && !this.open;
    this.downOpen = false;
    if (justClosed) {
      return;
    }
    if (this.open) {
      this.hide();
    } else {
      this.openFromTrigger("first");
    }
  }

  /** Opens from the trigger (click or key); `which` is the item to focus, for menus. */
  protected openFromTrigger(_which: "first" | "last"): void {
    this.show();
  }

  private onBeforeToggle(e: Event): void {
    if (!("newState" in e) || e.newState !== "closed") {
      return;
    }
    const a = activeElement();
    this.focusInside =
      !!a &&
      containsDeep(this, a) &&
      !(this.trigger && containsDeep(this.trigger, a));
  }

  private onToggle(e: Event): void {
    const open = "newState" in e && e.newState === "open";
    this.open = open;
    this.syncTrigger();
    if (!open && this.focusInside) {
      this.trigger?.focus();
    }
    this.focusInside = false;
    emit(this, MkPopoverBase, "mk-toggle", { open });
  }

  render() {
    return html`<span
        class="anchor"
        part="anchor"
        style="anchor-name:${this.name}"
        @pointerdown=${this.onDown}
        @click=${this.onTriggerClick}
        @keydown=${this.onTriggerKey}
        ><slot name="trigger" @slotchange=${this.attachTrigger}></slot></span
      ><div
        popover="auto"
        part="popover"
        class="pop"
        style="position-anchor:${this.name}"
        @beforetoggle=${this.onBeforeToggle}
        @toggle=${this.onToggle}
        >${this.content()}</div
      >`;
  }

  /** Keys on the trigger; menus open with the arrow keys. */
  protected onTriggerKey(_e: KeyboardEvent): void {}
}
