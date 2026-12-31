import { describe, expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import "../../src/components/mk-dropdown/mk-dropdown";
import type { MkDropdownEvents } from "../../src/components/mk-dropdown/mk-dropdown";
import { collect } from "../collect";

describe("mk-dropdown events", () => {
  it("fires mk-toggle with { open } and mk-select with { value, item }", async () => {
    document.body.innerHTML = `<mk-dropdown
      ><button slot="trigger">Actions</button
      ><mk-menu-item value="edit">Edit</mk-menu-item
      ><mk-menu-item value="copy">Copy</mk-menu-item></mk-dropdown>`;
    const dropdown = document.querySelector("mk-dropdown");
    const trigger = document.querySelector("button");
    const items = [...document.querySelectorAll("mk-menu-item")];
    await dropdown?.updateComplete;
    await Promise.all(items.map(async (item) => item.updateComplete));
    const copy = items[1];
    if (!dropdown || !trigger || !copy) {
      throw new Error("mk-dropdown did not render");
    }
    const toggles = collect("mk-toggle");
    const selects = collect("mk-select");
    await userEvent.click(trigger);
    await vi.waitFor(() => {
      expect(toggles).toStrictEqual<Array<MkDropdownEvents["mk-toggle"]>>([
        { open: true },
      ]);
    });
    await userEvent.click(copy);
    expect(selects).toStrictEqual<Array<MkDropdownEvents["mk-select"]>>([
      { value: "copy", item: copy },
    ]);
    await vi.waitFor(() => {
      expect(toggles).toStrictEqual<Array<MkDropdownEvents["mk-toggle"]>>([
        { open: true },
        { open: false },
      ]);
    });
  });
});
