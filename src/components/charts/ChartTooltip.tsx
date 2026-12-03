'use client';

import React from 'react';

export const CIVIC_CHART_COLORS = [
  '#059669', // Emerald 600
  '#0D9488', // Teal 600
  '#0284C7', // Sky 600
  '#D97706', // Amber 600
  '#6366F1', // Indigo 500
  '#E11D48', // Rose 600
] as const;

interface CivicChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
    payload?: Record<string, any>;
  }>;
  label?: string;
  unit?: string;
  isCurrency?: boolean;
}

export function CivicChartTooltip({
  active,
  payload,
  label,
  unit,
  isCurrency = false,
}: CivicChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-emerald-500/20 bg-[#05231F]/95 px-3.5 py-2.5 text-white shadow-civic-lg backdrop-blur-md text-xs space-y-1.5 min-w-[150px]">
      {label && (
        <p className="font-hero font-bold text-[11px] uppercase tracking-wider text-emerald-300/90 border-b border-white/10 pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const numVal = Number(entry.value);
          const formatted = isNaN(numVal)
            ? String(entry.value ?? '-')
            : isCurrency
              ? `Rp ${numVal.toLocaleString('id-ID')}`
              : numVal.toLocaleString('id-ID');

          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || CIVIC_CHART_COLORS[idx % CIVIC_CHART_COLORS.length] }}
                />
                <span className="text-slate-200 font-medium truncate">
                  {entry.name || entry.payload?.name || 'Nilai'}
                </span>
              </div>
              <span className="font-mono tabular-nums font-bold text-white shrink-0">
                {formatted}
                {unit ? <span className="text-[10px] font-sans font-normal text-emerald-200/80 ml-1">{unit}</span> : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
