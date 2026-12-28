import { html } from "lit";
import { MkPopoverBase } from "../_shared/popover";

/**
 * A popover next to a trigger. The trigger (a button) goes in slot="trigger", the content
 * inside. Clicking the trigger opens and closes it; Esc and a click outside close it, and
 * focus goes back to the trigger if it was inside. placement: bottom (default), top, left or
 * right. Opening and closing fire `mk-toggle` with { open }.
 * <mk-popover placement="bottom"><mk-button slot="trigger">Details</mk-button>Content</mk-popover>
 */
export class MkPopover extends MkPopoverBase {
  protected content() {
    return html`<slot></slot>`;
  }
}

customElements.define("mk-popover", MkPopover);

declare global {
  interface HTMLElementTagNameMap {
    "mk-popover": MkPopover;
  }
}
