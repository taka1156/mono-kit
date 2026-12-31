import { describe, expectTypeOf, it } from "vite-plus/test";
import { emit } from "../src/components/_shared/base";
import { MkPopoverBase } from "../src/components/_shared/popover";
import type { MkPopoverEvents } from "../src/components/_shared/popover";
import type { MkAccentPicker } from "../src/components/mk-accent-picker/mk-accent-picker";
import type { MkAccentPickerEvents } from "../src/components/mk-accent-picker/mk-accent-picker";
import { MkDialog } from "../src/components/mk-dialog/mk-dialog";
import type { MkDialogEvents } from "../src/components/mk-dialog/mk-dialog";
import { MkDropdown } from "../src/components/mk-dropdown/mk-dropdown";
import type {
  MkDropdownEvents,
  MkMenuItem,
} from "../src/components/mk-dropdown/mk-dropdown";
import type { MkList } from "../src/components/mk-list/mk-list";
import type { MkListEvents } from "../src/components/mk-list/mk-list";
import { MkPopover } from "../src/components/mk-popover/mk-popover";
import { MkSeek } from "../src/components/mk-seek/mk-seek";
import type { MkSeekEvents } from "../src/components/mk-seek/mk-seek";
import type { MkSplash } from "../src/components/mk-splash/mk-splash";
import type { MkSplashEvents } from "../src/components/mk-splash/mk-splash";
import { MkTabs } from "../src/components/mk-tabs/mk-tabs";
import type { MkTab, MkTabsEvents } from "../src/components/mk-tabs/mk-tabs";
import type { MkThemeToggle } from "../src/components/mk-theme-toggle/mk-theme-toggle";
import type { MkThemeToggleEvents } from "../src/components/mk-theme-toggle/mk-theme-toggle";
import { MkToast } from "../src/components/mk-toast/mk-toast";
import type { MkToastEvents } from "../src/components/mk-toast/mk-toast";
import type { MkToc } from "../src/components/mk-toc/mk-toc";
import type { MkTocEvents } from "../src/components/mk-toc/mk-toc";

type Names<C extends { readonly events: ReadonlyArray<string> }> =
  C["events"][number];

// Never called: the type checker reads these emit() calls.
const wrongEmits = (el: HTMLElement, tab: MkTab, item: MkMenuItem): void => {
  // @ts-expect-error index is a number
  emit(el, MkTabs, "mk-change", { index: "0", tab });
  // @ts-expect-error tab is missing
  emit(el, MkTabs, "mk-change", { index: 0 });
  // @ts-expect-error extra is not in the detail
  emit(el, MkTabs, "mk-change", { index: 0, tab, extra: true });
  // @ts-expect-error mk-close is not an event of mk-tabs
  emit(el, MkTabs, "mk-close", { index: 0, tab });
  // @ts-expect-error mk-seek's mk-input carries a number
  emit(el, MkSeek, "mk-input", { value: "1" });
  // @ts-expect-error mk-dialog's reason is one of its close reasons
  emit(el, MkDialog, "mk-close", { reason: "backdrop" });
  // @ts-expect-error mk-toast's mk-close carries an empty detail
  emit(el, MkToast, "mk-close", { reason: "button" });
  // @ts-expect-error mk-toggle carries { open }
  emit(el, MkPopoverBase, "mk-toggle", { value: "a" });
  // @ts-expect-error mk-select is not an event of the popover base
  emit(el, MkPopoverBase, "mk-select", { value: "a", item });
  // @ts-expect-error mk-dropdown's mk-select carries { value, item }
  emit(el, MkDropdown, "mk-select", { value: "a" });
  // @ts-expect-error mk-dropdown declares no mk-change
  emit(el, MkDropdown, "mk-change", { value: "a", item });
};

describe("event detail maps", () => {
  it("rejects an emit() that does not match the map", () => {
    expectTypeOf(wrongEmits).toBeFunction();
  });

  it("maps exactly the events each component declares", () => {
    expectTypeOf<keyof MkTabsEvents>().toEqualTypeOf<Names<typeof MkTabs>>();
    expectTypeOf<keyof MkListEvents>().toEqualTypeOf<Names<typeof MkList>>();
    expectTypeOf<keyof MkTocEvents>().toEqualTypeOf<Names<typeof MkToc>>();
    expectTypeOf<keyof MkSeekEvents>().toEqualTypeOf<Names<typeof MkSeek>>();
    expectTypeOf<keyof MkDialogEvents>().toEqualTypeOf<
      Names<typeof MkDialog>
    >();
    expectTypeOf<keyof MkAccentPickerEvents>().toEqualTypeOf<
      Names<typeof MkAccentPicker>
    >();
    expectTypeOf<keyof MkToastEvents>().toEqualTypeOf<Names<typeof MkToast>>();
    expectTypeOf<keyof MkSplashEvents>().toEqualTypeOf<
      Names<typeof MkSplash>
    >();
    expectTypeOf<keyof MkThemeToggleEvents>().toEqualTypeOf<
      Names<typeof MkThemeToggle>
    >();
    expectTypeOf<keyof MkPopoverEvents>().toEqualTypeOf<"mk-toggle">();
    expectTypeOf<keyof MkDropdownEvents>().toEqualTypeOf<
      "mk-toggle" | "mk-select"
    >();
    expectTypeOf(MkPopover.eventTypes).toEqualTypeOf<MkPopoverEvents>();
    expectTypeOf(MkDropdown.eventTypes).toEqualTypeOf<MkDropdownEvents>();
  });
});
