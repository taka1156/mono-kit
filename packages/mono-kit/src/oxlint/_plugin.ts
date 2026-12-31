// The mono-kit plugin for oxlint (and ESLint): one rule, mono-kit/valid-usage, which checks the
// mk-* tags and the Mk* wrappers against the lists in data.ts. A plain object without imports, so
// both linters load dist/oxlint.js as it is.
import type { ESTree, Plugin, Rule } from "vite-plus/lint/plugins";
import { parents } from "./_parents";
import type { AttributeData, TagData } from "./_types";
import { tags } from "./data";

/** A JSX element the rule checks: an mk-* tag, or an Mk* wrapper imported from mono-kit. */
type Target = { tag: string; data: TagData; wrapper: boolean };

const byWrapper = new Map(
  Object.entries(tags).map(([tag, data]) => [data.wrapper, { tag, data }]),
);
const entries = new Set(Object.values(tags).map((t) => t.entry));
const events = new Set(Object.values(tags).flatMap((t) => t.events));

// Type selectors in a selector list: at the start, or after a space, a combinator, a comma or (.
const selectorTags = /(?:^|[\s>+~,(])(mk-[a-z][a-z0-9-]*)/g;

// mono-kit/hono, mono-kit/react and their per-component entries (mono-kit/react/mk-tabs).
const wrapperSource = /^mono-kit\/(?:hono|react)(?:\/(mk-[a-z-]+))?$/;

// Attributes (and wrapper props) every element takes.
const standard =
  /^(?:class|className|for|htmlFor|id|style|slot|part|role|tabindex|tabIndex|hidden|title|key|ref|aria-.+|data-.+|on.+)$/;

// The wrapper `name` exported by mono-kit/hono or mono-kit/react (or by its entry, when given).
const wrapperIn = (
  name: string,
  entry: string | undefined,
): Target | undefined => {
  const found = byWrapper.get(name);
  return found && (!entry || found.data.entry === entry)
    ? { ...found, wrapper: true }
    : undefined;
};

// A tag takes its attributes by name; a wrapper takes them by prop, and the element properties.
const attributeOf = (
  target: Target,
  name: string,
): AttributeData | "property" | undefined => {
  const { attributes, properties } = target.data;
  if (!target.wrapper) {
    return Object.hasOwn(attributes, name) ? attributes[name] : undefined;
  }
  return (
    Object.values(attributes).find((a) => a.prop === name) ??
    (properties.includes(name) ? "property" : undefined)
  );
};

// What is wrong with a literal value written in markup (name="value"), if anything.
const valueProblem = (def: AttributeData, value: string) => {
  if (def.type === "boolean") {
    return value === "false" ? "falseString" : undefined;
  }
  if (def.type === "number") {
    return value.trim() === "" || Number.isNaN(Number(value))
      ? "notNumber"
      : undefined;
  }
  return def.values && !def.values.includes(value) ? "unknownValue" : undefined;
};

// The element whose child `node` (a JSXElement) is: through fragments and braces ({…map(…)}),
// not through an attribute value.
const parentElement = (
  node: ESTree.Node,
): ESTree.JSXOpeningElement | undefined => {
  for (let at = node.parent; at; at = at.parent) {
    if (at.type === "JSXElement") {
      return at.openingElement;
    }
    if (at.type === "JSXAttribute") {
      return undefined;
    }
  }
  return undefined;
};

// The attribute `name` when its value is a string written in markup (name="value").
const literalAttribute = (node: ESTree.JSXOpeningElement, name: string) => {
  for (const attr of node.attributes) {
    if (
      attr.type === "JSXAttribute" &&
      attr.name.type === "JSXIdentifier" &&
      attr.name.name === name &&
      attr.value?.type === "Literal"
    ) {
      return { node: attr.value, value: attr.value.value };
    }
  }
  return undefined;
};

// The text of a string argument written as is ("…" or `…` without ${}).
const stringArgument = (node: ESTree.CallExpression) => {
  const [arg] = node.arguments;
  if (arg?.type === "Literal" && typeof arg.value === "string") {
    return { node: arg, value: arg.value };
  }
  if (arg?.type === "TemplateLiteral" && !arg.expressions.length) {
    return { node: arg, value: arg.quasis[0].value.cooked ?? "" };
  }
  return undefined;
};

// The method a call names (document.querySelector(…) → querySelector).
const methodOf = (node: ESTree.CallExpression) =>
  node.callee.type === "MemberExpression" &&
  !node.callee.computed &&
  node.callee.property.type === "Identifier"
    ? node.callee.property.name
    : undefined;

// The mk-* tags a string passed to `method` names.
const tagsNamed = (method: string, value: string): Array<string> => {
  if (method === "createElement") {
    return value.startsWith("mk-") ? [value] : [];
  }
  if (method === "querySelector" || method === "querySelectorAll") {
    return [...value.matchAll(selectorTags)].flatMap((m) => [m[1]]);
  }
  return [];
};

// Edits (insert, delete, replace, swap two neighbours) that turn `a` into `b`.
const distance = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
};

