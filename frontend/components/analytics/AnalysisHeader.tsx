"use client";

import React, { useState } from "react";

interface AnalysisHeaderProps {
  onPeriodChange?: (period: string) => void;
  onExport?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

const periods = ["1 Year", "3 Years", "5 Years", "10 Years"];

const AnalysisHeader: React.FC<AnalysisHeaderProps> = ({
  onPeriodChange,
  onExport,
  onRefresh,
  refreshing = false,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState("10 Years");

  const handlePeriodSelect = (period: string) => {
    setSelectedPeriod(period);
    onPeriodChange?.(period);
  };

  return (
    <section className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 pt-8">
      <div>
        <h1 className="font-display-xl text-display-xl text-on-surface mb-2">
          Analysis Deep-Dive
        </h1>
        <p className="text-zinc-400 font-body-md max-w-2xl">
          High-fidelity behavioral insights and 10-year projection models powered by Micro-Invest AI.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row flex-wrap gap-4">
        {/* Period Selector */}
        <div className="flex flex-wrap bg-zinc-950/50 p-1 rounded-xl border border-white/10">
          {periods.map((period) => (
            <button
              type="button"
              key={period}
              onClick={() => handlePeriodSelect(period)}
              className={`px-4 py-2 rounded-lg text-sm font-label-bold transition-all duration-300 interactive-press ${
                selectedPeriod === period
                  ? "bg-amber-500/20 text-amber-500"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
        {/* Action Buttons */}
        <div className="flex gap-3">
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 border border-white/10 text-cyan-400 font-label-bold hover:bg-white/5 transition-all interactive-press"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="shimmer-btn animate-shimmer flex items-center gap-2 px-5 py-3 rounded-xl text-zinc-950 font-label-bold hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] transition-all active:scale-95 group relative overflow-hidden interactive-press disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-sm relative z-10" style={{ fontVariationSettings: '"FILL" 1' }}>
                bolt
              </span>
              <span className="relative z-10">{refreshing ? "Analyzing..." : "Re-analyze"}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default AnalysisHeader;
