// Fails when a component uses a UnoCSS utility that uno.config.ts blocks (a value that is
// not from the token theme). The blocklist itself is read from uno.config.ts; nothing
// here repeats its rules. Only tokens that UnoCSS would otherwise turn into CSS are
// reported, so plain words in the source are not flagged.
// Usage: node scripts/unocss-blocked.mjs [components-dir]   (default: src/components)
import { existsSync, readdirSync, readFileSync, statSync, appendFileSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { createGenerator } from 'unocss';
import config from '../uno.config.ts';

const ROOT = process.argv[2] ?? 'src/components';
const EXTS = new Set(['.css', '.js', '.mjs', '.ts', '.jsx', '.tsx', '.html', '.vue', '.svelte']);

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? listFiles(p) : EXTS.has(extname(p)) ? [p] : [];
  });
}

function report(lines) {
  const text = lines.join('\n');
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Line numbers where the token appears as a whole class-like word.
function linesOf(source, token) {
  const re = new RegExp(`(^|[\\s"'\`>{])${escape(token)}(?=$|[\\s"'\`<}])`);
  return source.split('\n').flatMap((line, i) => (re.test(line) ? [i + 1] : []));
}

async function main() {
  const files = existsSync(ROOT) && statSync(ROOT).isDirectory() ? listFiles(ROOT) : [];
  if (files.length === 0) {
    report(['## UnoCSS blocked classes', '', `no components yet (\`${ROOT}\`)`]);
    return 0;
  }

  const uno = await createGenerator(config);
  const unblocked = await createGenerator({ ...config, blocklist: [] });

  // The blocklist is checked on the utility after variants (hover:, md:, !) are removed.
  async function blockedBy(token) {
    const bodies = new Set([token]);
    for (const [, current] of await uno.matchVariants(token)) bodies.add(current);
    for (const body of bodies) {
      const hit = uno.getBlocked(body);
      if (hit) {
        const message = hit[1]?.message;
        return typeof message === 'function' ? message(body) : (message ?? 'blocked');
      }
    }
    return null;
  }

  const found = [];
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    for (const token of await uno.applyExtractors(source, file)) {
      const message = await blockedBy(token);
      if (!message) continue;
      if (!(await unblocked.parseToken(token))?.length) continue;
      for (const line of linesOf(source, token)) found.push({ file: relative('.', file), line, token, message });
    }
  }

  found.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  const lines = ['## UnoCSS blocked classes', ''];
  if (found.length === 0) lines.push(`none in ${files.length} file(s)`);
  else {
    lines.push('| File | Line | Class | Why |', '| --- | --- | --- | --- |');
    for (const f of found) lines.push(`| ${f.file} | ${f.line} | \`${f.token}\` | ${f.message} |`);
    lines.push('', `**${found.length} blocked class(es).**`);
  }
  report(lines);
  return found.length > 0 ? 1 : 0;
}

process.exitCode = await main();
