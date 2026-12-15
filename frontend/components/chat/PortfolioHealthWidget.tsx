"use client";

import React from "react";

interface PortfolioHealthWidgetProps {
  healthScore?: number;
  portfolioValue?: number;
  showDetails?: boolean;
}

const PortfolioHealthWidget: React.FC<PortfolioHealthWidgetProps> = ({
  healthScore = 0,
  portfolioValue = 0,
  showDetails = true,
}) => {
  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-amber-500";
    if (score >= 60) return "text-cyan-500";
    if (score > 0) return "text-red-500";
    return "text-zinc-500";
  };

  const getHealthLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score > 0) return "Needs Attention";
    return "Pending";
  };

  const getProgressWidth = (score: number) => {
    return `${Math.min(Math.max(score, 0), 100)}%`;
  };

  return (
    <div className="glass-card p-4 rounded-xl">
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-amber-500 text-sm">
          monitoring
        </span>
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
          Portfolio Health
        </p>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: getProgressWidth(healthScore) }}
          />
        </div>
        <span
          className={`text-sm font-bold ${getHealthColor(healthScore)}`}
        >
          {healthScore}%
        </span>
      </div>

      {showDetails && (
        <>
          <div className="flex justify-between items-center py-2 border-t border-white/5">
            <span className="text-xs text-zinc-500">Status</span>
            <span
              className={`text-xs font-bold ${getHealthColor(healthScore)}`}
            >
              {getHealthLabel(healthScore)}
            </span>
          </div>

          <div className="flex justify-between items-center py-2 border-t border-white/5">
            <span className="text-xs text-zinc-500">Portfolio Value</span>
            <span className="text-xs font-bold text-white">
              ₹{portfolioValue.toLocaleString()}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default PortfolioHealthWidget;
