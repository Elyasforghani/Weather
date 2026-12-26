'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { LayoutGrid, Map, CalendarDays, BarChart3, MapPin, User, CloudSun } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', href: '/', icon: LayoutGrid },
  { id: 'radar', label: 'Radar', href: '/?view=radar', icon: Map },
  { id: 'forecast', label: '7-Day', href: '/?view=forecast', icon: CalendarDays },
  { id: 'reports', label: 'Reports', href: '/?view=reports', icon: BarChart3 },
  { id: 'cities', label: 'Cities', href: '/?view=cities', icon: MapPin },
];

const CREATOR_ITEM = { id: 'creator', label: 'Creator', href: '/components/Creator', icon: User };

export default function AppNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';

  const isActive = (item) => {
    if (item.id === 'creator') {
      return pathname?.startsWith('/components/Creator');
    }
    if (pathname !== '/') return false;
    return currentView === item.id;
  };

  return (
    <>
      {/* Desktop Left Glass Rail */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 z-50 flex-col items-center py-6 bg-[#0a0d14]/75 backdrop-blur-2xl border-r border-white/[0.08]">
        {/* Brand Mark */}
        <Link
          href="/"
          aria-label="Atmos Weather Home"
          className="group flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400/20 to-indigo-500/20 border border-white/15 shadow-[0_8px_24px_-8px_rgba(56,189,248,0.45)] hover:border-sky-300/40 transition-all"
        >
          <CloudSun className="w-5 h-5 text-sky-300 group-hover:scale-110 transition-transform" />
        </Link>

        {/* Primary Weather Nav Items */}
        <nav aria-label="Primary" className="flex flex-col items-center justify-center gap-3 flex-1 w-full px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={`group relative flex items-center justify-center w-12 h-12 rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  active
                    ? 'bg-white/[0.12] border-white/20 text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'bg-transparent border-transparent text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 hover:border-white/[0.08]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all absolute left-[calc(100%+12px)] px-2.5 py-1 rounded-lg bg-zinc-900/95 border border-white/15 text-xs font-medium text-white whitespace-nowrap shadow-xl">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Creator Link */}
        <div className="flex flex-col items-center gap-3 w-full px-3 pt-4 border-t border-white/[0.08]">
          {(() => {
            const Icon = CREATOR_ITEM.icon;
            const active = isActive(CREATOR_ITEM);
            return (
              <Link
                href={CREATOR_ITEM.href}
                aria-current={active ? 'page' : undefined}
                title={CREATOR_ITEM.label}
                className={`group relative flex items-center justify-center w-12 h-12 rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  active
                    ? 'bg-white/[0.12] border-white/20 text-white'
                    : 'bg-transparent border-transparent text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-[13px] top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-amber-400"
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all absolute left-[calc(100%+12px)] px-2.5 py-1 rounded-lg bg-zinc-900/95 border border-white/15 text-xs font-medium text-white whitespace-nowrap shadow-xl">
                  {CREATOR_ITEM.label}
                </span>
              </Link>
            );
          })()}
        </div>
      </aside>

      {/* Mobile Floating Glass Bottom Dock */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
        <nav
          aria-label="Primary"
          className="flex items-center justify-around gap-1 rounded-[28px] bg-[#0b0e15]/82 backdrop-blur-2xl border border-white/[0.12] shadow-[0_14px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] px-2 py-2"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                className={`relative flex flex-col items-center justify-center flex-1 h-12 rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                  active
                    ? 'bg-white/[0.14] border-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                    : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} />
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 w-1 h-1 rounded-full bg-sky-400"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
