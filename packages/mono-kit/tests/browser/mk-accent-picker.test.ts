import { describe, expect, it } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import "../../src/components/mk-accent-picker/mk-accent-picker";
import type { MkAccentPickerEvents } from "../../src/components/mk-accent-picker/mk-accent-picker";
import { collect } from "../collect";

describe("mk-accent-picker events", () => {
  it("fires mk-change with { index, value, item } on a click and on the arrow keys", async () => {
    document.body.innerHTML = `<mk-accent-picker label="Accent"
      ><mk-accent value="teal" selected>Teal</mk-accent
      ><mk-accent value="cyan">Cyan</mk-accent
      ><mk-accent value="pink">Pink</mk-accent></mk-accent-picker>`;
    const accents = [...document.querySelectorAll("mk-accent")];
    await Promise.all(accents.map(async (accent) => accent.updateComplete));
    const [first, second] = accents;
    if (!first || !second) {
      throw new Error("mk-accent-picker did not render");
    }
    const changes = collect("mk-change");
    await userEvent.click(second);
    await userEvent.keyboard("{ArrowLeft}");
    expect(changes).toStrictEqual<Array<MkAccentPickerEvents["mk-change"]>>([
      { index: 1, value: "cyan", item: second },
      { index: 0, value: "teal", item: first },
    ]);
  });
});
