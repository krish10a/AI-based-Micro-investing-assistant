"use client";

import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { PieChart as PieIcon } from "lucide-react";



interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
}

/** Helper function to format currency for accessibility */
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

const COLORS = ["#F59E0B", "#06B6D4", "#FCD34D", "#0891B2", "#B45309"];

const createFallbackSegments = (data?: Record<string, unknown>) => {
  const monthlyExpenses = Number(data?.monthly_expenses) || 0;

  if (monthlyExpenses > 0) {
    return [
      { name: 'Monthly Expenses', value: monthlyExpenses, color: COLORS[0], percentage: "100%" },
    ];
  }

  return [];
};

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-surface px-4 py-2 rounded-xl shadow-2xl border border-white/20 bg-zinc-950/90 backdrop-blur-xl" role="img" aria-label={`${payload[0].name}: ${formatCurrency(payload[0].value)}`}>
        <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider">{payload[0].name}</p>
        <p className="text-white text-lg font-black">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

function computeSegments(data?: Record<string, unknown>) {
  if (!data) {
    return createFallbackSegments();
  }

  const items = [
    { name: 'Essentials', value: Number(data.essentials_total) || 0 },
    { name: 'Obligations', value: Number(data.obligations_total) || 0 },
    { name: 'Lifestyle', value: Number(data.lifestyle_total) || 0 },
    { name: 'Future', value: Number(data.future_capacity_total) || 0 },
  ].filter(s => s.value > 0);

  if (items.length === 0) {
    return createFallbackSegments(data);
  }

  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;

  return items.map((item, index) => ({
    ...item,
    color: COLORS[index % COLORS.length],
    percentage: `${Math.round((item.value / total) * 100)}%`
  }));
}

const ExpenseDonutChart: React.FC<{ data?: Record<string, unknown> }> = ({ data }) => {
  // i18n removed — next-i18next is Pages Router only
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const isMounted = React.useSyncExternalStore(() => () => {}, () => true, () => false);

  const segments = computeSegments(data);
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className="glass-card rounded-3xl p-8 border border-white/10 bg-[#111111]/50 backdrop-blur-xl h-full flex flex-col relative overflow-hidden group min-h-[400px]" role="img" aria-label="Expense breakdown chart showing distribution of expenses across essentials, obligations, lifestyle, and future categories" tabIndex={0} onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            // Chart is interactive on hover/click, so simulate focus behavior
        }
    }}>
      {/* Background glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors duration-500" />

      <div className="flex justify-between items-center mb-8 relative z-10">
        <div>
          <h3 className="text-white font-bold text-xl tracking-tight">Expense Analysis</h3>
          <p className="text-zinc-500 text-xs mt-1">Monthly outflow breakdown</p>
        </div>
        <div className="p-2 rounded-xl bg-white/5 border border-white/10">
          <PieIcon className="w-5 h-5 text-zinc-400" />
        </div>
      </div>

      {segments.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 relative z-10">
          <p className="text-zinc-400 text-sm mb-2">No expense breakdown available yet.</p>
          <p className="text-zinc-600 text-xs">Complete onboarding to see your monthly spending categories.</p>
        </div>
      ) : (
      <div className="flex flex-col xl:flex-row items-center gap-10 flex-1 justify-center relative z-10">
          <div className="relative w-56 h-56 shrink-0 min-h-[224px] min-w-[224px]">
            {isMounted && (
              <ResponsiveContainer width="100%" height={224} minWidth={0}>
                <PieChart>
                  <defs>
                    {segments.map((entry, index) => (
                      <linearGradient key={`grad-${index}`} id={`grad-${index}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                        <stop offset="100%" stopColor={entry.color} stopOpacity={0.6} />
                      </linearGradient>
                    ))}
                  </defs>
                  <Pie
                    data={segments}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                    style={{ outline: "none" }}
                    onMouseEnter={(_, index) => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    animationBegin={0}
                    animationDuration={1500}
                    animationEasing="ease-out"
                  >
                    {segments.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`url(#grad-${index})`}
                        className="transition-all duration-300 cursor-pointer"
                        style={{
                          filter: hoveredIndex === index ? "brightness(1.2) drop-shadow(0 0 12px rgba(255,255,255,0.15))" : "none",
                          opacity: hoveredIndex === null || hoveredIndex === index ? 1 : 0.35,
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-1">TOTAL</span>
            <span className="text-white text-2xl font-bold tracking-tighter">₹{total.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-3">
          {segments.map((segment, index) => (
            <div
              key={segment.name}
              className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 border ${
                hoveredIndex === index ? "bg-white/10 border-white/20 translate-x-2" : "bg-white/5 border-transparent"
              } cursor-pointer group/item`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div
                className="w-3 h-3 rounded-full shrink-0 shadow-lg"
                style={{ backgroundColor: segment.color, boxShadow: `0 0 15px ${segment.color}44` }}
              />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider truncate">{segment.name}</span>
                <span className="text-white text-sm font-semibold">{segment.percentage}</span>
              </div>
              <span className="text-zinc-500 text-sm font-mono whitespace-nowrap">
                ₹{segment.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
};

export default ExpenseDonutChart;
