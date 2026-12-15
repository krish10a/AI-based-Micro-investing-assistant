"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect } from "react";

interface ReasoningPoint {
  id: string;
  title: string;
  description: string;
  type: "cluster" | "optimization" | "insight";
  color: "amber" | "cyan" | "green";
}

interface AIReasoningPanelProps {
  className?: string;
  userAnalysis?: Record<string, unknown>;
}

const AIReasoningPanel: React.FC<AIReasoningPanelProps> = ({ className = "", userAnalysis }) => {
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [reasoningPoints, setReasoningPoints] = useState<ReasoningPoint[]>([]);

  useEffect(() => {
    if (userAnalysis) {
      const savingsRate = typeof userAnalysis.savings_rate === "number" ? Math.round(userAnalysis.savings_rate * 100) : 0;
      const riskLevel =
        typeof userAnalysis.risk_level === "object" && userAnalysis.risk_level !== null && "label" in userAnalysis.risk_level
          ? String((userAnalysis.risk_level as { label?: unknown }).label)
          : typeof userAnalysis.risk_level === "string"
          ? userAnalysis.risk_level
          : "Moderate";
      const monthlyInvestment =
        typeof userAnalysis.suggested_monthly_investment === "number"
          ? userAnalysis.suggested_monthly_investment
          : 0;
      const userSegment =
        typeof userAnalysis.user_segment === "string" ? userAnalysis.user_segment : "Your Profile";

      const points: ReasoningPoint[] = [
        {
          id: "cluster-1",
          title: `Cluster Classification: ${userSegment}`,
          description: `Your ${savingsRate}% savings rate helps position your cash-flow capacity within the ${userSegment} tier.`,
          type: "cluster",
          color: "amber",
        },
        {
          id: "optimization-1",
          title: "Monthly SIP Capacity",
          description:
            monthlyInvestment > 0
              ? `Based on your current net surplus, up to ₹${Math.round(monthlyInvestment).toLocaleString("en-IN")} per month can be systematically allocated without straining essentials.`
              : "Focus on trimming discretionary outflows or building an emergency reserve before committing to monthly SIPs.",
          type: "optimization",
          color: "cyan",
        },
        {
          id: "insight-1",
          title: "Personalized Risk Alignment",
          description: `Your ${riskLevel} risk stance aligns your asset mix between capital stability and long-term compounding.`,
          type: "insight",
          color: "green",
        },
      ];
      setReasoningPoints(points);
    } else {
      setReasoningPoints([
        {
          id: "cluster-1",
          title: "Profile Pending Analysis",
          description: "Complete onboarding or update your monthly cash flow so the ML classifier can map your segment.",
          type: "cluster",
          color: "amber",
        },
      ]);
    }
  }, [userAnalysis]);

  const getColorClasses = (color: string) => {
    const classes: Record<string, string> = {
      amber: "border-amber-500 text-amber-500",
      cyan: "border-cyan-400 text-cyan-400",
      green: "border-green-400 text-green-400",
    };
    return classes[color] || "";
  };

  const getPersonalizedReasons = () => {
    if (userAnalysis) {
      const reasonsFromState = Array.isArray(userAnalysis.why_this_fits)
        ? (userAnalysis.why_this_fits as string[])
        : [];
      if (reasonsFromState.length > 0) {
        return reasonsFromState;
      }

      const recommendedPlan =
        typeof userAnalysis.recommended_plan === "string" ? userAnalysis.recommended_plan : "Balanced Growth";
      const riskLabel =
        typeof userAnalysis.risk_level === "object" && userAnalysis.risk_level !== null && "label" in userAnalysis.risk_level
          ? String((userAnalysis.risk_level as { label?: unknown }).label)
          : "Moderate";
      const monthlyInvestment =
        typeof userAnalysis.suggested_monthly_investment === "number"
          ? Math.round(userAnalysis.suggested_monthly_investment).toLocaleString("en-IN")
          : "0";
      const savingsRate = typeof userAnalysis.savings_rate === "number" ? Math.round(userAnalysis.savings_rate * 100) : 0;

      return [
        `Aligned with your ${recommendedPlan} strategy`,
        `Matched to your ${riskLabel} risk envelope`,
        `Calibrated around ₹${monthlyInvestment}/month surplus capacity`,
        `Reflects your current ${savingsRate}% net savings rate`,
      ];
    }
    return [
      "Complete financial onboarding to generate personalized reasoning points.",
    ];
  };

  return (
    <div className={`glass-card rounded-xl p-6 ${className}`}>
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-amber-500 text-xl" style={{ fontVariationSettings: '"FILL" 1' }}>
            psychology
          </span>
        </div>
        <div className="flex-1">
          <h3 className="font-headline-md text-headline-md text-on-surface">AI Behavioral Reasoning</h3>
          <p className="text-xs text-zinc-500 font-label-sm">Dynamic intelligence mapping your investment patterns</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          {reasoningPoints.map((point) => (
            <div
              key={point.id}
              onMouseEnter={() => setHoveredPoint(point.id)}
              onMouseLeave={() => setHoveredPoint(null)}
              className={`p-4 rounded-lg bg-zinc-950/40 border border-white/5 border-l-2 transition-all duration-300 cursor-pointer interactive-hover ${
                hoveredPoint === point.id ? "bg-zinc-950/60" : ""
              }`}
              style={{
                borderLeftColor:
                  point.color === "amber"
                    ? "rgba(245, 158, 11, 0.8)"
                    : point.color === "cyan"
                    ? "rgba(6, 182, 212, 0.8)"
                    : "rgba(74, 222, 128, 0.8)",
                transform: hoveredPoint === point.id ? "translateX(4px)" : "translateX(0)",
              }}
            >
              <h4 className={`text-sm font-label-bold mb-2 ${getColorClasses(point.color).split(" ")[1]}`}>
                {point.title}
              </h4>
              <p className="text-xs text-zinc-500 leading-relaxed">{point.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-zinc-950/60 rounded-xl p-5 border border-white/10 flex flex-col">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between mb-4 text-left interactive-press"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500 text-sm">verified</span>
              <span className="font-label-bold text-on-surface text-sm">Why this fits you</span>
            </div>
            <span
              className={`material-symbols-outlined text-zinc-500 transition-transform duration-300 ${
                isOpen ? "rotate-180" : ""
              }`}
            >
              expand_more
            </span>
          </button>

          <div
            className="overflow-hidden transition-all duration-500 ease-out"
            style={{
              maxHeight: isOpen ? "300px" : "0",
              opacity: isOpen ? 1 : 0,
            }}
          >
            <ul className="space-y-3">
              {getPersonalizedReasons().map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-amber-500 text-base mt-0.5">check_circle</span>
                  <span className="text-xs text-zinc-400 leading-relaxed font-body-md">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="w-full mt-6 py-3 rounded-lg bg-white/5 border border-white/10 text-xs font-label-bold text-zinc-300 hover:bg-white/10 transition-colors interactive-press"
          >
            {isOpen ? "Hide Strategic Logic" : "View Detailed Strategic Logic"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIReasoningPanel;
