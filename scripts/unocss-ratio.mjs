// Measures plain-CSS declarations vs UnoCSS utility classes across all components,
// and counts `/* mk-hack: <reason> */` comments per reason.
// Fails when the plain-CSS share is over 40% or a hack reason appears in 3+ components.
// Usage: node scripts/unocss-ratio.mjs [components-dir]   (default: src/components)
import { existsSync, readdirSync, readFileSync, statSync, appendFileSync } from 'node:fs';
import { join, extname, basename, relative } from 'node:path';

const ROOT = process.argv[2] ?? 'src/components';
const MAX_PLAIN_SHARE = 0.4;
const MAX_COMPONENTS_PER_HACK = 2;
const EXTS = new Set(['.css', '.js', '.mjs', '.ts', '.jsx', '.tsx', '.html', '.vue', '.svelte']);

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? listFiles(p) : EXTS.has(extname(p)) ? [p] : [];
  });
}

// A component is a top-level entry under ROOT (a directory, or a file without its extension).
function componentOf(file) {
  const first = relative(ROOT, file).split(/[\\/]/)[0];
  return basename(first, extname(first));
}

// Counts declarations in CSS text: a segment that ends with `;` or `}` and contains `:`.
// Segments that end with `{` are selectors or at-rules and are skipped.
function countDeclarations(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let count = 0;
  let seg = '';
  for (const ch of text) {
    if (ch === '{') {
      seg = '';
    } else if (ch === ';' || ch === '}') {
      if (/^\s*(--)?[a-zA-Z-][\w-]*\s*:\s*\S/.test(seg)) count += 1;
      seg = '';
    } else {
      seg += ch;
    }
  }
  return count;
}

// Collects the CSS parts of a source file: whole .css files, <style> blocks, css`` templates
// and style="..." attributes (wrapped in braces so they count as one rule body).
function cssParts(source, ext) {
  if (ext === '.css') return [source];
  const parts = [];
  for (const m of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) parts.push(m[1]);
  for (const m of source.matchAll(/\bcss`([\s\S]*?)`/g)) parts.push(m[1].replace(/\$\{[^}]*\}/g, 'x'));
  for (const m of source.matchAll(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/g)) parts.push(`{${m[2]}}`);
  return parts;
}

// Counts class tokens in class="..." / className="..." attributes. Template parts (${...}) are ignored.
function countUtilities(source) {
  let count = 0;
  for (const m of source.matchAll(/\bclass(?:Name)?\s*=\s*(["'])([\s\S]*?)\1/g)) {
    count += m[2].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/).filter(Boolean).length;
  }
  return count;
}

function hackReasons(source) {
  return [...source.matchAll(/\/\*\s*mk-hack:\s*([\s\S]*?)\s*\*\//g)].map((m) => m[1].trim().toLowerCase());
}

function report(lines) {
  const text = lines.join('\n');
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
}

function main() {
  const files = existsSync(ROOT) && statSync(ROOT).isDirectory() ? listFiles(ROOT) : [];
  if (files.length === 0) {
    report(['## UnoCSS ratio', '', `no components yet (\`${ROOT}\`)`]);
    return 0;
  }

  let plain = 0;
  let utilities = 0;
  const hacks = new Map(); // reason -> Set of components
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const ext = extname(file);
    plain += cssParts(source, ext).reduce((n, css) => n + countDeclarations(css), 0);
    if (ext !== '.css') utilities += countUtilities(source);
    for (const reason of hackReasons(source)) {
      if (!hacks.has(reason)) hacks.set(reason, new Set());
      hacks.get(reason).add(componentOf(file));
    }
  }

  const total = plain + utilities;
  const share = total === 0 ? 0 : plain / total;
  const overShare = share > MAX_PLAIN_SHARE;
  const repeated = [...hacks].filter(([, comps]) => comps.size > MAX_COMPONENTS_PER_HACK);

  const lines = [
    '## UnoCSS ratio',
    '',
    `| Plain-CSS declarations | UnoCSS utilities | Plain share | Limit |`,
    `| --- | --- | --- | --- |`,
    `| ${plain} | ${utilities} | ${(share * 100).toFixed(1)}% | ${MAX_PLAIN_SHARE * 100}% |`,
    '',
    '### mk-hack reasons',
    '',
  ];
  if (hacks.size === 0) lines.push('none');
  else {
    lines.push('| Reason | Components |', '| --- | --- |');
    for (const [reason, comps] of hacks) lines.push(`| ${reason} | ${comps.size} (${[...comps].join(', ')}) |`);
  }
  lines.push('');
  if (overShare) lines.push(`**Exit line reached:** plain CSS is over ${MAX_PLAIN_SHARE * 100}% of the total.`);
  for (const [reason] of repeated) lines.push(`**Exit line reached:** mk-hack "${reason}" appears in ${MAX_COMPONENTS_PER_HACK + 1}+ components.`);
  if (!overShare && repeated.length === 0) lines.push('Within the line.');
  report(lines);
  return overShare || repeated.length > 0 ? 1 : 0;
}

process.exitCode = main();
