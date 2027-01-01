// Generates the Hono wrappers: one module per component directory (the unit of src/entries/),
// exporting a function component for each tag registered there, named as the React wrappers are
// (mk-link-card → MkLinkCard). The module imports the per-component entry, so importing a
// wrapper registers its elements. The props types come from the extracted data.
import type { ApiAttribute, ComponentApi } from "./api.ts";
import type { KitData } from "./kit.ts";
import { componentDirs, handlerName, named, pascal } from "./react.ts";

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

/** The event map a component declares and exports (Ph2), e.g. MkTabsEvents. */
const eventsType = (api: ComponentApi) => `${api.className}Events`;

// A handler takes the CustomEvent whose detail the component's event map gives.
const handlerProp = (api: ComponentApi, event: string) =>
  `  ${handlerName(event)}?: (event: CustomEvent<${eventsType(api)}[${JSON.stringify(event)}]>) => void;`;

const elementType = (api: ComponentApi) => `${api.className}Element`;

/** The element's properties without an attribute: set on the element, never on the tag. */
const propertyOnly = (api: ComponentApi) =>
  api.properties.filter((p) => !p.attribute).map((p) => p.name);

function propsDeclaration(api: ComponentApi): string {
  const own = [
    ...api.attributes.map((a) => propName(a)),
    ...propertyOnly(api),
    ...api.events.map((e) => handlerName(e.name)),
  ].map((name) => JSON.stringify(name));
  const standard = own.length
    ? `MkProps<${elementType(api)}, ${own.join(" | ")}>`
    : `MkProps<${elementType(api)}>`;
  // As the formatter writes it: on one line when it fits in 80 columns.
  const head = (end: string) => {
    const line = `type ${propsType(api)} = ${standard}${end}`;
    if (line.length <= 80 || !own.length) {
      return line;
    }
    const union = `  ${own.join(" | ")}`;
    return [
      `type ${propsType(api)} = MkProps<`,
      `  ${elementType(api)},`,
      ...(union.length <= 80 ? [union] : own.map((name) => `  | ${name}`)),
      `>${end}`,
    ].join("\n");
  };
  const props = [
    ...api.attributes.map((a) => {
      const line = `  ${key(propName(a))}?: ${attributeType(a)};`;
      const values = a.values ?? [];
      // As the formatter writes a union that does not fit in 80 columns: one member a line.
      return line.length <= 80 || !values.length
        ? line
        : [
            `  ${key(propName(a))}?:`,
            ...values.map((v) => `    | ${JSON.stringify(v)}`),
          ].join("\n") + ";";
    }),
    ...propertyOnly(api).map(
      (name) =>
        `  ${key(name)}?: ${elementType(api)}[${JSON.stringify(name)}];`,
    ),
    ...api.events.map((e) => handlerProp(api, e.name)),
  ];
  if (!props.length) {
    return head(";");
  }
  return [head(" & {"), ...props, "};"].join("\n");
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
    `  properties: [${propertyOnly(api)
      .map((name) => JSON.stringify(name))
      .join(", ")}],`,
    ...(api.events.length
      ? [
          "  events: {",
          ...api.events.map(
            (e) => `    ${handlerName(e.name)}: ${JSON.stringify(e.name)},`,
          ),
          "  },",
        ]
      : ["  events: {},"]),
    `  displayName: ${JSON.stringify(pascal(api.tag))},`,
    "});",
  ].join("\n");

function domModule(dir: string, apis: Array<ComponentApi>): string {
  const types = apis
    .flatMap((a) => [
      elementType(a),
      ...(a.events.length ? [eventsType(a)] : []),
    ])
    .sort((a, b) => a.localeCompare(b));
  return [
    `import "../entries/${dir}";`,
    named(types, `../entries/${dir}`, "import type"),
    'import { domComponent } from "./_dom";',
    'import type { MkProps } from "./_props";',
    "",
    apis.map(propsDeclaration).join("\n\n"),
    "",
    apis.map(wrapper).join("\n\n"),
    "",
  ].join("\n");
}

// index.ts: every wrapper, re-exported from its module.
function barrel(dirs: Map<string, Array<ComponentApi>>): string {
  return [
    "// Every mono-kit Hono wrapper. Generated by scripts/kit/hono.ts.",
    ...[...dirs].map(([dir, apis]) =>
      named(
        apis.map((a) => pascal(a.tag)),
        `./${dir}`,
        "export",
      ),
    ),
    "",
  ].join("\n");
}

const serverWrapper = (api: ComponentApi) =>
  [
    `export const ${pascal(api.tag)}: typeof Browser${pascal(api.tag)} = serverComponent({`,
    `  tagName: ${JSON.stringify(api.tag)},`,
    ...attributesOption(api),
    `  properties: [${propertyOnly(api)
      .map((name) => JSON.stringify(name))
      .join(", ")}],`,
    `  events: [${api.events.map((e) => JSON.stringify(handlerName(e.name))).join(", ")}],`,
    `  displayName: ${JSON.stringify(pascal(api.tag))},`,
    "});",
  ].join("\n");

// server/<dir>.ts: the same wrappers for hono/jsx (Workers and Node), typed as the hono/jsx/dom
// ones (a type-only import, so the element classes are never loaded).
function serverModule(dir: string, apis: Array<ComponentApi>): string {
  const types = apis
    .map((a) => `${pascal(a.tag)} as Browser${pascal(a.tag)}`)
    .sort((a, b) => a.localeCompare(b));
  return [
    'import { serverComponent } from "../_server";',
    named(types, `../${dir}`, "import type"),
    "",
    apis.map(serverWrapper).join("\n\n"),
    "",
  ].join("\n");
}

/**
 * The modules of src/hono/ (path → text): one per component directory and index.ts, for
 * hono/jsx/dom, and the same under server/ for hono/jsx on the server.
 */
export function honoFiles(d: KitData): Record<string, string> {
  const dirs = componentDirs(d);
  return {
    ...Object.fromEntries(
      [...dirs].map(([dir, apis]) => [`${dir}.ts`, domModule(dir, apis)]),
    ),
    "index.ts": barrel(dirs),
    ...Object.fromEntries(
      [...dirs].map(([dir, apis]) => [
        `server/${dir}.ts`,
        serverModule(dir, apis),
      ]),
    ),
    "server/index.ts": barrel(dirs),
  };
}
