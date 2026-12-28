// Generates hono.d.ts, which adds the tags to hono/jsx's JSX.IntrinsicElements with the
// attributes read from the code. The element classes and HTMLElementTagNameMap come from the
// components' own declarations, emitted by vp pack as components.d.ts.
import type { ApiAttribute, ComponentApi } from "./api.ts";
import type { KitData } from "./kit.ts";

const apisOf = (d: KitData) => d.components.flatMap((c) => c.api);
const key = (name: string) =>
  /^[a-z_$][\w$]*$/i.test(name) ? name : JSON.stringify(name);
const indent = (lines: Array<string>, by: string) =>
  lines.map((l) => `${by}${l}`);

// In markup a number arrives as text, so a number attribute also takes a numeric string.
const attributeType = (a: ApiAttribute) =>
  a.type === "number" ? "number | `${number}`" : a.type;

const jsxProps = (api: ComponentApi) =>
  api.attributes.map((a) => `${key(a.name)}?: ${attributeType(a)};`);

export function honoDts(d: KitData): string {
  const apis = apisOf(d);
  return [
    'import type {} from "hono/jsx";',
    'import type {} from "./components.js";',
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
  return { "hono.d.ts": honoDts(d) };
}
