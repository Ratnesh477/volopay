'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSignature,
  Inbox,
  Mail,
  Save,
} from 'lucide-react';
import type { PortalSubmission, SubmissionStatus } from '@/lib/types';

const STATUS_BADGE: Record<SubmissionStatus, string> = {
  new: 'bg-sky-50 text-sky-700 border-sky-200',
  in_review: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  needs_changes: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function SubmissionsClient({
  initialSubmissions,
}: {
  initialSubmissions: PortalSubmission[];
}) {
  const [submissions, setSubmissions] = useState<PortalSubmission[]>(initialSubmissions);
  const [filter, setFilter] = useState<'all' | SubmissionStatus>('all');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  async function updateSubmissionStatus(id: string, status: SubmissionStatus) {
    setSavingId(id);
    try {
      const res = await fetch('/api/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status,
          reviewerNote: notes[id] ?? submissions.find((s) => s.id === id)?.reviewerNote,
        }),
      });
      if (res.ok) {
        const { submission } = await res.json();
        setSubmissions((prev) => prev.map((s) => (s.id === id ? submission : s)));
      }
    } finally {
      setSavingId(null);
    }
  }

  const filtered =
    filter === 'all' ? submissions : submissions.filter((s) => s.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Client Submissions Inbox</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review client responses, verify digital signatures, and export to CSV. Claude can also
            query these via MCP.
          </p>
        </div>
        <a
          href="/api/submissions?format=csv"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <Download className="h-4 w-4 text-indigo-600" />
          Export CSV
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 w-fit">
        {(['all', 'new', 'in_review', 'approved', 'needs_changes'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
              filter === tab ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Inbox className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">No submissions in this view</h3>
          <p className="mt-1 text-xs text-slate-500">
            Share a published portal link with a client to collect live responses.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => (
            <div
              key={sub.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">{sub.clientName}</h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[sub.status]
                      }`}
                    >
                      {sub.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {sub.clientEmail}
                    </span>
                    <span>•</span>
                    <span>{sub.portalTitle}</span>
                    <span>•</span>
                    <code className="font-mono">{sub.id}</code>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['in_review', 'approved', 'needs_changes'] as SubmissionStatus[]).map((st) => (
                    <button
                      key={st}
                      disabled={savingId === sub.id}
                      onClick={() => updateSubmissionStatus(sub.id, st)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize border transition ${
                        sub.status === st
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Answers */}
              <div className="grid gap-3 sm:grid-cols-2">
                {Object.entries(sub.answers).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 p-3 text-xs">
                    <div className="font-mono text-[11px] text-slate-400">{k}</div>
                    <div className="mt-1 font-medium text-slate-800 whitespace-pre-wrap">
                      {String(v)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {sub.completedChecklistIds.length} checklist items confirmed
                </span>
                {sub.signatureName && (
                  <span className="inline-flex items-center gap-1.5">
                    <FileSignature className="h-4 w-4 text-indigo-600" />
                    Signed by <strong className="italic">{sub.signatureName}</strong>
                  </span>
                )}
              </div>

              {/* Reviewer Note */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add internal reviewer note..."
                  value={notes[sub.id] ?? sub.reviewerNote ?? ''}
                  onChange={(e) => setNotes({ ...notes, [sub.id]: e.target.value })}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingId === sub.id}
                  onClick={() => updateSubmissionStatus(sub.id, sub.status)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
