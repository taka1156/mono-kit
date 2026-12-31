// Generates the Hono wrappers: one module per component directory (the unit of src/entries/),
// exporting a function component for each tag registered there, named as the React wrappers are
// (mk-link-card → MkLinkCard). The module imports the per-component entry, so importing a
// wrapper registers its elements. The props types come from the extracted data.
import type { ApiAttribute, ComponentApi } from "./api.ts";
import type { KitData } from "./kit.ts";
import { componentDirs, pascal } from "./react.ts";

const key = (name: string) =>
  /^[a-z_$][\w$]*$/i.test(name) ? name : JSON.stringify(name);

/** The prop of an attribute: its element property, or the attribute itself when only CSS reads it. */
const propName = (a: ApiAttribute) => a.field ?? a.name;

// In markup a number arrives as text, so a number attribute also takes a numeric string.
const attributeType = (a: ApiAttribute) => {
  if (a.values?.length) {
    return a.values.map((v) => JSON.stringify(v)).join(" | ");
  }
  return a.type === "number" ? "number | `${number}`" : a.type;
};

const propsType = (api: ComponentApi) => `${pascal(api.tag)}Props`;

function propsDeclaration(api: ComponentApi): string {
  if (!api.attributes.length) {
    return `type ${propsType(api)} = MkProps;`;
  }
  return [
    `type ${propsType(api)} = MkProps & {`,
    ...api.attributes.map(
      (a) => `  ${key(propName(a))}?: ${attributeType(a)};`,
    ),
    "};",
  ].join("\n");
}

const attributesOption = (api: ComponentApi) =>
  api.attributes.length
    ? [
        "  attributes: {",
        ...api.attributes.map(
          (a) => `    ${key(propName(a))}: ${JSON.stringify(a.name)},`,
        ),
        "  },",
      ]
    : ["  attributes: {},"];

const wrapper = (api: ComponentApi) =>
  [
    `export const ${pascal(api.tag)} = domComponent<${propsType(api)}>({`,
    `  tagName: ${JSON.stringify(api.tag)},`,
    ...attributesOption(api),
    `  displayName: ${JSON.stringify(pascal(api.tag))},`,
    "});",
  ].join("\n");

function domModule(dir: string, apis: Array<ComponentApi>): string {
  return [
    `import "../entries/${dir}";`,
    'import { domComponent } from "./_dom";',
    'import type { MkProps } from "./_props";',
    "",
    apis.map(propsDeclaration).join("\n\n"),
    "",
    apis.map(wrapper).join("\n\n"),
    "",
  ].join("\n");
}

/** The modules of src/hono/ (path → text): one per component directory, for hono/jsx/dom. */
export function honoFiles(d: KitData): Record<string, string> {
  const dirs = componentDirs(d);
  return Object.fromEntries(
    [...dirs].map(([dir, apis]) => [`${dir}.ts`, domModule(dir, apis)]),
  );
}
