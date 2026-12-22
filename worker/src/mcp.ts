// A small, stateless MCP server (JSON-RPC over Streamable HTTP, JSON responses only).
// Read-only: two tools over the generated data, and the Skills extension (SEP-2640) serving
// the distribution's SKILL.md and references/ as skill://mono-kit/... resources.
// Everything it serves comes from the built site (dist-site/cp/) through `load`.
import type { KitData } from '../../scripts/kit/kit.ts';
import { getContext, listComponents, type ContextInput, type ListInput } from '../../scripts/kit/tools.ts';

/** Reads a file of the built site by path (e.g. "cp/mcp/data.json"); null when it does not exist. */
export type Load = (path: string) => Promise<ArrayBuffer | null>;

type Id = string | number | null;
type Message = { jsonrpc?: string; id?: Id; method?: string; params?: Record<string, unknown> };
export type Reply = { jsonrpc: '2.0'; id: Id; result?: unknown; error?: { code: number; message: string; data?: unknown } };

const PROTOCOL_VERSIONS = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const SKILLS_EXTENSION = 'io.modelcontextprotocol/skills';
const SKILL_NAME = 'mono-kit';
const SKILL_ROOT = `skill://${SKILL_NAME}`;
const SKILL_URI = `${SKILL_ROOT}/SKILL.md`;

const INSTRUCTIONS = [
  'mono-kit は、個人用Webアプリ・ツールのUI（ダッシュボード、フォーム、一覧、設定画面）を作るための Web Components（mk-* 要素）のセット。',
  'UI を書き始める前に list_components で部品の一覧を見て、画面に合う部品を選び、get_context で選んだ部品の導入タグ・API・作例・禁止事項を取ってから実装する。',
  'MCP ポータル経由では Tool 名に接頭辞が付く（例: mono_kit_list_components）。',
  `同じ手順は Skill ${SKILL_URI} にもある。`,
].join('\n');

