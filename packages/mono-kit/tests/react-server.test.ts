import { MkButton, MkLinkCard, MkSeek, MkTab, MkTabs } from "mono-kit/react";
// @vitest-environment node
// Node without happy-dom: no DOM globals, as on a server or in Workers.
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

describe("React wrappers on the server", () => {
  it("resolves mono-kit/react to the server modules and defines no element", async () => {
    const [packageEntry, serverEntry] = await Promise.all([
      import("mono-kit/react"),
      import("../src/react/server"),
    ]);
    expect(packageEntry).toStrictEqual(serverEntry);
    expect("document" in globalThis).toBe(false);
    expect("customElements" in globalThis).toBe(false);
    expect("HTMLElement" in globalThis).toBe(false);
  });

  it("renders the tag with the element's attributes", () => {
    const html = renderToString(
      createElement(
        MkButton,
        {
          variant: "primary",
          disabled: true,
          loading: false,
          expanded: "true",
          className: "save",
          id: "save",
        },
        "Save",
      ),
    );
    expect(html).toBe(
      '<mk-button variant="primary" disabled="" aria-expanded="true" class="save" id="save">Save</mk-button>',
    );
  });

  it("writes attribute names and numbers and drops the event handlers", () => {
    const html = renderToString(
      createElement(
        "div",
        null,
        createElement(MkLinkCard, { href: "/a", cardType: "summary" }),
        createElement(MkSeek, { value: 3, max: 7, onChange: () => undefined }),
        createElement(
          MkTabs,
          { variant: "pill", onChange: () => undefined },
          createElement(MkTab, { selected: true }, "One"),
        ),
      ),
    );
    expect(html).toBe(
      '<div><mk-link-card href="/a" card-type="summary"></mk-link-card><mk-seek value="3" max="7"></mk-seek><mk-tabs variant="pill"><mk-tab selected="">One</mk-tab></mk-tabs></div>',
    );
  });
});
