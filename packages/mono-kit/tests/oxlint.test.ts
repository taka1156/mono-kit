import { describe, expect, it } from "vite-plus/test";
import plugin from "../src/oxlint/_plugin";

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
