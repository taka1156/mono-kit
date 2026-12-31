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
    valid: [tsx("<mk-button />"), tsx("<mk-tab />"), tsx("<my-button />")],
    invalid: [
      {
        ...tsx("<mk-buton>保存</mk-buton>"),
        errors: [{ message: "mk-buton というタグはない" }],
      },
    ],
  });
});
