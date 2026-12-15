"use client";

import React, { useMemo, useState, useRef } from "react";
import type { RiskMetrics as RiskMetricsData } from "@/lib/api/analytics";

interface MetricItem {
  id: string;
  name: string;
  value: string;
  description: string;
  detailedExplanation: string;
  icon: string;
  color: "amber" | "cyan" | "green" | "red";
}

interface MetricAccordionProps {
  className?: string;
  riskMetrics?: RiskMetricsData | null;
  cagr?: string;
}

const buildAccordionMetrics = (riskMetrics?: RiskMetricsData | null, cagr?: string): MetricItem[] => {
  const cagrValue = cagr || "8.0%";
  const sharpe = riskMetrics ? riskMetrics.sharpe_ratio.toFixed(2) : "—";
  const maxDrawdown = riskMetrics ? `${riskMetrics.max_drawdown.toFixed(1)}%` : "—";
  const alpha = riskMetrics ? `${riskMetrics.alpha >= 0 ? "+" : ""}${riskMetrics.alpha.toFixed(1)}%` : "—";
  const beta = riskMetrics ? riskMetrics.beta.toFixed(2) : "—";
  const stdDev = riskMetrics ? `${riskMetrics.standard_deviation.toFixed(1)}%` : "—";

  return [
    {
      id: "cagr",
      name: "CAGR (Compound Annual Growth Rate)",
      value: cagrValue,
      description: "Your projected average annual return over the investment horizon",
      detailedExplanation:
        `CAGR represents the annualized compounding rate assumed for your current profile (${cagrValue}), balancing expected equity and debt growth over multi-year SIP horizons.`,
      icon: "trending_up",
      color: "amber",
    },
    {
      id: "sharpe",
      name: "Sharpe Ratio",
      value: sharpe,
      description: "Risk-adjusted return metric — higher is better",
      detailedExplanation:
        `The Sharpe Ratio (${sharpe}) measures excess return generated per unit of total portfolio volatility compared to a risk-free baseline.`,
      icon: "equalizer",
      color: "cyan",
    },
    {
      id: "max-drawdown",
      name: "Maximum Drawdown",
      value: maxDrawdown,
      description: "Historical worst peak-to-trough decline for this risk band",
      detailedExplanation:
        `Maximum Drawdown (${maxDrawdown}) estimates the largest peak-to-trough drop experienced during market downturns in your target allocation.`,
      icon: "trending_down",
      color: "red",
    },
    {
      id: "alpha",
      name: "Alpha Coefficient",
      value: alpha,
      description: "Excess return relative to the market benchmark",
      detailedExplanation:
        `Alpha (${alpha}) reflects projected active excess return over a passive market index at an equivalent risk level.`,
      icon: "star",
      color: "amber",
    },
    {
      id: "beta",
      name: "Beta Coefficient",
      value: beta,
      description: "Portfolio sensitivity relative to benchmark market swings",
      detailedExplanation:
        `A Beta of ${beta} shows how strongly your allocation tends to move relative to overall Nifty 50 market movements (1.0 equals market sensitivity).`,
      icon: "analytics",
      color: "green",
    },
    {
      id: "std-dev",
      name: "Standard Deviation",
      value: stdDev,
      description: "Measure of return variability and overall risk",
      detailedExplanation:
        `Standard Deviation (${stdDev}) quantifies annualized dispersion of returns around the expected mean for your financial segment.`,
      icon: "show_chart",
      color: "cyan",
    },
  ];
};

const MetricAccordion: React.FC<MetricAccordionProps> = ({
  className = "",
  riskMetrics,
  cagr,
}) => {
  const metrics = useMemo(() => buildAccordionMetrics(riskMetrics, cagr), [riskMetrics, cagr]);
  const [openId, setOpenId] = useState<string | null>("cagr");
  const [animateOpen, setAnimateOpen] = useState<string | null>(null);
  const contentRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const toggleAccordion = (id: string) => {
    if (openId === id) {
      setOpenId(null);
    } else {
      setAnimateOpen(id);
      setOpenId(id);
      setTimeout(() => setAnimateOpen(null), 500);
    }
  };

  const getColorClasses = (color: string) => {
    const classes: Record<string, { bg: string; text: string; border: string }> = {
      amber: {
        bg: "bg-amber-500/10",
        text: "text-amber-500",
        border: "border-amber-500/30",
      },
      cyan: {
        bg: "bg-cyan-400/10",
        text: "text-cyan-400",
        border: "border-cyan-400/30",
      },
      green: {
        bg: "bg-green-400/10",
        text: "text-green-400",
        border: "border-green-400/30",
      },
      red: {
        bg: "bg-red-400/10",
        text: "text-red-400",
        border: "border-red-400/30",
      },
    };
    return classes[color] || classes.amber;
  };

  return (
    <div className={`glass-card rounded-xl p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-zinc-900/50 flex items-center justify-center">
          <span className="material-symbols-outlined text-zinc-400">assessment</span>
        </div>
        <div>
          <h3 className="font-headline-md text-headline-md text-on-surface">Metric Explanations</h3>
          <p className="text-xs text-zinc-500 font-label-sm">Click to understand each metric in detail</p>
        </div>
      </div>

      {/* Accordion Items */}
      <div className="space-y-3">
        {metrics.map((metric) => {
          const isOpen = openId === metric.id;
          const colors = getColorClasses(metric.color);

          return (
            <div
              key={metric.id}
              className={`rounded-lg border transition-all duration-300 ${
                isOpen ? `${colors.bg} ${colors.border}` : "bg-zinc-950/40 border-white/5"
              }`}
              style={{
                animation: animateOpen === metric.id ? `slideUp 0.5s ease-out` : "none",
              }}
            >
              <button
                onClick={() => toggleAccordion(metric.id)}
                className="w-full flex items-center justify-between p-4 text-left interactive-press"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className={`material-symbols-outlined text-sm ${colors.text}`}>
                    {metric.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-label-bold text-on-surface truncate">{metric.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{metric.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className={`font-label-bold ${colors.text}`}>{metric.value}</span>
                  <span
                    className={`material-symbols-outlined text-sm text-zinc-500 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  >
                    expand_more
                  </span>
                </div>
              </button>

              <div
                ref={(el) => { contentRefs.current[metric.id] = el!; }}
                className="overflow-hidden transition-all duration-500 ease-out"
                style={{
                  maxHeight: isOpen ? "1000px" : "0",
                  opacity: isOpen ? 1 : 0,
                }}
              >
                <div className="px-4 pb-4 pt-0">
                  <div className="pt-3 border-t border-white/5">
                    <p className="text-xs text-zinc-400 leading-relaxed font-body-md">
                      {metric.detailedExplanation}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className={`w-1 h-1 rounded-full ${colors.text.replace("text-", "bg-")}`} />
                    <span className={`text-[10px] ${colors.text} font-label-bold uppercase`}>
                      {metric.color} metric
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MetricAccordion;
