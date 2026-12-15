"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api/client";
import { goalsApi } from "@/lib/api/goals";
import Skeleton, { SkeletonCard } from "@/components/common/Skeleton";
import GoalCard, { Goal } from "@/components/goals/GoalCard";
import AllocationSummaryBento from "@/components/goals/AllocationSummary";
import AddGoalModal from "@/components/goals/AddGoalModal";
import { useFinancialState } from "@/components/FinancialStateProvider";
import { Plus, Target, Info, Sparkles, CheckCircle, AlertCircle } from "lucide-react";

interface GoalsSummary {
  monthly_surplus: number;
  monthly_allocated: number;
  avg_growth_percent: number;
  next_milestone: string;
  utilization_percent: number;
  total_goals: number;
  total_target_amount: number;
  total_current_amount: number;
  overall_completion: number;
  achieved_count: number;
  pending_count: number;
  priority_breakdown: Record<string, number>;
  status_breakdown: Record<string, number>;
}

type GoalsPageProps = Record<string, never>;

const normalizePriority = (priority?: string): Goal["priority"] => {
  switch (priority?.toLowerCase()) {
    case "low":
      return "Low";
    case "high":
      return "High";
    case "critical":
      return "Critical";
    case "medium":
    default:
      return "Medium";
  }
};

const normalizeCategory = (category?: string): Goal["category"] => {
  switch (category) {
    case "Retirement":
    case "Home Purchase":
    case "Travel":
    case "Wealth Building":
    case "Child Education":
    case "Education Upskilling":
      return category;
    default:
      return "Wealth Building";
  }
};

const computeTargetDate = (targetDate?: string, timelineMonths?: number): string => {
  if (targetDate) return targetDate.split("T")[0];
  const months = timelineMonths && timelineMonths > 0 ? timelineMonths : 12;
  const dt = new Date();
  dt.setMonth(dt.getMonth() + months);
  return dt.toISOString().split("T")[0];
};

const toGoalCardGoal = (goal: {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  monthly_suggested_contribution: number;
  priority?: string;
  description?: string;
  achieved: boolean;
  category?: string;
  timeline_months?: number;
  target_date?: string;
}): Goal => ({
  id: goal.id,
  name: goal.name,
  category: normalizeCategory(goal.category),
  targetAmount: goal.target_amount,
  currentAmount: goal.current_amount,
  monthlyContribution: goal.monthly_suggested_contribution,
  priority: normalizePriority(goal.priority),
  status: goal.achieved ? "ahead" : "on-track",
  targetDate: computeTargetDate(goal.target_date, goal.timeline_months),
  description: goal.description,
});

