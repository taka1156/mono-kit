// Checks on the generated files and on what the MCP tools return. Each returns error messages.
import type { KitData } from './kit.ts';
import { getContext, listComponents } from './tools.ts';

const allTags = (d: KitData) => d.components.flatMap((c) => c.api.map((a) => a.tag));

/** Every tag appears in catalog.md, examples.md and custom-elements.json. */
export function checkFiles(d: KitData, files: Record<string, string>): string[] {
  const errors: string[] = [];
  for (const f of ['catalog.md', 'examples.md', 'custom-elements.json']) {
    for (const t of allTags(d)) if (!files[f]?.includes(t)) errors.push(`${f} に ${t} がない`);
  }
  return errors;
}

/** The tools return a light index, only the chosen details, and candidates for unknown names. */
export function checkTools(d: KitData): string[] {
  const errors: string[] = [];
  const list = listComponents(d);
  for (const t of allTags(d)) if (!list.includes(t)) errors.push(`一覧に ${t} がない`);
  if (/```|\| 属性 \||API: /.test(list)) errors.push('一覧が作例や API まで返している');
  const ctx = getContext(d, { components: ['mk-button', 'Tabs'] });
  if (!ctx.includes(d.install.html)) errors.push('get_context が導入タグを返していない');
  if (!ctx.includes('API: mk-button') || !ctx.includes('API: mk-tab')) errors.push('get_context が選んだ部品の API を返していない');
  if (ctx.includes('API: mk-dialog')) errors.push('get_context が選んでいない部品まで返している');
  const unknown = getContext(d, { components: ['mk-buton'] });
  if (!unknown.includes('見つからない部品') || !unknown.includes('mk-button')) errors.push('存在しない部品名に候補を返していない');
  const withPattern = getContext(d, { components: ['mk-table'], pattern: 'list' });
  if (!withPattern.includes('完成形の作例')) errors.push('pattern 指定で完成形を返していない');
  if (!listComponents(d, { pattern: 'form' }).includes('フォーム（form）の選び方')) errors.push('pattern 指定の一覧に選び方がない');
  return errors;
}
