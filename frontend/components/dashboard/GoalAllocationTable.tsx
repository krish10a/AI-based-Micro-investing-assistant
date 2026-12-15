"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Target, TrendingUp, Shield, AlertTriangle, CheckCircle, ArrowRight, Info } from "lucide-react";


gsap.registerPlugin(useGSAP);

interface GoalAllocation {
  goal_name: string;
  amount: number;
  percentage: number;
  description: string;
  priority?: string;
}

/** Helper function to format currency for accessibility */
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

interface UserProfile {
  user_segment: string;
  segment_explanation?: string;
  risk_level?: {
    label: string;
    color: string;
    description?: string;
  };
  suggested_monthly_investment: number;
  investment_appetite: string;
  recommended_plan: string;
}

interface Reasoning {
  why_this_fits: string[];
  watch_out: string[];
  next_step: string;
}

interface GoalAllocationTableProps {
  goals: GoalAllocation[];
  profile?: UserProfile;
  reasoning?: Reasoning;
  totalMonthlyInvestment?: number;
  isDemoMode?: boolean;
  dataLastUpdated?: Date | null;
  delay?: number;
}

const GoalAllocationTable: React.FC<GoalAllocationTableProps> = ({
  goals,
  profile,
  reasoning,
  totalMonthlyInvestment,
  isDemoMode = false,
  dataLastUpdated = null,
  delay = 0,
}) => {
  // i18n removed — next-i18next is Pages Router only
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLDivElement | null)[]>([]);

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

  const getPriorityBadgeClass = (priority: string | undefined) => {
    const p = priority?.toLowerCase() || "low";
    switch (p) {
      case "high":
      case "critical":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "medium":
        return "bg-secondary-container/10 text-secondary-container border-secondary-container/20";
      case "low":
      default:
        return "bg-slate-500/10 text-slate-400 border-white/10";
    }
  };

  const getRiskLevelColor = (color: string | undefined) => {
    switch (color) {
      case "success":
        return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      case "info":
        return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
      case "warning":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "error":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      default:
        return "text-slate-400 bg-slate-500/10 border-slate-500/20";
    }
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case "Financially Stressed":
        return "text-red-400";
      case "Cash-Flow Tight":
        return "text-amber-400";
      case "Stable Builder":
        return "text-emerald-400";
      case "High-Surplus Builder":
        return "text-cyan-400";
      case "Wealth Accelerator":
        return "text-purple-400";
      default:
        return "text-slate-400";
    }
  };

  useGSAP(
    () => {
      if (!containerRef.current) return;

      // Container fade in
      gsap.from(containerRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: delay,
        ease: "power3.out",
      });

      // Header stagger
      if (headerRef.current) {
        gsap.from(headerRef.current, {
          opacity: 0,
          x: -20,
          duration: 0.5,
          delay: delay + 0.2,
          ease: "power2.out",
        });
      }

      // Rows stagger animation
      rowsRef.current.forEach((row, index) => {
        if (row) {
          gsap.from(row, {
            opacity: 0,
            x: -20,
            duration: 0.4,
            delay: delay + 0.4 + index * 0.08,
            ease: "power2.out",
          });
        }
      });
    },
    { scope: containerRef, dependencies: [goals, profile, reasoning] }
  );

  if (!goals || goals.length === 0) {
    return (
      <div
        ref={containerRef}
        role="region"
        aria-label="Allocation breakdown"
        className="glass-card rounded-[2rem] p-8 h-full min-h-[400px] flex flex-col gap-6"
        tabIndex={0}
      >
        {/* Header */}
        <div ref={headerRef} className="space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <Target className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-white font-black text-xl tracking-tight">AI Allocation Strategy</h3>
                  <p className="text-zinc-500 text-xs mt-1">Personalized Investment Plan</p>
                </div>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border backdrop-blur-xl ${
                isDemoMode ? "bg-yellow-500/10 border-yellow-500/20" : "bg-emerald-500/10 border-emerald-500/20"
              }`}>
                <div className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? "bg-yellow-500" : "bg-emerald-500"} animate-pulse`} />
                <span className={`text-[10px] font-black uppercase tracking-wider ${
                  isDemoMode ? "text-yellow-500" : "text-emerald-500"
                }`}>
                  {isDemoMode ? 'Complete Profile to Unlock' : 'From Your Profile'}
                </span>
              </div>
            </div>
            {profile && (
              <div className="flex flex-col items-end gap-2">
                <span className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border border-white/10 ${getSegmentColor(profile.user_segment)}`}>
                  {profile.user_segment}
                </span>
                {profile.risk_level && (
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border ${getRiskLevelColor(profile.risk_level.color)}`}>
                    {profile.risk_level.label} Risk
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Next Step / Recommended Action */}
          {reasoning?.next_step && (
            <div className="bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-500/20 shrink-0">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                </div>
                <div className="flex-1">
                  <p className="text-amber-500 font-bold text-sm mb-1">Next Step</p>
                  <p className="text-white text-sm leading-relaxed">{reasoning.next_step}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Why This Fits */}
        {reasoning?.why_this_fits && reasoning.why_this_fits.length > 0 && (
          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <p className="text-emerald-400 font-bold text-sm">Why This Strategy Fits You</p>
            </div>
            <ul className="space-y-2">
              {reasoning.why_this_fits.map((reason, index) => (
                <li key={index} className="text-zinc-400 text-xs flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Empty allocations CTA */}
        <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 gap-4 py-6">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl text-zinc-600">account_balance_wallet</span>
          </div>
          <div className="text-center">
            <p className="font-black uppercase tracking-widest text-[10px] text-zinc-500 mb-1">No Allocations Yet</p>
            <p className="text-zinc-600 text-xs">Complete your profile to get a personalized investment plan</p>
          </div>
          <Link
            href="/analysis"
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-black rounded-xl font-bold text-sm hover:bg-amber-400 transition-colors"
          >
            Set Up Allocations
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Watch Out */}
        {reasoning?.watch_out && reasoning.watch_out.length > 0 && (
          <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <p className="text-red-400 font-bold text-sm">Important Considerations</p>
            </div>
            <ul className="space-y-2">
              {reasoning.watch_out.map((warning, index) => (
                <li key={index} className="text-zinc-400 text-xs flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">•</span>
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }


  const totalInvestment = totalMonthlyInvestment || goals.reduce((sum, g) => sum + g.amount, 0);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Allocation breakdown"
      className="glass-card rounded-[2rem] p-8 h-full min-h-[400px] flex flex-col gap-6"
      tabIndex={0}
    >
      {/* Header Section */}
      <div ref={headerRef} className="space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Target className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h3 className="text-white font-black text-xl tracking-tight">Allocation Breakdown</h3>
                <p className="text-zinc-500 text-xs mt-1">Personalized Investment Plan</p>
              </div>
            </div>
            {/* Data Source Badge */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border backdrop-blur-xl transition-all duration-300 ${
              isDemoMode
                ? "bg-yellow-500/10 border-yellow-500/20"
                : "bg-emerald-500/10 border-emerald-500/20"
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? "bg-yellow-500" : "bg-emerald-500"} animate-pulse`} />
              <span className={`text-[10px] font-black uppercase tracking-wider ${
                isDemoMode ? "text-yellow-500" : "text-emerald-500"
              }`}>
                {isDemoMode ? 'Demo Data' : 'From Your Profile'}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {profile && (
              <>
                <span className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border border-white/10 ${getSegmentColor(profile.user_segment)}`}>
                  {profile.user_segment}
                </span>
                {profile.risk_level && (
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border ${getRiskLevelColor(profile.risk_level.color)}`}>
                    {profile.risk_level.label} Risk
                  </span>
                )}
              </>
            )}
            {/* Data Freshness */}
            {dataLastUpdated && (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                <Info className="w-3 h-3 text-zinc-500" />
                <span className="text-[10px] text-zinc-500 font-medium">
                  {getTimeAgo(dataLastUpdated)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Primary Action Card */}
        {reasoning?.next_step && (
          <div className="bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20 shrink-0">
                <TrendingUp className="w-4 h-4 text-amber-500" />
              </div>
              <div className="flex-1">
                <p className="text-amber-500 font-bold text-sm mb-1">Recommended Action</p>
                <p className="text-white text-sm leading-relaxed">{reasoning.next_step}</p>
              </div>
            </div>
          </div>
        )}

        {/* Investment Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <p className="text-zinc-500 text-[10px] uppercase tracking-wider mb-1">Monthly Investment</p>
            <p className="text-white font-black text-lg">₹{totalInvestment.toLocaleString()}</p>
          </div>
          {profile && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <p className="text-zinc-500 text-[10px] uppercase tracking-wider mb-1">Investment Appetite</p>
              <p className="text-white font-black text-lg">{profile.investment_appetite}</p>
            </div>
          )}
        </div>
      </div>

      {/* Why This Fits Section */}
      {reasoning?.why_this_fits && reasoning.why_this_fits.length > 0 && (
        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <p className="text-emerald-400 font-bold text-sm">Why This Strategy Fits You</p>
          </div>
          <ul className="space-y-2">
            {reasoning.why_this_fits.map((reason, index) => (
              <li key={index} className="text-zinc-400 text-xs flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">•</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Allocations Table */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <p className="text-white font-bold text-sm">Allocation Breakdown</p>
          <p className="text-zinc-500 text-[10px] uppercase tracking-wider">
            {goals.length} Buckets
          </p>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {goals.map((goal, index) => (
            <div
              key={index}
              ref={(el) => { if (el) rowsRef.current[index] = el; }}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors group"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-bold text-sm">{goal.goal_name}</p>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full border shrink-0 ${getPriorityBadgeClass(
                        goal.priority
                      )}`}
                    >
                      {goal.priority || "Low"}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-xs line-clamp-2">{goal.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-amber-500 font-black text-lg">
                    <span role="img" aria-label={`${goal.goal_name} amount: ${formatCurrency(goal.amount)}`}>
                      ₹{goal.amount.toLocaleString()}
                    </span>
                  </p>
                  <p className="text-zinc-500 text-[10px] uppercase tracking-wider">
                    {Math.round(goal.percentage * 100)}%
                  </p>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                  style={{ width: `${goal.percentage * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Watch Out Section */}
      {reasoning?.watch_out && reasoning.watch_out.length > 0 && (
        <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <p className="text-red-400 font-bold text-sm">Important Considerations</p>
          </div>
          <ul className="space-y-2">
            {reasoning.watch_out.map((warning, index) => (
              <li key={index} className="text-zinc-400 text-xs flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Plan */}
      {profile?.recommended_plan && (
        <div className="bg-secondary-container/5 border border-secondary-container/10 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-secondary-container" />
            <p className="text-secondary-container font-bold text-sm">Recommended Plan</p>
          </div>
          <p className="text-white text-sm">{profile.recommended_plan}</p>
        </div>
      )}
    </div>
  );
};

export default GoalAllocationTable;
