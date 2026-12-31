import { describe, expect, it } from "vite-plus/test";
import "../src/components/mk-theme-toggle/mk-theme-toggle";
import type { MkThemeToggleEvents } from "../src/components/mk-theme-toggle/mk-theme-toggle";
import { collect } from "./collect";

describe("mk-theme-toggle events", () => {
  it("fires mk-change with the new { theme } on each click", async () => {
    document.body.innerHTML = "<mk-theme-toggle></mk-theme-toggle>";
    const toggle = document.querySelector("mk-theme-toggle");
    await toggle?.updateComplete;
    const button = toggle?.shadowRoot?.querySelector("button");
    if (!button) {
      throw new Error("mk-theme-toggle did not render");
    }
    const changes = collect("mk-change");
    button.click();
    button.click();
    expect(changes).toStrictEqual<Array<MkThemeToggleEvents["mk-change"]>>([
      { theme: "dark" },
      { theme: "light" },
    ]);
  });
});
