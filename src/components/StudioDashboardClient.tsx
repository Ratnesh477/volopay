'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck2,
  Layers,
  Lock,
  Plug,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { ActivityEvent, Portal, PortalStatus } from '@/lib/types';

interface EnrichedPortal extends Portal {
  submissionCount: number;
}

interface Analytics {
  totalPortals: number;
  publishedPortals: number;
  totalViews: number;
  totalSubmissions: number;
  conversionRate: number;
  claudeCreatedCount: number;
}

export default function StudioDashboardClient({
  initialPortals,
  initialAnalytics,
  initialActivities,
}: {
  initialPortals: EnrichedPortal[];
  initialAnalytics: Analytics;
  initialActivities: ActivityEvent[];
}) {
  const router = useRouter();
  const [portals, setPortals] = useState<EnrichedPortal[]>(initialPortals);
  const [analytics, setAnalytics] = useState<Analytics>(initialAnalytics);
  const [activities, setActivities] = useState<ActivityEvent[]>(initialActivities);
  const [statusFilter, setStatusFilter] = useState<'all' | PortalStatus>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newClient, setNewClient] = useState('');
  const [newCategory, setNewCategory] = useState('Agency Onboarding');
  const [creating, setCreating] = useState(false);

  async function refreshData() {
    const res = await fetch('/api/portals');
    if (res.ok) {
      const data = await res.json();
      setPortals(data.portals);
      setAnalytics(data.analytics);
      setActivities(data.activities);
    }
  }

  async function handleCreatePortal(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newClient.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/portals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          clientName: newClient.trim(),
          category: newCategory,
          status: 'draft',
          steps: [
            {
              id: 'step_discovery',
              title: 'Discovery & Contacts',
              description: 'Basic contact and project kick-off details.',
              kind: 'form',
              fields: [
                {
                  id: 'fld_contact',
                  label: 'Primary Contact Name',
                  type: 'text',
                  placeholder: 'Full name',
                  required: true,
                },
                {
                  id: 'fld_email',
                  label: 'Work Email',
                  type: 'email',
                  placeholder: 'name@company.com',
                  required: true,
                },
                {
                  id: 'fld_notes',
                  label: 'Project Goals & Timeline',
                  type: 'textarea',
                  placeholder: 'Share key milestones or deliverables...',
                  required: true,
                },
              ],
            },
            {
              id: 'step_checklist',
              title: 'Kickoff Checklist',
              kind: 'checklist',
              checklist: [
                {
                  id: 'chk_assets',
                  title: 'Shared Brand / Reference Assets',
                  required: true,
                },
              ],
            },
            {
              id: 'step_signoff',
              title: 'Scope Sign-Off',
              kind: 'signoff',
              signoffStatement: 'I confirm the kickoff details above and approve the project scope.',
            },
          ],
        }),
      });
      if (res.ok) {
        const { portal } = await res.json();
        setShowCreate(false);
        setNewTitle('');
        setNewClient('');
        router.push(`/studio/portals/${portal.id}`);
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(portal: EnrichedPortal) {
    const nextStatus: PortalStatus = portal.status === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/portals/${portal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshData();
    }
  }

  async function handleDuplicate(portalId: string) {
    const res = await fetch(`/api/portals/${portalId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'duplicate' }),
    });
    if (res.ok) {
      await refreshData();
    }
  }

  async function handleDelete(portalId: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/portals/${portalId}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshData();
    }
  }

  function copyPublicUrl(portal: EnrichedPortal) {
    const url = `${window.location.origin}/p/${portal.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(portal.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const filtered = portals.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Onboarding Portals</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create portals via Claude MCP or build them visually here. Edit any step and publish live.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/studio/mcp"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Plug className="h-4 w-4 text-indigo-600" />
            Connect Claude
          </Link>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            <Plus className="h-4 w-4" />
            New Portal
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Published Portals',
            value: `${analytics.publishedPortals} / ${analytics.totalPortals}`,
            sub: `${analytics.claudeCreatedCount} created via Claude MCP`,
            icon: Layers,
            color: 'text-indigo-600 bg-indigo-50',
          },
          {
            label: 'Total Client Views',
            value: analytics.totalViews,
            sub: 'Live public portal visits',
            icon: Eye,
            color: 'text-sky-600 bg-sky-50',
          },
          {
            label: 'Client Submissions',
            value: analytics.totalSubmissions,
            sub: 'Completed intake & sign-offs',
            icon: FileCheck2,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Completion Rate',
            value: `${analytics.conversionRate}%`,
            sub: 'Views to signed submission',
            icon: TrendingUp,
            color: 'text-amber-600 bg-amber-50',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {kpi.label}
              </span>
              <span className={`rounded-lg p-2 ${kpi.color}`}>
                <kpi.icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">{kpi.value}</div>
            <div className="mt-1 text-xs text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Portals List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
              {(['all', 'published', 'draft', 'archived'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    statusFilter === tab
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search portals..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Layers className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900">No portals match</h3>
              <p className="mt-1 text-xs text-slate-500">
                Create a new portal or ask Claude to generate one via MCP.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((portal) => (
                <div
                  key={portal.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: portal.brandColor }}
                        />
                        <Link
                          href={`/studio/portals/${portal.id}`}
                          className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition"
                        >
                          {portal.title}
                        </Link>
                        {portal.createdBy === 'claude_mcp' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 border border-indigo-100">
                            <Sparkles className="h-3 w-3" />
                            Claude MCP
                          </span>
                        )}
                        {portal.passcode && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 border border-amber-100">
                            <Lock className="h-3 w-3" />
                            PIN Protected
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        Client: <span className="font-medium text-slate-700">{portal.clientName}</span> •{' '}
                        {portal.steps.length} steps • {portal.views} views •{' '}
                        <span className="font-medium text-emerald-700">
                          {portal.submissionCount} submissions
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleStatus(portal)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize transition ${
                        portal.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {portal.status}
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <code className="text-xs text-slate-500 font-mono">/p/{portal.slug}</code>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/studio/portals/${portal.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <Link
                        href={`/p/${portal.slug}${portal.status !== 'published' ? '?preview=1' : ''}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Live
                      </Link>
                      <button
                        onClick={() => copyPublicUrl(portal)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
                      >
                        {copiedId === portal.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Link
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDuplicate(portal.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={() => handleDelete(portal.id, portal.title)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                        title="Delete portal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Activity Feed */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Activity className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Live Workspace Activity</h2>
            </div>
            <div className="mt-4 space-y-4">
              {activities.slice(0, 8).map((act) => (
                <div key={act.id} className="flex gap-3 text-xs">
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      act.actor === 'claude_mcp'
                        ? 'bg-indigo-500'
                        : act.actor === 'client'
                          ? 'bg-emerald-500'
                          : 'bg-slate-400'
                    }`}
                  />
                  <div>
                    <div className="font-semibold text-slate-800">{act.action}</div>
                    <div className="text-slate-600">{act.targetTitle}</div>
                    <div className="mt-0.5 text-slate-400">{act.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Create Portal Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Create New Onboarding Portal</h2>
            <p className="mt-1 text-xs text-slate-500">
              Start with a 3-step template and customize every field in the Visual Editor.
            </p>
            <form onSubmit={handleCreatePortal} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Portal Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stark Industries — Q1 Security Audit"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client / Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stark Industries"
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option>Agency Onboarding</option>
                  <option>Vendor &amp; KYC</option>
                  <option>Consulting &amp; Coaching</option>
                  <option>Employee &amp; HR</option>
                  <option>Client Intake</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create & Open Editor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
