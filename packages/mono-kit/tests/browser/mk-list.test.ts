import { describe, expect, it } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import "../../src/components/mk-list/mk-list";
import type { MkListEvents } from "../../src/components/mk-list/mk-list";
import { collect } from "../collect";

describe("mk-list events", () => {
  it("fires mk-change with { index, value, item } on a click and on Enter", async () => {
    document.body.innerHTML = `<mk-list label="Views"
      ><mk-list-item value="a" selected>A</mk-list-item
      ><mk-list-item value="b">B</mk-list-item
      ><mk-list-item>C</mk-list-item></mk-list>`;
    const items = [...document.querySelectorAll("mk-list-item")];
    await Promise.all(items.map(async (item) => item.updateComplete));
    const [, second, third] = items;
    if (!second || !third) {
      throw new Error("mk-list did not render");
    }
    const changes = collect("mk-change");
    await userEvent.click(second);
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    expect(changes).toStrictEqual<Array<MkListEvents["mk-change"]>>([
      { index: 1, value: "b", item: second },
      { index: 2, value: undefined, item: third },
    ]);
  });
});
