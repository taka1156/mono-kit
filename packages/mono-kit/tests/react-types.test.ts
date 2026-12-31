import { createElement } from "react";
import type { ComponentProps } from "react";
import { describe, expectTypeOf, it } from "vite-plus/test";
import type { MkAccentPickerEvents } from "../src/entries/mk-accent-picker";
import type { MkDialogEvents } from "../src/entries/mk-dialog";
import type { MkDropdownEvents } from "../src/entries/mk-dropdown";
import type { MkListEvents } from "../src/entries/mk-list";
import type { MkPopoverEvents } from "../src/entries/mk-popover";
import type { MkSeekEvents } from "../src/entries/mk-seek";
import type { MkSplashEvents } from "../src/entries/mk-splash";
import type { MkTabsEvents } from "../src/entries/mk-tabs";
import type { MkThemeToggleEvents } from "../src/entries/mk-theme-toggle";
import type { MkToastEvents } from "../src/entries/mk-toast";
import type { MkTocEvents } from "../src/entries/mk-toc";
import { MkButton, MkDialog, MkLinkCard, MkTabs } from "../src/react";
import type {
  MkAccentPicker,
  MkDropdown,
  MkList,
  MkPopover,
  MkSeek,
  MkSplash,
  MkThemeToggle,
  MkToast,
  MkToc,
} from "../src/react";

// The event a handler prop of a wrapper receives.
type Received<P, K extends keyof P> =
  NonNullable<P[K]> extends (e: infer E) => void ? E : never;

// Never called: the type checker reads these props.
const props = (): void => {
  createElement(MkButton, { variant: "primary", size: "sm" });
  createElement(MkLinkCard, { href: "/", cardType: "summary" });
  // @ts-expect-error variant is one of primary / secondary / ghost / danger
  createElement(MkButton, { variant: "link" });
  // @ts-expect-error size is one of sm / md / lg
  createElement(MkButton, { size: "xl" });
  createElement(MkTabs, {
    onChange: (e) => {
      // @ts-expect-error index is a number
      const index: string = e.detail.index;
      expectTypeOf(index).toBeString();
    },
  });
  createElement(MkDialog, {
    onClose: (e) => {
      // @ts-expect-error reason is one of mk-dialog's close reasons
      const reason: "backdrop" = e.detail.reason;
      expectTypeOf(reason).toBeString();
    },
  });
};

describe("React wrapper props", () => {
  it("takes the element's attribute types and rejects values outside them", () => {
    expectTypeOf(props).toBeFunction();
  });

  it("types each handler with the CustomEvent of the component's event map", () => {
    expectTypeOf<
      Received<ComponentProps<typeof MkTabs>, "onChange">
    >().toEqualTypeOf<CustomEvent<MkTabsEvents["mk-change"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkList>, "onChange">
    >().toEqualTypeOf<CustomEvent<MkListEvents["mk-change"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkToc>, "onChange">
    >().toEqualTypeOf<CustomEvent<MkTocEvents["mk-change"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkSeek>, "onInput">
    >().toEqualTypeOf<CustomEvent<MkSeekEvents["mk-input"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkSeek>, "onChange">
    >().toEqualTypeOf<CustomEvent<MkSeekEvents["mk-change"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkDialog>, "onClose">
    >().toEqualTypeOf<CustomEvent<MkDialogEvents["mk-close"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkAccentPicker>, "onChange">
    >().toEqualTypeOf<CustomEvent<MkAccentPickerEvents["mk-change"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkToast>, "onClose">
    >().toEqualTypeOf<CustomEvent<MkToastEvents["mk-close"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkSplash>, "onClose">
    >().toEqualTypeOf<CustomEvent<MkSplashEvents["mk-close"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkThemeToggle>, "onChange">
    >().toEqualTypeOf<CustomEvent<MkThemeToggleEvents["mk-change"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkPopover>, "onToggle">
    >().toEqualTypeOf<CustomEvent<MkPopoverEvents["mk-toggle"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkDropdown>, "onToggle">
    >().toEqualTypeOf<CustomEvent<MkDropdownEvents["mk-toggle"]>>();
    expectTypeOf<
      Received<ComponentProps<typeof MkDropdown>, "onSelect">
    >().toEqualTypeOf<CustomEvent<MkDropdownEvents["mk-select"]>>();
  });
});
