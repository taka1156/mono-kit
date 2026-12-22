// Generates the distribution docs (Japanese) and data files from the kit model.
import type { ComponentApi } from './api.ts';
import type { KitComponent, KitData, KitPattern } from './kit.ts';
import { agentsSnippet, skill, tokenGroups, tools } from './text.ts';

const cell = (s: string) => s.replace(/\|/g, '\\|');
const code = (s: string) => `\`${s}\``;
const fence = (lang: string, body: string) => `\`\`\`${lang}\n${body.trimEnd()}\n\`\`\``;
const bullets = (xs: string[]) => xs.map((x) => `- ${x}`).join('\n');
const h = (level: number, text: string) => `${'#'.repeat(level)} ${text}`;

export const referencePath = (tag: string) => `references/${tag}.md`;
export const patternPath = (id: string) => `references/pattern-${id}.md`;

/** The API of one tag, generated from the code. */
export function apiMarkdown(api: ComponentApi, level: number): string {
  const out = [h(level, `API: ${api.tag}`)];
  if (api.attributes.length) {
    out.push(
      [
        '| 属性 | 値 | 初期値 | property |',
        '| --- | --- | --- | --- |',
        ...api.attributes.map(
          (a) =>
            `| ${code(a.name)} | ${cell(a.values ? a.values.map((v) => `"${v}"`).join(' / ') : a.type)}${a.field ? '' : '（属性のみ）'} | ${a.default !== undefined ? cell(a.default === '' ? '""' : a.default) : '未指定'} | ${a.field ? code(a.field) : '-'} |`,
        ),
      ].join('\n'),
    );
  } else out.push('属性: なし');
  const propOnly = api.properties.filter((p) => !p.attribute);
  if (propOnly.length) out.push(`property だけのもの: ${propOnly.map((p) => `${code(p.name)}（${cell(p.type)}）`).join('、')}`);
  out.push(
    `イベント: ${api.events.length ? api.events.map((e) => `${code(e.name)}（detail: ${e.detail.length ? code(`{ ${e.detail.join(', ')} }`) : 'なし'}）`).join('、') : 'なし'}`,
  );
  out.push(`slot: ${api.slots.length ? api.slots.map((s) => (s ? code(s) : '既定（名前なし）')).join('、') : 'なし'}`);
  out.push(`CSS part: ${api.parts.length ? api.parts.map(code).join('、') : 'なし'}`);
  if (api.methods.length) out.push(`メソッド: ${api.methods.map((m) => code(m.signature)).join('、')}`);
  if (api.lightDom.length) out.push(`light DOM に置く要素（部品の CSS が対象にするもの）: ${api.lightDom.map(code).join('、')}`);
  return out.join('\n\n');
}

const tagsOf = (c: KitComponent) => [c.tag, ...(c.children ?? []).map((x) => x.tag)];
const title = (c: KitComponent) => `${c.name}（${tagsOf(c).join('、')}）`;

/** Everything about one component: judgment info, example, notes and the API from the code. */
export function componentMarkdown(c: KitComponent, level: number): string {
  const out = [h(level, title(c)), `分類: ${c.categoryLabel}`, c.purpose];
  if (c.children?.length) out.push(bullets(c.children.map((x) => `${code(x.tag)}: ${x.purpose}`)));
  out.push(h(level + 1, '使う場面'), bullets(c.useWhen));
  out.push(h(level + 1, '使わない場面'), bullets(c.avoidWhen));
  if (c.alternatives?.length) out.push(h(level + 1, '似た部品との違い'), bullets(c.alternatives));
  out.push(h(level + 1, '作例'), fence('html', c.example));
  if (c.notes?.length) out.push(h(level + 1, '注意'), bullets(c.notes));
  out.push(...c.api.map((a) => apiMarkdown(a, level + 1)));
  return out.join('\n\n');
}

