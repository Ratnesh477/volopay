'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Plug,
  Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/studio', label: 'Portals', icon: LayoutDashboard, exact: true },
  { href: '/studio/submissions', label: 'Submissions', icon: Inbox },
  { href: '/studio/mcp', label: 'Connect Claude (MCP)', icon: Plug },
  { href: '/studio/settings', label: 'Settings & Webhooks', icon: Settings },
];

export default function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/login', { method: 'DELETE' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/90">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
                <Layers className="h-4 w-4" />
              </span>
              <span className="font-bold tracking-tight">ClientFlow</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100/80 p-1">
              {NAV_ITEMS.map((item) => {
                const active = item.exact
                  ? pathname === item.href || pathname.startsWith('/studio/portals')
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Zero AI Inside • MCP Active
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="flex md:hidden overflow-x-auto border-t border-slate-100 px-4 py-2 gap-2">
          {NAV_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href || pathname.startsWith('/studio/portals')
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-8">{children}</main>
    </div>
  );
}
