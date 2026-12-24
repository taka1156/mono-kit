// The Worker in front of the built site (dist-site/, Workers Assets; made by scripts/build-site.mjs).
// Static files, including the distribution under /cp/, are served by Assets with the headers in
// dist-site/_headers; this app only answers /mcp (wrangler.jsonc: assets.run_worker_first).
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { McpServer, type Reply } from './mcp.ts';

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

let server: McpServer | undefined;
const mcp = (env: Env) =>
  (server ??= new McpServer(async (path) => {
    const res = await env.ASSETS.fetch(new Request(`https://assets.invalid/${path}`));
    return res.ok ? res.arrayBuffer() : null;
  }));

const app = new Hono<{ Bindings: Env }>();

app.use(
  '/mcp',
  cors({
    origin: '*',
    allowMethods: ['POST', 'GET', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Accept', 'Mcp-Protocol-Version', 'Mcp-Session-Id', 'Last-Event-ID'],
    exposeHeaders: ['Mcp-Session-Id'],
  }),
);
app.use('/mcp', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-store');
});

// Stateless: no session, no server-to-client stream.
app.on(['GET', 'DELETE'], '/mcp', (c) => c.body(null, 405, { Allow: 'POST' }));

app.post('/mcp', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
  }
  const s = mcp(c.env);
  if (Array.isArray(body)) {
    const replies = (await Promise.all(body.map((m) => s.handle(m)))).filter((r): r is Reply => r !== null);
    return replies.length ? c.json(replies) : c.body(null, 202);
  }
  const reply = await s.handle(body as Parameters<McpServer['handle']>[0]);
  return reply ? c.json(reply) : c.body(null, 202);
});

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