export function patternMarkdown(p: KitPattern, level: number): string {
  return [
    h(level, `${p.name}（${p.id}）`),
    p.purpose,
    h(level + 1, '部品の選び方'),
    bullets(p.howToChoose),
    `使う部品: ${p.tags.map(code).join('、')}`,
    h(level + 1, '完成形'),
    fence('html', p.page),
  ].join('\n\n');
}

function commonMarkdown(d: KitData, level: number): string {
  return [
    h(level, '導入'),
    fence('html', d.install.html),
    h(level, '全体ルール'),
    bullets(d.rules),
    h(level, 'テーマとトークン'),
    bullets(d.theme),
    bullets(tokenGroups.map((g) => `${g.label}: ${d.tokens.filter((t) => g.match.test(t)).map(code).join('、')}`)),
    h(level, '禁止事項'),
    bullets(d.prohibitions),
  ].join('\n\n');
}

const indexLine = (c: KitComponent, link: boolean) =>
  `- ${tagsOf(c).map(code).join(' + ')}（${c.name}、${c.categoryLabel}）: ${c.purpose}${link ? ` → [${referencePath(c.tag)}](${referencePath(c.tag)})` : ''}`;

export function catalogMarkdown(d: KitData): string {
  return [
    '# mono-kit 部品カタログ',
    'モノクロ＋アクセント 1 色の Web Components（タグは `mk-*`）。属性・イベント・slot・CSS part は部品のコードから生成している。',
    commonMarkdown(d, 2),
    h(2, '部品の一覧'),
    d.components.map((c) => indexLine(c, false)).join('\n'),
    ...d.components.map((c) => componentMarkdown(c, 2)),
  ].join('\n\n') + '\n';
}

export function examplesMarkdown(d: KitData): string {
  return [
    '# mono-kit 作例',
    '画面パターンの完成形と、部品ごとの最小の作例。導入タグはどのページでも同じ。',
    fence('html', d.install.html),
    h(2, '画面パターン'),
    ...d.patterns.map((p) => patternMarkdown(p, 3)),
    h(2, '部品ごとの最小の作例'),
    ...d.components.map((c) => [h(3, title(c)), fence('html', c.example)].join('\n\n')),
  ].join('\n\n') + '\n';
}

export function skillMarkdown(d: KitData): string {
  return [
    `---\nname: ${skill.name}\ndescription: ${skill.description}\n---`,
    '# mono-kit で UI を作る',
    h(2, '手順'),
    skill.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    h(2, '導入'),
    fence('html', d.install.html),
    h(2, '全体ルール'),
    bullets(d.rules),
    h(2, '禁止事項'),
    bullets(d.prohibitions),
    h(2, '部品の索引'),
    '各部品の詳細（API・作例・注意）は references/ のファイルにある。',
    d.components.map((c) => indexLine(c, true)).join('\n'),
    h(2, '画面パターン'),
    d.patterns.map((p) => `- ${p.name}（${p.id}）: ${p.purpose} → [${patternPath(p.id)}](${patternPath(p.id)})`).join('\n'),
    h(2, 'MCP が使えないとき'),
    bullets([
      `部品の全 API と作例: ${d.baseUrl}/catalog.md`,
      `画面パターンの完成形: ${d.baseUrl}/examples.md`,
      'このファイルと同じ場所の references/ も同じ内容',
    ]),
  ].join('\n\n') + '\n';
}

export function referenceMarkdown(d: KitData, c: KitComponent): string {
  return [componentMarkdown(c, 1), h(2, '導入'), fence('html', d.install.html)].join('\n\n') + '\n';
}

export function patternReferenceMarkdown(p: KitPattern): string {
  return patternMarkdown(p, 1) + '\n';
}

