// What the MCP tools return, as pure functions over the generated data (cp/mcp/data.json),
// so the Worker only has to wire them up. Both return Japanese Markdown text.
import { componentMarkdown } from './docs.ts';
import type { KitComponent, KitData } from './kit.ts';

export type ListInput = { category?: string; pattern?: string; query?: string };
export type ContextInput = { components: string[]; pattern?: string };

const bullets = (xs: string[]) => xs.map((x) => `- ${x}`).join('\n');
const tags = (c: KitComponent) => [c.tag, ...(c.children ?? []).map((x) => x.tag)];
const norm = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '');

// Names a component answers to: its tags (with and without mk-) and its name.
function keys(c: KitComponent): string[] {
  return [...tags(c).flatMap((t) => [t, t.slice(3)]), c.name, ...c.name.split(' ')].map(norm);
}

function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function findComponent(data: KitData, name: string): KitComponent | undefined {
  const n = norm(name);
  return data.components.find((c) => keys(c).includes(n));
}

/** Up to three components whose names are close to an unknown name. */
export function suggest(data: KitData, name: string): KitComponent[] {
  const n = norm(name).replace(/^mk/, '');
  // Name matches first, then a word in the purpose (a Japanese name such as ボタン), then spelling distance.
  const score = (c: KitComponent) =>
    keys(c).some((k) => k.includes(n) || n.includes(k.replace(/^mk/, '')))
      ? 0
      : norm(c.purpose).includes(n)
        ? 1
        : 2 + Math.min(...keys(c).map((k) => distance(n, k.replace(/^mk/, ''))));
  return data.components
    .map((c) => ({ c, score: score(c) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((x) => x.c);
}

const indexEntry = (c: KitComponent) =>
  [
    `### ${tags(c).join(' + ')}（${c.name}、${c.category}: ${c.categoryLabel}）`,
    c.purpose,
    `- 使う場面: ${c.useWhen.join(' / ')}`,
    `- 使わない場面: ${c.avoidWhen.join(' / ')}`,
    ...(c.alternatives?.length ? [`- 似た部品: ${c.alternatives.join(' / ')}`] : []),
  ].join('\n');

/** list_components: the light index to choose from (no API, no examples). */
export function listComponents(data: KitData, input: ListInput = {}): string {
  const notes: string[] = [];
  let list = data.components;
  if (input.category) {
    const hit = list.filter((c) => c.category === input.category || c.categoryLabel === input.category);
    if (hit.length) list = hit;
    else notes.push(`分類「${input.category}」はない。分類: ${Object.entries(data.categories).map(([k, v]) => `${k}（${v}）`).join('、')}`);
  }
  if (input.query) {
    const words = input.query.toLowerCase().split(/\s+/).filter(Boolean);
    const text = (c: KitComponent) => [...tags(c), c.name, c.categoryLabel, c.purpose, ...c.useWhen].join(' ').toLowerCase();
    const hit = list.filter((c) => words.some((w) => text(c).includes(w)));
    if (hit.length) list = hit;
    else notes.push(`「${input.query}」に合う部品はなかったので、全部を返す`);
  }
  const pattern = data.patterns.find((p) => p.id === input.pattern);
  if (input.pattern && !pattern) notes.push(`pattern「${input.pattern}」はない。dashboard・form・list・settings から選ぶ`);
  if (pattern) list = [...list.filter((c) => tags(c).some((t) => pattern.tags.includes(t))), ...list.filter((c) => !tags(c).some((t) => pattern.tags.includes(t)))];

  return [
    '# mono-kit の部品一覧',
    ...notes.map((n) => `注: ${n}`),
    '## 全体ルール',
    bullets(data.rules),
    '## 導入タグの形',
    `\`<link rel="stylesheet" href="${data.install.css}">\` と \`<script type="module" src="${data.install.js}"></script>\` を head に置く（正確なタグは get_context が返す）`,
    ...(pattern
      ? [`## ${pattern.name}（${pattern.id}）の選び方`, pattern.purpose, bullets(pattern.howToChoose), `候補: ${pattern.tags.join('、')}`]
      : []),
    '## 部品',
    ...list.map(indexEntry),
    '## 次にすること',
    '画面に合う部品を選び、その名前（タグ名か部品名）を mono-kit の get_context（MCP ポータル経由では接頭辞付き、例: mono_kit_get_context）の components に渡して、API・作例・禁止事項を取る。',
  ].join('\n\n');
}

/** get_context: details of the chosen components only, with install tags and rules. */
export function getContext(data: KitData, input: ContextInput): string {
  const chosen: KitComponent[] = [];
  const unknown: string[] = [];
  for (const name of input.components ?? []) {
    const c = findComponent(data, name);
    if (!c) unknown.push(name);
    else if (!chosen.includes(c)) chosen.push(c);
  }
  const pattern = data.patterns.find((p) => p.id === input.pattern);
  const out = ['# mono-kit で生成するための情報'];
  if (unknown.length) {
    out.push(
      '## 見つからない部品',
      bullets(unknown.map((u) => `「${u}」はない。近い候補: ${suggest(data, u).map((c) => `${c.tag}（${c.name}）`).join('、')}`)),
      '候補から選び直して、もう一度 get_context を呼ぶ。候補にないものを作らない。',
    );
  }
  if (input.pattern && !pattern) out.push(`注: pattern「${input.pattern}」はない。dashboard・form・list・settings から選ぶ`);
  out.push(
    '## 導入タグ（head に置く）',
    `\`\`\`html\n${data.install.html}\n\`\`\``,
    '## テーマとトークン',
    bullets(data.theme),
    `トークン: ${data.tokens.join('、')}`,
    '## 全体ルール',
    bullets(data.rules),
    '## 禁止事項',
    bullets(data.prohibitions),
  );
  if (chosen.length) out.push('## 選んだ部品', ...chosen.map((c) => componentMarkdown(c, 3)));
  if (pattern) out.push(`## 完成形の作例: ${pattern.name}`, bullets(pattern.howToChoose), `\`\`\`html\n${pattern.page.trimEnd()}\n\`\`\``);
  return out.join('\n\n');
}

