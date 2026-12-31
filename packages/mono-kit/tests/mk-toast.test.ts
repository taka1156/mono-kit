import { describe, expect, it } from "vite-plus/test";
import "../src/components/mk-toast/mk-toast";
import type { MkToastEvents } from "../src/components/mk-toast/mk-toast";
import { collect } from "./collect";

describe("mk-toast events", () => {
  it("fires mk-close with an empty detail from the close button", async () => {
    document.body.innerHTML =
      "<mk-toast-region><mk-toast>Saved</mk-toast></mk-toast-region>";
    const toast = document.querySelector("mk-toast");
    await toast?.updateComplete;
    const close = toast?.shadowRoot?.querySelector<HTMLButtonElement>(".close");
    if (!toast || !close) {
      throw new Error("mk-toast did not render");
    }
    const closes = collect("mk-close");
    close.click();
    expect(closes).toStrictEqual<Array<MkToastEvents["mk-close"]>>([{}]);
    expect(toast.isConnected).toBe(true);
  });
});
