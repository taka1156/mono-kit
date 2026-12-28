// Generates the TypeScript declarations of the components from the kit model:
// index.d.ts types the elements (HTMLElementTagNameMap, so querySelector('mk-…') returns them) and
// hono.d.ts adds the tags to hono/jsx's JSX.IntrinsicElements on top of it.
import type { ApiAttribute, ComponentApi } from "./api.ts";
import type { KitData } from "./kit.ts";

const apisOf = (d: KitData) => d.components.flatMap((c) => c.api);
const key = (name: string) =>
  /^[a-z_$][\w$]*$/i.test(name) ? name : JSON.stringify(name);
const indent = (lines: Array<string>, by: string) =>
  lines.map((l) => `${by}${l}`);

/** The element interface of one tag: its properties and methods on HTMLElement. */
function elementInterface(api: ComponentApi): Array<string> {
  const members = [
    ...api.properties.map((p) => {
      const attr = api.attributes.find((a) => a.field === p.name);
      const optional = p.default === undefined ? "?" : "";
      return `${key(p.name)}${optional}: ${attr?.type ?? p.type};`;
    }),
    ...api.methods.map((m) => `${m.signature};`),
  ];
  return [
    `export interface ${api.className} extends HTMLElement {`,
    ...indent(members, "  "),
    "}",
  ];
}

// In markup a number arrives as text, so a number attribute also takes a numeric string.
const attributeType = (a: ApiAttribute) =>
  a.type === "number" ? "number | `${number}`" : a.type;

export function indexDts(d: KitData): string {
  const apis = apisOf(d);
  return [
    ...apis.flatMap((a) => [...elementInterface(a), ""]),
    "declare global {",
    "  interface HTMLElementTagNameMap {",
    ...apis.map((a) => `    ${JSON.stringify(a.tag)}: ${a.className};`),
    "  }",
    "}",
    "",
  ].join("\n");
}

const jsxProps = (api: ComponentApi) =>
  api.attributes.map((a) => `${key(a.name)}?: ${attributeType(a)};`);

export function honoDts(d: KitData): string {
  const apis = apisOf(d);
  return [
    'import type {} from "hono/jsx";',
    'import type {} from "./index.js";',
    "",
    'declare module "hono/jsx" {',
    "  namespace JSX {",
    "    interface IntrinsicElements {",
    ...apis.flatMap((a) => {
      const p = jsxProps(a);
      return p.length
        ? [
            `      ${JSON.stringify(a.tag)}: HTMLAttributes & {`,
            ...indent(p, "        "),
            "      };",
          ]
        : [`      ${JSON.stringify(a.tag)}: HTMLAttributes;`];
    }),
    "    }",
    "  }",
    "}",
    "",
  ].join("\n");
}

/** The declaration files of the types package (path → text). */
export function typeFiles(d: KitData): Record<string, string> {
  return { "index.d.ts": indexDts(d), "hono.d.ts": honoDts(d) };
}
