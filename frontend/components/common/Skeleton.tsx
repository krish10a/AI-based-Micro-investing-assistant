"use client";

import React from "react";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "circular" | "rectangular" | "card";
  width?: string | number;
  height?: string | number;
  delay?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({
  className = "",
  variant = "rectangular",
  width,
  height,
  delay = 0,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "text":
        return "h-4 rounded";
      case "circular":
        return "rounded-full";
      case "card":
        return "rounded-xl";
      default:
        return "rounded";
    }
  };

  const style: React.CSSProperties = {
    animationDelay: `${delay}s`,
    ...(width && { width }),
    ...(height && { height }),
  };

  return (
    <div
      className={`animate-pulse bg-white/10 ${getVariantClasses()} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

interface SkeletonCardProps {
  className?: string;
  delay?: number;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  className = "",
  delay = 0,
}) => {
  return (
    <div
      className={`glass-panel rounded-xl p-6 animate-pulse ${className}`}
      style={{ animationDelay: `${delay}s` }}
      aria-hidden="true"
    >
      <Skeleton variant="text" className="h-6 w-1/3 mb-4" />
      <Skeleton variant="rectangular" className="h-32 w-full mb-4" />
      <Skeleton variant="text" className="h-4 w-full mb-2" />
      <Skeleton variant="text" className="h-4 w-2/3" />
    </div>
  );
};

interface SkeletonChartProps {
  className?: string;
  delay?: number;
}

export const SkeletonChart: React.FC<SkeletonChartProps> = ({
  className = "",
  delay = 0,
}) => {
  return (
    <div
      className={`glass-panel rounded-xl p-6 animate-pulse ${className}`}
      style={{ animationDelay: `${delay}s` }}
      aria-hidden="true"
    >
      <Skeleton variant="text" className="h-5 w-1/4 mb-6" />
      <Skeleton variant="rectangular" className="h-48 w-full" />
    </div>
  );
};

export default Skeleton;
