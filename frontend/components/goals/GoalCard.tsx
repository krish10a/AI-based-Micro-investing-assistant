"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import GoalProgressRing from "./GoalProgressRing";
import {
  Heart,
  Home,
  Plane,
  TrendingUp,
  GraduationCap,
  BookOpen,
  ChevronRight,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  TrendingUp as TrendingUpIcon,
  Plus,
} from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface Goal {
  id: string;
  name: string;
  category: GoalCategory;
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
  targetDate: string;
  status: "on-track" | "behind" | "ahead";
  priority?: "Low" | "Medium" | "High" | "Critical";
  description?: string;
}

export type GoalCategory =
  | "Retirement"
  | "Home Purchase"
  | "Travel"
  | "Wealth Building"
  | "Child Education"
  | "Education Upskilling";

interface GoalCardProps {
  goal: Goal;
  delay?: number;
  onClick?: () => void;
  onEdit?: (goal: Goal) => void;
  onDelete?: (goalId: string) => void;
  onAddProgress?: (goal: Goal) => void;
}

const categoryConfig: Record<
  GoalCategory,
  { icon: React.ReactNode; color: "amber" | "cyan" | "purple" | "emerald" | "blue" | "orange"; bgColor: string; iconColor: string }
> = {
  "Retirement": {
    icon: <Heart className="w-5 h-5" />,
    color: "amber",
    bgColor: "bg-amber-500/10",
    iconColor: "text-amber-500",
  },
  "Home Purchase": {
    icon: <Home className="w-5 h-5" />,
    color: "cyan",
    bgColor: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
  },
  "Travel": {
    icon: <Plane className="w-5 h-5" />,
    color: "purple",
    bgColor: "bg-purple-500/10",
    iconColor: "text-purple-400",
  },
  "Wealth Building": {
    icon: <TrendingUp className="w-5 h-5" />,
    color: "emerald",
    bgColor: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
  },
  "Child Education": {
    icon: <GraduationCap className="w-5 h-5" />,
    color: "blue",
    bgColor: "bg-blue-500/10",
    iconColor: "text-blue-400",
  },
  "Education Upskilling": {
    icon: <BookOpen className="w-5 h-5" />,
    color: "orange",
    bgColor: "bg-orange-500/10",
    iconColor: "text-orange-400",
  },
};

