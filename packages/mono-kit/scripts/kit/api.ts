// Reads each component's public API from its source code, so the distribution docs and
// custom-elements.json come from the code itself (no JSDoc parsing, no extra dependency).
// It relies on the conventions in src/components: `static properties`, `declare` fields,
// defaults set in the constructor, `static events`, `<slot>` / `part="…"` in templates,
// `:host([attr])` selectors and `defineElement(tag, Class)` (src/components/_shared/define.ts).

export type ApiAttribute = {
  name: string;
  /** The property behind it; none for an attribute that only CSS reads. */
  field?: string;
  type: string;
  values?: Array<string>;
  default?: string;
  reflects?: boolean;
};
export type ApiProperty = {
  name: string;
  type: string;
  default?: string;
  attribute?: string;
};
export type ApiEvent = { name: string; detail: Array<string> };
export type ApiMethod = { name: string; signature: string };
export type ComponentApi = {
  tag: string;
  className: string;
  /** Source path of the class, relative to the repository root. */
  path: string;
  attributes: Array<ApiAttribute>;
  properties: Array<ApiProperty>;
  events: Array<ApiEvent>;
  /** '' is the default slot. */
  slots: Array<string>;
  parts: Array<string>;
  methods: Array<ApiMethod>;
  /** Light DOM elements the component's CSS targets (::slotted() and document-level sheets). */
  lightDom: Array<string>;
  /** Tokens (CSS variables from tokens.css) the component reads. */
  tokens: Array<string>;
};
/** Something in the code that looks like an API problem; reported, not fixed. */
export type ApiGap = { tag: string; message: string };

type ClassBlock = {
  name: string;
  parent: string;
  path: string;
  text: string;
  file: string;
};

// Text from `open` (an opening bracket) to its matching close, inclusive.
function balanced(text: string, open: number): string {
  const pairs: Record<string, string> = { "{": "}", "[": "]", "(": ")" };
  const stack: Array<string> = [];
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === "'" || c === '"' || c === "`") {
      const end = text.indexOf(c, i + 1);
      if (end < 0) {
        break;
      }
      i = end;
      continue;
    }
    if (pairs[c]) {
      stack.push(pairs[c]);
    } else if (c === stack.at(-1)) {
      stack.pop();
      if (!stack.length) {
        return text.slice(open, i + 1);
      }
    }
  }
  throw new Error(`unbalanced bracket at ${open}`);
}

