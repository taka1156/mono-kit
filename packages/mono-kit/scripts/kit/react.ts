// Generates the React wrappers: one module per component directory (the unit of src/entries/),
// exporting a createComponent (@lit/react) wrapper for each tag registered there. A wrapper is
// the tag in PascalCase (mk-link-card → MkLinkCard); it imports the per-component entry, so
// importing a wrapper registers its elements.
import type { ComponentApi } from "./api.ts";
import type { KitData } from "./kit.ts";

const pascal = (tag: string) =>
  tag
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");

/** The component directory of a tag (src/components/<dir>/…). */
const dirOf = (api: ComponentApi) => api.path.split("/")[2];

/** The tags of each component directory, in the order they are registered. */
function reactDirs(d: KitData): Map<string, Array<ComponentApi>> {
  const dirs = new Map<string, Array<ComponentApi>>();
  for (const api of d.components.flatMap((c) => c.api)) {
    const list = dirs.get(dirOf(api)) ?? [];
    list.push(api);
    dirs.set(dirOf(api), list);
  }
  return new Map([...dirs].sort(([a], [b]) => a.localeCompare(b)));
}

// One import line as the formatter writes it: on one line when it fits in 80 columns.
const named = (names: Array<string>, from: string) => {
  const line = `import { ${names.join(", ")} } from "${from}";`;
  return line.length <= 80
    ? line
    : ["import {", ...names.map((n) => `  ${n},`), `} from "${from}";`].join(
        "\n",
      );
};

const wrapper = (api: ComponentApi) =>
  [
    `export const ${pascal(api.tag)} = createComponent({`,
    `  tagName: ${JSON.stringify(api.tag)},`,
    `  elementClass: ${api.className}Element,`,
    "  react: React,",
    `  displayName: ${JSON.stringify(pascal(api.tag))},`,
    "});",
  ].join("\n");

function browserModule(dir: string, apis: Array<ComponentApi>): string {
  const classes = apis
    .map((a) => `${a.className}Element`)
    .sort((a, b) => a.localeCompare(b));
  return [
    'import { createComponent } from "@lit/react";',
    'import React from "react";',
    named(classes, `../entries/${dir}`),
    "",
    apis.map(wrapper).join("\n\n"),
    "",
  ].join("\n");
}

/** The modules of src/react/ (file name → text). */
export function reactFiles(d: KitData): Record<string, string> {
  return Object.fromEntries(
    [...reactDirs(d)].map(([dir, apis]) => [
      `${dir}.ts`,
      browserModule(dir, apis),
    ]),
  );
}
