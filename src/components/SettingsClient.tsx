'use client';

import { useState } from 'react';
import { Check, RefreshCw, Save, Send, Webhook } from 'lucide-react';
import type { WebhookDelivery, WorkspaceSettings } from '@/lib/types';

export default function SettingsClient({
  initialSettings,
  initialWebhooks,
}: {
  initialSettings: WorkspaceSettings;
  initialWebhooks: WebhookDelivery[];
}) {
  const [settings, setSettings] = useState<WorkspaceSettings>(initialSettings);
  const [webhooks, setWebhooks] = useState<WebhookDelivery[]>(initialWebhooks);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [webhookMsg, setWebhookMsg] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceName: settings.workspaceName,
          defaultWebhookUrl: settings.defaultWebhookUrl,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRegenerateKey() {
    if (!confirm('Regenerate MCP API key? Existing Claude connections using the old key will need updating.')) {
      return;
    }
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'regenerate_key' }),
    });
    if (res.ok) {
      const { mcpApiKey } = await res.json();
      setSettings((prev) => ({ ...prev, mcpApiKey }));
    }
  }

  async function handleTestWebhook() {
    if (!settings.defaultWebhookUrl?.trim()) {
      setWebhookMsg('Enter a webhook URL first.');
      return;
    }
    setTestingWebhook(true);
    setWebhookMsg('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test_webhook',
          url: settings.defaultWebhookUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWebhookMsg(data.error || 'Webhook test failed.');
      } else {
        setWebhooks((prev) => [data.delivery, ...prev]);
        setWebhookMsg(
          data.delivery.ok
            ? `Delivered (HTTP ${data.delivery.statusCode})`
            : 'Attempted delivery (remote endpoint unreachable or non-2xx).'
        );
      }
    } finally {
      setTestingWebhook(false);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Workspace Settings &amp; Webhooks</h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure workspace branding, rotate your MCP API key, and test submission webhooks.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Workspace Name
          </label>
          <input
            type="text"
            value={settings.workspaceName}
            onChange={(e) => setSettings({ ...settings, workspaceName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Default Webhook URL (fires on portal.submitted)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              placeholder="https://webhook.site/..."
              value={settings.defaultWebhookUrl || ''}
              onChange={(e) => setSettings({ ...settings, defaultWebhookUrl: e.target.value })}
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
            />
            <button
              type="button"
              onClick={handleTestWebhook}
              disabled={testingWebhook}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Send className="h-3.5 w-3.5" />
              {testingWebhook ? 'Sending...' : 'Test Webhook'}
            </button>
          </div>
          {webhookMsg && <p className="mt-1.5 text-xs font-medium text-indigo-700">{webhookMsg}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">MCP API Key</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <code className="flex-1 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-mono text-slate-800">
              {settings.mcpApiKey}
            </code>
            <button
              type="button"
              onClick={handleRegenerateKey}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Rotate Key
            </button>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Settings Saved
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save Settings'}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Webhook Delivery Log */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Webhook className="h-4 w-4 text-indigo-600" />
          Recent Webhook Deliveries
        </div>
        {webhooks.length === 0 ? (
          <p className="text-xs text-slate-500">No webhook deliveries recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {webhooks.map((wh) => (
              <div
                key={wh.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{wh.event}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      wh.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {wh.statusCode ? `HTTP ${wh.statusCode}` : 'Failed'}
                  </span>
                </div>
                <div className="font-mono text-slate-500 break-all">{wh.url}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
