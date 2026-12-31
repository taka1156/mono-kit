import { RuleTester } from "vite-plus/lint/plugins-dev";
import { describe, expect, it } from "vite-plus/test";
import { parents } from "../src/oxlint/_parents";
import plugin from "../src/oxlint/_plugin";
import { tags } from "../src/oxlint/data";

RuleTester.describe = describe;
RuleTester.it = it;

describe("mono-kit oxlint plugin", () => {
  it("has the one rule and a recommended config that turns it on", () => {
    expect(plugin.meta?.name).toBe("mono-kit");
    expect(Object.keys(plugin.rules)).toStrictEqual(["valid-usage"]);
    expect(plugin.configs.recommended.rules).toStrictEqual({
      "mono-kit/valid-usage": "error",
    });
    expect(plugin.configs.recommended.plugins["mono-kit"]).toBe(plugin);
  });

  it("knows every tag in the table of parents", () => {
    for (const [child, parent] of Object.entries(parents)) {
      expect(Object.keys(tags), child).toContain(child);
      expect(Object.keys(tags), parent).toContain(parent);
    }
  });
});

const tester = new RuleTester();
const tsx = (code: string) => ({ code, filename: "test.tsx" });

describe("valid-usage: tags and wrappers exist", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      tsx("<mk-button />"),
      tsx("<mk-tab />"),
      tsx("<my-button />"),
      tsx('import { MkButton } from "mono-kit/react"; <MkButton />;'),
      tsx('import { MkButton as B } from "mono-kit/hono"; <B />;'),
      tsx('import { MkTab, MkTabs } from "mono-kit/hono/mk-tabs";'),
      tsx('import type { MkButton } from "mono-kit/react/mk-button";'),
      tsx('import * as mk from "mono-kit/react"; <mk.MkLinkCard />;'),
      tsx('import { MkButon } from "./mk-buton"; <MkButon />;'),
      tsx("const MkButon = () => null; <MkButon />;"),
    ],
    invalid: [
      {
        ...tsx("<mk-zzzz />"),
        errors: [{ message: "mk-zzzz というタグはない" }],
      },
      {
        ...tsx("<mk-buton>保存</mk-buton>"),
        errors: [
          { message: "mk-buton というタグはない（mk-button のこと？）" },
        ],
      },
      {
        ...tsx('import { MkButon } from "mono-kit/react";'),
        errors: [
          { message: "MkButon は mono-kit/react にない（MkButton のこと？）" },
        ],
      },
      {
        ...tsx('import { MkButton } from "mono-kit/hono/mk-tabs";'),
        errors: [{ message: "MkButton は mono-kit/hono/mk-tabs にない" }],
      },
      {
        ...tsx('import { MkTab } from "mono-kit/react/mk-tab";'),
        errors: [
          {
            message:
              "mono-kit/react/mk-tab という入口はない（mono-kit/react/mk-tabs のこと？）",
          },
        ],
      },
      {
        ...tsx('import * as mk from "mono-kit/hono"; <mk.MkButon />;'),
        errors: [
          { message: "MkButon は mono-kit/hono にない（MkButton のこと？）" },
        ],
      },
    ],
  });
});

const react = 'import { MkButton, MkLinkCard } from "mono-kit/react";\n';

describe("valid-usage: attribute names", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      tsx('<mk-button variant="primary" disabled label="x" />'),
      tsx('<mk-link-card card-type="x" ogp-origin="y" />'),
      tsx(
        '<mk-button class="a" id="b" style="" slot="icon" part="p" role="r" tabindex="0" hidden title="t" key="k" ref={r} aria-label="l" data-x="1" onClick={f} />',
      ),
      tsx(`${react}<MkLinkCard cardType="x" ogpOrigin="y" className="a" />`),
      tsx(`${react}<MkButton expanded="true" htmlFor="x" tabIndex={0} />`),
      tsx('import { MkButton } from "./ui"; <MkButton varient="x" />;'),
    ],
    invalid: [
      {
        ...tsx('<mk-button varient="primary" />'),
        errors: [
          { message: "mk-button に varient 属性はない（variant のこと？）" },
        ],
      },
      {
        ...tsx("<mk-link-card cardType='x' />"),
        errors: [
          {
            message:
              "mk-link-card に cardType 属性はない（card-type のこと？）",
          },
        ],
      },
      {
        ...tsx(`${react}<MkLinkCard card-type="x" />`),
        errors: [
          {
            message: "MkLinkCard に card-type 属性はない（cardType のこと？）",
          },
        ],
      },
      {
        ...tsx("<mk-tabs onChange={f} lable='x' />"),
        errors: [{ message: "mk-tabs に lable 属性はない（label のこと？）" }],
      },
    ],
  });
});

