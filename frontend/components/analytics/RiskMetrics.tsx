"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { RiskMetrics as RiskMetricsData } from "@/lib/api/analytics";

interface RiskMetric {
  name: string;
  value: string;
  subtext: string;
  color: "cyan" | "amber" | "red" | "green";
  progress: number;
  icon: string;
}

interface RiskMetricsProps {
  className?: string;
  metrics?: RiskMetricsData | null;
}

const buildRiskMetricsList = (data?: RiskMetricsData | null): RiskMetric[] => {
  if (!data) {
    return [];
  }

  const sharpe = Number(data.sharpe_ratio ?? 0);
  const drawdown = Number(data.max_drawdown ?? 0);
  const alpha = Number(data.alpha ?? 0);
  const beta = Number(data.beta ?? 0);
  const stdDev = Number(data.standard_deviation ?? 0);

  return [
    {
      name: "Sharpe Ratio",
      value: sharpe.toFixed(2),
      subtext: sharpe >= 1.5 ? "Strong Risk-Return" : sharpe >= 1.0 ? "Balanced" : "Conservative",
      color: "cyan",
      progress: Math.min(100, Math.max(10, Math.round((sharpe / 2.5) * 100))),
      icon: "trending_up",
    },
    {
      name: "Max Drawdown",
      value: `${drawdown.toFixed(1)}%`,
      subtext: Math.abs(drawdown) <= 10 ? "Low Downside" : Math.abs(drawdown) <= 15 ? "Moderate Downside" : "Higher Swings",
      color: "red",
      progress: Math.min(100, Math.max(8, Math.round(Math.abs(drawdown) * 3))),
      icon: "trending_down",
    },
    {
      name: "Alpha Coefficient",
      value: `${alpha >= 0 ? "+" : ""}${alpha.toFixed(1)}%`,
      subtext: alpha > 0 ? "Above Benchmark" : "Defensive Tracking",
      color: "amber",
      progress: Math.min(100, Math.max(15, Math.round(50 + alpha * 8))),
      icon: "star",
    },
    {
      name: "Beta",
      value: beta.toFixed(2),
      subtext: beta < 1 ? "Lower Volatility" : beta === 1 ? "Market Parity" : "Higher Sensitivity",
      color: "green",
      progress: Math.min(100, Math.max(15, Math.round((beta / 1.6) * 100))),
      icon: "analytics",
    },
    {
      name: "Standard Deviation",
      value: `${stdDev.toFixed(1)}%`,
      subtext: stdDev <= 14 ? "Low Variability" : stdDev <= 20 ? "Moderate Risk" : "Growth Volatility",
      color: "cyan",
      progress: Math.min(100, Math.max(12, Math.round((stdDev / 30) * 100))),
      icon: "show_chart",
    },
  ];
};

const RiskMetrics: React.FC<RiskMetricsProps> = ({ className = "", metrics }) => {
  const riskMetrics = useMemo(() => buildRiskMetricsList(metrics), [metrics]);
  const [animatedMetrics, setAnimatedMetrics] = useState<number[]>([]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setAnimatedMetrics(riskMetrics.map((m) => m.progress));
    }, 150);

    return () => clearTimeout(timeout);
  }, [riskMetrics]);

  const getColorClasses = (color: string, isText = false) => {
    const classes: Record<string, string> = {
      cyan: isText ? "text-cyan-400" : "bg-cyan-400",
      amber: isText ? "text-amber-500" : "bg-amber-500",
      red: isText ? "text-red-400" : "bg-red-400",
      green: isText ? "text-green-400" : "bg-green-400",
    };
    return classes[color] || "";
  };

  const AnimatedCounter: React.FC<{ value: string }> = ({ value }) => {
    const [displayValue, setDisplayValue] = useState(value);
    const numericValue = parseFloat(value.replace(/[^0-9.-]/g, ""));
    const hasPercent = value.includes("%");
    const hasPlus = value.startsWith("+");

    useEffect(() => {
      let startTime: number;
      let animationFrame: number;
      const duration = 1200;

      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = numericValue * easeOutQuart;

        if (isNaN(current)) {
          setDisplayValue(value);
        } else {
          setDisplayValue(
            (hasPlus ? "+" : "") + current.toFixed(2) + (hasPercent ? "%" : "")
          );
        }

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        }
      };

      animationFrame = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(animationFrame);
    }, [value, numericValue, hasPercent, hasPlus]);

    return <span>{displayValue}</span>;
  };

  return (
    <div className={`glass-card rounded-xl p-6 flex flex-col gap-6 relative overflow-hidden ${className}`}>
      <div className="absolute -left-20 -top-20 w-40 h-40 bg-cyan-500/5 blur-[80px] pointer-events-none" />

      <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-3 relative z-10">
        <span className="material-symbols-outlined text-cyan-400">equalizer</span>
        Risk Metrics
      </h3>

      {riskMetrics.length === 0 ? (
        <div className="text-sm text-zinc-500 py-8 text-center relative z-10">
          Risk metrics will populate once your segment profile is computed.
        </div>
      ) : (
        <div className="space-y-5 flex-1 relative z-10">
          {riskMetrics.map((metric, index) => (
          <div key={metric.name} className="group">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <span className={`material-symbols-outlined text-sm ${getColorClasses(metric.color, true)}`}>
                  {metric.icon}
                </span>
                <span className="text-xs font-label-bold text-zinc-400">{metric.name}</span>
              </div>
              <div className={`text-xs font-label-bold ${getColorClasses(metric.color, true)}`}>
                {metric.name === "Max Drawdown" ? (
                  <span className="text-red-400">{metric.value}</span>
                ) : metric.name === "Alpha Coefficient" ? (
                  <span className="text-amber-500">{metric.value}</span>
                ) : metric.name === "Beta" ? (
                  <span className="text-green-400">{metric.value}</span>
                ) : (
                  <AnimatedCounter value={metric.value} />
                )}
                <span className="ml-1 text-zinc-500">({metric.subtext})</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-out ${getColorClasses(metric.color)}`}
                style={{
                  width: `${animatedMetrics[index] ?? 0}%`,
                  boxShadow: `0 0 10px ${
                    metric.color === "cyan"
                      ? "rgba(6, 182, 212, 0.5)"
                      : metric.color === "amber"
                      ? "rgba(245, 158, 11, 0.5)"
                      : metric.color === "red"
                      ? "rgba(248, 113, 113, 0.5)"
                      : "rgba(74, 222, 128, 0.5)"
                  }`,
                }}
              />
            </div>
          </div>
        ))}
        </div>
      )}

      {metrics && (
        <div className="mt-auto p-4 bg-cyan-400/5 rounded-lg border border-cyan-400/10 relative z-10">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-cyan-400 text-sm mt-0.5">lightbulb</span>
            <p className="text-xs text-cyan-200/70 font-body-md leading-relaxed">
              Portfolio beta of {metrics.beta.toFixed(2)} and annual volatility of {metrics.standard_deviation.toFixed(1)}% reflect your segment&apos;s recommended risk envelope (VaR 95%: {metrics.var_95.toFixed(1)}%).
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskMetrics;