const statusConfig = {
  "on-track": {
    label: "On Track",
    color: "emerald",
    bgColor: "bg-emerald-400/10",
    textColor: "text-emerald-400",
    borderColor: "border-emerald-400/20",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  "behind": {
    label: "Behind",
    color: "red",
    bgColor: "bg-red-400/10",
    textColor: "text-red-400",
    borderColor: "border-red-400/20",
    icon: <AlertCircle className="w-3 h-3" />,
  },
  "ahead": {
    label: "Ahead",
    color: "cyan",
    bgColor: "bg-cyan-400/10",
    textColor: "text-cyan-400",
    borderColor: "border-cyan-400/20",
    icon: <TrendingUpIcon className="w-3 h-3" />,
  },
};

const priorityConfig = {
  Low: { color: "text-zinc-400", bgColor: "bg-zinc-500/10", borderColor: "border-zinc-500/20" },
  Medium: { color: "text-amber-400", bgColor: "bg-amber-500/10", borderColor: "border-amber-500/20" },
  High: { color: "text-orange-400", bgColor: "bg-orange-500/10", borderColor: "border-orange-500/20" },
  Critical: { color: "text-red-400", bgColor: "bg-red-500/10", borderColor: "border-red-500/20" },
};

const GoalCard: React.FC<GoalCardProps> = ({
  goal,
  delay = 0,
  onClick,
  onEdit,
  onDelete,
  onAddProgress,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLSpanElement>(null);
  const [showActions, setShowActions] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fallback to "Wealth Building" if category not found
  const config = categoryConfig[goal.category as GoalCategory] || categoryConfig["Wealth Building"];
  const status = statusConfig[goal.status];
  const priority = goal.priority ? priorityConfig[goal.priority] : null;
  const progressPercent = goal.targetAmount > 0
    ? Math.min(Number(((goal.currentAmount / goal.targetAmount) * 100).toFixed(1)), 100)
    : 0;
  const remainingAmount = goal.targetAmount - goal.currentAmount;
  const formattedTargetDate = new Date(goal.targetDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
  });

  // Fixed GSAP animation for amount counter
  useEffect(() => {
    if (amountRef.current) {
      const counter = { value: 0 };
      gsap.to(counter, {
        value: goal.currentAmount,
        duration: 1.5,
        delay: delay + 0.2,
        ease: "power2.out",
        snap: { value: 1 },
        onUpdate: function () {
          if (amountRef.current) {
            amountRef.current.textContent = `₹${Math.floor(counter.value).toLocaleString()}`;
          }
        },
        }
      );
    }
  }, [delay, goal.currentAmount]);

  useGSAP(
    () => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          delay: delay,
          ease: "back.out(1.2)",
        }
      );

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { width: "0%" },
          {
            width: `${progressPercent}%`,
            duration: 1.0,
            delay: delay + 0.2,
            ease: "power2.out",
          }
        );
      }
    },
    { scope: cardRef, dependencies: [progressPercent] }
  );

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(goal);
  };

  const handleAddProgress = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddProgress?.(goal);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${goal.name}"?`)) {
      setIsDeleting(true);
      gsap.to(cardRef.current, {
        opacity: 0,
        scale: 0.9,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          onDelete?.(goal.id);
        },
      });
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      className="group relative bg-[#121212]/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 hover:bg-white/[0.08] transition-all duration-500 cursor-pointer overflow-hidden shadow-2xl hover:shadow-amber-500/10 flex flex-col justify-between h-full"
    >
      {/* Dynamic Background Glow */}
      <div className={`absolute -right-12 -top-12 w-32 h-32 blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 ${config.bgColor}`} />

      <div className="flex justify-between items-start mb-6">
        <div
          ref={iconRef}
          className={`w-14 h-14 rounded-2xl ${config.bgColor} flex items-center justify-center ${config.iconColor} shadow-lg backdrop-blur-md group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}
          aria-hidden="true"
        >
          {config.icon}
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="bg-zinc-800/80 text-zinc-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5">
            {goal.category}
          </span>
          {/* Status Badge */}
          <div
            className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${status.bgColor} ${status.textColor} ${status.borderColor}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            {status.icon}
            {status.label}
          </div>
          {/* Priority Badge */}
          {priority && (
            <div
              className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${priority.bgColor} ${priority.color} ${priority.borderColor}`}
            >
              {goal.priority}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1 mb-6">
        <h3 className="text-2xl font-black text-white tracking-tight group-hover:text-amber-500 transition-colors">
          {goal.name}
        </h3>
        <p className="text-zinc-500 text-sm font-medium">
          Target: ₹{goal.targetAmount.toLocaleString()} by {formattedTargetDate}
        </p>
      </div>

      <div className="space-y-6">
        {/* Progress Section */}
        <div className="flex items-center gap-5">
          <div className="relative">
            <GoalProgressRing
              percentage={progressPercent}
              size="sm"
              color={config.color}
              animated={true}
              delay={delay}
              showPercentage={true}
              aria-label={`Progress: ${Math.round(progressPercent)}%`}
            />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex justify-between items-end">
              <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Saved</span>
              <span
                ref={amountRef}
                className="text-white font-black text-lg"
                aria-label={`Current amount: ₹${goal.currentAmount.toLocaleString()}`}
              >
                ₹{goal.currentAmount.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
              <div
                ref={progressRef}
                className={`h-full ${config.iconColor.replace('text', 'bg')} rounded-full shadow-[0_0_15px_rgba(255,255,255,0.1)]`}
                style={{ width: "0%" }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex justify-between items-center pt-5 border-t border-white/5">
          <div className="space-y-0.5">
            <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">Monthly Auto-Invest</p>
            <p className="text-white font-bold text-sm">
              ₹{goal.monthlyContribution.toLocaleString()}
            </p>
          </div>
          <div className="text-right space-y-0.5">
            <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">Gap to Goal</p>
            <p className="text-zinc-400 font-bold text-sm">₹{remainingAmount.toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-1">
            {/* Quick Add Contribution Button */}
            {onAddProgress && (
              <button
                type="button"
                onClick={handleAddProgress}
                className={`w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center hover:bg-emerald-500 hover:text-black transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${showActions ? 'opacity-100' : 'opacity-100 md:opacity-80'}`}
                aria-label={`Log contribution for ${goal.name}`}
                title="Add contribution"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            {/* Edit Button */}
            {onEdit && (
              <button
                type="button"
                onClick={handleEdit}
                className={`w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-amber-500 hover:text-black transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${showActions ? 'opacity-100' : 'opacity-100 md:opacity-0'}`}
                aria-label={`Edit goal ${goal.name}`}
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            {/* Delete Button */}
            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className={`w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/50 ${showActions ? 'opacity-100' : 'opacity-100 md:opacity-0'} ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
                aria-label={`Delete goal ${goal.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            {/* View Details Button */}
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-black transition-all duration-300" aria-hidden="true">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoalCard;
