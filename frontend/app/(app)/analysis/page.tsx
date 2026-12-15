"use client";

import React, { useEffect, useState } from "react";
import { analyticsApi, type MarketContext, type RiskMetrics as RiskMetricsData } from "@/lib/api/analytics";
import { reportsApi } from "@/lib/api/reports";
import { SkeletonCard, SkeletonChart } from "@/components/common/Skeleton";
import Tooltip from "@/components/common/Tooltip";
import AnalysisHeader from "@/components/analytics/AnalysisHeader";
import RiskMetrics from "@/components/analytics/RiskMetrics";
import MarketContextCard from "@/components/analytics/MarketContextCard";
import AIReasoningPanel from "@/components/analytics/AIReasoningPanel";
import MetricAccordion from "@/components/analytics/MetricAccordion";
import { XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts";
import { useFinancialState } from "@/components/FinancialStateProvider";
import type { CanonicalFinancialState } from "@/lib/api/financialState";

interface AnalysisMetric {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  color: string;
}

interface ExpenseCategory {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  items?: Record<string, number>;
}

interface GrowthProjection {
  year: number;
  value: number;
  principal: number;
  gains: number;
}

interface ExpenseInsight {
  title: string;
  severity: "critical" | "warning" | "positive" | "info";
  message: string;
  recommendation: string;
}

interface BackendInsight {
  category?: string;
  severity?: ExpenseInsight["severity"];
  message?: string;
  recommendation?: string;
}

interface BackendAlert {
  type?: string;
  severity?: "critical" | "warning" | "info" | string;
  message?: string;
}

interface ExpenseSummaryCategory {
  total?: number;
  items?: Record<string, number>;
}

// We'll use the CanonicalFinancialState from our context instead of this local interface

const metricTooltips: Record<string, string> = {
  "Portfolio Return": "Projected annual return on your portfolio based on segment allocation",
  "Expected Annual Return": "Projected annual return on your portfolio based on segment allocation",
  "Risk Score": "Overall portfolio risk level based on volatility and asset allocation",
  "Sharpe Ratio": "Risk-adjusted return metric - higher is better",
  "Max Drawdown": "Maximum observed loss from a peak to a trough",
};

const formatAlertType = (rawType?: string): string => {
  if (!rawType) return "Alert";
  return rawType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
};

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const CATEGORY_COLORS = ["#F59E0B", "#06B6D4", "#FCD34D", "#0891B2"];

const toNumber = (value: unknown): number => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
};

const getMonthlyInvestment = (analysis: CanonicalFinancialState | null): number => {
  return Math.max(
    0,
    toNumber(analysis?.portfolio?.total_monthly_investment) ||
      toNumber(analysis?.monthly_savings) ||
      toNumber(analysis?.monthly_income) - toNumber(analysis?.monthly_expenses)
  );
};

const getAnnualReturn = (segment: string): number => {
  const normalized = segment.toLowerCase();
  if (normalized.includes("stressed")) return 0.055;
  if (normalized.includes("cautious")) return 0.07;
  if (normalized.includes("ready")) return 0.09;
  return 0.08;
};

const buildGrowthProjection = (analysis: CanonicalFinancialState, years: number = 10): GrowthProjection[] => {
  const monthlyInvestment = getMonthlyInvestment(analysis);
  const currentCorpus = Math.max(0, analysis.emergency_fund_corpus || 0);
  const segment = analysis.user_segment || "";
  const annualReturn = getAnnualReturn(String(segment));
  const monthlyReturn = Math.pow(1 + annualReturn, 1 / 12) - 1;
  const currentYear = new Date().getFullYear();

  return Array.from({ length: years }, (_, index) => {
    const months = (index + 1) * 12;
    const principal = currentCorpus + monthlyInvestment * months;
    const futureSipValue =
      monthlyInvestment > 0 ? monthlyInvestment * ((Math.pow(1 + monthlyReturn, months) - 1) / monthlyReturn) : 0;
    const value = Math.round(currentCorpus * Math.pow(1 + monthlyReturn, months) + futureSipValue);

    return {
      year: currentYear + index + 1,
      principal: Math.round(principal),
      value,
      gains: Math.max(0, value - Math.round(principal)),
    };
  });
};

