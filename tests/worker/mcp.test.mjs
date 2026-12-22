// npm run test:worker: the Worker's /mcp (Hono app) against the built site (run npm run build:kit
// first). Workers Assets is replaced by a reader of dist-site/; _headers is checked as a file.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import app from '../../worker/src/index.ts';

const site = join(dirname(fileURLToPath(import.meta.url)), '../../dist-site');
const env = {
  ASSETS: {
    async fetch(request) {
      try {
        return new Response(readFileSync(join(site, decodeURIComponent(new URL(request.url).pathname))));
      } catch {
        return new Response('Not found', { status: 404 });
      }
    },
  },
};

let nextId = 1;
async function post(body, headers = {}) {
  return app.request('/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }, env);
}
async function rpc(method, params) {
  const id = nextId++;
  const res = await post({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) });
  assert.equal(res.status, 200);
  const reply = await res.json();
  assert.equal(reply.id, id);
  return reply;
}
const toolText = (reply) => reply.result.content.map((c) => c.text).join('\n');

test('initialize declares tools, resources and the skills extension', async () => {
  const { result } = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
  assert.equal(result.protocolVersion, '2025-06-18');
  assert.ok(result.capabilities.tools);
  assert.ok(result.capabilities.resources);
  assert.deepEqual(result.capabilities.extensions['io.modelcontextprotocol/skills'], {});
  assert.equal(result.serverInfo.name, 'mono-kit');
  assert.match(result.instructions, /mono_kit_list_components/);
  assert.match(result.instructions, /skill:\/\/mono-kit\/SKILL\.md/);
});

test('an unknown protocol version gets the latest supported one', async () => {
  const { result } = await rpc('initialize', { protocolVersion: '1999-01-01', capabilities: {} });
  assert.match(result.protocolVersion, /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(result.protocolVersion, '1999-01-01');
});

test('notifications get 202 and no body', async () => {
  const res = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(res.status, 202);
  assert.equal(await res.text(), '');
});

test('tools/list returns the two generated tools', async () => {
  const { result } = await rpc('tools/list');
  const tools = JSON.parse(readFileSync(join(site, 'cp/mcp/tools.json'), 'utf8'));
  assert.deepEqual(result.tools, tools);
  assert.deepEqual(result.tools.map((t) => t.name), ['mono_kit_list_components', 'mono_kit_get_context']);
  for (const word of ['UI生成', 'ダッシュボード', 'フォーム', '一覧', '設定画面', 'Web Components']) {
    assert.ok(result.tools[0].description.includes(word), `list description has ${word}`);
  }
});

test('mono_kit_list_components returns the light index', async () => {
  const text = toolText(await rpc('tools/call', { name: 'mono_kit_list_components', arguments: {} }));
  assert.match(text, /mk-button/);
  assert.match(text, /mk-table/);
  assert.doesNotMatch(text, /API: mk-/);
  assert.doesNotMatch(text, /```/);
  const form = toolText(await rpc('tools/call', { name: 'mono_kit_list_components', arguments: { pattern: 'form' } }));
  assert.match(form, /フォーム（form）の選び方/);
});

test('mono_kit_get_context returns only the chosen components with the install tags', async () => {
  const text = toolText(await rpc('tools/call', { name: 'mono_kit_get_context', arguments: { components: ['mk-button', 'Tabs'], pattern: 'list' } }));
  const { install } = JSON.parse(readFileSync(join(site, 'cp/mcp/data.json'), 'utf8'));
  assert.ok(text.includes(install.html));
  assert.ok(text.includes(`${install.css}"`) && text.includes(`${install.js}"`));
  assert.match(text, /API: mk-button/);
  assert.match(text, /API: mk-tab/);
  assert.doesNotMatch(text, /API: mk-dialog/);
  assert.match(text, /完成形の作例/);
});

test('mono_kit_get_context offers candidates for an unknown name', async () => {
  const text = toolText(await rpc('tools/call', { name: 'mono_kit_get_context', arguments: { components: ['mk-buton'] } }));
  assert.match(text, /見つからない部品/);
  assert.match(text, /mk-button/);
});

test('mono_kit_get_context without components is a tool error', async () => {
  const { result } = await rpc('tools/call', { name: 'mono_kit_get_context', arguments: {} });
  assert.equal(result.isError, true);
});

test('an unknown tool or method is a JSON-RPC error', async () => {
  assert.equal((await rpc('tools/call', { name: 'nope', arguments: {} })).error.code, -32602);
  assert.equal((await rpc('nope/nope')).error.code, -32601);
});

const sha = (buf) => `sha256:${createHash('sha256').update(buf).digest('hex')}`;

test('skills/list and skills/get describe the skill with digests and sizes of every file', async () => {
  const { result } = await rpc('skills/list');
  assert.equal(result.skills.length, 1);
  const [entry] = result.skills;
  assert.equal(entry.uri, 'skill://mono-kit/SKILL.md');
  assert.equal(entry.frontmatter.name, 'mono-kit');
  assert.match(entry.frontmatter.description, /ダッシュボード/);
  const files = JSON.parse(readFileSync(join(site, 'cp/mcp/skill-files.json'), 'utf8'));
  assert.deepEqual(entry.resources.map((r) => r.uri), files.map((f) => `skill://mono-kit/${f}`));
  for (const r of entry.resources) {
    const buf = readFileSync(join(site, 'cp', r.uri.slice('skill://mono-kit/'.length)));
    assert.equal(r.size, buf.byteLength, r.uri);
    assert.equal(r.digest, sha(buf), r.uri);
  }
  const got = await rpc('skills/get', { uri: 'skill://mono-kit/SKILL.md' });
  assert.deepEqual(got.result.skill, entry);
  assert.equal((await rpc('skills/get', { uri: 'skill://other/SKILL.md' })).error.code, -32602);
});

test('resources/read returns each skill file matching its digest', async () => {
  const { result } = await rpc('skills/list');
  for (const r of result.skills[0].resources) {
    const read = await rpc('resources/read', { uri: r.uri });
    const [content] = read.result.contents;
    assert.equal(content.uri, r.uri);
    assert.equal(content.mimeType, 'text/markdown');
    const buf = Buffer.from(content.text, 'utf8');
    assert.equal(buf.byteLength, r.size, r.uri);
    assert.equal(sha(buf), r.digest, r.uri);
  }
  assert.equal((await rpc('resources/read', { uri: 'skill://mono-kit/nope.md' })).error.code, -32602);
  const list = await rpc('resources/list');
  assert.equal(list.result.resources.length, result.skills[0].resources.length);
});

test('/mcp: CORS, no-store, GET 405, parse error', async () => {
  const res = await post({ jsonrpc: '2.0', id: 99, method: 'ping' }, { Origin: 'https://example.com' });
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const pre = await app.request('/mcp', { method: 'OPTIONS', headers: { Origin: 'https://example.com', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,mcp-protocol-version' } }, env);
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get('access-control-allow-headers') ?? '', /Mcp-Protocol-Version/i);
  const get = await app.request('/mcp', { method: 'GET' }, env);
  assert.equal(get.status, 405);
  const bad = await post('{');
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, -32700);
});

test('_headers gives /cp/* CORS and no-cache', () => {
  const headers = readFileSync(join(site, '_headers'), 'utf8');
  assert.match(headers, /^\/cp\/\*\n {2}Access-Control-Allow-Origin: \*\n {2}Cache-Control: no-cache/m);
});
