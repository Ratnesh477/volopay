import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  Globe,
  Layers,
  Lock,
  Plug,
  Sparkles,
  Webhook,
  Zap,
} from 'lucide-react';
import { getAnalyticsSummary, listPortals } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const portals = (await listPortals('published')).slice(0, 2);
  const analytics = await getAnalyticsSummary();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
              <Layers className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight">ClientFlow</span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200/80">
              MCP • 0% AI Inside
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3 text-sm font-medium">
            <Link
              href="/studio/mcp"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <Plug className="h-4 w-4 text-indigo-600" />
              Connect Claude
            </Link>
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-slate-700 hover:bg-slate-100 transition"
            >
              Sign in
            </Link>
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-white shadow-sm hover:bg-slate-800 transition"
            >
              Open Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white bg-hero-glow">
          <div className="bg-grid-slate">
            <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs">
                    <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                    Runs on your customer&apos;s Claude via Model Context Protocol (MCP)
                  </div>

                  <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem] leading-[1.08]">
                    Client onboarding portals{' '}
                    <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">
                      built by Claude
                    </span>
                    , kept live by us.
                  </h1>

                  <p className="max-w-2xl text-lg text-slate-600 leading-relaxed">
                    Paste a messy client brief, proposal, or email into Claude. Claude structures
                    the discovery form, asset checklist, and scope sign-off via MCP — and
                    ClientFlow hosts it live 24/7 with{' '}
                    <span className="font-semibold text-slate-900">zero AI cost</span> on our end.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href="/studio"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:brightness-105 transition"
                    >
                      Launch Studio Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/p/acme-brand-onboarding"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
                    >
                      <Globe className="h-4 w-4 text-indigo-600" />
                      Try Live Client Portal
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      $0 AI inference cost
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Visual Studio Editor
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Digital Sign-Off &amp; Webhooks
                    </span>
                  </div>
                </div>

                {/* Right Card: Interactive Architecture Preview */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 text-slate-100 shadow-2xl shadow-indigo-950/20">
                    <div className="flex items-center justify-between border-b border-slate-800/90 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                        <span className="ml-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          MCP Flow
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        /api/mcp Live
                      </span>
                    </div>

                    <div className="mt-5 space-y-3.5">
                      <div className="rounded-2xl bg-slate-900/90 p-4 border border-slate-800">
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          1. Customer asks their Claude
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300 font-mono leading-relaxed">
                          &ldquo;Create a brand onboarding portal for Acme Corp with discovery
                          questions, asset checklist, and $12.5k scope sign-off.&rdquo;
                        </p>
                      </div>

                      <div className="rounded-2xl bg-indigo-950/50 p-4 border border-indigo-500/30">
                        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                          <Plug className="h-3.5 w-3.5" />
                          2. Claude calls ClientFlow MCP
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Invokes <code className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-indigo-200">create_portal</code>{' '}
                          &rarr; live at{' '}
                          <code className="text-emerald-300">/p/acme-brand-onboarding</code>
                        </p>
                      </div>

                      <div className="rounded-2xl bg-emerald-950/30 p-4 border border-emerald-500/30">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          3. Human edits, client submits 24/7
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          Edit fields in Studio, collect real client answers &amp; signatures, fire
                          webhooks, and query submissions back in Claude.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-800/90 pt-4 text-center">
                      <div className="rounded-xl bg-slate-900/80 py-2.5">
                        <div className="text-lg font-bold text-white">{analytics.publishedPortals}</div>
                        <div className="text-[11px] text-slate-400">Live Portals</div>
                      </div>
                      <div className="rounded-xl bg-slate-900/80 py-2.5">
                        <div className="text-lg font-bold text-white">{analytics.totalViews}</div>
                        <div className="text-[11px] text-slate-400">Client Views</div>
                      </div>
                      <div className="rounded-xl bg-slate-900/80 py-2.5">
                        <div className="text-lg font-bold text-emerald-400">
                          {analytics.totalSubmissions}
                        </div>
                        <div className="text-[11px] text-slate-400">Submissions</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Public Portals Showcase */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Interactive Demo
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">Try Live Client Portals</h2>
              <p className="mt-1 text-sm text-slate-600">
                Open any published portal below as a real client — complete the checklist, sign off,
                and watch it appear in the Studio Inbox.
              </p>
            </div>
            <Link
              href="/studio"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Edit in Studio <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {portals.map((portal) => (
              <div
                key={portal.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs hover:shadow-lg hover:border-slate-300 transition duration-200"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: portal.brandColor }}
                />
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white shadow-2xs"
                    style={{ backgroundColor: portal.brandColor }}
                  >
                    {portal.category}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {portal.steps.length} steps • {portal.views} views
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">{portal.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {portal.welcomeMessage}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {portal.steps.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {s.title}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-100">
                  <Link
                    href={`/p/${portal.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Open Public Portal
                  </Link>
                  <Link
                    href={`/studio/portals/${portal.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Edit in Studio
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Grid */}
        <section className="border-t border-slate-200/80 bg-white py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Why ClientFlow
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Everything Claude can&apos;t do on its own
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Globe,
                  title: 'Persistent Branded URLs',
                  desc: 'Clean /p/client-name links with custom brand colors, welcome notes, and optional passcodes.',
                  bg: 'bg-indigo-50 text-indigo-600',
                },
                {
                  icon: FileSignature,
                  title: 'Forms, Checklists & Sign-Off',
                  desc: 'Multi-step intake flows with 8 field types, deliverable checklists, and timestamped digital sign-off.',
                  bg: 'bg-emerald-50 text-emerald-600',
                },
                {
                  icon: Webhook,
                  title: 'Webhooks & CSV Export',
                  desc: 'Trigger real-time HTTP webhooks on submission and export structured client data to CSV.',
                  bg: 'bg-sky-50 text-sky-600',
                },
                {
                  icon: Lock,
                  title: '98% Gross Margin SaaS',
                  desc: 'Zero LLM tokens billed to you. Customers bring their own Claude subscription via MCP.',
                  bg: 'bg-amber-50 text-amber-600',
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-6 hover:bg-white hover:shadow-md transition"
                >
                  <div className={`inline-flex rounded-xl p-2.5 ${feat.bg}`}>
                    <feat.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>

            {/* Pricing / Business Model Strip */}
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                {
                  name: 'Starter',
                  price: '$0',
                  period: '/month',
                  desc: 'Test MCP portal creation with up to 3 active client portals.',
                  perks: ['Remote MCP Server (/api/mcp)', 'Visual Step & Field Editor', 'Public /p/slug Links'],
                  featured: false,
                },
                {
                  name: 'Pro Studio',
                  price: '$29',
                  period: '/month',
                  desc: 'For freelancers & consultants onboarding clients every week.',
                  perks: [
                    'Unlimited Client Portals',
                    'PIN / Passcode Protection',
                    'CSV Export & Digital Sign-Off',
                  ],
                  featured: true,
                },
                {
                  name: 'Agency',
                  price: '$79',
                  period: '/month',
                  desc: 'Full white-label onboarding infrastructure for teams.',
                  perks: [
                    'Custom Brand Colors & Webhooks',
                    'Team Reviewer Notes & Inbox',
                    'Dedicated MCP API Keys',
                  ],
                  featured: false,
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-2xl p-6 border ${
                    plan.featured
                      ? 'border-indigo-600 bg-slate-950 text-white shadow-xl'
                      : 'border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{plan.name}</span>
                    {plan.featured && (
                      <span className="rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                        98% Margin
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold">{plan.price}</span>
                    <span className={plan.featured ? 'text-slate-400 text-xs' : 'text-slate-500 text-xs'}>
                      {plan.period}
                    </span>
                  </div>
                  <p className={`mt-2 text-xs ${plan.featured ? 'text-slate-300' : 'text-slate-600'}`}>
                    {plan.desc}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <Check
                          className={`h-3.5 w-3.5 ${
                            plan.featured ? 'text-emerald-400' : 'text-indigo-600'
                          }`}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Reviewer Credentials Callout */}
            <div className="mt-10 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-indigo-950">
                  <Zap className="h-4 w-4 text-indigo-600" />
                  Reviewer Demo Credentials
                </div>
                <p className="mt-1 text-sm text-indigo-900/80">
                  Email: <code className="font-mono font-semibold text-indigo-950">demo@clientflow.app</code> •
                  Password: <code className="font-mono font-semibold text-indigo-950">demo1234</code>
                </p>
              </div>
              <Link
                href="/login"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition shrink-0"
              >
                Sign in to Studio
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
