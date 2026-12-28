// Builds the distribution model (component metadata + API read from the code + screen
// patterns) and checks that they agree. Pure functions: scripts/build-kit.mjs does the file I/O.
import {
  categories,
  components as metas,
} from "../../src/catalog/components.ts";
import type { ComponentMeta } from "../../src/catalog/components.ts";
import { patterns as patternList } from "../../src/catalog/patterns.ts";
import type { Pattern, PatternId } from "../../src/catalog/patterns.ts";
import { accentsOf, readApi, tokenNamesOf } from "./api.ts";
import type { ApiGap, ComponentApi } from "./api.ts";
import { install, prohibitions, rules, themeText } from "./text.ts";
import type { Install } from "./text.ts";

export type KitComponent = ComponentMeta & {
  categoryLabel: string;
  api: Array<ComponentApi>;
};
export type KitPattern = Pattern & { tags: Array<string>; page: string };
export type KitData = {
  baseUrl: string;
  install: Install;
  rules: Array<string>;
  prohibitions: Array<string>;
  theme: Array<string>;
  tokens: Array<string>;
  accents: Array<string>;
  categories: Record<string, string>;
  components: Array<KitComponent>;
  patterns: Array<KitPattern>;
};

// Attributes any element may carry; the examples are checked against these plus each tag's own.
export const globalAttribute = (name: string) =>
  /^(id|class|style|slot|hidden|title|lang|dir|tabindex|role|inert|part|aria-[a-z-]+|data-[a-z0-9-]*)$/.test(
    name,
  );

const pageStyle =
  "body { margin: 0; background: var(--bg); color: var(--fg); font: var(--text-md)/1.7 var(--font); }";

/** A whole page around a body fragment, with the install tags. */
export function page(
  inst: Install,
  title: string,
  body: string,
  style = "",
  script = "",
): string {
  const css = [pageStyle, style].filter(Boolean).join("\n");
  return `<!DOCTYPE html>
<html lang="ja" data-accent="cyan">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${inst.html}
<style>
${css}
</style>
</head>
<body>
${body}
${script ? `<script type="module">\n${script}\n</script>\n` : ""}</body>
</html>
`;
}

export const tagsIn = (html: string) => [
  ...new Set([...html.matchAll(/<(mk-[a-z-]+)/g)].map((m) => m[1])),
];

