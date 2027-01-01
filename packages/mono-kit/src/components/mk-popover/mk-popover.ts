import { html } from "lit";
import { defineElement } from "../_shared/define";
import { MkPopoverBase } from "../_shared/popover";

/**
 * A popover next to a trigger. The trigger (a button) goes in slot="trigger", the content
 * inside. Clicking the trigger opens and closes it; Esc and a click outside close it, and
 * focus goes back to the trigger if it was inside. placement: bottom (default), bottom-end
 * (below, aligned to the trigger's right edge), top, top-end (above, aligned to its right
 * edge), left or right. Opening and closing fire `mk-toggle` with { open }.
 * <mk-popover placement="bottom"><mk-button slot="trigger">Details</mk-button>Content</mk-popover>
 */
export class MkPopover extends MkPopoverBase {
  protected content() {
    return html`<slot></slot>`;
  }
}

defineElement("mk-popover", MkPopover);

declare global {
  interface HTMLElementTagNameMap {
    "mk-popover": MkPopover;
  }
}
