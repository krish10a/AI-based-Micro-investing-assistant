"use client";

import React from "react";

interface AIProcessingStateProps {
  isProcessing: boolean;
}

export default function AIProcessingState({ isProcessing }: AIProcessingStateProps) {
  if (!isProcessing) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        <div className="glass-card rounded-xl p-lg text-center relative overflow-hidden">
          {/* Animated background effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-secondary/10 animate-pulse" />

          {/* AI Icon with pulse animation */}
          <div className="relative mb-lg">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500 to-secondary flex items-center justify-center ai-pulse">
              <span className="material-symbols-outlined text-[40px] text-on-primary-container">
                psychology
              </span>
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-amber-500/30 ai-ring" />
          </div>

          {/* Processing text */}
          <h3 className="text-headline-md font-headline-md text-on-surface mb-sm">
            AI Analysis in Progress
          </h3>
          <p className="text-label-sm text-zinc-400 mb-md">
            Our engine is calculating 142 risk vectors based on your inputs to optimize your
            portfolio allocation.
          </p>

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-500 ai-dot" style={{ animationDelay: "0s" }} />
            <div className="w-2 h-2 rounded-full bg-secondary ai-dot" style={{ animationDelay: "0.2s" }} />
            <div className="w-2 h-2 rounded-full bg-amber-500 ai-dot" style={{ animationDelay: "0.4s" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