// Splits a list (`a, b: { c, d }, e`) on its top-level commas.
function splitTop(body: string): Array<string> {
  const out: Array<string> = [];
  let depth = 0;
  let cur = "";
  let quote = "";
  for (const c of body) {
    if (quote) {
      if (c === quote) {
        quote = "";
      }
    } else if (c === "'" || c === '"' || c === "`") {
      quote = c;
    } else if ("{[(".includes(c)) {
      depth++;
    } else if ("}])".includes(c)) {
      depth--;
    } else if (c === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim()) {
    out.push(cur.trim());
  }
  return out;
}

function classBlocks(path: string, file: string): Array<ClassBlock> {
  const re = /export (?:abstract )?class (\w+) extends (\w+)/g;
  const starts = [...file.matchAll(re)];
  return starts.map((m, i) => ({
    name: m[1],
    parent: m[2],
    path,
    file,
    text: file.slice(
      m.index,
      i + 1 < starts.length ? starts[i + 1].index : file.length,
    ),
  }));
}

const literal = (v: string) => v.trim().replace(/^(['"])(.*)\1$/, "$2");
// The docs write string types and signatures with single quotes, whichever quotes the source uses.
const singleQuoted = (code: string) => code.replaceAll('"', "'");
const unique = <T>(xs: Array<T>) => [...new Set(xs)];

function staticBlock(text: string, name: string): string | null {
  const m = new RegExp(`static ${name}(?:: [^=]+)? = `).exec(text);
  if (!m) {
    return null;
  }
  const at = m.index + m[0].length;
  return /[{[]/.test(text[at]) ? balanced(text, at) : null;
}

function constructorDefaults(text: string): Record<string, string> {
  const m = /constructor\(\) \{/.exec(text);
  if (!m) {
    return {};
  }
  const body = balanced(text, m.index + m[0].length - 1);
  return Object.fromEntries(
    [...body.matchAll(/this\.(\w+) = ([^;]+);/g)].map((d) => [
      d[1],
      literal(d[2]),
    ]),
  );
}

type Own = {
  props: Array<{ name: string; opts: string }>;
  declared: Record<string, string>;
  defaults: Record<string, string>;
  events: Array<string>;
  eventDetails: Record<string, Array<string>>;
  slots: Array<string>;
  parts: Array<string>;
  methods: Array<ApiMethod>;
  hostAttrs: Record<string, Array<string>>;
  slotted: Array<string>;
};

function own(block: ClassBlock): Own {
  const t = block.text;
  const props = splitTop(
    (staticBlock(t, "properties") ?? "{}").slice(1, -1),
  ).map((e) => {
    const m = /^(\w+)\s*:\s*(\{[^]*\})$/.exec(e);
    if (!m) {
      throw new Error(`${block.name}: cannot read property entry "${e}"`);
    }
    return { name: m[1], opts: m[2] };
  });
  const declared = Object.fromEntries(
    [...t.matchAll(/declare (\w+)\??:\s+([^;]+);/g)].map((d) => [
      d[1],
      singleQuoted(
        d[2]
          .trim()
          .replace(/^\|\s*/, "")
          .replaceAll(/\s+/g, " "),
      ),
    ]),
  );
  const evBlock = staticBlock(t, "events");
  const events = evBlock
    ? [...evBlock.matchAll(/['"](mk-[a-z-]+)['"]|\.\.\.(\w+)\.events/g)].map(
        (m) => m[1] ?? `...${m[2]}`,
      )
    : [];
  const eventDetails: Record<string, Array<string>> = {};
  for (const m of t.matchAll(/emit\(this, \w+, ['"](mk-[a-z-]+)['"], /g)) {
    const at = m.index + m[0].length;
    const obj = balanced(t, at).slice(1, -1);
    eventDetails[m[1]] = splitTop(obj)
      .map((e) => e.split(":")[0].trim())
      .filter(Boolean);
  }
  const slots = [...t.matchAll(/<slot\b([^>]*)>/g)].map(
    (m) => /\bname="([^"]+)"/.exec(m[1])?.[1] ?? "",
  );
  const parts = [...t.matchAll(/\bpart="([^"]+)"/g)].map((m) => m[1]);
  const methods = [
    ...t.matchAll(
      /\/\*\*[^]*?\*\/\s*\n\s*((?:async )?(\w+)\(([^)]*)\)(?:: ([^{]+?))?)\s*\{/g,
    ),
  ].flatMap((m) =>
    /^(constructor|render)$|^_/.test(m[2])
      ? []
      : [
          {
            name: m[2],
            signature: singleQuoted(
              `${m[2]}(${m[3]})${m[4] ? `: ${m[4].trim()}` : ""}`,
            ),
          },
        ],
  );
  const hostAttrs: Record<string, Array<string>> = {};
  for (const m of t.matchAll(/:host\(\[([a-z-]+)(?:=['"]([^'"]*)['"])?\]\)/g)) {
    (hostAttrs[m[1]] ??= []).push(...(m[2] !== undefined ? [m[2]] : []));
  }
  const slotted = [
    ...t.matchAll(/::slotted\(([^)]*(?:\([^)]*\))?[^)]*)\)/g),
  ].map((m) => m[1].trim());
  return {
    props,
    declared,
    defaults: constructorDefaults(t),
    events,
    eventDetails,
    slots,
    parts,
    methods,
    hostAttrs,
    slotted,
  };
}

const typeOf = (opts: string) =>
  /type: Boolean/.test(opts)
    ? "boolean"
    : /type: Number/.test(opts)
      ? "number"
      : "string";
// Drops states (:hover, ::after, :nth-child(…)) but keeps structure (:is(…), :not(…)).
const unionValues = (type?: string) =>
  type && /^'[^']*'(\s*\|\s*'[^']*')*$/.test(type)
    ? [...type.matchAll(/'([^']*)'/g)].map((m) => m[1])
    : [];

const stripPseudo = (sel: string) =>
  sel
    .replaceAll(/::?(?!is\(|not\()[a-z-]+(\([^)]*\))?/g, "")
    .replaceAll(/\s+/g, " ")
    .trim();

/**
 * Reads every component defined in `sources` (path → file text, including src/components/_shared).
 * `tokenNames` are the variables defined in tokens.css.
 */
export function readApi(
  sources: Record<string, string>,
  tokenNames: Array<string>,
): { components: Array<ComponentApi>; gaps: Array<ApiGap> } {
  const blocks = new Map<string, ClassBlock>();
  const defines: Array<{ tag: string; className: string }> = [];
  for (const [path, file] of Object.entries(sources)) {
    for (const b of classBlocks(path, file)) {
      blocks.set(b.name, b);
    }
    for (const m of file.matchAll(
      /defineElement\(['"]([a-z-]+)['"], (\w+)\)/g,
    )) {
      defines.push({ tag: m[1], className: m[2] });
    }
  }
  const chain = (name: string): Array<ClassBlock> => {
    const b = blocks.get(name);
    return b ? [...chain(b.parent), b] : [];
  };
  const gaps: Array<ApiGap> = [];
  // The most derived class that declares `static events` wins; `...Base.events` pulls in the base's.
  const eventsOf = (name: string): Array<string> => {
    const b = blocks.get(name);
    if (!b) {
      return [];
    }
    if (!staticBlock(b.text, "events")) {
      return eventsOf(b.parent);
    }
    return unique(
      own(b).events.flatMap((e) =>
        e.startsWith("...") ? eventsOf(e.slice(3)) : [e],
      ),
    );
  };

  const components = defines.map(({ tag, className }): ComponentApi => {
    const classes = chain(className);
    const self = classes.at(-1);
    if (!self) {
      throw new Error(`${tag}: class ${className} not found`);
    }
    const owns = classes.map(own);
    const merged = <K extends keyof Own>(k: K) => owns.map((o) => o[k]);
    const declared: Record<string, string> = {};
    for (const o of merged("declared")) {
      Object.assign(declared, o);
    }
    const defaults: Record<string, string> = {};
    for (const o of merged("defaults")) {
      Object.assign(defaults, o);
    }
    const hostAttrs: Record<string, Array<string>> = {};
    for (const h of merged("hostAttrs")) {
      for (const [k, v] of Object.entries(h)) {
        (hostAttrs[k] ??= []).push(...v);
      }
    }
    // Attribute selectors written with the tag itself (document-level sheets, e.g. mk-table[variant='striped']).
    for (const m of self.file.matchAll(
      new RegExp(`(?<![\\w-])${tag}\\[([a-z-]+)(?:=['"]([^'"]*)['"])?\\]`, "g"),
    )) {
      (hostAttrs[m[1]] ??= []).push(...(m[2] !== undefined ? [m[2]] : []));
    }
    const props = new Map<string, { name: string; opts: string }>();
    for (const o of owns) {
      for (const p of o.props) {
        props.set(p.name, p);
      }
    }
    const properties: Array<ApiProperty> = [];
    const attributes: Array<ApiAttribute> = [];
    for (const p of props.values()) {
      if (/state: true/.test(p.opts) || p.name.startsWith("_")) {
        continue;
      }
      const attrOpt = /attribute: (false|['"]([^'"]+)['"])/.exec(p.opts);
      const attribute = attrOpt
        ? attrOpt[1] === "false"
          ? undefined
          : attrOpt[2]
        : p.name.toLowerCase();
      const declaredType = declared[p.name];
      const type = declaredType ?? typeOf(p.opts);
      properties.push({
        name: p.name,
        type,
        default: defaults[p.name],
        attribute,
      });
      if (attribute) {
        const values = unique([
          ...unionValues(declaredType),
          ...(hostAttrs[attribute] ?? []),
        ]);
        attributes.push({
          name: attribute,
          field: p.name,
          type:
            typeOf(p.opts) === "string" && values.length
              ? values.map((v) => `'${v}'`).join(" | ")
              : typeOf(p.opts),
          values: values.length ? values : undefined,
          default: defaults[p.name],
          reflects: /reflect: true/.test(p.opts) || undefined,
        });
      }
    }
    for (const [name, vals] of Object.entries(hostAttrs)) {
      if (attributes.some((a) => a.name === name) || name.startsWith("aria-")) {
        continue;
      }
      const values = unique([...vals, ...unionValues(declared[name])]);
      attributes.push({
        name,
        type: values.length
          ? values.map((v) => `'${v}'`).join(" | ")
          : "boolean",
        values: values.length ? values : undefined,
      });
      if (declared[name]) {
        gaps.push({
          tag,
          message: `${name} は declare とコンストラクタの初期値があるが static properties に無い。属性では効くが、JS から .${name} に代入しても見た目は変わらない`,
        });
      }
    }

    const evNames = eventsOf(className);
    const details: Record<string, Array<string>> = {};
    for (const o of merged("eventDetails")) {
      Object.assign(details, o);
    }
    for (const name of evNames) {
      if (!details[name]) {
        gaps.push({
          tag,
          message: `${name} は static events にあるが emit していない`,
        });
      }
    }

    // CSS of the class chain plus the file's module-level sheets (document-level styles).
    const cssText = [...classes.map((c) => c.text), self.file].join("\n");
    const lightSheet = [...self.file.matchAll(/([^{};`]+)\{/g)]
      .flatMap((m) => splitTop(m[1].replaceAll(/\/\*[^]*?\*\//g, "")))
      .flatMap((sel) => (sel.startsWith(`${tag} >`) ? [stripPseudo(sel)] : []));

    return {
      tag,
      className,
      path: self.path,
      attributes,
      properties,
      events: evNames.map((name) => ({ name, detail: details[name] ?? [] })),
      slots: unique(merged("slots").flat()),
      parts: unique(merged("parts").flat()),
      methods: merged("methods")
        .flat()
        .filter((m, i, all) => all.findIndex((x) => x.name === m.name) === i),
      lightDom: unique([
        ...merged("slotted")
          .flat()
          .filter((s) => !s.startsWith("[slot="))
          .map(stripPseudo),
        ...lightSheet,
      ]).filter(Boolean),
      tokens: unique(
        [...cssText.matchAll(/var\(--([\w-]+)/g)].map((m) => `--${m[1]}`),
      ).filter((t) => tokenNames.includes(t)),
    };
  });
  return { components, gaps };
}

/** Variable names defined in tokens.css (`--name:`), in order. */
export function tokenNamesOf(tokensCss: string): Array<string> {
  return unique(
    [...tokensCss.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]),
  ).filter((n) => !n.startsWith("--ac-"));
}

/** Accent preset names in tokens.css (`[data-accent=name]`). */
export function accentsOf(tokensCss: string): Array<string> {
  return unique(
    [...tokensCss.matchAll(/\[data-accent=([a-z]+)\]/g)].map((m) => m[1]),
  );
}
