"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useRef, useEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Goal, GoalCategory } from "./GoalCard";
import { X, Target, Calendar, IndianRupee, Tag, Sparkles, Zap } from "lucide-react";

gsap.registerPlugin(useGSAP);

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (goal: Omit<Goal, "id">) => void;
  initialData?: Goal;
}

const goalCategories: GoalCategory[] = [
  "Retirement",
  "Home Purchase",
  "Travel",
  "Wealth Building",
  "Child Education",
  "Education Upskilling",
];

const AddGoalModal: React.FC<AddGoalModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");
  const [category, setCategory] = useState<GoalCategory>("Retirement");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form when modal opens or initialData changes
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setGoalName(initialData.name);
        setTargetAmount(initialData.targetAmount.toString());
        setTargetDate(initialData.targetDate);
        setMonthlyContribution(initialData.monthlyContribution.toString());
        setCategory(initialData.category);
        setPriority(initialData.priority || "Medium");
      } else {
        setGoalName("");
        setTargetAmount("");
        setTargetDate("");
        setMonthlyContribution("");
        setCategory("Retirement");
        setPriority("Medium");
      }
      setErrors({});
    }
  }, [initialData, isOpen]);

  useGSAP(
    () => {
      if (isOpen) {
        gsap.fromTo(
          overlayRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: "power2.out" }
        );
        gsap.fromTo(
          modalRef.current,
          { scale: 0.95, opacity: 0, y: 20 },
          { scale: 1, opacity: 1, y: 0, duration: 0.5, delay: 0.1, ease: "back.out(1.4)" }
        );
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
    },
    { scope: modalRef, dependencies: [isOpen] }
  );

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate goal name
    if (!goalName.trim()) {
      newErrors.goalName = "Goal name is required";
    }

    // Validate target amount
    const targetAmountNum = parseFloat(targetAmount);
    if (!targetAmount || targetAmountNum <= 0) {
      newErrors.targetAmount = "Target amount must be positive";
    }

    // Validate target date
    if (!targetDate) {
      newErrors.targetDate = "Target date is required";
    } else {
      const targetDateObj = new Date(targetDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      targetDateObj.setHours(0, 0, 0, 0);

      if (targetDateObj <= today) {
        newErrors.targetDate = "Target date must be in the future";
      }
    }

    // Validate monthly contribution
    const monthlyContributionNum = parseFloat(monthlyContribution);
    if (!monthlyContribution || monthlyContributionNum <= 0) {
      newErrors.monthlyContribution = "Monthly contribution must be positive";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const goalData: Omit<Goal, "id"> = {
      name: goalName,
      category,
      targetAmount: parseFloat(targetAmount) || 0,
      currentAmount: initialData?.currentAmount || 0,
      monthlyContribution: parseFloat(monthlyContribution) || 0,
      targetDate: targetDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      priority,
      status: "on-track",
    };

    try {
      await Promise.resolve(onSubmit(goalData));
      onClose();
    } catch {
      // Keep modal open on submission error
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#0d0d0d] border border-white/10 rounded-[2.5rem] p-6 sm:p-10 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden my-8"
      >
        {/* Animated Glows */}
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-amber-500/10 blur-[80px] pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-blue-500/5 blur-[80px] pointer-events-none" />

        <div className="flex justify-between items-start mb-8 sm:mb-10 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              AI Optimization Active
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tighter">
              {initialData ? "Refine Strategy" : "Define Vision"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-all duration-300 active:scale-90 flex-shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 relative z-10">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] ml-1">
              <Tag className="w-3.5 h-3.5" />
              Goal Name
            </label>
            <input
              required
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className={`w-full bg-white/5 border rounded-2xl px-4 sm:px-6 py-4 focus:outline-none transition-all text-white text-lg font-medium placeholder:text-zinc-700 ${
                errors.goalName ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-amber-500/50 focus:bg-white/[0.08]"
              }`}
              placeholder="e.g., Emergency Fund, Home Down Payment"
              aria-invalid={!!errors.goalName}
              aria-describedby={errors.goalName ? "goalName-error" : undefined}
            />
            {errors.goalName && (
              <p id="goalName-error" className="text-red-400 text-xs font-medium" role="alert">
                {errors.goalName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] ml-1">
              <Target className="w-3.5 h-3.5" />
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {goalCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 sm:px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest border transition-all duration-300 ${
                    category === cat
                      ? "bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/20 scale-105"
                      : "bg-white/5 border-white/10 text-zinc-500 hover:border-white/20 hover:text-white"
                  }`}
                  aria-pressed={category === cat}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] ml-1">
                <IndianRupee className="w-3.5 h-3.5" />
                Target Amount
              </label>
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg">₹</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="1000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className={`w-full bg-white/5 border rounded-2xl pl-12 pr-6 py-4 focus:outline-none transition-all text-white text-lg font-bold ${
                    errors.targetAmount ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-amber-500/50"
                  }`}
                  placeholder="0"
                  aria-invalid={!!errors.targetAmount}
                  aria-describedby={errors.targetAmount ? "targetAmount-error" : undefined}
                />
              </div>
              {errors.targetAmount && (
                <p id="targetAmount-error" className="text-red-400 text-xs font-medium" role="alert">
                  {errors.targetAmount}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] ml-1">
                <Calendar className="w-3.5 h-3.5" />
                Target Date
              </label>
              <input
                required
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className={`w-full bg-white/5 border rounded-2xl px-6 py-4 focus:outline-none transition-all text-white text-lg font-bold [color-scheme:dark] ${
                  errors.targetDate ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-amber-500/50"
                }`}
                aria-invalid={!!errors.targetDate}
                aria-describedby={errors.targetDate ? "targetDate-error" : undefined}
              />
              {errors.targetDate && (
                <p id="targetDate-error" className="text-red-400 text-xs font-medium" role="alert">
                  {errors.targetDate}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] ml-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Strategic Priority
            </label>
            <div className="flex gap-2 sm:gap-3">
              {(["Low", "Medium", "High", "Critical"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300 ${
                    priority === p
                      ? "bg-white text-black border-white shadow-lg shadow-white/10"
                      : "bg-white/5 border-white/10 text-zinc-500 hover:text-white"
                  }`}
                  aria-pressed={priority === p}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-zinc-500 font-bold uppercase tracking-widest text-[10px] ml-1">
              <Zap className="w-3.5 h-3.5" />
              Monthly Auto-Invest
            </label>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg">₹</span>
              <input
                required
                type="number"
                min="0"
                step="500"
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(e.target.value)}
                className={`w-full bg-white/5 border rounded-2xl pl-12 pr-6 py-4 focus:outline-none transition-all text-white text-lg font-bold ${
                  errors.monthlyContribution ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-amber-500/50"
                }`}
                placeholder="0"
                aria-invalid={!!errors.monthlyContribution}
                aria-describedby={errors.monthlyContribution ? "monthlyContribution-error" : undefined}
              />
            </div>
            {errors.monthlyContribution && (
              <p id="monthlyContribution-error" className="text-red-400 text-xs font-medium" role="alert">
                {errors.monthlyContribution}
              </p>
            )}
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-white text-black py-5 rounded-[1.5rem] font-black text-lg uppercase tracking-[0.2em] hover:bg-amber-500 transition-all duration-500 shadow-2xl active:scale-[0.98] cursor-pointer"
            >
              {initialData ? "Update Strategy" : "Begin Tracking"}
            </button>
            <p className="text-center text-zinc-600 text-[10px] font-bold uppercase tracking-widest mt-6">
              AI will automatically distribute your micro-investments to hit this target.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGoalModal;
