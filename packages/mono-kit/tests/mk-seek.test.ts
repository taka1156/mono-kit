import { describe, expect, it } from "vite-plus/test";
import "../src/components/mk-seek/mk-seek";
import type { MkSeekEvents } from "../src/components/mk-seek/mk-seek";
import { collect } from "./collect";

describe("mk-seek events", () => {
  it("fires mk-input and mk-change with { value } as the range moves", async () => {
    document.body.innerHTML = '<mk-seek value="1" min="1" max="7"></mk-seek>';
    const seek = document.querySelector("mk-seek");
    await seek?.updateComplete;
    const input = seek?.shadowRoot?.querySelector("input");
    if (!seek || !input) {
      throw new Error("mk-seek did not render");
    }
    const inputs = collect("mk-input");
    const changes = collect("mk-change");
    input.value = "4";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.value = "5";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(inputs).toStrictEqual<Array<MkSeekEvents["mk-input"]>>([
      { value: 4 },
      { value: 5 },
    ]);
    expect(changes).toStrictEqual<Array<MkSeekEvents["mk-change"]>>([
      { value: 5 },
    ]);
  });
});
