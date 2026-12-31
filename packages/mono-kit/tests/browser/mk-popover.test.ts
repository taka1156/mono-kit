import { describe, expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import type { MkPopoverEvents } from "../../src/components/_shared/popover";
import "../../src/components/mk-popover/mk-popover";
import { collect } from "../collect";

describe("mk-popover events", () => {
  it("fires mk-toggle with { open } when it opens from the trigger and closes on Esc", async () => {
    document.body.innerHTML =
      '<mk-popover><button slot="trigger">Details</button>Content</mk-popover>';
    const popover = document.querySelector("mk-popover");
    const trigger = document.querySelector("button");
    await popover?.updateComplete;
    if (!popover || !trigger) {
      throw new Error("mk-popover did not render");
    }
    const toggles = collect("mk-toggle");
    await userEvent.click(trigger);
    await vi.waitFor(() => {
      expect(toggles).toStrictEqual<Array<MkPopoverEvents["mk-toggle"]>>([
        { open: true },
      ]);
    });
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => {
      expect(toggles).toStrictEqual<Array<MkPopoverEvents["mk-toggle"]>>([
        { open: true },
        { open: false },
      ]);
    });
  });
});