/** Custom Elements Manifest (schema 2.1.0). Descriptions come from the metadata. */
export function customElementsManifest(d: KitData): object {
  const purpose = new Map<string, string>(d.components.flatMap((c) => [[c.tag, c.purpose] as const, ...(c.children ?? []).map((x) => [x.tag, x.purpose] as const)]));
  const byPath = new Map<string, ComponentApi[]>();
  for (const a of d.components.flatMap((c) => c.api)) byPath.set(a.path, [...(byPath.get(a.path) ?? []), a]);
  return {
    schemaVersion: '2.1.0',
    readme: 'catalog.md',
    modules: [...byPath].map(([path, apis]) => ({
      kind: 'javascript-module',
      path,
      declarations: apis.map((a) => ({
        kind: 'class',
        name: a.className,
        tagName: a.tag,
        customElement: true,
        description: purpose.get(a.tag),
        attributes: a.attributes.map((x) => ({
          name: x.name,
          type: { text: x.type },
          ...(x.default !== undefined ? { default: JSON.stringify(x.default) } : {}),
          ...(x.field ? { fieldName: x.field } : {}),
        })),
        members: [
          ...a.properties.map((p) => {
            const attr = a.attributes.find((x) => x.field === p.name);
            return {
              kind: 'field',
              name: p.name,
              type: { text: attr?.type ?? p.type },
              ...(p.default !== undefined ? { default: JSON.stringify(p.default) } : {}),
              ...(p.attribute ? { attribute: p.attribute } : {}),
              ...(attr?.reflects ? { reflects: true } : {}),
            };
          }),
          ...a.methods.map((m) => ({ kind: 'method', name: m.name })),
        ],
        events: a.events.map((e) => ({ name: e.name, type: { text: `CustomEvent<{ ${e.detail.join(', ')} }>` } })),
        slots: a.slots.map((s) => ({ name: s, ...(s ? {} : { description: '既定の slot' }) })),
        cssParts: a.parts.map((p) => ({ name: p })),
        cssProperties: a.tokens.map((t) => ({ name: t })),
      })),
      exports: apis.map((a) => ({ kind: 'custom-element-definition', name: a.tag, declaration: { name: a.className, module: path } })),
    })),
  };
}

export const toolDefinitions = [
  {
    name: tools.list.name,
    description: tools.list.description,
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', description: '分類で絞る（action・navigation・form・layout・content・data・feedback・overlay）' },
        pattern: { type: 'string', enum: ['dashboard', 'form', 'list', 'settings'], description: '画面の種類。候補の部品と選び方を先に返す' },
        query: { type: 'string', description: '部品の名前・用途で絞る言葉' },
      },
    },
  },
  {
    name: tools.context.name,
    description: tools.context.description,
    inputSchema: {
      type: 'object',
      properties: {
        components: { type: 'array', items: { type: 'string' }, description: 'タグ名（mk-button）または部品名（Button）' },
        pattern: { type: 'string', enum: ['dashboard', 'form', 'list', 'settings'], description: '完成形の作例も返す画面の種類' },
      },
      required: ['components'],
    },
  },
];

/** Every distribution file below cp/ (path → text), except components.js and tokens.css. */
export function kitFiles(d: KitData): Record<string, string> {
  const files: Record<string, string> = {
    'SKILL.md': skillMarkdown(d),
    'catalog.md': catalogMarkdown(d),
    'examples.md': examplesMarkdown(d),
    'agents-snippet.md': `${agentsSnippet}\n`,
    'custom-elements.json': `${JSON.stringify(customElementsManifest(d), null, 2)}\n`,
    'mcp/data.json': `${JSON.stringify(d, null, 2)}\n`,
    'mcp/tools.json': `${JSON.stringify(toolDefinitions, null, 2)}\n`,
  };
  for (const c of d.components) files[referencePath(c.tag)] = referenceMarkdown(d, c);
  for (const p of d.patterns) files[patternPath(p.id)] = patternReferenceMarkdown(p);
  // Skills over MCP: skill://mono-kit/<path> serves these same files.
  files['mcp/skill-files.json'] = `${JSON.stringify(['SKILL.md', ...Object.keys(files).filter((f) => f.startsWith('references/'))], null, 2)}\n`;
  return files;
}

/** Workers Assets headers: CORS and no-cache on the distribution files only. */
export const headersFile = `/cp/*
  Access-Control-Allow-Origin: *
  Cache-Control: no-cache
`;
