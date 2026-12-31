import { RuleTester } from "vite-plus/lint/plugins-dev";
import { describe, expect, it } from "vite-plus/test";
import plugin from "../src/oxlint/_plugin";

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
        ...tsx("<mk-buton>保存</mk-buton>"),
        errors: [{ message: "mk-buton というタグはない" }],
      },
      {
        ...tsx('import { MkButon } from "mono-kit/react";'),
        errors: [{ message: "MkButon は mono-kit/react にない" }],
      },
      {
        ...tsx('import { MkButton } from "mono-kit/hono/mk-tabs";'),
        errors: [{ message: "MkButton は mono-kit/hono/mk-tabs にない" }],
      },
      {
        ...tsx('import { MkTab } from "mono-kit/react/mk-tab";'),
        errors: [{ message: "mono-kit/react/mk-tab という入口はない" }],
      },
      {
        ...tsx('import * as mk from "mono-kit/hono"; <mk.MkButon />;'),
        errors: [{ message: "MkButon は mono-kit/hono にない" }],
      },
    ],
  });
});
