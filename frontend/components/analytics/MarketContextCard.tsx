"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { MarketContext } from "@/lib/api/analytics";

interface MarketCondition {
  id: string;
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  description: string;
  icon: string;
}

interface MarketContextCardProps {
  className?: string;
  context?: MarketContext | null;
}

const MarketContextCard: React.FC<MarketContextCardProps> = ({ className = "", context }) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const marketConditions: MarketCondition[] = useMemo(() => {
    if (!context) return [];
    const sentimentType: MarketCondition["changeType"] =
      context.sentiment === "bullish"
        ? "positive"
        : context.sentiment === "bearish"
        ? "negative"
        : "neutral";

    return [
      {
        id: "nifty",
        title: "NIFTY 50",
        value: context.nifty_50.toLocaleString("en-IN"),
        change: `${context.sp500_change >= 0 ? "+" : ""}${context.sp500_change}% global cue`,
        changeType: context.sp500_change >= 0 ? "positive" : "negative",
        description: `Market sentiment is ${context.sentiment} across large-cap Indian equities.`,
        icon: "trending_up",
      },
      {
        id: "sensex",
        title: "BSE SENSEX",
        value: context.sensex.toLocaleString("en-IN"),
        change: `${context.nasdaq_change >= 0 ? "+" : ""}${context.nasdaq_change}% tech cue`,
        changeType: context.nasdaq_change >= 0 ? "positive" : "negative",
        description: "Benchmark index tracking top 30 established companies.",
        icon: "show_chart",
      },
      {
        id: "vix",
        title: "India VIX",
        value: context.volatility_index.toFixed(1),
        change: context.sentiment.toUpperCase(),
        changeType: sentimentType,
        description:
          context.volatility_index < 16
            ? "Contained volatility favors disciplined monthly SIPs."
            : "Elevated volatility rewards rupee-cost averaging.",
        icon: "security",
      },
    ];
  }, [context]);

  const topSectors = useMemo(
    () => (context?.sector_performance || []).slice(0, 4),
    [context]
  );

  const leadingSector = topSectors[0];

  const getChangeColor = (changeType: string) => {
    switch (changeType) {
      case "positive":
        return "text-green-400";
      case "negative":
        return "text-red-400";
      default:
        return "text-zinc-400";
    }
  };

  return (
    <div className={`glass-card rounded-xl p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500/20 to-cyan-400/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-amber-500">public</span>
          </div>
          <div>
            <h4 className="font-headline-md text-headline-md text-on-surface">Market Context</h4>
            <p className="text-xs text-zinc-500 font-label-sm">Benchmark context informing SIP allocations</p>
          </div>
        </div>
        <span className="flex items-center gap-2 text-xs text-zinc-500 capitalize">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          {context?.sentiment || "Syncing"}
        </span>
      </div>

      {marketConditions.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {marketConditions.map((condition, index) => (
              <button
                type="button"
                key={condition.id}
                onClick={() => setSelectedIndex(index)}
                className={`p-4 rounded-lg border transition-all duration-300 interactive-hover group text-left ${
                  selectedIndex === index
                    ? "bg-white/5 border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]"
                    : "bg-zinc-950/40 border-white/5 hover:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-label-bold text-zinc-400">{condition.title}</span>
                  <span
                    className={`material-symbols-outlined text-sm ${
                      selectedIndex === index ? "text-amber-500" : "text-zinc-600 group-hover:text-zinc-400"
                    }`}
                  >
                    {condition.icon}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <span className="font-label-bold text-on-surface text-lg">{condition.value}</span>
                  <span className={`text-xs font-label-bold ${getChangeColor(condition.changeType)}`}>
                    {condition.change}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="bg-gradient-to-r from-zinc-950/60 to-zinc-900/60 rounded-xl p-5 border border-white/10">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-cyan-400 text-sm" style={{ fontVariationSettings: '"FILL" 1' }}>
                    auto_awesome
                  </span>
                  <h5 className="text-xs font-label-bold text-cyan-400 uppercase tracking-wider">Sector Snapshot</h5>
                </div>
                <p className="text-sm font-label-bold text-on-surface mb-2">
                  {leadingSector
                    ? `${leadingSector.sector} leads (${leadingSector.change >= 0 ? "+" : ""}${leadingSector.change}%)`
                    : "Balanced index exposure active"}
                </p>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  {marketConditions[selectedIndex]?.description}
                </p>
              </div>
              {topSectors.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {topSectors.map((sector) => (
                    <div
                      key={sector.sector}
                      className="px-2.5 py-1 rounded-full border border-white/10 bg-zinc-900 text-[10px] font-bold text-zinc-300"
                    >
                      {sector.sector}: {sector.change >= 0 ? "+" : ""}{sector.change}%
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Link
              href="/chat"
              className="w-full mt-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs font-label-bold text-amber-500 hover:bg-amber-500/20 transition-colors interactive-press flex items-center justify-center gap-2"
            >
              <span>Discuss Strategy with AI Advisor</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
        </>
      ) : (
        <div className="text-sm text-zinc-500 py-8 text-center">
          Market context data is currently unavailable.
        </div>
      )}
    </div>
  );
};

export default MarketContextCard;