describe("valid-usage: literal attribute values", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      tsx('<mk-button variant="primary" size="lg" disabled="" />'),
      tsx('<mk-meter value="5" max="1.5" unit="%" />'),
      tsx("<mk-button disabled loading={false} variant={v} />"),
      tsx('<mk-meter value={"abc"} />'),
      tsx('<mk-link label="何でも" />'),
      tsx(`${react}<MkButton variant="ghost" disabled={false} />`),
    ],
    invalid: [
      {
        ...tsx('<mk-button variant="link" />'),
        errors: [
          {
            message:
              'mk-button の variant="link" はない（primary / secondary / ghost / danger）',
          },
        ],
      },
      {
        ...tsx('<mk-meter value="abc" max="" />'),
        errors: [
          {
            message: 'mk-meter の value は数値（value="abc" は数値ではない）',
          },
          { message: 'mk-meter の max は数値（max="" は数値ではない）' },
        ],
      },
      {
        ...tsx('<mk-button disabled="false" />'),
        errors: [
          {
            message:
              'mk-button の disabled="false" はオンになる（外すか disabled={false} にする）',
          },
        ],
      },
      {
        ...tsx(`${react}<MkButton size="xl" loading="false" />`),
        errors: [
          { message: 'MkButton の size="xl" はない（sm / md / lg）' },
          {
            message:
              'MkButton の loading="false" はオンになる（外すか loading={false} にする）',
          },
        ],
      },
    ],
  });
});

const hono = 'import { MkCard } from "mono-kit/hono";\n';

describe("valid-usage: slot names", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      tsx('<mk-card><img slot="image" /><p>本文</p></mk-card>'),
      tsx('<mk-card><><span slot="title" /></></mk-card>'),
      tsx('<mk-card>{items.map((i) => <a slot="actions" />)}</mk-card>'),
      tsx(`${hono}<MkCard><img slot="image" /></MkCard>`),
      tsx("<mk-card><span slot={name} /></mk-card>"),
      tsx('<div><span slot="anything" /></div>'),
      tsx('<mk-card><Foo icon={<b slot="x" />} /></mk-card>'),
      tsx('import { MkCard } from "./ui"; <MkCard><b slot="x" /></MkCard>;'),
    ],
    invalid: [
      {
        ...tsx('<mk-card><img slot="photo" /></mk-card>'),
        errors: [
          {
            message:
              "mk-card に photo という slot はない（image / title / meta / actions）",
          },
        ],
      },
      {
        ...tsx('<mk-card>{ok && <span slot="titel" />}</mk-card>'),
        errors: [
          {
            message:
              "mk-card に titel という slot はない（image / title / meta / actions）",
          },
        ],
      },
      {
        ...tsx(`${hono}<MkCard><img slot="photo" /></MkCard>`),
        errors: [
          {
            message:
              "MkCard に photo という slot はない（image / title / meta / actions）",
          },
        ],
      },
      {
        ...tsx('<mk-prose><h2 slot="title" /></mk-prose>'),
        errors: [
          {
            message:
              "mk-prose に title という slot はない（名前付き slot はない）",
          },
        ],
      },
    ],
  });
});

const ts = (code: string) => ({ code, filename: "test.ts" });

