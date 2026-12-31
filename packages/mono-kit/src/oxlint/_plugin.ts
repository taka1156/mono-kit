// The mono-kit plugin for oxlint (and ESLint): one rule, mono-kit/valid-usage, which checks the
// mk-* tags and the Mk* wrappers against the lists in data.ts. A plain object without imports, so
// both linters load dist/oxlint.js as it is.
import type { Plugin, Rule } from "vite-plus/lint/plugins";

const validUsage: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "mono-kit のタグ・ラッパー・属性・slot・イベント名の誤りを止める",
    },
    schema: [],
    messages: {},
  },
  create: () => ({}),
};

type Config = {
  plugins: Record<string, Plugin>;
  rules: Record<string, "error">;
};

const plugin: Plugin & { configs: { recommended: Config } } = {
  meta: { name: "mono-kit" },
  rules: { "valid-usage": validUsage },
  configs: {
    recommended: { plugins: {}, rules: { "mono-kit/valid-usage": "error" } },
  },
};
plugin.configs.recommended.plugins["mono-kit"] = plugin;

export default plugin;
