"use client";

import React, { Suspense, lazy } from "react";
import Link from "next/link";

import { SkeletonCard, SkeletonChart } from "@/components/common/Skeleton";
import { Rocket, TrendingUp, ShieldCheck, AlertCircle, Info, CheckCircle, ArrowRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

// Lazy load heavy components
const FinancialCard = lazy(() => import("@/components/dashboard/FinancialCard"));
const HealthScoreGauge = lazy(() => import("@/components/dashboard/HealthScoreGauge"));
const ExpenseDonutChart = lazy(() => import("@/components/dashboard/ExpenseDonutChart"));
const GoalAllocationTable = lazy(() => import("@/components/dashboard/GoalAllocationTable"));
const SIPCalculator = lazy(() => import("@/components/dashboard/SIPCalculator"));
const ActionPanel = lazy(() => import("@/components/dashboard/ActionPanel"));
const AlertPanel = lazy(() => import("@/components/dashboard/AlertPanel"));

// Import the dashboard API and financial state
import { useFinancialState } from "@/components/FinancialStateProvider";

// We're using financialState directly, so we don't need this interface anymore

interface PortfolioData {
  month: string;
  investment: number;
  growth: number;
  total: number;
}

const Dashboard: React.FC = () => {
  const { financialState, loading, error, refreshFinancialState } = useFinancialState();
  // i18n: translation helper replaced with literals (next-i18next is Pages Router only)
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Helper function for time ago display
  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return `${Math.floor(diffInSeconds / 604800)}w ago`;
  };

  // Use financial state from context
  const income = financialState?.monthly_income || 0;
  const expenses = financialState?.monthly_expenses || 0;
  const savingsRate = financialState?.savings_rate || 0;
  const healthScore = financialState?.financial_health_score || 0;
  const healthRating = financialState?.financial_health_score >= 70 ? 'Excellent' :
                     financialState?.financial_health_score >= 50 ? 'Good' :
                     financialState?.financial_health_score >= 40 ? 'Fair' : 'Needs Improvement';
  const userSegment = financialState?.user_segment || "Profile Pending";
  const recommendedInvestment = financialState?.portfolio?.total_monthly_investment || 0;
  const fallbackStoredName = typeof window !== "undefined"
    ? (localStorage.getItem("user_first_name") || localStorage.getItem("user_email")?.split("@")[0] || "Investor")
    : "Investor";
  const userName = financialState?.first_name || fallbackStoredName;
  const hasRealData = Boolean(financialState?.has_real_data);
  const userProfile = hasRealData && financialState ? {
    user_segment: financialState.user_segment || "",
    segment_explanation: financialState.segment_explanation || "",
    risk_level: financialState.risk_level || { label: "UNKNOWN", color: "info", description: "Unknown" },
    suggested_monthly_investment: financialState.portfolio?.total_monthly_investment || 0,
    investment_appetite: financialState.investment_appetite || "Unknown",
    recommended_plan: financialState.recommended_plan || "Complete your profile"
  } : null;
  const reasoning = hasRealData && financialState?.reasoning ? financialState.reasoning : {
    why_this_fits: ["Complete your profile to get personalized insights"],
    watch_out: ["Your financial data is incomplete"],
    next_step: "Complete your profile to see personalized recommendations"
  };

  // Data integrity state - derived from financial state
  const isDemoMode = !hasRealData;
  const dataLastUpdated = financialState?.last_updated ? new Date(financialState.last_updated) : null;
  const dataCompleteness = {
    hasProfile: !!financialState?.first_name || !!financialState?.user_segment,
    hasIncome: !!financialState?.monthly_income && financialState.monthly_income > 0,
    hasExpenses: !!financialState?.monthly_expenses && financialState.monthly_expenses >= 0,
    hasGoals: true,
    percentage: financialState?.data_completeness || 0
  };
  const annualRate = userSegment.includes("Wealth") || userSegment.includes("High-Surplus") || userSegment.includes("Ready")
    ? 0.12
    : userSegment.includes("Stressed")
    ? 0.06
    : 0.10;
  const monthlyRate = annualRate / 12;
  const portfolioData: PortfolioData[] = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const investment = Math.round(recommendedInvestment * month);
    const futureValue = monthlyRate > 0
      ? Math.round(recommendedInvestment * (((Math.pow(1 + monthlyRate, month) - 1) / monthlyRate) * (1 + monthlyRate)))
      : investment;
    const growth = Math.max(0, futureValue - investment);

    return {
      month: `M${month}`,
      investment,
      growth,
      total: investment + growth,
    };
  });
  const insights = reasoning.why_this_fits.map((content, index) => ({
    id: `insight-${index}`,
    title: index === 0 ? "Why this fits" : "Profile signal",
    content,
    icon: "insights",
  }));
  const alerts = (financialState?.alerts?.length
    ? financialState.alerts.map((alert, index) => ({
        id: `alert-${index}`,
        title: alert.severity ? `${alert.severity} alert` : "Alert",
        content: alert.message || "Review this item before changing your plan.",
        type: alert.severity === "critical" ? "warning" as const : "info" as const,
      }))
    : reasoning.watch_out.map((content, index) => ({
        id: `watch-${index}`,
        title: "Watch out",
        content,
        type: "warning" as const,
      })));

  const isMounted = React.useSyncExternalStore(() => () => {}, () => true, () => false);

  if (loading) {
    return (
      <main className="pt-24 px-8 pb-12 min-h-screen bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto space-y-10">
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3">
              <h1 className="text-5xl font-black text-white mb-3 tracking-tighter bg-gradient-to-r from-white via-white to-zinc-500 bg-clip-text text-transparent">
                {`Hello, ${userName}!`}
              </h1>
              <div className="text-zinc-400 text-lg font-medium flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span>{`Portfolio performing at ${savingsRate >= 0.2 ? '+' : ''}${(savingsRate * 100).toFixed(0)}%`}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 px-6 py-3 rounded-2xl backdrop-blur-xl shadow-lg shadow-amber-500/5 group hover:bg-amber-500/20 transition-all duration-300">
              <ShieldCheck className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
              <span className="text-amber-500 font-black text-xs uppercase tracking-widest">
                {userSegment || "Investment Ready"}
              </span>
            </div>
          </section>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
            <div className="md:col-span-4">
              <SkeletonChart />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="pt-24 px-8 pb-12 bg-[#0a0a0a] min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* User Greeting Section */}
        <section className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col items-start w-full md:w-auto">
            <h1 className="text-5xl font-black text-white mb-3 tracking-tighter bg-gradient-to-r from-white via-white to-zinc-500 bg-clip-text text-transparent">
              {`Hello, ${userName}!`}
            </h1>
            <div className="text-zinc-400 text-lg font-medium flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span>{`Portfolio performing at ${savingsRate >= 0.2 ? '+' : ''}${(savingsRate * 100).toFixed(0)}%`}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* User Segment Badge */}
            <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 px-5 py-2.5 rounded-2xl backdrop-blur-xl shadow-lg shadow-amber-500/5 group hover:bg-amber-500/20 transition-all duration-300 cursor-default">
              <ShieldCheck className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
              <span className="text-amber-500 font-black text-xs uppercase tracking-widest">
                {userSegment}
              </span>
            </div>

            {/* Data Source Badge */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-xl transition-all duration-300 ${
              isDemoMode
                ? "bg-yellow-500/10 border-yellow-500/20"
                : "bg-emerald-500/10 border-emerald-500/20"
            }`}>
              <div className={`w-2 h-2 rounded-full ${isDemoMode ? "bg-yellow-500" : "bg-emerald-500"} animate-pulse`} />
              <span className={`text-[10px] font-black uppercase tracking-wider ${
                isDemoMode ? "text-yellow-500" : "text-emerald-500"
              }`}>
                {isDemoMode ? 'No Profile Data' : 'Live Data'}
              </span>
            </div>

            {/* Data Freshness Indicator */}
            {dataLastUpdated && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xl">
                <Info className="w-3 h-3 text-zinc-500" />
                <span className="text-[10px] text-zinc-500 font-medium">
                  Updated: {getTimeAgo(dataLastUpdated)}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Data Completeness Warning */}
        {isDemoMode && (
          <section className="mb-8">
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-amber-500/10 shrink-0">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-amber-500 font-bold text-lg mb-2">Complete Your Profile</h3>
                  <p className="text-zinc-400 text-sm mb-4">
                    Complete the onboarding process to get personalized AI investment recommendations based on your real financial data.
                  </p>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                        style={{ width: `${dataCompleteness.percentage}%` }}
                      />
                    </div>
                    <span className="text-amber-500 font-black text-sm">{dataCompleteness.percentage}%</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                      dataCompleteness.hasProfile ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-zinc-500"
                    }`}>
                      {dataCompleteness.hasProfile ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      <span>Profile</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                      dataCompleteness.hasIncome ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-zinc-500"
                    }`}>
                      {dataCompleteness.hasIncome ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      <span>Income</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                      dataCompleteness.hasExpenses ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-zinc-500"
                    }`}>
                      {dataCompleteness.hasExpenses ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      <span>Expenses</span>
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                      dataCompleteness.hasGoals ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-zinc-500"
                    }`}>
                      {dataCompleteness.hasGoals ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      <span>Goals</span>
                    </div>
                  </div>
                  <Link
                    href="/onboarding"
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-amber-500 text-black rounded-xl font-bold text-sm hover:bg-amber-400 transition-colors"
                  >
                    Complete Profile
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Financial Snapshot Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Financial Cards */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
            <Suspense fallback={<SkeletonCard />}>
              <FinancialCard
                title="Total Income"
                value={income}
                percentage=""
                percentageType="positive"
                subtitle="Primary Revenue"
                color="blue"
                delay={0.1}
                ariaLabel={"Total Income: " + formatCurrency(income)}
              />
            </Suspense>
            <Suspense fallback={<SkeletonCard />}>
              <FinancialCard
                title="Expenses"
                value={expenses}
                percentage=""
                percentageType="negative"
                subtitle={`${income > 0 ? Math.round((expenses / income) * 100) : 0}% of Income`}
                color="red"
                delay={0.15}
                ariaLabel={"Expenses: " + formatCurrency(expenses)}
              />
            </Suspense>
            <Suspense fallback={<SkeletonCard />}>
              <FinancialCard
                title="Monthly Savings"
                value={income - expenses}
                percentage={income > 0 ? `${(savingsRate * 100).toFixed(0)}%` : ""}
                percentageType="positive"
                subtitle="Investable Surplus"
                color="amber"
                delay={0.2}
                ariaLabel={"Monthly Savings: " + formatCurrency(income - expenses)}
              />
            </Suspense>
          </div>

          {/* Health Score Gauge */}
          <div className="md:col-span-4 min-h-[300px]">
            <Suspense fallback={<SkeletonChart />}>
              <HealthScoreGauge
                score={healthScore}
                rating={healthRating}
                delay={0.25}
              />
            </Suspense>
          </div>

          {/* Expense Breakdown */}
          <div className="md:col-span-5 min-h-[400px]">
            <Suspense fallback={<SkeletonChart />}>
              <ExpenseDonutChart data={{
                essentials_total: financialState?.essentials_total || 0,
                obligations_total: financialState?.obligations_total || 0,
                lifestyle_total: financialState?.lifestyle_total || 0,
                future_capacity_total: financialState?.future_capacity_total || 0
              }} />
            </Suspense>
          </div>

          {/* Goal Allocation Table */}
          <div className="md:col-span-7">
            <Suspense fallback={<SkeletonCard />}>
              <GoalAllocationTable
                goals={financialState?.portfolio?.allocations || []}
                profile={userProfile || undefined}
                reasoning={reasoning}
                totalMonthlyInvestment={recommendedInvestment}
                isDemoMode={isDemoMode}
                dataLastUpdated={dataLastUpdated}
                delay={0.4}
              />
            </Suspense>
          </div>

          {/* Portfolio Growth Chart */}
          <div className="md:col-span-12">
            <div className="glass-card rounded-3xl p-8 border border-white/10 bg-[#111111]/50 backdrop-blur-xl relative overflow-hidden group">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors duration-500" />

              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <TrendingUp className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl tracking-tight">Portfolio Growth Projection</h3>
                  <p className="text-zinc-500 text-xs mt-1">12-month wealth accumulation forecast</p>
                </div>
              </div>

              <div className="h-80 relative z-10 w-full min-h-[320px]">
                {isMounted && portfolioData.length > 0 && (
                  <ResponsiveContainer width="100%" height={320} debounce={100} minWidth={0} minHeight={320}>
                    <AreaChart data={portfolioData}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorInvestment" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="month" stroke="#666" />
                      <YAxis stroke="#666" tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(13, 13, 13, 0.95)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px'
                        }}
                        formatter={(value: unknown) => [`₹${Number(value).toLocaleString()}`, '']}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="investment"
                        stroke="#06B6D4"
                        fillOpacity={1}
                        fill="url(#colorInvestment)"
                        name="Principal Investment"
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke="#F59E0B"
                        fillOpacity={1}
                        fill="url(#colorTotal)"
                        name="Total Value"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Action Prominent Section */}
          <div className="md:col-span-12">
            <div className="relative group overflow-hidden rounded-[2rem] p-1 bg-gradient-to-r from-amber-500/20 via-blue-500/20 to-amber-500/20">
              <div className="relative rounded-[1.9rem] p-8 bg-[#0d0d0d]/90 backdrop-blur-3xl overflow-hidden border border-white/5 shadow-2xl">
                {/* Animated Glow */}
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-amber-500/10 blur-[100px] pointer-events-none group-hover:bg-amber-500/20 transition-all duration-700" />
                <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-blue-500/10 blur-[100px] pointer-events-none group-hover:bg-blue-500/20 transition-all duration-700" />

                <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shrink-0 shadow-2xl shadow-amber-500/40 group-hover:scale-105 transition-transform duration-500">
                    <Rocket className="text-black w-10 h-10 font-bold" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-white text-3xl font-black mb-3 tracking-tight">
                      Ready for the Next Level?
                    </h2>
                    <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
                      {income > 0 && (financialState?.future_capacity_total || 0) > 0 ? (
                        <>
                          You have an extra <span className="text-amber-500 font-bold">₹{Math.floor(financialState?.future_capacity_total || 0).toLocaleString()}</span> in your future capacity.
                          Moving this to your &apos;Optimized Savings Buffer&apos; now could increase your annual yield by <span className="text-white font-bold">{(savingsRate * 0.02 * 100).toFixed(1)}%</span>.
                        </>
                      ) : (
                        "Ready to start your wealth building journey? Complete your profile to get personalized AI investment recommendations."
                      )}
                    </p>
                  </div>
                  <Link
                    href="/goals"
                    className="px-10 py-5 bg-white text-black font-black rounded-2xl uppercase tracking-widest hover:bg-amber-500 hover:text-black transition-all duration-300 shadow-xl active:scale-95 cursor-pointer inline-block text-center"
                  >
                    Move Funds
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Why This Fits You */}
          <div className="md:col-span-6">
            <Suspense fallback={<SkeletonCard />}>
              <ActionPanel
                title="Wealth Insights"
                insights={insights}
                icon={<Info className="w-5 h-5" />}
                color="blue"
                delay={0.6}
              />
            </Suspense>
          </div>

          {/* Watch Out Alerts */}
          <div className="md:col-span-6">
            <Suspense fallback={<SkeletonCard />}>
              <AlertPanel
                title="Critical Alerts"
                alerts={alerts}
                delay={0.7}
              />
            </Suspense>
          </div>

          {/* SIP Calculator */}
          <div className="md:col-span-12">
            <Suspense fallback={<SkeletonCard />}>
              <SIPCalculator 
                delay={0.8} 
                initialMonthlyInvestment={recommendedInvestment}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
