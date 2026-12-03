'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Wrench, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

const TOOL_TABS = [
  { href: '/manajemen/tools/konverter-berkas', label: 'Konverter Berkas & PDF Editor Studio', shortLabel: 'Konverter & PDF', icon: RefreshCw },
];

export default function ManajemenToolsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-10 space-y-4 sm:space-y-5 min-w-0">
      <div className="rounded-2xl bg-white border border-slate-200/80 p-2 sm:p-2.5 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Link
            href="/manajemen/tools"
            className={cn(
              'hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold shrink-0 transition-colors',
              pathname === '/manajemen/tools'
                ? 'bg-emerald-50 text-emerald-700'
                : 'text-slate-500 hover:text-slate-900'
            )}
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Tools</span>
          </Link>

          <div className="hidden sm:block h-5 w-px bg-slate-200 shrink-0" />

          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            {TOOL_TABS.map((tab) => {
              const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all',
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  )}
                >
                  <tab.icon className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-amber-300' : 'text-slate-400')} />
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full min-w-0">{children}</div>
    </div>
  );
}