const GoalsPage: React.FC<GoalsPageProps> = () => {
  const { financialState, loading, error, refreshFinancialState } = useFinancialState();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [contributionGoal, setContributionGoal] = useState<Goal | null>(null);
  const [contributionAmount, setContributionAmount] = useState<string>("");
  const [sortBy, setSortBy] = useState<"priority" | "target" | "progress">("priority");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Extract goals from financial state
  const goals = financialState?.goals || [];

  // Extract summary data from financial state
  const totalGoals = goals.length;
  const achievedCount = goals.filter(goal => goal.achieved).length;
  const pendingCount = totalGoals - achievedCount;
  const totalTargetAmount = goals.reduce((sum, goal) => sum + goal.target_amount, 0);
  const totalCurrentAmount = goals.reduce((sum, goal) => sum + goal.current_amount, 0);
  const overallCompletion = totalTargetAmount > 0
    ? Math.round((totalCurrentAmount / totalTargetAmount) * 100)
    : 0;

  // Extract monthly investment data from portfolio
  const monthlyAllocated = financialState?.portfolio?.total_monthly_investment || 0;
  const monthlySurplus = financialState?.monthly_savings || 0;
  const utilizationPercent = monthlySurplus > 0
    ? Math.min(100, Math.round((monthlyAllocated / monthlySurplus) * 100))
    : 0;

  // Priority breakdown
  const priorityBreakdown: Record<string, number> = {};
  goals.forEach(goal => {
    const priority = goal.priority?.toLowerCase() || 'medium';
    priorityBreakdown[priority] = (priorityBreakdown[priority] || 0) + 1;
  });

  const handleAddGoal = async (goalData: {
    name: string;
    targetAmount: number | string;
    targetDate: string;
    priority?: string;
    category?: string;
    description?: string;
  }) => {
    try {
      // Validate target date is in the future
      const targetDate = new Date(goalData.targetDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      targetDate.setHours(0, 0, 0, 0);

      if (targetDate <= today) {
        alert("Target date must be in the future");
        return;
      }

      // Validate target amount
      if (Number(goalData.targetAmount) <= 0) {
        alert("Target amount must be positive");
        return;
      }

      // Calculate timeline_months from targetDate
      const diffTime = targetDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const diffMonths = Math.max(1, Math.min(1200, Math.ceil(diffDays / 30.44)));

      const payload = {
        name: goalData.name,
        target_amount: Number(goalData.targetAmount),
        timeline_months: Number(diffMonths),
        priority: (goalData.priority?.toLowerCase() as "low" | "medium" | "high" | "critical") || "medium",
        category: goalData.category || "Wealth Building",
        description: goalData.description || goalData.category || "General Savings",
      };

      if (editingGoal) {
        await api.put(`/goals/${editingGoal.id}`, payload);
        setSuccessMessage("Goal updated successfully!");
      } else {
        await api.post(`/goals`, payload);
        setSuccessMessage("Goal created successfully!");
      }
      await refreshFinancialState();
      setEditingGoal(null);
      setIsModalOpen(false);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      console.error("Error saving goal:", err);
      const errObj = err as { message?: string; details?: { detail?: string } };
      const errorMessage = errObj?.details?.detail || errObj?.message || "Failed to save goal. Please try again.";
      alert(errorMessage);
      throw err;
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    try {
      await api.delete(`/goals/${goalId}`);
      await refreshFinancialState();
      setSuccessMessage("Goal deleted successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      console.error("Error deleting goal:", err);
      const errObj = err as { message?: string; details?: { detail?: string } };
      alert(errObj?.details?.detail || errObj?.message || "Failed to delete goal. Please try again.");
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  const handleOpenContribution = (goal: Goal) => {
    setContributionGoal(goal);
    setContributionAmount(String(Math.max(500, Math.round(goal.monthlyContribution || 500))));
  };

  const handleSaveContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributionGoal) return;
    const numericAmount = Number(contributionAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return;

    try {
      await goalsApi.updateProgress(contributionGoal.id, numericAmount);
      await refreshFinancialState();
      setSuccessMessage(`Added ₹${numericAmount.toLocaleString("en-IN")} to "${contributionGoal.name}"!`);
      setContributionGoal(null);
      setContributionAmount("");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const errObj = err as { message?: string; details?: { detail?: string } };
      alert(errObj?.details?.detail || errObj?.message || "Failed to update goal progress.");
    }
  };

  const segmentReturnPct = (() => {
    const seg = String(financialState?.user_segment || "").toLowerCase();
    if (seg.includes("stressed")) return 6.0;
    if (seg.includes("cautious")) return 9.0;
    if (seg.includes("ready") || seg.includes("accelerator")) return 12.0;
    return 10.0;
  })();

  const nextIncompleteGoal = goals.find((g) => !g.achieved);
  const nextMilestoneLabel = nextIncompleteGoal
    ? `${nextIncompleteGoal.name}`
    : goals.length > 0
    ? "All goals achieved"
    : "No goals set";

  const sortedGoals = [...goals].sort((a, b) => {
    if (sortBy === "target") return b.target_amount - a.target_amount;
    if (sortBy === "progress") {
      const pctA = a.target_amount > 0 ? a.current_amount / a.target_amount : 0;
      const pctB = b.target_amount > 0 ? b.current_amount / b.target_amount : 0;
      return pctB - pctA;
    }
    const pOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return (pOrder[a.priority?.toLowerCase() || "medium"] ?? 2) - (pOrder[b.priority?.toLowerCase() || "medium"] ?? 2);
  });

  if (loading && !financialState) {
    return (
      <main className="pt-24 px-8 pb-12 min-h-screen bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex justify-between items-end">
            <div className="space-y-4">
              <Skeleton className="h-12 w-64 rounded-xl" />
              <Skeleton className="h-6 w-96 rounded-lg" />
            </div>
            <Skeleton className="h-14 w-48 rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-3 h-64 bg-white/5 rounded-[2.5rem] animate-pulse" />
            <div className="space-y-4">
              <div className="h-30 bg-white/5 rounded-[2rem] animate-pulse" />
              <div className="h-30 bg-white/5 rounded-[2rem] animate-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="pt-20 md:pt-24 px-4 sm:px-8 pb-12 bg-[#0a0a0a] min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Success Message */}
        {successMessage && (
          <div className="fixed top-24 right-8 z-50 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3 animate-in slide-in-from-right">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span className="text-emerald-400 font-medium">{successMessage}</span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="fixed top-24 right-8 z-50 bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3 animate-in slide-in-from-right">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400 font-medium">{error}</span>
          </div>
        )}

        {/* Header Section */}
        <section className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-amber-500 font-black text-xs uppercase tracking-[0.3em]">
              <Target className="w-4 h-4" />
              Precision Planning
            </div>
            <h1 className="text-6xl font-black text-white tracking-tighter bg-gradient-to-r from-white via-white to-zinc-600 bg-clip-text text-transparent">
              Financial Goals
            </h1>
            <p className="text-zinc-400 text-lg font-medium max-w-2xl leading-relaxed">
              Strategize your future with precision. Track, adjust, and achieve your
              milestones through <span className="text-white font-bold underline decoration-amber-500/50 underline-offset-4">AI-guided micro-investments</span>.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative px-8 py-5 bg-white text-black font-black rounded-2xl uppercase tracking-widest hover:bg-amber-500 transition-all duration-300 shadow-2xl active:scale-95 flex items-center gap-3 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <Plus className="w-5 h-5 font-black" />
            Add New Goal
          </button>
        </section>

        {/* Info Banner */}
        <div className="mb-12 bg-blue-500/5 border border-blue-500/20 rounded-3xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
            <Sparkles className="w-5 h-5 text-blue-400" />
          </div>
          <div className="space-y-1">
            <h4 className="text-white font-bold">AI Goal Optimization Active</h4>
            <p className="text-zinc-400 text-sm">Our algorithms are currently analyzing your spending patterns to suggest the optimal daily micro-investment for your goals.</p>
          </div>
        </div>

        {/* Allocation Summary Bento */}
        <AllocationSummaryBento
          monthlySurplus={monthlySurplus}
          monthlyAllocated={monthlyAllocated}
          avgGrowth={segmentReturnPct}
          nextMilestone={nextMilestoneLabel}
          utilizationPercent={utilizationPercent}
        />

        {/* Goals Grid Header */}
        <div className="flex justify-between items-center mb-8 px-2">
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            Active Goals
            <span className="text-zinc-600 font-bold text-sm bg-zinc-900 px-3 py-1 rounded-full border border-white/5">
              {goals.length}
            </span>
          </h2>
          <div className="flex items-center gap-2 text-zinc-500 text-xs font-bold uppercase tracking-widest">
            Sort by:{" "}
            <button
              type="button"
              onClick={() => setSortBy((prev) => (prev === "priority" ? "target" : prev === "target" ? "progress" : "priority"))}
              className="text-white cursor-pointer hover:text-amber-500 transition-colors uppercase"
            >
              {sortBy}
            </button>
          </div>
        </div>

        {/* Goals Grid */}
        {sortedGoals.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sortedGoals.map((goal, index) => {
              const cardGoal = toGoalCardGoal(goal);

              return (
                <GoalCard
                  key={goal.id}
                  goal={cardGoal}
                  delay={0.1 + index * 0.05}
                  onClick={() => handleEditGoal(cardGoal)}
                  onEdit={handleEditGoal}
                  onDelete={handleDeleteGoal}
                  onAddProgress={handleOpenContribution}
                />
              );
            })}

            {/* Add New Placeholder */}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="group relative min-h-[320px] h-full border-2 border-dashed border-white/10 rounded-[2rem] flex flex-col items-center justify-center text-center gap-6 p-6 hover:border-amber-500/40 hover:bg-white/[0.02] transition-all duration-500 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center group-hover:bg-amber-500/10 transition-all duration-500 group-hover:scale-110 group-hover:rotate-12">
                <Plus className="w-10 h-10 text-zinc-600 group-hover:text-amber-500 transition-colors" />
              </div>
              <div className="space-y-1 relative z-10">
                <h3 className="text-2xl font-black text-zinc-400 group-hover:text-white transition-colors">Create Goal</h3>
                <p className="text-zinc-600 text-sm font-medium group-hover:text-zinc-500 transition-colors px-8">Let AI calculate the most efficient path to your next milestone</p>
              </div>
            </button>
          </section>
        ) : (
          /* Empty State */
          <div className="text-center py-20">
            <div className="w-32 h-32 mx-auto mb-8 rounded-full bg-white/5 flex items-center justify-center">
              <Target className="w-16 h-16 text-zinc-600" />
            </div>
            <h3 className="text-3xl font-black text-white mb-4">No Goals Yet</h3>
            <p className="text-zinc-400 text-lg mb-8 max-w-md mx-auto">
              Start your investment journey by creating your first financial goal.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-4 bg-white text-black font-black rounded-2xl uppercase tracking-widest hover:bg-amber-500 transition-all duration-300"
            >
              Create Your First Goal
            </button>
          </div>
        )}

        {/* Footer Support */}
        <div className="mt-20 text-center space-y-6">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <p className="text-zinc-600 text-sm font-medium">Need help setting up your strategy? <Link href="/chat" className="text-white cursor-pointer hover:text-amber-500 transition-colors font-bold">Ask our AI Assistant</Link></p>
        </div>
      </div>

      {/* Add / Edit Goal Modal */}
      <AddGoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(null);
        }}
        onSubmit={handleAddGoal}
        initialData={editingGoal || undefined}
      />

      {/* Quick Contribution Modal */}
      {contributionGoal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setContributionGoal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 shadow-2xl"
          >
            <h3 className="text-xl font-black text-white mb-2">Log Contribution</h3>
            <p className="text-sm text-zinc-400 mb-4">
              Record progress toward <span className="text-white font-semibold">{contributionGoal.name}</span>.
            </p>
            <form onSubmit={handleSaveContribution} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                  Contribution Amount (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setContributionGoal(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-zinc-400 hover:text-white text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-black font-black text-sm hover:bg-emerald-400 transition-colors"
                >
                  Save Progress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsPage;