describe("valid-usage: string APIs", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      ts('document.createElement("mk-toast");'),
      ts('document.createElement("div");'),
      ts('el.querySelectorAll("mk-tabs > mk-tab, .mk-foo, [data-mk-bar]");'),
      ts("el?.querySelector(`mk-dialog`);"),
      ts("el.querySelector(`${tag} mk-buton`);"),
      ts("el.querySelector(name);"),
      ts('el.addEventListener("mk-change", f);'),
      ts('el.addEventListener("click", f);'),
      ts('createElement("mk-buton");'),
    ],
    invalid: [
      {
        ...ts('document.createElement("mk-tost");'),
        errors: [{ message: "mk-tost というタグはない（mk-toast のこと？）" }],
      },
      {
        ...ts('el.querySelector("mk-tabs>mk-tabb:not(mk-buton)");'),
        errors: [
          { message: "mk-tabb というタグはない（mk-tabs のこと？）" },
          { message: "mk-buton というタグはない（mk-button のこと？）" },
        ],
      },
      {
        ...ts("el.querySelectorAll(`mk-lst`);"),
        errors: [{ message: "mk-lst というタグはない（mk-list のこと？）" }],
      },
      {
        ...ts('el.addEventListener("mk-chnage", f);'),
        errors: [
          { message: "mk-chnage というイベントはない（mk-change のこと？）" },
        ],
      },
    ],
  });
});

const tabs = 'import { MkTab, MkTabs } from "mono-kit/react/mk-tabs";\n';

describe("valid-usage: parents", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      tsx("<mk-tabs><mk-tab /><mk-tab /></mk-tabs>"),
      tsx("<mk-tabs><><mk-tab /></></mk-tabs>"),
      tsx("<mk-tabs>{items.map((i) => <mk-tab key={i} />)}</mk-tabs>"),
      tsx(`${tabs}<MkTabs><MkTab /></MkTabs>`),
      tsx(`${tabs}<MkTabs><mk-tab /></MkTabs>`),
      tsx(`${tabs}<mk-tabs><MkTab /></mk-tabs>`),
      tsx("<MyTabs><mk-tab /></MyTabs>"),
      tsx(`${tabs}<UI.Tabs><MkTab /></UI.Tabs>`),
      tsx("const Tab = () => <mk-tab />;"),
      tsx("<mk-radio-group><mk-radio /></mk-radio-group>"),
      tsx("<mk-feed><mk-feed-item /></mk-feed>"),
    ],
    invalid: [
      {
        ...tsx("<div><mk-tab /></div>"),
        errors: [{ message: "mk-tab は mk-tabs の中に置く" }],
      },
      {
        ...tsx("<mk-list><mk-tab /></mk-list>"),
        errors: [{ message: "mk-tab は mk-tabs の中に置く" }],
      },
      {
        ...tsx(`${tabs}<div><MkTab /></div>`),
        errors: [{ message: "MkTab は MkTabs の中に置く" }],
      },
      {
        ...tsx(
          'import { MkList } from "mono-kit/hono";\n<MkList><mk-menu-item /></MkList>',
        ),
        errors: [{ message: "mk-menu-item は mk-dropdown の中に置く" }],
      },
      {
        ...tsx("<mk-dropdown><li><mk-menu-item /></li></mk-dropdown>"),
        errors: [{ message: "mk-menu-item は mk-dropdown の中に置く" }],
      },
    ],
  });
});

describe("valid-usage: dynamic values pass", () => {
  tester.run("valid-usage", plugin.rules["valid-usage"], {
    valid: [
      tsx("<mk-button {...props} />"),
      tsx(`${react}<MkButton {...props} variant={variant} size={size} />`),
      tsx(
        '<mk-button variant={wide ? "primary" : "link"} disabled={"false"} />',
      ),
      tsx("<mk-meter value={`${n}`} />"),
      tsx("<mk-card><img slot={slot} /><b slot={`x${n}`} /></mk-card>"),
      tsx("<mk-tabs onMkChange={f} onChnage={g} onclick={h} />"),
      tsx(`${react}<MkButton className="wide" onClick={f} />`),
      tsx(`${hono}<MkCard class="wide" onClick={f} />`),
      tsx('<mk-card class="wide" className="wide" />'),
    ],
    invalid: [],
  });
});