const getExpenseCategories = (analysis: CanonicalFinancialState): ExpenseCategory[] => {
  const rawCategories = [
    {
      name: "Essentials",
      amount: analysis.essentials_total,
      color: CATEGORY_COLORS[0],
      // Note: items not available in canonical state, but we can leave empty
    },
    {
      name: "Obligations",
      amount: analysis.obligations_total,
      color: CATEGORY_COLORS[1],
      // Note: items not available in canonical state
    },
    {
      name: "Lifestyle",
      amount: analysis.lifestyle_total,
      color: CATEGORY_COLORS[2],
      // Note: items not available in canonical state
    },
    {
      name: "Future Capacity",
      amount: analysis.future_capacity_total,
      color: CATEGORY_COLORS[3],
      // Note: items not available in canonical state
    },
  ].filter((category) => category.amount > 0);

  const total = rawCategories.reduce((sum, category) => sum + category.amount, 0);
  if (total <= 0) return [];

  return rawCategories.map((category) => ({
    ...category,
    percentage: Math.round((category.amount / total) * 100),
  }));
};

const buildExpenseInsights = (analysis: CanonicalFinancialState, categories: ExpenseCategory[]): ExpenseInsight[] => {
  const income = analysis.monthly_income;
  const totalExpenses = analysis.monthly_expenses;
  const savings = analysis.monthly_savings;
  const expenseRatio = analysis.expense_ratio;
  const largest = [...categories].sort((a, b) => b.amount - a.amount)[0];
  const insights: ExpenseInsight[] = [];

  if (largest) {
    // Note: We don't have item details in canonical state, so we'll skip the top items detail
    insights.push({
      title: `${largest.name} drives your spending`,
      severity: largest.percentage >= 50 ? "warning" : "info",
      message: `${largest.name} is ${INR.format(largest.amount)}, about ${largest.percentage}% of tracked monthly outflow.`,
      recommendation:
        largest.name === "Lifestyle"
          ? "Review discretionary spends first because even a small reduction here can improve monthly investable surplus without touching essentials."
          : "Keep this category predictable with fixed monthly limits and route any unused amount into your emergency buffer or SIP.",
    });
  }

  insights.push({
    title: "Income coverage",
    severity: expenseRatio > 0.85 ? "critical" : expenseRatio > 0.7 ? "warning" : "positive",
    message: `Your expenses use ${Math.round(expenseRatio * 100)}% of income, leaving ${INR.format(savings)} as monthly surplus.`,
    recommendation:
      expenseRatio > 0.85
        ? "Prioritize liquidity before increasing investments; reduce variable expenses and avoid locking money into long-term products."
        : "Protect this surplus with an auto-transfer soon after salary credit so it does not get absorbed by casual spending.",
  });

  const obligations = categories.find((category) => category.name === "Obligations");
  if (obligations && income > 0) {
    const obligationRatio = obligations.amount / income;
    insights.push({
      title: "Fixed obligation load",
      severity: obligationRatio > 0.3 ? "warning" : "positive",
      message: `Obligations are ${INR.format(obligations.amount)}, equal to ${Math.round(obligationRatio * 100)}% of monthly income.`,
      recommendation:
        obligationRatio > 0.3
          ? "Do not raise SIP commitments yet; first bring fixed repayments and insurance commitments closer to a sustainable range."
          : "Your fixed obligations look manageable, so small recurring investments are easier to sustain.",
    });
  }

  // Note: We don't have insights in the canonical state, but we could add them if needed
  // For now, we'll skip the backend insights since they're not in the canonical state

  return insights.filter((insight) => insight.message);
};

