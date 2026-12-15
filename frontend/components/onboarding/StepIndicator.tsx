"use client";

import React from "react";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

const steps = [
  { number: 1, title: "Income", icon: "payments" },
  { number: 2, title: "Obligations", icon: "account_balance_wallet" },
  { number: 3, title: "Lifestyle", icon: "shopping_cart" },
  { number: 4, title: "Wellbeing", icon: "auto_awesome" },
];

export default function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className="w-full mb-lg">
      <div className="flex items-center justify-between mb-sm">
        {steps.map((step, index) => {
          const isActive = step.number === currentStep;
          const isCompleted = step.number < currentStep;

          return (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? "bg-amber-500 text-black shadow-lg shadow-amber-500/30"
                      : isCompleted
                      ? "bg-secondary text-black"
                      : "bg-white/5 text-zinc-500 border border-white/10"
                  }`}
                >
                  {isCompleted ? (
                    <span className="material-symbols-outlined text-[20px]">check</span>
                  ) : (
                    <span className="material-symbols-outlined text-[20px]">{step.icon}</span>
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-label-bold transition-colors duration-300 ${
                    isActive || isCompleted ? "text-amber-500" : "text-zinc-500"
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 transition-all duration-500 ${
                    isCompleted ? "bg-secondary" : "bg-white/10"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
      <p className="text-zinc-400 text-label-sm text-center">
        Step {currentStep} of {totalSteps}
      </p>
    </div>
  );
}
