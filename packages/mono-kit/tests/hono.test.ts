import { createElement, flushSync, render, useState } from "hono/jsx/dom";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { MkButtonElement } from "../src/entries/mk-button";
import type { MkSeekEvents } from "../src/entries/mk-seek";
import { MkTabElement, MkTabsElement } from "../src/entries/mk-tabs";
import { MkButton } from "../src/hono/mk-button";
import { MkSeek } from "../src/hono/mk-seek";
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

  it("calls the handlers with the mk-* events, swaps them and removes them when the element goes", async () => {
    type Detail = MkSeekEvents["mk-change"];
    const first: Array<Detail> = [];
    const second: Array<Detail> = [];
    const inputs: Array<MkSeekEvents["mk-input"]> = [];
    const onFirst = (e: CustomEvent<Detail>) => {
      first.push(e.detail);
    };
    const onSecond = (e: CustomEvent<Detail>) => {
      second.push(e.detail);
    };
    // The App's state setter, to change its props from the test.
    const app: { show?: (shown: "first" | "second" | "none") => void } = {};
    const App = () => {
      const [shown, set] = useState<"first" | "second" | "none">("first");
      app.show = set;
      return createElement(
        "div",
        {},
        shown === "none"
          ? null
          : createElement(MkSeek, {
              value: 1,
              max: 7,
              onInput: (e: CustomEvent<MkSeekEvents["mk-input"]>) => {
                inputs.push(e.detail);
              },
              onChange: shown === "first" ? onFirst : onSecond,
            }),
      );
    };
    const host = mount(createElement(App, {}));
    const seek = host.querySelector("mk-seek");
    if (!seek) {
      throw new Error("mk-seek did not render");
    }
    await seek.updateComplete;
    const move = (value: string) => {
      const input = seek.shadowRoot?.querySelector("input");
      if (!input) {
        throw new Error("mk-seek has no range input");
      }
      input.value = value;
      input.dispatchEvent(
        new Event("input", { bubbles: true, composed: true }),
      );
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    move("4");
    // onInput listens to mk-input only, not to the native input event that also leaves the
    // shadow root.
    expect(inputs).toStrictEqual([{ value: 4 }]);
    expect(first).toStrictEqual([{ value: 4 }]);
    flushSync(() => {
      app.show?.("second");
    });
    move("5");
    expect(first).toStrictEqual([{ value: 4 }]);
    expect(second).toStrictEqual([{ value: 5 }]);
    flushSync(() => {
      app.show?.("none");
    });
    expect(host.querySelector("mk-seek")).toBeNull();
    move("6");
    expect(second).toStrictEqual([{ value: 5 }]);
    expect(inputs).toStrictEqual([{ value: 4 }, { value: 5 }]);
  });
});