const AnalysisPage: React.FC = () => {
  const { financialState, loading, error, refreshFinancialState } = useFinancialState();
  const [refreshing, setRefreshing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Metrics - will be updated with real data
  const [metrics, setMetrics] = useState<AnalysisMetric[]>([]);

  // Expense categories - will be updated with real data
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);

  const [growthProjection, setGrowthProjection] = useState<GrowthProjection[]>([]);
  const [expenseInsights, setExpenseInsights] = useState<ExpenseInsight[]>([]);
  const [riskMetricsData, setRiskMetricsData] = useState<RiskMetricsData | null>(null);
  const [marketContext, setMarketContext] = useState<MarketContext | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("10 Years");

  const periodToYears = (period: string): number => {
    if (period === "1 Year") return 1;
    if (period === "3 Years") return 3;
    if (period === "5 Years") return 5;
    return 10;
  };

  const loadAnalyticsData = async (isRefresh = false, periodOverride?: string) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        await refreshFinancialState();
      }

      const activePeriod = periodOverride || selectedPeriod;
      const horizonYears = periodToYears(activePeriod);

      if (financialState) {
        const analysis = financialState;
        const segment = String(analysis.user_segment || "Balanced Planner");
        const monthlyInvestment = getMonthlyInvestment(analysis);
        const currentCorpus = Math.max(0, analysis.emergency_fund_corpus || 0);

        const categories = getExpenseCategories(analysis);
        setExpenseCategories(categories);
        setExpenseInsights(buildExpenseInsights(analysis, categories));
        setGrowthProjection(buildGrowthProjection(analysis, horizonYears));

        const [riskRes, marketRes] = await Promise.allSettled([
          analyticsApi.getRiskMetrics(segment),
          analyticsApi.getMarketContext(),
        ]);

        const fetchedRisk = riskRes.status === "fulfilled" ? riskRes.value : null;
        if (fetchedRisk) setRiskMetricsData(fetchedRisk);
        if (marketRes.status === "fulfilled") setMarketContext(marketRes.value);

        const healthScore = analysis.financial_health_score || 0;
        const annualReturnPct = getAnnualReturn(segment) * 100;
        const riskScoreValue = healthScore >= 70 ? "Low" : healthScore >= 50 ? "Medium" : "High";
        const riskScoreColor = healthScore >= 70 ? "#22C55E" : healthScore >= 50 ? "#F59E0B" : "#EF4444";

        const sharpeVal = fetchedRisk ? fetchedRisk.sharpe_ratio : Math.min(2.0, Math.max(0.5, healthScore / 50));
        const drawdownVal = fetchedRisk ? fetchedRisk.max_drawdown : -12.0 * (healthScore >= 70 ? 0.8 : healthScore >= 50 ? 1.0 : 1.3);

        setMetrics([
          {
            label: "Expected Annual Return",
            value: `+${annualReturnPct.toFixed(1)}%`,
            change: `${segment || "Profile"} benchmark CAGR`,
            trend: "up",
            color: "#06B6D4",
          },
          {
            label: "Risk Score",
            value: riskScoreValue,
            change: `${Math.round(healthScore)}/100 financial health`,
            trend: "neutral",
            color: riskScoreColor,
          },
          {
            label: "Sharpe Ratio",
            value: sharpeVal.toFixed(2),
            change: fetchedRisk ? `Sortino ${fetchedRisk.sortino_ratio.toFixed(2)}` : "Risk-adjusted estimate",
            trend: sharpeVal >= 1 ? "up" : "down",
            color: sharpeVal > 1.2 ? "#06B6D4" : sharpeVal > 0.8 ? "#F59E0B" : "#EF4444",
          },
          {
            label: "Max Drawdown",
            value: `${drawdownVal.toFixed(1)}%`,
            change: fetchedRisk ? `VaR 95%: ${fetchedRisk.var_95.toFixed(1)}%` : "Estimated downside envelope",
            trend: Math.abs(drawdownVal) <= 12 ? "up" : "down",
            color: Math.abs(drawdownVal) <= 10 ? "#22C55E" : Math.abs(drawdownVal) <= 15 ? "#F59E0B" : "#EF4444",
          },
        ]);

        void analyticsApi.getPortfolioGrowth(monthlyInvestment, currentCorpus, segment).catch(() => null);
      }
    } catch (err) {
      console.error("Error processing analytics data:", err);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      }
    }
  };

  const handleExportReport = async () => {
    try {
      const blob = await reportsApi.exportReport("portfolio", "pdf");
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `micro-invest-analysis-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export report:", err);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => loadAnalyticsData(false, selectedPeriod));
  }, [financialState, selectedPeriod]);

  const handleRefresh = () => {
    loadAnalyticsData(true);
  };

  if (loading) {
    return (
      <main className="pt-24 px-8 pb-12 min-h-screen bg-[#0D0D0D]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <SkeletonCard delay={0} />
          <SkeletonCard delay={0.1} />
          <SkeletonCard delay={0.2} />
          <SkeletonCard delay={0.3} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonChart delay={0.4} />
          <SkeletonChart delay={0.5} />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="pt-24 px-8 pb-12 min-h-screen bg-[#0D0D0D]">
        <div className="text-center py-20">
          <p className="text-red-400 text-lg mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-6 py-3 bg-amber-500 text-black font-bold rounded-xl hover:bg-amber-400 transition-colors"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-20 md:pt-24 px-4 sm:px-8 pb-12 min-h-screen bg-[#0D0D0D]">
      <AnalysisHeader
        onPeriodChange={(period) => setSelectedPeriod(period)}
        onExport={handleExportReport}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      {/* Health Score Display */}
      {financialState && financialState.financial_health_score !== undefined && (
        <div className="glass-card rounded-2xl p-6 border border-white/10 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white mb-2">Financial Health Score</h2>
              <p className="text-zinc-400 text-sm">Based on your savings rate, debt burden, and expense control</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-white">{financialState.financial_health_score}</div>
              <div className={`text-sm font-medium ${
                financialState.financial_health_score >= 70 ? "text-emerald-500" :
                financialState.financial_health_score >= 50 ? "text-amber-500" : "text-red-500"
              }`}>
                {financialState.financial_health_score >= 70 ? "Strong" :
                 financialState.financial_health_score >= 50 ? "Moderate" : "Needs Attention"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Display */}
      {financialState?.alerts && financialState.alerts.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-white/10 mb-8">
          <h2 className="text-xl font-black text-white mb-4">Critical Alerts</h2>
          <div className="space-y-3">
            {financialState.alerts.map((alert, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border ${
                  alert.severity === "critical" ? "bg-red-500/10 border-red-500/20" :
                  alert.severity === "warning" ? "bg-amber-500/10 border-amber-500/20" :
                  "bg-emerald-500/10 border-emerald-500/20"
                }`}
              >
                <div className="text-white font-medium mb-1">{formatAlertType(alert.type)}</div>
                <div className="text-zinc-400 text-sm">{alert.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {metrics.map((metric, index) => (
          <div
            key={metric.label}
            className="glass-card rounded-2xl p-6 border border-white/10"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center justify-between mb-2">
              <Tooltip text={metric.label} content={metricTooltips[metric.label] || ""}>
                <span className="text-zinc-400 text-sm font-medium">{metric.label}</span>
              </Tooltip>
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: metric.color }}
              />
            </div>
            <div className="text-2xl font-black text-white mb-1">
              {metric.value}
            </div>
            <div
              className={`text-xs font-medium ${
                metric.trend === "up"
                  ? "text-emerald-500"
                  : metric.trend === "down"
                  ? "text-red-500"
                  : "text-zinc-500"
              }`}
            >
              {metric.change}
            </div>
          </div>
        ))}
      </div>

      {/* Growth Projection Chart */}
      <div className="glass-card rounded-2xl p-8 border border-white/10 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-white">Growth Projection</h2>
            <p className="text-zinc-500 text-sm mt-1">
              Based on your monthly investable surplus and profile risk band
            </p>
          </div>
          {growthProjection.length > 0 && (
            <div className="grid grid-cols-3 gap-3 text-right">
              <div>
                <div className="text-zinc-500 text-xs">Monthly SIP</div>
                <div className="text-white font-bold">{INR.format(getMonthlyInvestment(financialState))}</div>
              </div>
              <div>
                <div className="text-zinc-500 text-xs">Projected</div>
                <div className="text-amber-400 font-bold">{INR.format(growthProjection[growthProjection.length - 1].value)}</div>
              </div>
              <div>
                <div className="text-zinc-500 text-xs">Potential Gains</div>
                <div className="text-emerald-400 font-bold">{INR.format(growthProjection[growthProjection.length - 1].gains)}</div>
              </div>
            </div>
          )}
        </div>
        <div className="w-full h-80 min-h-[320px]">
          {isMounted && growthProjection.length > 0 ? (
            <ResponsiveContainer width="100%" height={320} minWidth={0}>
              <AreaChart data={growthProjection}>
                <defs>
                  <linearGradient id="growthGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="principalGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="year" stroke="#666" />
                <YAxis stroke="#666" tickFormatter={(value) => `₹${(Number(value) / 1000).toFixed(0)}k`} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'rgba(13, 13, 13, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px'
                  }}
                  formatter={(value: unknown, name: unknown) => [INR.format(Number(value)), String(name)]}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="principal"
                  stroke="#06B6D4"
                  fillOpacity={1}
                  fill="url(#principalGradient)"
                  name="Amount Invested"
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#F59E0B"
                  fillOpacity={1}
                  fill="url(#growthGradient)"
                  name="Projected Value"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-500">
              No growth projection data available
            </div>
          )}
        </div>
      </div>

      {/* Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card rounded-2xl p-8 border border-white/10">
          <h2 className="text-xl font-black text-white mb-6">Expense Breakdown</h2>
          {expenseCategories.length > 0 ? (
            <div className="space-y-4">
              <div className="relative w-full h-64 min-h-[256px] mb-6">
                {isMounted && (
                  <ResponsiveContainer width="100%" height={256} minWidth={0}>
                    <PieChart>
                      <Pie
                        data={expenseCategories}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={104}
                        paddingAngle={6}
                        dataKey="amount"
                        nameKey="name"
                        stroke="none"
                      >
                        {expenseCategories.map((category) => (
                          <Cell key={category.name} fill={category.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: 'rgba(13, 13, 13, 0.95)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px'
                        }}
                        formatter={(value: unknown, name: unknown) => [INR.format(Number(value)), String(name)]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Total</span>
                  <span className="text-white text-2xl font-black">
                    {INR.format(expenseCategories.reduce((sum, category) => sum + category.amount, 0))}
                  </span>
                </div>
              </div>
              {expenseCategories.map((category) => (
                <div key={category.name}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-medium">{category.name}</span>
                    <span className="text-zinc-400 text-sm">
                      {INR.format(category.amount)} ({category.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${category.percentage}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-zinc-500">No expense data available</div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-8 border border-white/10">
          <h2 className="text-xl font-black text-white mb-6">AI Insights</h2>
          {expenseInsights.length > 0 ? (
            <div className="space-y-4">
              {expenseInsights.map((insight, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border ${
                    insight.severity === "critical"
                      ? "bg-red-500/10 border-red-500/20"
                      : insight.severity === "warning"
                      ? "bg-amber-500/10 border-amber-500/20"
                      : insight.severity === "positive"
                      ? "bg-emerald-500/10 border-emerald-500/20"
                      : "bg-cyan-500/10 border-cyan-500/20"
                  }`}
                >
                  <div className="text-white font-medium mb-1">{insight.title}</div>
                  <div className="text-zinc-400 text-sm">{insight.message}</div>
                  {insight.recommendation && (
                    <div className="text-zinc-300 text-sm mt-2">{insight.recommendation}</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-zinc-500">No insights available</div>
          )}
        </div>
      </div>

      {/* Risk Metrics, Market Context & AI Reasoning */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <RiskMetrics metrics={riskMetricsData} />
        <MarketContextCard context={marketContext} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AIReasoningPanel
            userAnalysis={
              financialState
                ? {
                    user_segment: financialState.user_segment,
                    savings_rate: financialState.savings_rate,
                    risk_level: financialState.risk_level,
                    suggested_monthly_investment: financialState.portfolio.total_monthly_investment,
                    recommended_plan: financialState.recommended_plan,
                    why_this_fits: financialState.reasoning?.why_this_fits,
                  }
                : undefined
            }
          />
        </div>
        <div className="lg:col-span-5">
          <MetricAccordion
            riskMetrics={riskMetricsData}
            cagr={`+${(getAnnualReturn(String(financialState?.user_segment || "")) * 100).toFixed(1)}%`}
          />
        </div>
      </div>
    </main>
  );
};

export default AnalysisPage;
