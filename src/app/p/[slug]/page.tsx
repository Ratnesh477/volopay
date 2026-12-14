'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileSignature,
  Layers,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import type { Portal, PortalSubmission } from '@/lib/types';

export default function PublicPortalPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = params.slug;
  const isPreview = searchParams.get('preview') === '1';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [lockedMeta, setLockedMeta] = useState<{
    title: string;
    clientName: string;
    brandColor: string;
  } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [verifiedPasscode, setVerifiedPasscode] = useState('');

  const [portal, setPortal] = useState<Omit<Portal, 'passcode' | 'webhookUrl'> | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [signatureName, setSignatureName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState('');
  const [receipt, setReceipt] = useState<PortalSubmission | null>(null);

  async function fetchPortal(code = '') {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (isPreview) qs.set('preview', '1');
      if (code) qs.set('passcode', code);

      const res = await fetch(`/api/public/portals/${slug}?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Portal unavailable.');
        setLoading(false);
        return;
      }

      if (data.locked) {
        setLocked(true);
        setLockedMeta({
          title: data.title,
          clientName: data.clientName,
          brandColor: data.brandColor,
        });
        if (code) {
          setStepError('Incorrect passcode. Please try again.');
        }
      } else {
        setLocked(false);
        setVerifiedPasscode(code);
        setPortal(data.portal);
      }
    } catch {
      setError('Unable to load portal.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPortal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  function validateCurrentStep(): boolean {
    if (!portal) return true;
    const step = portal.steps[stepIdx];
    setStepError('');

    if (step.kind === 'form') {
      for (const fld of step.fields || []) {
        if (fld.required) {
          const val = answers[fld.id];
          if (fld.type === 'checkbox' ? val !== true : !String(val || '').trim()) {
            setStepError(`Please complete "${fld.label}".`);
            return false;
          }
        }
      }
    }

    if (step.kind === 'checklist') {
      for (const item of step.checklist || []) {
        if (item.required && !checkedIds.includes(item.id)) {
          setStepError(`Please confirm required item: "${item.title}".`);
          return false;
        }
      }
    }

    return true;
  }

  function handleNext() {
    if (!portal) return;
    if (!validateCurrentStep()) return;
    setStepIdx((prev) => Math.min(prev + 1, portal.steps.length - 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!portal) return;
    if (!validateCurrentStep()) return;

    const finalName = clientName.trim() || signatureName.trim();
    const finalEmail = clientEmail.trim();
    if (!finalName || !finalEmail) {
      setStepError('Please enter your Full Name and Work Email to complete submission.');
      return;
    }

    const currentStep = portal.steps[stepIdx];
    if (currentStep.kind === 'signoff' && !signatureName.trim()) {
      setStepError('Please type your full name as your digital signature.');
      return;
    }

    setSubmitting(true);
    setStepError('');
    try {
      const res = await fetch(`/api/public/portals/${portal.slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passcode: verifiedPasscode || undefined,
          clientName: finalName,
          clientEmail: finalEmail,
          answers,
          completedChecklistIds: checkedIds,
          signatureName: signatureName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStepError(data.error || 'Submission failed.');
      } else {
        setReceipt(data.submission);
      }
    } catch {
      setStepError('Network error while submitting.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading client portal...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
          <h1 className="text-lg font-bold text-slate-900">Portal Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white"
          >
            Back to ClientFlow
          </Link>
        </div>
      </div>
    );
  }

  if (locked && lockedMeta) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 bg-hero-glow px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div
            className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
            style={{ backgroundColor: lockedMeta.brandColor }}
          >
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{lockedMeta.title}</h1>
          <p className="mt-1 text-sm text-slate-600">
            This portal for <span className="font-semibold">{lockedMeta.clientName}</span> is
            passcode-protected.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchPortal(passcodeInput);
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="password"
              required
              placeholder="Enter portal passcode"
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {stepError && <p className="text-xs font-medium text-rose-600">{stepError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
              style={{ backgroundColor: lockedMeta.brandColor }}
            >
              Unlock Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!portal) return null;

  if (receipt) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 bg-hero-glow px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-950">Onboarding Submitted!</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Thank you, <span className="font-semibold text-slate-900">{receipt.clientName}</span>.
            Your responses for <span className="font-semibold">{portal.title}</span> have been
            securely recorded.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left text-xs space-y-2.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Reference ID</span>
              <code className="font-mono font-semibold text-slate-800">{receipt.id}</code>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Submitted Email</span>
              <span className="font-medium text-slate-800">{receipt.clientEmail}</span>
            </div>
            {receipt.signatureName && (
              <div className="flex justify-between">
                <span className="text-slate-500">Signed By</span>
                <span className="font-semibold italic text-slate-900">{receipt.signatureName}</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/studio/submissions"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              View in Studio Inbox
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              ClientFlow Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStep = portal.steps[stepIdx];
  const isLastStep = stepIdx === portal.steps.length - 1;
  const progressPct = Math.round(((stepIdx + 1) / portal.steps.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Branded Top Banner */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-20">
        <div className="h-1.5 w-full" style={{ backgroundColor: portal.brandColor }} />
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold text-sm shadow-sm"
              style={{ backgroundColor: portal.brandColor }}
            >
              {portal.clientName.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <div className="text-sm font-bold text-slate-950">{portal.title}</div>
              <div className="text-xs text-slate-500">
                Prepared for <span className="font-medium text-slate-700">{portal.clientName}</span> •{' '}
                {portal.category}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isPreview && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                Draft Preview
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Step {stepIdx + 1} of {portal.steps.length}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 sm:px-6 py-8 space-y-6">
        {/* Welcome & Progress Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm text-slate-700 leading-relaxed">{portal.welcomeMessage}</p>

          {/* Progress Bar */}
          <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: portal.brandColor }}
            />
          </div>

          {/* Stepper Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {portal.steps.map((s, idx) => {
              const active = idx === stepIdx;
              const done = idx < stepIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => idx <= stepIdx && setStepIdx(idx)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'text-white shadow-sm'
                      : done
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                  style={active ? { backgroundColor: portal.brandColor } : undefined}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : <span>{idx + 1}.</span>}
                  {s.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-950">{currentStep.title}</h2>
            {currentStep.description && (
              <p className="mt-1 text-sm text-slate-600">{currentStep.description}</p>
            )}
          </div>

          {/* Form Step */}
          {currentStep.kind === 'form' && (
            <div className="space-y-4">
              {(currentStep.fields || []).map((field) => (
                <div key={field.id}>
                  {field.type !== 'checkbox' && (
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {field.label}
                      {field.required && <span className="text-rose-500 ml-1">*</span>}
                    </label>
                  )}

                  {field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      placeholder={field.placeholder}
                      value={String(answers[field.id] || '')}
                      onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      value={String(answers[field.id] || '')}
                      onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    >
                      <option value="">Select an option...</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3.5 text-sm text-slate-800 cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={Boolean(answers[field.id])}
                        onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span>
                        {field.label}
                        {field.required && <span className="text-rose-500 ml-1">*</span>}
                      </span>
                    </label>
                  ) : (
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={String(answers[field.id] || '')}
                      onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Checklist Step */}
          {currentStep.kind === 'checklist' && (
            <div className="space-y-3">
              {(currentStep.checklist || []).map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/60 shadow-2xs'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCheckedIds([...checkedIds, item.id]);
                        } else {
                          setCheckedIds(checkedIds.filter((x) => x !== item.id));
                        }
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {item.title}
                        {item.required && <span className="text-rose-500 ml-1">*</span>}
                      </div>
                      {item.description && (
                        <div className="mt-0.5 text-xs text-slate-600">{item.description}</div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {/* Sign-Off Step */}
          {currentStep.kind === 'signoff' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 leading-relaxed">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  <FileSignature className="h-4 w-4 text-indigo-600" />
                  Attestation &amp; Scope Agreement
                </div>
                {currentStep.signoffStatement}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Digital Signature (Type Full Name) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-xl italic font-serif text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>
          )}

          {/* On Last Step: Ensure Name & Email attribution */}
          {isLastStep && (
            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Submission Attribution
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Work Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@company.com"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {stepError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {stepError}
            </div>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStepIdx((prev) => Math.max(prev - 1, 0))}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            {!isLastStep ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:brightness-105"
                style={{ backgroundColor: portal.brandColor }}
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || isPreview}
                className="inline-flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:brightness-105 disabled:opacity-50"
                style={{ backgroundColor: portal.brandColor }}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isPreview
                  ? 'Preview Mode (Publish to Submit)'
                  : submitting
                    ? 'Submitting...'
                    : 'Complete & Submit'}
              </button>
            )}
          </div>
        </form>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Layers className="h-3.5 w-3.5" />
          Powered by ClientFlow MCP
        </div>
      </main>
    </div>
  );
}
