import { describe, expectTypeOf, it } from "vite-plus/test";
import { MkButton } from "../src/hono/mk-button";
import { MkLinkCard } from "../src/hono/mk-link-card";
import { MkMeter } from "../src/hono/mk-meter";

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
  // @ts-expect-error the prop is the element property cardType, not the attribute card-type
  MkLinkCard({ "card-type": "summary" });
  // @ts-expect-error a number attribute takes a number or a numeric string
  MkMeter({ value: "three" });
};

describe("Hono wrapper props", () => {
  it("takes the element's attributes, the standard ones and children, and rejects others", () => {
    expectTypeOf(props).toBeFunction();
  });
});
