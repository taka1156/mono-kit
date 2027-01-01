// @vitest-environment node
// Node without happy-dom: no DOM globals, as on a server or in Workers.
import { jsx } from "hono/jsx";
import { MkButton, MkLinkCard, MkSeek, MkTab, MkTabs } from "mono-kit/hono";
import { describe, expect, it } from "vite-plus/test";

describe("Hono wrappers on the server", () => {
  it("resolves mono-kit/hono to the server modules and defines no element", async () => {
    const [packageEntry, serverEntry, tabs, serverTabs] = await Promise.all([
      import("mono-kit/hono"),
      import("../src/hono/server"),
      import("mono-kit/hono/mk-tabs"),
      import("../src/hono/server/mk-tabs"),
    ]);
    expect(packageEntry).toStrictEqual(serverEntry);
    expect(packageEntry.MkButton).toBe(serverEntry.MkButton);
    expect(tabs.MkTabs).toBe(serverTabs.MkTabs);
    expect("document" in globalThis).toBe(false);
    expect("customElements" in globalThis).toBe(false);
    expect("HTMLElement" in globalThis).toBe(false);
  });

  it("renders the tag with the element's attributes and the standard ones", () => {
    const html = jsx(
      MkButton,
      {
        variant: "primary",
        disabled: true,
        loading: false,
        expanded: "true",
        className: "save",
        id: "save",
        title: "Save",
        hidden: true,
        tabindex: 0,
        lang: "ja",
        style: { color: "red" },
        "data-id": "1",
      },
      "Save",
    ).toString();
    expect(html).toBe(
      '<mk-button variant="primary" disabled="" aria-expanded="true" class="save" id="save" title="Save" hidden="" tabindex="0" lang="ja" style="color:red" data-id="1">Save</mk-button>',
    );
  });

  it("writes attribute names and numbers and drops the event handlers and the ref", () => {
    const html = jsx(
      "div",
      null,
      jsx(MkLinkCard, { href: "/a", cardType: "summary" }),
      jsx(MkSeek, {
        value: 3,
        max: 7,
        onChange: () => undefined,
        ref: { current: null },
      }),
      jsx(
        MkTabs,
        { variant: "pill", onChange: () => undefined },
        jsx(MkTab, { selected: true }, "One"),
      ),
    ).toString();
    expect(html).toBe(
      '<div><mk-link-card href="/a" card-type="summary"></mk-link-card><mk-seek value="3" max="7"></mk-seek><mk-tabs variant="pill"><mk-tab selected="">One</mk-tab></mk-tabs></div>',
    );
  });
});
