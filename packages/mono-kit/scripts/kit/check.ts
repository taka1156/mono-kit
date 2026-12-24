// Checks on the generated files. Each returns error messages.
import { referencePath } from './docs.ts';
import type { KitData } from './kit.ts';

const allTags = (d: KitData) => d.components.flatMap((c) => c.api.map((a) => a.tag));

/**
 * Every tag appears in SKILL.md, catalog.md, examples.md and custom-elements.json, every component
 * has its reference file with its API, and the skill does not point at tools that are not served.
 */
export function checkFiles(d: KitData, files: Record<string, string>): string[] {
  const errors: string[] = [];
  for (const f of ['SKILL.md', 'catalog.md', 'examples.md', 'custom-elements.json']) {
    for (const t of allTags(d)) if (!files[f]?.includes(t)) errors.push(`${f} に ${t} がない`);
  }
  for (const c of d.components) {
    const ref = files[referencePath(c.tag)];
    if (!ref) errors.push(`${referencePath(c.tag)} がない`);
    else if (!ref.includes(`API: ${c.tag}`) || !ref.includes(d.install.html)) errors.push(`${referencePath(c.tag)} に API か導入タグがない`);
  }
  for (const f of ['SKILL.md', 'agents-snippet.md']) {
    if (/MCP|list_components|get_context/.test(files[f] ?? '')) errors.push(`${f} が MCP の Tool を使う手順を書いている`);
  }
  return errors;
}