class RpcError extends Error {
  readonly code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

const text = new TextDecoder();

async function sha256(bytes: ArrayBuffer): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return `sha256:${[...hash].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
}

/** The YAML frontmatter of a SKILL.md as JSON. The generated one uses only `key: value` lines. */
export function frontmatter(markdown: string): Record<string, string> {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown);
  if (!m) throw new Error('SKILL.md has no frontmatter');
  const out: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`SKILL.md frontmatter line is not "key: value": ${line}`);
    const v = kv[2].trim();
    out[kv[1]] = /^(['"]).*\1$/.test(v) ? v.slice(1, -1) : v;
  }
  return out;
}

type SkillFile = { uri: string; path: string; bytes: ArrayBuffer; size: number; digest: string };
type Skill = { entry: { uri: string; frontmatter: Record<string, string>; resources: { uri: string; digest: string; size: number }[] }; files: Map<string, SkillFile> };

const mimeType = (path: string) => (path.endsWith('.md') ? 'text/markdown' : path.endsWith('.json') ? 'application/json' : 'text/plain');

export class McpServer {
  #data?: Promise<{ data: KitData; tools: unknown[] }>;
  #skill?: Promise<Skill>;
  readonly load: Load;

  constructor(load: Load) {
    this.load = load;
  }

  async #json<T>(path: string): Promise<T> {
    const bytes = await this.load(path);
    if (!bytes) throw new Error(`${path} is missing from the built site (run npm run build:kit)`);
    return JSON.parse(text.decode(bytes)) as T;
  }

  // The built site only changes with a new deploy (a new isolate), so both are read once.
  data() {
    return (this.#data ??= Promise.all([this.#json<KitData>('cp/mcp/data.json'), this.#json<unknown[]>('cp/mcp/tools.json')]).then(([data, tools]) => ({ data, tools })));
  }

  skill() {
    return (this.#skill ??= (async () => {
      const paths = await this.#json<string[]>('cp/mcp/skill-files.json');
      const files = new Map<string, SkillFile>();
      for (const path of paths) {
        const bytes = await this.load(`cp/${path}`);
        if (!bytes) throw new Error(`cp/${path} is missing from the built site`);
        const uri = `${SKILL_ROOT}/${path}`;
        files.set(uri, { uri, path, bytes, size: bytes.byteLength, digest: await sha256(bytes) });
      }
      const main = files.get(SKILL_URI);
      if (!main) throw new Error('skill-files.json does not list SKILL.md');
      const fm = frontmatter(text.decode(main.bytes));
      if (fm.name !== SKILL_NAME) throw new Error(`SKILL.md name is ${fm.name}, expected ${SKILL_NAME}`);
      const resources = [...files.values()].map(({ uri, digest, size }) => ({ uri, digest, size }));
      return { entry: { uri: SKILL_URI, frontmatter: fm, resources }, files };
    })());
  }

  /** Handles one JSON-RPC message. Returns null for notifications (no reply). */
  async handle(msg: Message): Promise<Reply | null> {
    const isRequest = msg && typeof msg === 'object' && 'id' in msg && msg.id !== undefined;
    if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      // A response or a malformed message. Answer only when it carries an id.
      return isRequest ? { jsonrpc: '2.0', id: msg.id ?? null, error: { code: -32600, message: 'Invalid Request' } } : null;
    }
    if (!isRequest) return null; // notifications/initialized and other notifications
    const id = msg.id as Id;
    try {
      return { jsonrpc: '2.0', id, result: await this.#call(msg.method, msg.params ?? {}) };
    } catch (e) {
      if (e instanceof RpcError) return { jsonrpc: '2.0', id, error: { code: e.code, message: e.message } };
      console.error(e);
      return { jsonrpc: '2.0', id, error: { code: -32603, message: 'Internal error' } };
    }
  }

  async #call(method: string, params: Record<string, unknown>): Promise<unknown> {
    switch (method) {
      case 'initialize': {
        const asked = typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
        return {
          protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false }, resources: { listChanged: false }, extensions: { [SKILLS_EXTENSION]: {} } },
          serverInfo: { name: 'mono-kit', title: 'mono-kit UI部品（Web Components）', version: '0.0.0' },
          instructions: INSTRUCTIONS,
        };
      }
      case 'ping':
        return {};
      case 'tools/list':
        return { tools: (await this.data()).tools };
      case 'tools/call': {
        const { data } = await this.data();
        const args = (params.arguments ?? {}) as Record<string, unknown>;
        if (params.name === 'list_components') {
          const input: ListInput = {};
          for (const k of ['category', 'pattern', 'query'] as const) if (typeof args[k] === 'string') input[k] = args[k] as string;
          return { content: [{ type: 'text', text: listComponents(data, input) }] };
        }
        if (params.name === 'get_context') {
          const components = Array.isArray(args.components) ? args.components.filter((x): x is string => typeof x === 'string') : typeof args.components === 'string' ? [args.components] : [];
          if (!components.length) {
            return { isError: true, content: [{ type: 'text', text: 'components に部品のタグ名か部品名を 1 つ以上渡す（例: ["mk-button", "mk-table"]）。候補は list_components で見る。' }] };
          }
          const input: ContextInput = { components };
          if (typeof args.pattern === 'string') input.pattern = args.pattern;
          return { content: [{ type: 'text', text: getContext(data, input) }] };
        }
        throw new RpcError(-32602, `Unknown tool: ${String(params.name)}`);
      }
      case 'resources/list': {
        const { entry, files } = await this.skill();
        return {
          resources: [...files.values()].map((f) => ({
            uri: f.uri,
            name: f.uri === SKILL_URI ? entry.frontmatter.name : f.path,
            ...(f.uri === SKILL_URI ? { description: entry.frontmatter.description } : {}),
            mimeType: mimeType(f.path),
            size: f.size,
          })),
        };
      }
      case 'resources/templates/list':
        return { resourceTemplates: [] };
      case 'resources/read': {
        const { files } = await this.skill();
        const f = typeof params.uri === 'string' ? files.get(params.uri) : undefined;
        if (!f) throw new RpcError(-32602, `Resource not found: ${String(params.uri)}`);
        return { contents: [{ uri: f.uri, mimeType: mimeType(f.path), text: text.decode(f.bytes) }] };
      }
      case 'skills/list':
        return { resultType: 'complete', skills: [(await this.skill()).entry] };
      case 'skills/get': {
        const { entry } = await this.skill();
        if (params.uri !== entry.uri) throw new RpcError(-32602, `Unknown skill: ${String(params.uri)}`);
        return { resultType: 'complete', skill: entry };
      }
      default:
        throw new RpcError(-32601, `Method not found: ${method}`);
    }
  }
}
