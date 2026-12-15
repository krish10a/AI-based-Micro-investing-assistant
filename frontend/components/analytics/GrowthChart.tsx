"use client";

import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface DataPoint {
  year: string;
  value: number;
}

interface GrowthChartProps {
  period?: string;
  className?: string;
  data?: DataPoint[];
  startingPrincipal?: number;
  estimatedCagr?: string;
  projectedTotal?: number;
}

const scenarioRates: Record<string, number> = {
  Conservative: 0.08,
  Moderate: 0.11,
  Aggressive: 0.14,
};

const calculateScenarioSeries = (
  period: string,
  scenario: string,
  monthlyInvestment: number,
  startingPrincipal: number
): DataPoint[] => {
  const years =
    period === "1 Year" ? 1 : period === "3 Years" ? 3 : period === "5 Years" ? 5 : 10;
  const annualRate = scenarioRates[scenario] ?? 0.08;
  const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;

  return Array.from({ length: years }, (_, index) => {
    const months = (index + 1) * 12;
    const futureSip =
      monthlyInvestment > 0
        ? monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
        : 0;
    const value = Math.round(startingPrincipal * Math.pow(1 + monthlyRate, months) + futureSip);
    return { year: `Y${index + 1}`, value };
  });
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value as number;
    return (
      <div className="bg-zinc-900/95 backdrop-blur-md border border-white/10 px-3 py-2 rounded-lg shadow-xl">
        <p className="text-xs font-bold text-amber-500">
          ₹{value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
        </p>
      </div>
    );
  }
  return null;
};

interface AnimatedValueProps {
  value: number;
  suffix?: string;
  className?: string;
}

const AnimatedValue: React.FC<AnimatedValueProps> = ({ value, suffix = "", className = "" }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const hasAnimated = React.useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / 1500, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(value * easeOutQuart));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value]);

  return <span className={className}>{displayValue.toLocaleString()}{suffix}</span>;
};

const GrowthChart: React.FC<GrowthChartProps> = ({
  period = "10 Years",
  className = "",
  data: propData,
  startingPrincipal = 0,
  estimatedCagr,
  projectedTotal,
}) => {
  const [selectedScenario, setSelectedScenario] = useState<"Conservative" | "Moderate" | "Aggressive">("Conservative");
  const baseMonthly =
    propData && propData.length > 0
      ? Math.max(0, Math.round((propData[0].value - startingPrincipal) / 12))
      : 0;
  const data =
    propData && propData.length > 0 && selectedScenario === "Conservative"
      ? propData
      : calculateScenarioSeries(period, selectedScenario, baseMonthly, startingPrincipal);
  const displayCagr =
    estimatedCagr && selectedScenario === "Conservative"
      ? estimatedCagr
      : `+${((scenarioRates[selectedScenario] ?? 0.08) * 100).toFixed(1)}%`;
  const displayProjected =
    projectedTotal !== undefined && selectedScenario === "Conservative"
      ? projectedTotal
      : data.length > 0
      ? data[data.length - 1].value
      : startingPrincipal;
  const isMounted = React.useSyncExternalStore(() => () => {}, () => true, () => false);

  return (
    <div className={`glass-card rounded-xl p-6 flex flex-col gap-6 relative overflow-hidden min-h-[450px] ${className}`}>
      <div className="absolute -right-40 -top-40 w-80 h-80 bg-amber-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-60 h-60 bg-cyan-500/5 blur-[100px] pointer-events-none" />

      <div className="flex flex-wrap justify-between items-center gap-3 relative z-10">
        <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-3">
          <span className="material-symbols-outlined text-amber-500">show_chart</span>
          {period} Growth Projection
        </h3>
        <div className="flex flex-wrap gap-2 bg-zinc-950/50 p-1 rounded-lg border border-white/5">
          {(["Conservative", "Moderate", "Aggressive"] as const).map((scenario) => (
            <button
              type="button"
              key={scenario}
              onClick={() => setSelectedScenario(scenario)}
              className={`px-3 py-1 rounded text-xs font-label-bold transition-all interactive-press ${
                scenario === selectedScenario
                  ? "bg-amber-500/20 text-amber-500"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
              }`}
            >
              {scenario}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 relative w-full min-h-[288px]">
        {isMounted && (
          <ResponsiveContainer width="100%" height={288} minWidth={0} minHeight={288}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="year"
              stroke="rgba(255,255,255,0.4)"
              tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 12, fontFamily: "Plus Jakarta Sans" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="rgba(255,255,255,0.4)"
              tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 12, fontFamily: "Plus Jakarta Sans" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `₹${value >= 1000 ? `${(value / 1000).toFixed(0)}K` : value}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} animationDuration={1000} animationBegin={200}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`url(#gradient-${index})`}
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </Bar>
            <defs>
              {data.map((entry, index) => (
                <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.8 - index * 0.05} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.2} />
                </linearGradient>
              ))}
            </defs>
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-white/5 relative z-10">
        <div className="flex flex-col items-center sm:items-start">
          <span className="text-xs text-zinc-500 font-label-sm">Starting Principal</span>
          <span className="font-label-bold text-on-surface text-lg">
            ₹{Math.round(startingPrincipal).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-zinc-500 font-label-sm">Estimated CAGR</span>
          <span className="font-label-bold text-cyan-400 text-lg">{displayCagr}</span>
        </div>
        <div className="flex flex-col items-center sm:items-end">
          <span className="text-xs text-zinc-500 font-label-sm">Total Projected</span>
          <span className="font-label-bold text-amber-500 text-lg">
            ₹<AnimatedValue value={Math.round(displayProjected)} />
          </span>
        </div>
      </div>
    </div>
  );
};

export default GrowthChart;
