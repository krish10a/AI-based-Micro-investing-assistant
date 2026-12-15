"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

interface ProgressBarProps {
  percentage: number;
  color?: "amber" | "cyan" | "purple" | "emerald" | "blue" | "orange";
  height?: "sm" | "md" | "lg";
  animated?: boolean;
  delay?: number;
  ariaLabel?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  color = "amber",
  height = "md",
  animated = true,
  delay = 0,
  ariaLabel,
}) => {
  const progressRef = useRef<HTMLDivElement>(null);

  const colorClasses = {
    amber: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]",
    cyan: "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]",
    purple: "bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]",
    emerald: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]",
    blue: "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]",
    orange: "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]",
  };

  const heightClasses = {
    sm: "h-1",
    md: "h-1.5",
    lg: "h-2",
  };

  // GSAP animation for progress bar
  useGSAP(
    () => {
      if (animated && progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { width: "0%" },
          {
            width: `${percentage}%`,
            duration: 1.2,
            delay: delay,
            ease: "power2.out",
          }
        );
      }
    },
    { scope: progressRef }
  );

  return (
    <div
      className={`w-full ${heightClasses[height || "md"]} rounded-full overflow-hidden border border-white/5`}
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel || `Progress: ${percentage}%`}
    >
      <div
        ref={progressRef}
        className={`h-full ${colorClasses[color]} transition-all rounded-full`}
        style={{ width: animated ? "0%" : `${percentage}%` }}
        aria-hidden="true"
      />
    </div>
  );
};

export default ProgressBar;
