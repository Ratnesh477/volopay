'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Play, Plug, Sparkles, Terminal } from 'lucide-react';

const DEMO_PROMPTS = [
  {
    title: 'Agency Client Onboarding',
    prompt:
      'Use ClientFlow MCP to create and publish a client onboarding portal for "Veloce Mobility" (brand color #0f766e). Include: (1) a Discovery Form with contact name, work email, target launch date, and brand tone select options, (2) a Pre-Kickoff Asset Checklist (Logo SVG, Brand Deck, Staging DNS), and (3) a Scope Sign-Off for a $15,000 sprint.',
  },
  {
    title: 'Podcast Guest Intake',
    prompt:
      'Create a ClientFlow portal for "Founder Stories Podcast" guest onboarding. Include a form for guest bio, headshot URL, LinkedIn, and 3 discussion topics, plus a media release sign-off step.',
  },
  {
    title: 'Review Live Submissions',
    prompt:
      'Call ClientFlow list_submissions and get_portal_analytics. Summarize all new submissions and draft a personalized kickoff email for each client.',
  },
];

export default function McpGuideClient({ mcpApiKey }: { mcpApiKey: string }) {
  const [origin, setOrigin] = useState('https://your-app.vercel.app');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [testOutput, setTestOutput] = useState<string>('');
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const mcpUrl = `${origin}/api/mcp`;

  const desktopConfig = JSON.stringify(
    {
      mcpServers: {
        clientflow: {
          command: 'npx',
          args: ['-y', 'mcp-remote', mcpUrl, '--header', `Authorization:Bearer ${mcpApiKey}`],
        },
      },
    },
    null,
    2
  );

  function copyText(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function runMcpTest(method: 'tools/list' | 'list_portals') {
    setTesting(true);
    setTestOutput('');
    try {
      const rpcBody =
        method === 'tools/list'
          ? { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }
          : {
              jsonrpc: '2.0',
              id: 2,
              method: 'tools/call',
              params: { name: 'list_portals', arguments: {} },
            };

      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
          Authorization: `Bearer ${mcpApiKey}`,
        },
        body: JSON.stringify(rpcBody),
      });
      const text = await res.text();
      setTestOutput(text);
    } catch (err) {
      setTestOutput(String(err));
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Connect Claude via MCP</h1>
        <p className="mt-1 text-sm text-slate-600">
          ClientFlow has zero AI inside. Connect your Claude Web or Claude Desktop account to this
          MCP server so Claude can create portals and read live submissions.
        </p>
      </div>

      {/* Endpoint & Key */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Plug className="h-4 w-4 text-indigo-600" />
            Remote MCP Server URL (Streamable HTTP)
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs font-mono text-slate-800 break-all">
              {mcpUrl}
            </code>
            <button
              onClick={() => copyText('url', mcpUrl)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              {copiedKey === 'url' ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-slate-500">
            In <strong>Claude.ai &rarr; Settings &rarr; Connectors &rarr; Add Custom Connector</strong>,
            paste this URL.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Workspace MCP API Key (Optional Bearer)
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs font-mono text-slate-800 break-all">
              {mcpApiKey}
            </code>
            <button
              onClick={() => copyText('key', mcpApiKey)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              {copiedKey === 'key' ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Pass as <code className="font-mono">Authorization: Bearer {mcpApiKey}</code> or{' '}
            <code className="font-mono">?key=...</code>
          </p>
        </div>
      </div>

      {/* Claude Desktop Config */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Terminal className="h-4 w-4 text-slate-700" />
            Claude Desktop Config (claude_desktop_config.json)
          </div>
          <button
            onClick={() => copyText('desktop', desktopConfig)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copiedKey === 'desktop' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy JSON
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs font-mono text-slate-100">
          {desktopConfig}
        </pre>
      </div>

      {/* Demo Prompts */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Ready-to-Paste Claude Prompts</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {DEMO_PROMPTS.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.prompt}</p>
              </div>
              <button
                onClick={() => copyText(`prompt_${idx}`, item.prompt)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedKey === `prompt_${idx}` ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied Prompt
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Prompt
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Live MCP Protocol Tester */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Live MCP Protocol Tester</h2>
            <p className="text-xs text-slate-500">
              Send real JSON-RPC requests to <code className="font-mono">/api/mcp</code> right now.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => runMcpTest('tools/list')}
              disabled={testing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              Test tools/list
            </button>
            <button
              onClick={() => runMcpTest('list_portals')}
              disabled={testing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              Call list_portals
            </button>
          </div>
        </div>

        {testOutput && (
          <pre className="max-h-72 overflow-auto rounded-xl bg-slate-900 p-4 text-xs font-mono text-emerald-300">
            {testOutput}
          </pre>
        )}
      </div>
    </div>
  );
}
