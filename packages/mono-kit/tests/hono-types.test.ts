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
} from "../src/hono";
import { MkDialog, MkTabs } from "../src/hono";
import type { MkProps } from "../src/hono/_props";
import { MkButton } from "../src/hono/mk-button";
import { MkLinkCard } from "../src/hono/mk-link-card";
import { MkMeter } from "../src/hono/mk-meter";

// The event a handler prop of a wrapper receives.
type Received<C extends (props: never) => object, K extends string> =
  NonNullable<Parameters<C>[0][K & keyof Parameters<C>[0]]> extends (
    e: infer E,
  ) => void
    ? E
    : never;

// Never called: the type checker reads these props (a wrapper takes them as a function component).
const props = (): void => {
  MkButton({
    variant: "primary",
    size: "sm",
    disabled: true,
    children: "Save",
  });
  MkButton({
    class: "save",
    className: "save",
    id: "save",
    style: { color: "red" },
    slot: "end",
    part: "button",
    role: "menuitem",
    title: "Save",
    hidden: true,
    tabindex: 0,
    lang: "ja",
    "aria-label": "Save",
    "data-id": 1,
  });
  MkLinkCard({ href: "/", cardType: "summary" });
  MkMeter({ value: 3, max: "7" });
  // @ts-expect-error variant is one of primary / secondary / ghost / danger
  MkButton({ variant: "link" });
  // @ts-expect-error size is one of sm / md / lg
  MkButton({ size: "xl" });
  // @ts-expect-error mk-button has no href attribute
  MkButton({ href: "/" });
  // @ts-expect-error tabindex is a number
  MkButton({ tabindex: "0" });
  // A wrapper's own prop replaces the global attribute of the same name.
  const own: MkProps<HTMLElement, "title"> & { title?: number } = { title: 1 };
  expectTypeOf(own.title).toEqualTypeOf<number | undefined>();
  // @ts-expect-error mk-button has no href attribute
  MkButton({ href: "/" });
  // @ts-expect-error the prop is the element property cardType, not the attribute card-type
  MkLinkCard({ "card-type": "summary" });
  // @ts-expect-error a number attribute takes a number or a numeric string
  MkMeter({ value: "three" });
  MkTabs({
    onChange: (e) => {
      // @ts-expect-error index is a number
      const index: string = e.detail.index;
      expectTypeOf(index).toBeString();
    },
  });
  MkDialog({
    onClose: (e) => {
      // @ts-expect-error reason is one of mk-dialog's close reasons
      const reason: "backdrop" = e.detail.reason;
      expectTypeOf(reason).toBeString();
    },
  });
  MkButton({ onClick: () => undefined });
  MkTabs({ onInput: () => undefined });
  // @ts-expect-error a DOM handler takes a function
  MkButton({ onClick: "save()" });
};

describe("Hono wrapper props", () => {
  it("takes the element's attributes, the standard ones, DOM handlers and children, and rejects others", () => {
    expectTypeOf(props).toBeFunction();
  });

  it("types the DOM handlers with hono/jsx's events", () => {
    expectTypeOf<
      Received<typeof MkButton, "onClick">
    >().toEqualTypeOf<MouseEvent>();
    expectTypeOf<
      Received<typeof MkTabs, "onInput">
    >().toEqualTypeOf<InputEvent>();
  });

  it("types each handler with the CustomEvent of the component's event map", () => {
    expectTypeOf<Received<typeof MkTabs, "onChange">>().toEqualTypeOf<
      CustomEvent<MkTabsEvents["mk-change"]>
    >();
    expectTypeOf<Received<typeof MkList, "onChange">>().toEqualTypeOf<
      CustomEvent<MkListEvents["mk-change"]>
    >();
    expectTypeOf<Received<typeof MkToc, "onChange">>().toEqualTypeOf<
      CustomEvent<MkTocEvents["mk-change"]>
    >();
    expectTypeOf<Received<typeof MkSeek, "onInput">>().toEqualTypeOf<
      CustomEvent<MkSeekEvents["mk-input"]>
    >();
    expectTypeOf<Received<typeof MkSeek, "onChange">>().toEqualTypeOf<
      CustomEvent<MkSeekEvents["mk-change"]>
    >();
    expectTypeOf<Received<typeof MkDialog, "onClose">>().toEqualTypeOf<
      CustomEvent<MkDialogEvents["mk-close"]>
    >();
    expectTypeOf<Received<typeof MkAccentPicker, "onChange">>().toEqualTypeOf<
      CustomEvent<MkAccentPickerEvents["mk-change"]>
    >();
    expectTypeOf<Received<typeof MkToast, "onClose">>().toEqualTypeOf<
      CustomEvent<MkToastEvents["mk-close"]>
    >();
    expectTypeOf<Received<typeof MkSplash, "onClose">>().toEqualTypeOf<
      CustomEvent<MkSplashEvents["mk-close"]>
    >();
    expectTypeOf<Received<typeof MkThemeToggle, "onChange">>().toEqualTypeOf<
      CustomEvent<MkThemeToggleEvents["mk-change"]>
    >();
    expectTypeOf<Received<typeof MkPopover, "onToggle">>().toEqualTypeOf<
      CustomEvent<MkPopoverEvents["mk-toggle"]>
    >();
    expectTypeOf<Received<typeof MkDropdown, "onToggle">>().toEqualTypeOf<
      CustomEvent<MkDropdownEvents["mk-toggle"]>
    >();
    expectTypeOf<Received<typeof MkDropdown, "onSelect">>().toEqualTypeOf<
      CustomEvent<MkDropdownEvents["mk-select"]>
    >();
  });
});
