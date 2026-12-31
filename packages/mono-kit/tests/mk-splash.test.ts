import { describe, expect, it, vi } from "vite-plus/test";
import "../src/components/mk-splash/mk-splash";
import type { MkSplashEvents } from "../src/components/mk-splash/mk-splash";
import { collect } from "./collect";

describe("mk-splash events", () => {
  it("fires mk-close with { reason: 'method' } from close() under reduced motion", async () => {
    const query = "(prefers-reduced-motion: reduce)";
    const reduced = matchMedia(query);
    Object.defineProperty(reduced, "matches", { value: true });
    const spy = vi.spyOn(window, "matchMedia").mockReturnValue(reduced);
    document.body.innerHTML =
      '<mk-splash open><svg aria-label="Logo"></svg></mk-splash>';
    const splash = document.querySelector("mk-splash");
    await splash?.updateComplete;
    if (!splash) {
      throw new Error("mk-splash did not render");
    }
    const closes = collect("mk-close");
    splash.close();
    expect(closes).toStrictEqual<Array<MkSplashEvents["mk-close"]>>([
      { reason: "method" },
    ]);
    expect(splash.open).toBe(false);
    expect(spy).toHaveBeenCalledWith(query);
    spy.mockRestore();
  });
});
