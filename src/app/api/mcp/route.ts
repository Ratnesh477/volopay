import crypto from 'crypto';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createClientFlowMcpServer } from '@/lib/mcp-server';
import { getWorkspaceSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, x-api-key, mcp-session-id, mcp-protocol-version, last-event-id',
  'Access-Control-Expose-Headers': 'mcp-session-id',
};

interface McpSessionEntry {
  server: ReturnType<typeof createClientFlowMcpServer>;
  transport: WebStandardStreamableHTTPServerTransport;
  lastUsed: number;
}

const globalForMcp = globalThis as unknown as {
  __clientflowMcpSessions?: Map<string, McpSessionEntry>;
};

function getSessionMap(): Map<string, McpSessionEntry> {
  if (!globalForMcp.__clientflowMcpSessions) {
    globalForMcp.__clientflowMcpSessions = new Map();
  }
  return globalForMcp.__clientflowMcpSessions;
}

function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  Object.entries(CORS_HEADERS).forEach(([k, v]) => headers.set(k, v));
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

function getBaseUrl(req: Request): string {
  const url = new URL(req.url);
  const proto = req.headers.get('x-forwarded-proto') || url.protocol.replace(':', '');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host;
  return `${proto}://${host}`;
}

async function checkMcpAuth(req: Request): Promise<{ ok: boolean; reason?: string }> {
  const settings = await getWorkspaceSettings();
  const url = new URL(req.url);
  const authHeader = req.headers.get('authorization');
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const headerKey = req.headers.get('x-api-key')?.trim();
  const queryKey = url.searchParams.get('key')?.trim();
  const provided = bearer || headerKey || queryKey;

  if (provided && provided !== settings.mcpApiKey) {
    return { ok: false, reason: 'Invalid MCP API key.' };
  }

  if (process.env.MCP_REQUIRE_AUTH === 'true' && !provided) {
    return {
      ok: false,
      reason: 'Missing MCP API key. Pass Authorization: Bearer <key> or ?key=<key>.',
    };
  }

  return { ok: true };
}

function normalizePostRequest(req: Request, rawBody: string): Request {
  const headers = new Headers(req.headers);
  const accept = headers.get('accept') || '';
  if (!accept.includes('application/json') || !accept.includes('text/event-stream')) {
    headers.set('accept', 'application/json, text/event-stream');
  }
  if (!headers.get('content-type')?.includes('application/json')) {
    headers.set('content-type', 'application/json');
  }
  return new Request(req.url, {
    method: 'POST',
    headers,
    body: rawBody,
  });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(req: Request) {
  const auth = await checkMcpAuth(req);
  if (!auth.ok) {
    return withCors(
      Response.json(
        { jsonrpc: '2.0', error: { code: -32001, message: auth.reason }, id: null },
        { status: 401 }
      )
    );
  }

  const accept = req.headers.get('accept') || '';
  if (!accept.includes('text/event-stream')) {
    const baseUrl = getBaseUrl(req);
    return withCors(
      Response.json({
        name: 'ClientFlow MCP Server',
        version: '1.0.0',
        transport: 'Streamable HTTP',
        endpoint: `${baseUrl}/api/mcp`,
        aiInsideApp: false,
        tools: [
          'create_portal',
          'list_portals',
          'get_portal',
          'update_portal',
          'add_portal_step',
          'list_submissions',
          'update_submission_status',
          'get_portal_analytics',
        ],
      })
    );
  }

  const sessionId = req.headers.get('mcp-session-id');
  const sessions = getSessionMap();
  if (sessionId && sessions.has(sessionId)) {
    const entry = sessions.get(sessionId)!;
    entry.lastUsed = Date.now();
    const res = await entry.transport.handleRequest(req);
    return withCors(res);
  }

  // Stateless SSE keep-alive stream if a client opens GET without a session ID
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(': connected\n\n'));
      timer = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          if (timer) clearInterval(timer);
        }
      }, 15000);
    },
    cancel() {
      if (timer) clearInterval(timer);
    },
  });

  return withCors(
    new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  );
}

export async function POST(req: Request) {
  const auth = await checkMcpAuth(req);
  if (!auth.ok) {
    return withCors(
      Response.json(
        { jsonrpc: '2.0', error: { code: -32001, message: auth.reason }, id: null },
        { status: 401 }
      )
    );
  }

  const rawBody = await req.text();
  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return withCors(
      Response.json(
        { jsonrpc: '2.0', error: { code: -32700, message: 'Parse error: Invalid JSON' }, id: null },
        { status: 400 }
      )
    );
  }

  const normalizedReq = normalizePostRequest(req, rawBody);
  const baseUrl = getBaseUrl(req);
  const sessions = getSessionMap();
  const sessionId = req.headers.get('mcp-session-id');

  // 1. Existing stateful session
  if (sessionId && sessions.has(sessionId)) {
    const entry = sessions.get(sessionId)!;
    entry.lastUsed = Date.now();
    const res = await entry.transport.handleRequest(normalizedReq, { parsedBody });
    return withCors(res);
  }

  // 2. New initialize request -> create stateful session
  const isInitialize =
    !Array.isArray(parsedBody) &&
    typeof parsedBody === 'object' &&
    parsedBody !== null &&
    (parsedBody as { method?: string }).method === 'initialize';

  if (isInitialize) {
    const server = createClientFlowMcpServer(baseUrl);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: () => crypto.randomUUID(),
      enableJsonResponse: true,
      onsessioninitialized: (newSessionId) => {
        sessions.set(newSessionId, { server, transport, lastUsed: Date.now() });
      },
      onsessionclosed: (closedSessionId) => {
        sessions.delete(closedSessionId);
      },
    });

    await server.connect(transport);
    const res = await transport.handleRequest(normalizedReq, { parsedBody });
    return withCors(res);
  }

  // 3. Stateless one-shot fallback (for direct JSON-RPC calls without initialize/session)
  const server = createClientFlowMcpServer(baseUrl);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);
  try {
    const res = await transport.handleRequest(normalizedReq, { parsedBody });
    return withCors(res);
  } finally {
    await transport.close();
    await server.close();
  }
}

export async function DELETE(req: Request) {
  const auth = await checkMcpAuth(req);
  if (!auth.ok) {
    return withCors(
      Response.json(
        { jsonrpc: '2.0', error: { code: -32001, message: auth.reason }, id: null },
        { status: 401 }
      )
    );
  }

  const sessionId = req.headers.get('mcp-session-id');
  const sessions = getSessionMap();
  if (sessionId && sessions.has(sessionId)) {
    const entry = sessions.get(sessionId)!;
    const res = await entry.transport.handleRequest(req);
    sessions.delete(sessionId);
    await entry.transport.close();
    await entry.server.close();
    return withCors(res);
  }

  return withCors(new Response(null, { status: 204 }));
}
