import { describe, expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import "../../src/components/mk-dialog/mk-dialog";
import type { MkDialogEvents } from "../../src/components/mk-dialog/mk-dialog";
import { collect } from "../collect";

describe("mk-dialog events", () => {
  it("fires mk-close with { reason: 'escape' } on Esc", async () => {
    document.body.innerHTML = "<mk-dialog open>Body</mk-dialog>";
    const dialog = document.querySelector("mk-dialog");
    await dialog?.updateComplete;
    if (!dialog) {
      throw new Error("mk-dialog did not render");
    }
    const closes = collect("mk-close");
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => {
      expect(closes).toStrictEqual<Array<MkDialogEvents["mk-close"]>>([
        { reason: "escape" },
      ]);
    });
    expect(dialog.open).toBe(false);
  });
});
