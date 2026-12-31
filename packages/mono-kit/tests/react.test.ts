import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, expectTypeOf, it } from "vite-plus/test";
import { MkSeekElement } from "../src/entries/mk-seek";
import type { MkSeekEvents } from "../src/entries/mk-seek";
import { MkTabElement, MkTabsElement } from "../src/entries/mk-tabs";
import { MkSeek } from "../src/react/mk-seek";
import { MkTab, MkTabs } from "../src/react/mk-tabs";

// Tells React that act() is in use (React reads this global).
Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

const render = async (
  node: Parameters<typeof createElement>[0],
  props = {},
) => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(node, props));
    await Promise.resolve();
  });
  return root;
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("React wrappers in the browser", () => {
  it("registers the elements of its component directory on import", () => {
    expect(customElements.get("mk-tabs")).toBe(MkTabsElement);
    expect(customElements.get("mk-tab")).toBe(MkTabElement);
    expect(customElements.get("mk-seek")).toBe(MkSeekElement);
  });

  it("renders the tag and sets the element's properties", async () => {
    const root = await render(MkTabs, { variant: "pill", label: "Pages" });
    const tabs = document.querySelector("mk-tabs");
    expect(tabs).toBeInstanceOf(MkTabsElement);
    expect(tabs?.variant).toBe("pill");
    expect(tabs?.label).toBe("Pages");
    expect(MkTab.displayName).toBe("MkTab");
    root.unmount();
  });

  it("calls the handlers with the mk-* events and their typed details", async () => {
    const inputs: Array<MkSeekEvents["mk-input"]> = [];
    const changes: Array<MkSeekEvents["mk-change"]> = [];
    const root = await render(MkSeek, {
      value: 1,
      min: 1,
      max: 7,
      onInput: (e: CustomEvent<MkSeekEvents["mk-input"]>) => {
        inputs.push(e.detail);
      },
      onChange: (e: CustomEvent<MkSeekEvents["mk-change"]>) => {
        changes.push(e.detail);
      },
    });
    const seek = document.querySelector("mk-seek");
    await seek?.updateComplete;
    const input = seek?.shadowRoot?.querySelector("input");
    if (!input) {
      throw new Error("mk-seek did not render");
    }
    input.value = "4";
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    // onInput listens to mk-input only, not to the native input event that also leaves the
    // shadow root.
    expect(inputs).toStrictEqual([{ value: 4 }]);
    expect(changes).toStrictEqual([{ value: 4 }]);
    root.unmount();
  });

  it("types the handler's event from the component's event map", () => {
    createElement(MkSeek, {
      onChange: (e) => {
        expectTypeOf(e.detail).toEqualTypeOf<MkSeekEvents["mk-change"]>();
      },
    });
    expectTypeOf(MkSeek).toBeObject();
  });
});
