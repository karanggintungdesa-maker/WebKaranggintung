'use client';

import React from 'react';
import Link from 'next/link';
import { Wrench, RefreshCw, ArrowRight } from 'lucide-react';

const TOOLS = [
  {
    href: '/manajemen/tools/konverter-berkas',
    title: 'Konverter, Kompresor & PDF Editor Studio',
    desc: 'Konversi PDF ke JPG/PNG/Excel/Word/TXT, kompres PDF & gambar, pisah/gabung/edit PDF (TTD & stempel), Excel/CSV/ZIP + live preview.',
    badge: 'Offline • Multi-Format',
    icon: RefreshCw,
  },
];

export default function ManajemenToolsHubPage() {
  return (
    <div className="space-y-5">
      <div className="rounded-[20px] sm:rounded-[22px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 text-white p-5 sm:p-7 border border-emerald-400/15 shadow-sm">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-emerald-300">
            <Wrench className="h-3.5 w-3.5 text-amber-300" />
            <span>Workspace Utilitas Operasional Pemdes</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-display font-semibold tracking-tight text-white">
            Pusat Tools Digital Desa Karanggintung
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
            Alat bantu kerja harian aparatur desa — konversi &amp; kompresi berkas serta PDF Editor Studio langsung di browser.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group rounded-[20px] bg-white border border-slate-200/80 hover:border-emerald-600 p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <tool.icon className="h-5 w-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/70 text-[10px] font-semibold text-slate-600">
                  {tool.badge}
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-display font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {tool.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 pt-2 border-t border-slate-100">
              <span>Buka Tool</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