/** Start tags of mk-* elements with their attributes, from markup or script text. */
export function mkStartTags(
  html: string,
): Array<{ tag: string; attrs: Array<{ name: string; value?: string }> }> {
  return [
    ...html.matchAll(
      /<(mk-[a-z-]+)((?:\s+[^\s=>/]+(?:="[^"]*"|='[^']*')?)*)\s*\/?>/g,
    ),
  ].map((m) => ({
    tag: m[1],
    attrs: [...m[2].matchAll(/([^\s=]+)(?:="([^"]*)"|='([^']*)')?/g)].map(
      (a) => ({
        name: a[1],
        value: a[2] ?? a[3],
      }),
    ),
  }));
}

export function buildKit(
  sources: Record<string, string>,
  tokensCss: string,
  baseUrl: string,
): { data: KitData; gaps: Array<ApiGap>; errors: Array<string> } {
  const tokens = tokenNamesOf(tokensCss);
  const { components: apis, gaps } = readApi(sources, tokens);
  const byTag = new Map(apis.map((a) => [a.tag, a]));
  const errors: Array<string> = [];
  const inst = install(baseUrl);

  // Every registered tag has metadata (as a component or a child), and every tag in the metadata exists.
  const metaTags: Array<string> = metas.flatMap((m) => [
    m.tag,
    ...(m.children ?? []).map((c) => c.tag),
  ]);
  for (const t of metaTags) {
    if (!byTag.has(t)) {
      errors.push(`メタデータの ${t} は登録されていない`);
    }
  }
  for (const t of byTag.keys()) {
    if (!metaTags.includes(t)) {
      errors.push(`${t} は登録されているがメタデータがない`);
    }
  }
  for (const t of metaTags.filter((t, i) => metaTags.indexOf(t) !== i)) {
    errors.push(`${t} がメタデータに 2 回ある`);
  }
  const registered = new Set(
    [
      ...(sources["src/components/index.ts"] ?? "").matchAll(
        /(?:import|from) ['"]\.\/(mk-[a-z-]+)\//g,
      ),
    ].map((m) => m[1]),
  );
  for (const dir of new Set(apis.map((a) => a.path.split("/")[2]))) {
    if (!registered.has(dir)) {
      errors.push(`${dir} は src/components/index.ts で読み込まれていない`);
    }
  }
  // Each tag is declared in HTMLElementTagNameMap (in its own file) with its class, and index.ts
  // exports the class, so the type declarations of the package match the registered tags.
  const exported = new Set(
    [
      ...(sources["src/components/index.ts"] ?? "").matchAll(
        /export \{([^}]*)\}/g,
      ),
    ].flatMap((m) => m[1].split(",").map((x) => x.trim())),
  );
  const tagMap = new Map<string, string>();
  for (const file of Object.values(sources)) {
    const body = /interface HTMLElementTagNameMap \{([^}]*)\}/.exec(file)?.[1];
    for (const m of (body ?? "").matchAll(/['"](mk-[a-z-]+)['"]: (\w+);/g)) {
      tagMap.set(m[1], m[2]);
    }
  }
  for (const a of apis) {
    if (tagMap.get(a.tag) !== a.className) {
      errors.push(
        `${a.tag} は HTMLElementTagNameMap に ${a.className} として宣言されていない`,
      );
    }
    if (!exported.has(a.className)) {
      errors.push(
        `${a.className} は src/components/index.ts から export されていない`,
      );
    }
  }
  // Components register through defineElement, which skips a tag that is already taken.
  for (const [path, file] of Object.entries(sources)) {
    if (
      path !== "src/components/_shared/define.ts" &&
      /customElements\.define\(/.test(file)
    ) {
      errors.push(
        `${path} が customElements.define を直接呼んでいる（defineElement を使う）`,
      );
    }
  }
  for (const t of tagMap.keys()) {
    if (!byTag.has(t)) {
      errors.push(`HTMLElementTagNameMap の ${t} は登録されていない`);
    }
  }

  const components: Array<KitComponent> = metas.map((m) => ({
    ...m,
    categoryLabel: categories[m.category],
    api: [m.tag, ...(m.children ?? []).map((c) => c.tag)].flatMap(
      (t) => byTag.get(t) ?? [],
    ),
  }));
  const patterns: Array<KitPattern> = patternList.map((p) => ({
    ...p,
    tags: tagsIn(p.body + p.script),
    page: page(inst, p.name, p.body, p.style, p.script),
  }));

  // The examples use only existing tags, attributes, attribute values and events.
  const events = new Set(apis.flatMap((a) => a.events.map((e) => e.name)));
  const examples = [
    ...components.map((c) => ({ where: `${c.tag} の作例`, text: c.example })),
    ...patterns.map((p) => ({
      where: `画面パターン ${p.id}`,
      text: p.body + p.script,
    })),
  ];
  for (const ex of examples) {
    for (const { tag, attrs } of mkStartTags(ex.text)) {
      const api = byTag.get(tag);
      if (!api) {
        errors.push(`${ex.where}: ${tag} は存在しない`);
        continue;
      }
      for (const a of attrs) {
        if (globalAttribute(a.name)) {
          continue;
        }
        const def = api.attributes.find((x) => x.name === a.name);
        if (!def) {
          errors.push(`${ex.where}: ${tag} に ${a.name} 属性はない`);
        } else if (
          def.values &&
          a.value !== undefined &&
          !a.value.includes("${") &&
          !def.values.includes(a.value)
        ) {
          errors.push(
            `${ex.where}: ${tag} の ${a.name}="${a.value}" はない（${def.values.join(" / ")}）`,
          );
        }
      }
    }
    for (const m of ex.text.matchAll(/'(mk-[a-z-]+)'/g)) {
      if (!byTag.has(m[1]) && !events.has(m[1])) {
        errors.push(`${ex.where}: ${m[1]} というイベントはない`);
      }
    }
  }
  // Every ::part() named in the docs is one the component exposes.
  for (const c of components) {
    for (const m of [c.example, ...(c.notes ?? [])]
      .join("\n")
      .matchAll(/(mk-[a-z-]+)::part\(([a-z-]+)\)/g)) {
      if (!byTag.get(m[1])?.parts.includes(m[2])) {
        errors.push(`${c.tag}: ${m[1]}::part(${m[2]}) はない`);
      }
    }
  }
  const ids: Array<PatternId> = ["dashboard", "form", "list", "settings"];
  for (const id of ids) {
    if (!patterns.some((p) => p.id === id)) {
      errors.push(`画面パターン ${id} がない`);
    }
  }

  return {
    data: {
      baseUrl,
      install: inst,
      rules,
      prohibitions,
      theme: themeText(accentsOf(tokensCss)),
      tokens,
      accents: accentsOf(tokensCss),
      categories,
      components,
      patterns,
    },
    gaps,
    errors,
  };
}
