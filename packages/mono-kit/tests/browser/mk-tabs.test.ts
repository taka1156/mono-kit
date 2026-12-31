import { describe, expect, it } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import "../../src/components/mk-tabs/mk-tabs";
import type { MkTabsEvents } from "../../src/components/mk-tabs/mk-tabs";
import { collect } from "../collect";

describe("mk-tabs events", () => {
  it("fires mk-change with { index, tab } on a click and on the arrow keys", async () => {
    document.body.innerHTML =
      "<mk-tabs><mk-tab selected>One</mk-tab><mk-tab>Two</mk-tab><mk-tab>Three</mk-tab></mk-tabs>";
    const tabs = [...document.querySelectorAll("mk-tab")];
    await Promise.all(tabs.map(async (tab) => tab.updateComplete));
    const [, second, third] = tabs;
    if (!second || !third) {
      throw new Error("mk-tabs did not render");
    }
    const changes = collect("mk-change");
    await userEvent.click(second);
    await userEvent.keyboard("{ArrowRight}");
    expect(changes).toStrictEqual<Array<MkTabsEvents["mk-change"]>>([
      { index: 1, tab: second },
      { index: 2, tab: third },
    ]);
  });
});
