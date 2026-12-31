import { describe, expect, it } from "vite-plus/test";
import "../src/components/mk-dialog/mk-dialog";
import type { MkDialogEvents } from "../src/components/mk-dialog/mk-dialog";
import { collect } from "./collect";

const openDialog = async () => {
  document.body.innerHTML = "<mk-dialog open>Body</mk-dialog>";
  const dialog = document.querySelector("mk-dialog");
  await dialog?.updateComplete;
  const native = dialog?.shadowRoot?.querySelector("dialog");
  if (!dialog || !native?.open) {
    throw new Error("mk-dialog did not open");
  }
  return { dialog, native };
};

const settled = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};

describe("mk-dialog events", () => {
  it("fires mk-close with { reason: 'button' } from the close button", async () => {
    const { dialog } = await openDialog();
    const closes = collect("mk-close");
    dialog.shadowRoot?.querySelector<HTMLButtonElement>(".close")?.click();
    await dialog.updateComplete;
    await settled();
    expect(closes).toStrictEqual<Array<MkDialogEvents["mk-close"]>>([
      { reason: "button" },
    ]);
    expect(dialog.open).toBe(false);
  });

  it("fires mk-close with { reason: 'method' } from close()", async () => {
    const { dialog } = await openDialog();
    const closes = collect("mk-close");
    dialog.close();
    await dialog.updateComplete;
    await settled();
    expect(closes).toStrictEqual<Array<MkDialogEvents["mk-close"]>>([
      { reason: "method" },
    ]);
  });
});