// "（mk-button のこと？）" for the nearest candidate within two edits, or "".
const hint = (name: string, candidates: Array<string>): string => {
  let best: { name: string; d: number } | undefined;
  for (const c of candidates) {
    const d = distance(name, c);
    if (d <= 2 && d < name.length / 2 && (!best || d < best.d)) {
      best = { name: c, d };
    }
  }
  return best ? `（${best.name} のこと？）` : "";
};

const wrapperNames = (entry: string | undefined) =>
  Object.values(tags).flatMap((t) =>
    !entry || t.entry === entry ? [t.wrapper] : [],
  );

const attributeNames = (target: Target) =>
  target.wrapper
    ? [
        ...Object.values(target.data.attributes).map((a) => a.prop),
        ...target.data.properties,
      ]
    : Object.keys(target.data.attributes);

// An HTML element or another custom element (div, my-tabs); an unknown mk-* tag is reported on
// its own.
const intrinsic = (name: ESTree.JSXElementName) =>
  name.type === "JSXNamespacedName" ||
  (name.type === "JSXIdentifier" &&
    /^[a-z]/.test(name.name) &&
    !name.name.startsWith("mk-"));

const exportName = (name: ESTree.ModuleExportName) =>
  name.type === "Identifier" ? name.name : name.value;

