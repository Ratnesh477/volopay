'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckSquare,
  ExternalLink,
  FileSignature,
  FileText,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  ChecklistItem,
  FieldType,
  Portal,
  PortalField,
  PortalStatus,
  PortalStep,
  StepKind,
} from '@/lib/types';

const COLOR_SWATCHES = ['#4f46e5', '#0f766e', '#0284c7', '#b45309', '#be123c', '#1e293b'];

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'text', label: 'Short Text' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'url', label: 'URL / Link' },
  { value: 'select', label: 'Dropdown Select' },
  { value: 'date', label: 'Date' },
  { value: 'number', label: 'Number' },
  { value: 'checkbox', label: 'Checkbox' },
];

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function PortalEditorClient({ initialPortal }: { initialPortal: Portal }) {
  const [portal, setPortal] = useState<Portal>(initialPortal);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(overrideStatus?: PortalStatus) {
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: portal.title,
        clientName: portal.clientName,
        category: portal.category,
        slug: portal.slug,
        welcomeMessage: portal.welcomeMessage,
        brandColor: portal.brandColor,
        status: overrideStatus || portal.status,
        passcode: portal.passcode || undefined,
        webhookUrl: portal.webhookUrl || undefined,
        steps: portal.steps,
      };
      const res = await fetch(`/api/portals/${portal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save changes.');
      } else {
        setPortal(data.portal);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
      }
    } catch {
      setError('Network error while saving.');
    } finally {
      setSaving(false);
    }
  }

  function addStep(kind: StepKind) {
    const newStep: PortalStep =
      kind === 'form'
        ? {
            id: uid('step'),
            title: 'New Form Step',
            description: 'Collect structured details from your client.',
            kind: 'form',
            fields: [
              {
                id: uid('fld'),
                label: 'New Question',
                type: 'text',
                placeholder: 'Enter answer...',
                required: true,
              },
            ],
          }
        : kind === 'checklist'
          ? {
              id: uid('step'),
              title: 'Deliverable Checklist',
              description: 'Items the client should confirm before kickoff.',
              kind: 'checklist',
              checklist: [
                {
                  id: uid('chk'),
                  title: 'Confirm kickoff item',
                  required: true,
                },
              ],
            }
          : {
              id: uid('step'),
              title: 'Scope & Terms Sign-Off',
              description: 'Digital attestation and approval.',
              kind: 'signoff',
              signoffStatement:
                'I confirm all details provided above are accurate and approve moving forward.',
            };

    setPortal((prev) => ({ ...prev, steps: [...prev.steps, newStep] }));
  }

  function moveStep(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= portal.steps.length) return;
    const next = [...portal.steps];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setPortal((prev) => ({ ...prev, steps: next }));
  }

  function removeStep(index: number) {
    setPortal((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  }

  function updateStep(index: number, patch: Partial<PortalStep>) {
    setPortal((prev) => ({
      ...prev,
      steps: prev.steps.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  }

  function addField(stepIdx: number) {
    const step = portal.steps[stepIdx];
    const nextFields: PortalField[] = [
      ...(step.fields || []),
      {
        id: uid('fld'),
        label: 'Untitled Field',
        type: 'text',
        placeholder: '',
        required: false,
      },
    ];
    updateStep(stepIdx, { fields: nextFields });
  }

  function updateField(stepIdx: number, fieldIdx: number, patch: Partial<PortalField>) {
    const step = portal.steps[stepIdx];
    const nextFields = (step.fields || []).map((f, i) =>
      i === fieldIdx ? { ...f, ...patch } : f
    );
    updateStep(stepIdx, { fields: nextFields });
  }

  function removeField(stepIdx: number, fieldIdx: number) {
    const step = portal.steps[stepIdx];
    updateStep(stepIdx, {
      fields: (step.fields || []).filter((_, i) => i !== fieldIdx),
    });
  }

  function addChecklistItem(stepIdx: number) {
    const step = portal.steps[stepIdx];
    const nextItems: ChecklistItem[] = [
      ...(step.checklist || []),
      { id: uid('chk'), title: 'New checklist item', required: true },
    ];
    updateStep(stepIdx, { checklist: nextItems });
  }

  function updateChecklistItem(stepIdx: number, itemIdx: number, patch: Partial<ChecklistItem>) {
    const step = portal.steps[stepIdx];
    const nextItems = (step.checklist || []).map((c, i) =>
      i === itemIdx ? { ...c, ...patch } : c
    );
    updateStep(stepIdx, { checklist: nextItems });
  }

  function removeChecklistItem(stepIdx: number, itemIdx: number) {
    const step = portal.steps[stepIdx];
    updateStep(stepIdx, {
      checklist: (step.checklist || []).filter((_, i) => i !== itemIdx),
    });
  }

  return (
    <div className="space-y-6">
      {/* Sticky Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
          <div>
            <h1 className="text-base font-bold text-slate-900">{portal.title}</h1>
            <div className="text-xs text-slate-500">
              Public URL: <code className="font-mono">/p/{portal.slug}</code>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/p/${portal.slug}${portal.status !== 'published' ? '?preview=1' : ''}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {portal.status === 'published' ? 'View Live' : 'Preview Draft'}
          </Link>

          {portal.status !== 'published' && (
            <button
              onClick={() => handleSave('published')}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              Publish Live
            </button>
          )}

          <button
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {savedToast ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Saved!
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Sidebar: Portal Settings */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Portal Settings</h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
              <input
                type="text"
                value={portal.title}
                onChange={(e) => setPortal({ ...portal, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Name
                </label>
                <input
                  type="text"
                  value={portal.clientName}
                  onChange={(e) => setPortal({ ...portal, clientName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={portal.status}
                  onChange={(e) =>
                    setPortal({ ...portal, status: e.target.value as PortalStatus })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">URL Slug</label>
              <input
                type="text"
                value={portal.slug}
                onChange={(e) => setPortal({ ...portal, slug: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Welcome Message
              </label>
              <textarea
                rows={3}
                value={portal.welcomeMessage}
                onChange={(e) => setPortal({ ...portal, welcomeMessage: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Brand Color
              </label>
              <div className="flex items-center gap-2">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPortal({ ...portal, brandColor: c })}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      portal.brandColor === c ? 'border-slate-900 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="color"
                  value={portal.brandColor}
                  onChange={(e) => setPortal({ ...portal, brandColor: e.target.value })}
                  className="h-7 w-9 cursor-pointer rounded border border-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Passcode (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank for open link"
                value={portal.passcode || ''}
                onChange={(e) => setPortal({ ...portal, passcode: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Webhook URL on Submit (Optional)
              </label>
              <input
                type="url"
                placeholder="https://hooks.zapier.com/..."
                value={portal.webhookUrl || ''}
                onChange={(e) => setPortal({ ...portal, webhookUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Main Area: Visual Step Builder */}
        <div className="lg:col-span-8 space-y-5">
          {portal.steps.map((step, sIdx) => (
            <div
              key={step.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                    {sIdx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-600">
                    {step.kind === 'form' && <FileText className="h-3 w-3" />}
                    {step.kind === 'checklist' && <CheckSquare className="h-3 w-3" />}
                    {step.kind === 'signoff' && <FileSignature className="h-3 w-3" />}
                    {step.kind}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveStep(sIdx, -1)}
                    disabled={sIdx === 0}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move step up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(sIdx, 1)}
                    disabled={sIdx === portal.steps.length - 1}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move step down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStep(sIdx)}
                    className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete step"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Step Title
                  </label>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => updateStep(sIdx, { title: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={step.description || ''}
                    placeholder="Optional subtitle..."
                    onChange={(e) => updateStep(sIdx, { description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Form Fields Editor */}
              {step.kind === 'form' && (
                <div className="space-y-3 pt-2">
                  {(step.fields || []).map((field, fIdx) => (
                    <div
                      key={field.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                    >
                      <div className="grid gap-2.5 sm:grid-cols-12 items-center">
                        <div className="sm:col-span-5">
                          <input
                            type="text"
                            value={field.label}
                            placeholder="Field label"
                            onChange={(e) =>
                              updateField(sIdx, fIdx, { label: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <select
                            value={field.type}
                            onChange={(e) =>
                              updateField(sIdx, fIdx, { type: e.target.value as FieldType })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            {FIELD_TYPES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-3 flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                            <input
                              type="checkbox"
                              checked={Boolean(field.required)}
                              onChange={(e) =>
                                updateField(sIdx, fIdx, { required: e.target.checked })
                              }
                            />
                            Required
                          </label>
                        </div>
                        <div className="sm:col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => removeField(sIdx, fIdx)}
                            className="rounded p-1 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={field.placeholder || ''}
                          placeholder="Placeholder text..."
                          onChange={(e) =>
                            updateField(sIdx, fIdx, { placeholder: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                        />
                        {field.type === 'select' && (
                          <input
                            type="text"
                            value={(field.options || []).join(', ')}
                            placeholder="Comma-separated options: Option A, Option B"
                            onChange={(e) =>
                              updateField(sIdx, fIdx, {
                                options: e.target.value
                                  .split(',')
                                  .map((x) => x.trim())
                                  .filter(Boolean),
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addField(sIdx)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Form Field
                  </button>
                </div>
              )}

              {/* Checklist Editor */}
              {step.kind === 'checklist' && (
                <div className="space-y-2.5 pt-2">
                  {(step.checklist || []).map((item, cIdx) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateChecklistItem(sIdx, cIdx, { title: e.target.value })
                        }
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                      />
                      <label className="inline-flex items-center gap-1 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={Boolean(item.required)}
                          onChange={(e) =>
                            updateChecklistItem(sIdx, cIdx, { required: e.target.checked })
                          }
                        />
                        Required
                      </label>
                      <button
                        type="button"
                        onClick={() => removeChecklistItem(sIdx, cIdx)}
                        className="rounded p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addChecklistItem(sIdx)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Checklist Item
                  </button>
                </div>
              )}

              {/* Sign-Off Editor */}
              {step.kind === 'signoff' && (
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Attestation / Scope Sign-Off Statement
                  </label>
                  <textarea
                    rows={3}
                    value={step.signoffStatement || ''}
                    onChange={(e) => updateStep(sIdx, { signoffStatement: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              )}
            </div>
          ))}

          {/* Add Step Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white p-4">
            <span className="text-xs font-semibold text-slate-600 mr-2">Add Step:</span>
            <button
              type="button"
              onClick={() => addStep('form')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileText className="h-3.5 w-3.5 text-indigo-600" />+ Form Step
            </button>
            <button
              type="button"
              onClick={() => addStep('checklist')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />+ Checklist Step
            </button>
            <button
              type="button"
              onClick={() => addStep('signoff')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSignature className="h-3.5 w-3.5 text-amber-600" />+ Sign-Off Step
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
