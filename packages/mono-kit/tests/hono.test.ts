import { createElement, render } from "hono/jsx/dom";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { MkButtonElement } from "../src/entries/mk-button";
import { MkTabElement, MkTabsElement } from "../src/entries/mk-tabs";
import { MkButton } from "../src/hono/mk-button";
import { MkTab, MkTabs } from "../src/hono/mk-tabs";

const mount = (node: ReturnType<typeof createElement>) => {
  const host = document.createElement("div");
  document.body.append(host);
  render(node, host);
  return host;
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Hono wrappers in hono/jsx/dom", () => {
  it("registers the elements of its component directory on import", () => {
    expect(customElements.get("mk-tabs")).toBe(MkTabsElement);
    expect(customElements.get("mk-tab")).toBe(MkTabElement);
    expect(customElements.get("mk-button")).toBe(MkButtonElement);
  });

  it("exports each component directory's wrappers from its entry and from the barrel", async () => {
    const [barrel, tabs] = await Promise.all([
      import("mono-kit/hono"),
      import("mono-kit/hono/mk-tabs"),
    ]);
    expect(new Set(Object.keys(tabs))).toStrictEqual(
      new Set(["MkTab", "MkTabs"]),
    );
    expect(tabs.MkTabs).toBe(MkTabs);
    expect(barrel.MkTabs).toBe(MkTabs);
    expect(barrel.MkTab).toBe(MkTab);
    expect(barrel.MkButton).toBe(MkButton);
  });

  it("renders the tag with the element's attributes and the standard ones", () => {
    const host = mount(
      createElement(
        MkTabs,
        { variant: "pill", label: "Pages", class: "nav", "data-x": "1" },
        createElement(MkTab, { selected: true, disabled: false }, "One"),
      ),
    );
    const tabs = host.querySelector("mk-tabs");
    expect(tabs).toBeInstanceOf(MkTabsElement);
    expect(tabs?.getAttribute("variant")).toBe("pill");
    expect(tabs?.getAttribute("class")).toBe("nav");
    expect(tabs?.dataset.x).toBe("1");
    const tab = host.querySelector("mk-tab");
    expect(tab?.hasAttribute("selected")).toBe(true);
    expect(tab?.hasAttribute("disabled")).toBe(false);
    expect(tab?.textContent).toBe("One");
    expect(MkTab.displayName).toBe("MkTab");
  });

  it("writes the attribute name of a property", () => {
    const host = mount(createElement(MkButton, { expanded: "true" }, "Menu"));
    expect(host.innerHTML).toBe(
      '<mk-button aria-expanded="true">Menu</mk-button>',
    );
  });
});