const validUsage: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "mono-kit のタグ・ラッパー・属性・slot・イベント名の誤りを止める",
    },
    schema: [],
    messages: {
      unknownTag: "{{name}} というタグはない{{hint}}",
      unknownWrapper: "{{name}} は {{source}} にない{{hint}}",
      unknownEntry: "{{source}} という入口はない{{hint}}",
      unknownAttribute: "{{element}} に {{name}} 属性はない{{hint}}",
      unknownValue: '{{element}} の {{name}}="{{value}}" はない（{{values}}）',
      notNumber:
        '{{element}} の {{name}} は数値（{{name}}="{{value}}" は数値ではない）',
      unknownEvent: "{{name}} というイベントはない{{hint}}",
      wrongParent: "{{element}} は {{parent}} の中に置く",
      unknownSlot: "{{element}} に {{slot}} という slot はない（{{slots}}）",
      falseString:
        '{{element}} の {{name}}="false" はオンになる（外すか {{name}}={false} にする）',
    },
  },
  create: (context) => {
    // Local names of the wrappers imported from mono-kit, and of `import * as mk` namespaces.
    const wrappers = new Map<string, Target>();
    const namespaces = new Map<
      string,
      { entry: string | undefined; source: string }
    >();

    const imports = (node: ESTree.ImportDeclaration) => {
      const source = node.source.value;
      const m = wrapperSource.exec(source);
      if (!m) {
        return;
      }
      const entry = m[1];
      if (entry && !entries.has(entry)) {
        context.report({
          node: node.source,
          messageId: "unknownEntry",
          data: {
            source,
            hint: hint(
              source,
              [...entries].map((e) => source.replace(entry, e)),
            ),
          },
        });
        return;
      }
      for (const s of node.specifiers) {
        if (s.type === "ImportNamespaceSpecifier") {
          namespaces.set(s.local.name, { entry, source });
        } else if (s.type === "ImportSpecifier") {
          const name = exportName(s.imported);
          const target = wrapperIn(name, entry);
          if (target) {
            wrappers.set(s.local.name, target);
          } else {
            context.report({
              node: s.imported,
              messageId: "unknownWrapper",
              data: { name, source, hint: hint(name, wrapperNames(entry)) },
            });
          }
        }
      }
    };

    // The tag or wrapper an element names; with `report`, reports a name that does not exist.
    const targetOf = (
      name: ESTree.JSXElementName,
      report: boolean,
    ): Target | undefined => {
      if (name.type === "JSXIdentifier") {
        if (wrappers.has(name.name)) {
          return wrappers.get(name.name);
        }
        if (!name.name.startsWith("mk-")) {
          return undefined;
        }
        if (Object.hasOwn(tags, name.name)) {
          return { tag: name.name, data: tags[name.name], wrapper: false };
        }
        if (!report) {
          return undefined;
        }
        context.report({
          node: name,
          messageId: "unknownTag",
          data: { name: name.name, hint: hint(name.name, Object.keys(tags)) },
        });
        return undefined;
      }
      const ns =
        name.type === "JSXMemberExpression" &&
        name.object.type === "JSXIdentifier"
          ? namespaces.get(name.object.name)
          : undefined;
      if (ns && name.type === "JSXMemberExpression") {
        const target = wrapperIn(name.property.name, ns.entry);
        if (!target && report) {
          context.report({
            node: name.property,
            messageId: "unknownWrapper",
            data: {
              name: name.property.name,
              source: ns.source,
              hint: hint(name.property.name, wrapperNames(ns.entry)),
            },
          });
        }
        return target;
      }
      return undefined;
    };

    // An element's slot="…" names a slot of its parent, when the parent is a tag or a wrapper.
    const checkSlot = (node: ESTree.JSXOpeningElement) => {
      const attr = literalAttribute(node, "slot");
      const parent = attr && parentElement(node.parent);
      const target = parent && targetOf(parent.name, false);
      if (!attr || !target || target.data.slots.includes(attr.value)) {
        return;
      }
      const named = target.data.slots.filter(Boolean);
      context.report({
        node: attr.node,
        messageId: "unknownSlot",
        data: {
          element: target.wrapper ? target.data.wrapper : target.tag,
          slot: attr.value,
          slots: named.length ? named.join(" / ") : "名前付き slot はない",
        },
      });
    };

    // A child tag (mk-tab) sits in its parent (mk-tabs), as a tag or a wrapper alike. A parent
    // that is a component of the user's own (MyTabs) may render it, so that passes, as does an
    // element with no parent in the JSX.
    const checkParent = (node: ESTree.JSXOpeningElement, target: Target) => {
      const required = Object.hasOwn(parents, target.tag)
        ? parents[target.tag]
        : undefined;
      const parent = required && parentElement(node.parent);
      if (!required || !parent) {
        return;
      }
      const found = targetOf(parent.name, false);
      if (found ? found.tag === required : !intrinsic(parent.name)) {
        return;
      }
      context.report({
        node: node.name,
        messageId: "wrongParent",
        data: {
          element: target.wrapper ? target.data.wrapper : target.tag,
          parent: target.wrapper ? tags[required].wrapper : required,
        },
      });
    };

    return {
      Program(node) {
        for (const statement of node.body) {
          if (statement.type === "ImportDeclaration") {
            imports(statement);
          }
        }
      },
      CallExpression(node) {
        const method = methodOf(node);
        const arg = method && stringArgument(node);
        if (!arg) {
          return;
        }
        const unknown = tagsNamed(method, arg.value).filter(
          (t) => !Object.hasOwn(tags, t),
        );
        for (const name of unknown) {
          context.report({
            node: arg.node,
            messageId: "unknownTag",
            data: { name, hint: hint(name, Object.keys(tags)) },
          });
        }
        if (
          method === "addEventListener" &&
          arg.value.startsWith("mk-") &&
          !events.has(arg.value)
        ) {
          context.report({
            node: arg.node,
            messageId: "unknownEvent",
            data: { name: arg.value, hint: hint(arg.value, [...events]) },
          });
        }
      },
      JSXOpeningElement(node) {
        checkSlot(node);
        const target = targetOf(node.name, true);
        if (!target) {
          return;
        }
        checkParent(node, target);
        const element = target.wrapper ? target.data.wrapper : target.tag;
        for (const attr of node.attributes) {
          if (
            attr.type !== "JSXAttribute" ||
            attr.name.type !== "JSXIdentifier"
          ) {
            continue;
          }
          const name = attr.name.name;
          if (standard.test(name)) {
            continue;
          }
          const def = attributeOf(target, name);
          if (!def) {
            context.report({
              node: attr.name,
              messageId: "unknownAttribute",
              data: { element, name, hint: hint(name, attributeNames(target)) },
            });
          } else if (def !== "property" && attr.value?.type === "Literal") {
            const problem = valueProblem(def, attr.value.value);
            if (problem) {
              context.report({
                node: attr.value,
                messageId: problem,
                data: {
                  element,
                  name,
                  value: attr.value.value,
                  values: def.values?.join(" / ") ?? "",
                },
              });
            }
          }
        }
      },
    };
  },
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
