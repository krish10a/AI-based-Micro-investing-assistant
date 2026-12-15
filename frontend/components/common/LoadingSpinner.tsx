"use client";

import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "default" | "amber" | "cyan" | "white";
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  variant = "default",
  message,
  fullScreen = false,
  className = "",
}) => {
  const sizeClasses = {
    sm: "w-6 h-6 border-2",
    md: "w-10 h-10 border-3",
    lg: "w-14 h-14 border-4",
    xl: "w-20 h-20 border-5",
  };

  const variantClasses = {
    default: "border-white/30 border-t-white",
    amber: "border-amber-500/30 border-t-amber-500",
    cyan: "border-cyan-500/30 border-t-cyan-500",
    white: "border-white/30 border-t-white",
  };

  const spinner = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div
        className={`rounded-full animate-spin ${sizeClasses[size]} ${variantClasses[variant]}`}
        role="status"
        aria-label="Loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
      {message && (
        <p className="mt-4 text-slate-400 text-sm font-medium">{message}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
};

interface FullScreenLoaderProps {
  message?: string;
  variant?: "default" | "amber" | "cyan";
}

export const FullScreenLoader: React.FC<FullScreenLoaderProps> = ({
  message = "Loading...",
  variant = "amber",
}) => {
  return (
    <div className="fixed inset-0 bg-deep-obsidian/95 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <div
          className={`w-16 h-16 rounded-full animate-spin border-4 ${
            variant === "amber"
              ? "border-amber-500/30 border-t-amber-500"
              : variant === "cyan"
              ? "border-cyan-500/30 border-t-cyan-500"
              : "border-white/30 border-t-white"
          }`}
          role="status"
          aria-label="Loading"
        >
          <span className="sr-only">Loading...</span>
        </div>
        <p className="text-white text-lg font-medium animate-pulse">{message}</p>
      </div>
    </div>
  );
};

interface InlineLoaderProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

export const InlineLoader: React.FC<InlineLoaderProps> = ({
  message = "Loading...",
  size = "sm",
}) => {
  const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-3",
    lg: "w-8 h-8 border-4",
  };

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`rounded-full animate-spin ${sizeClasses[size]} border-white/30 border-t-white`}
        role="status"
        aria-label="Loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
      {message && <span className="text-slate-400 text-sm">{message}</span>}
    </div>
  );
};

export default LoadingSpinner;
